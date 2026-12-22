import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { db } from '../db/database';
import { calculateSRSReview } from '../algorithms/srs';
import { PatternSrsQueueCardInput, RecallGrade, SRSItem } from '../types';
import { recordUserStudyActivity } from '../utils/studyActivity';

export const srsRouter = Router();

const ALLOWED_PATTERN_SRS_TYPES = new Set(['radical', 'phonetic_family', 'kanji', 'vocab']);

export interface QueuedPatternSrsResult {
  id: string;
  action: 'created' | 'updated';
  itemType: PatternSrsQueueCardInput['itemType'];
  prompt: string;
  phoneticFamilyId?: string;
  dueDate: string;
  staggerOffsetHours: number;
}

/**
 * Inserts or updates pattern-course SRS cards with staggered sibling interference fuzz
 * (+4h / +1d on due_date) whenever multiple cards share the same phoneticFamilyId.
 */
export function queuePatternSrsCards(
  userId: string,
  cards: PatternSrsQueueCardInput[],
  now: Date = new Date()
): { ok: true; results: QueuedPatternSrsResult[] } | { ok: false; status: number; error: string } {
  const userExists = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
  if (!userExists) {
    return { ok: false, status: 404, error: `User '${userId}' not found for SRS queueing` };
  }

  for (const card of cards) {
    if (!card || !ALLOWED_PATTERN_SRS_TYPES.has(card.itemType)) {
      return {
        ok: false,
        status: 400,
        error: `Invalid itemType '${String(card?.itemType)}'; expected radical, phonetic_family, kanji, or vocab`
      };
    }
    if (typeof card.prompt !== 'string' || !card.prompt.trim()) {
      return { ok: false, status: 400, error: 'Each queued SRS card must include a non-empty prompt' };
    }
    if (!card.backContent || typeof card.backContent.englishMeaning !== 'string' || !card.backContent.englishMeaning.trim()) {
      return { ok: false, status: 400, error: `SRS card '${card.prompt}' requires backContent.englishMeaning` };
    }
  }

  const existingRows = db.prepare(
    'SELECT id, item_type, prompt, back_content_json, due_date FROM srs_items WHERE user_id = ?'
  ).all(userId) as Array<{
    id: string;
    item_type: string;
    prompt: string;
    back_content_json: string;
    due_date: string;
  }>;

  const existingByKey = new Map<string, { id: string; due_date: string }>();
  const existingFamilyCounts = new Map<string, number>();

  for (const row of existingRows) {
    existingByKey.set(`${row.item_type}::${row.prompt}`, { id: row.id, due_date: row.due_date });
    try {
      const parsed = JSON.parse(row.back_content_json || '{}');
      if (typeof parsed?.phoneticFamilyId === 'string' && parsed.phoneticFamilyId.trim()) {
        const famId = parsed.phoneticFamilyId.trim();
        existingFamilyCounts.set(famId, (existingFamilyCounts.get(famId) || 0) + 1);
      }
    } catch {
      // Ignore malformed legacy back_content_json rows
    }
  }

  const findExisting = db.prepare(
    'SELECT id, due_date FROM srs_items WHERE user_id = ? AND item_type = ? AND prompt = ?'
  );
  const updateExisting = db.prepare(`
    UPDATE srs_items
    SET reference_id = ?, back_content_json = ?
    WHERE id = ?
  `);
  const insertSrs = db.prepare(`
    INSERT INTO srs_items (
      id, user_id, item_type, reference_id, prompt, back_content_json,
      state, step, interval_days, ease_factor, stability, difficulty,
      repetitions, lapses, due_date
    ) VALUES (?, ?, ?, ?, ?, ?, 'new', 0, 0, 2.5, 1.0, 5.0, 0, 0, ?)
  `);

  const batchFamilyCounts = new Map<string, number>(existingFamilyCounts);
  const results: QueuedPatternSrsResult[] = [];

  const runQueue = db.transaction((items: PatternSrsQueueCardInput[]) => {
    for (const card of items) {
      const prompt = card.prompt.trim();
      const familyId =
        typeof card.phoneticFamilyId === 'string' && card.phoneticFamilyId.trim()
          ? card.phoneticFamilyId.trim()
          : undefined;
      const key = `${card.itemType}::${prompt}`;
      const existing = existingByKey.get(key) || (findExisting.get(userId, card.itemType, prompt) as { id: string; due_date: string } | undefined);

      const storedBackContent = {
        ...card.backContent,
        ...(familyId ? { phoneticFamilyId: familyId } : {})
      };
      const backContentJson = JSON.stringify(storedBackContent);

      if (existing) {
        updateExisting.run(card.referenceId || null, backContentJson, existing.id);
        results.push({
          id: existing.id,
          action: 'updated',
          itemType: card.itemType,
          prompt,
          ...(familyId ? { phoneticFamilyId: familyId } : {}),
          dueDate: existing.due_date,
          staggerOffsetHours: 0
        });
        continue;
      }

      let staggerOffsetHours = 0;
      if (familyId) {
        const seenCount = batchFamilyCounts.get(familyId) || 0;
        if (seenCount === 1) {
          staggerOffsetHours = 4;
        } else if (seenCount === 2) {
          staggerOffsetHours = 24;
        } else if (seenCount >= 3) {
          staggerOffsetHours = 24 * (seenCount - 1);
        }
        batchFamilyCounts.set(familyId, seenCount + 1);
      }

      const dueDate = new Date(now.getTime() + staggerOffsetHours * 3600 * 1000).toISOString();
      const id = `srs_pat_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;

      insertSrs.run(
        id,
        userId,
        card.itemType,
        card.referenceId || null,
        prompt,
        backContentJson,
        dueDate
      );
      existingByKey.set(key, { id, due_date: dueDate });

      results.push({
        id,
        action: 'created',
        itemType: card.itemType,
        prompt,
        ...(familyId ? { phoneticFamilyId: familyId } : {}),
        dueDate,
        staggerOffsetHours
      });
    }
  });

  runQueue(cards);
  return { ok: true, results };
}

srsRouter.get('/queue', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || 'user_001';
  const includeFuture = req.query.includeFuture === 'true' || req.query.includeFuture === '1';
  const itemTypeFilter = typeof req.query.itemType === 'string' ? req.query.itemType.trim() : '';
  const nowIso = new Date().toISOString();

  const whereClauses = ['user_id = ?'];
  const params: any[] = [userId];

  if (!includeFuture) {
    whereClauses.push('due_date <= ?');
    params.push(nowIso);
  }
  if (itemTypeFilter) {
    whereClauses.push('item_type = ?');
    params.push(itemTypeFilter);
  }

  const rows = db.prepare(`
    SELECT * FROM srs_items
    WHERE ${whereClauses.join(' AND ')}
    ORDER BY due_date ASC
  `).all(...params) as any[];

  const items: SRSItem[] = rows.map(r => ({
    id: r.id,
    userId: r.user_id,
    itemType: r.item_type,
    referenceId: r.reference_id,
    prompt: r.prompt,
    backContent: JSON.parse(r.back_content_json),
    state: r.state,
    step: r.step,
    intervalDays: r.interval_days,
    easeFactor: r.ease_factor,
    stability: r.stability,
    difficulty: r.difficulty,
    repetitions: r.repetitions,
    lapses: r.lapses,
    dueDate: r.due_date,
    lastReviewedAt: r.last_reviewed_at
  }));

  res.json({
    count: items.length,
    items
  });
});

srsRouter.post('/pattern-queue', (req: Request, res: Response) => {
  const userId = (typeof req.body?.userId === 'string' && req.body.userId.trim()) ? req.body.userId.trim() : 'user_001';
  const cards = req.body?.cards;
  if (!Array.isArray(cards) || cards.length === 0) {
    return res.status(400).json({ error: 'cards array is required' });
  }

  const outcome = queuePatternSrsCards(userId, cards);
  if (!outcome.ok) {
    return res.status(outcome.status).json({ error: outcome.error });
  }

  return res.json({
    success: true,
    queuedCount: outcome.results.length,
    cards: outcome.results
  });
});

srsRouter.post('/review', (req: Request, res: Response) => {
  const { srsItemId, grade } = req.body;

  if (!srsItemId || !grade) {
    return res.status(400).json({ error: 'srsItemId and grade (1-4) are required' });
  }

  const row = db.prepare('SELECT * FROM srs_items WHERE id = ?').get(srsItemId) as any;
  if (!row) {
    return res.status(404).json({ error: 'SRS item not found' });
  }

  const item: SRSItem = {
    id: row.id,
    userId: row.user_id,
    itemType: row.item_type,
    referenceId: row.reference_id,
    prompt: row.prompt,
    backContent: JSON.parse(row.back_content_json),
    state: row.state,
    step: row.step,
    intervalDays: row.interval_days,
    easeFactor: row.ease_factor,
    stability: row.stability,
    difficulty: row.difficulty,
    repetitions: row.repetitions,
    lapses: row.lapses,
    dueDate: row.due_date,
    lastReviewedAt: row.last_reviewed_at
  };

  const result = calculateSRSReview(item, grade as RecallGrade);
  const nowIso = new Date().toISOString();

  db.prepare(`
    UPDATE srs_items SET
      state = ?,
      step = ?,
      interval_days = ?,
      ease_factor = ?,
      stability = ?,
      difficulty = ?,
      repetitions = repetitions + 1,
      lapses = lapses + ?,
      due_date = ?,
      last_reviewed_at = ?
    WHERE id = ?
  `).run(
    result.nextState,
    result.nextStep,
    result.nextIntervalDays,
    result.nextEaseFactor,
    result.nextStability,
    result.nextDifficulty,
    grade === 1 ? 1 : 0,
    result.nextDueDate,
    nowIso,
    srsItemId
  );

  recordUserStudyActivity(row.user_id, new Date(nowIso));

  res.json({
    success: true,
    result
  });
});
