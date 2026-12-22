import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import {
  db,
  saveJapaneseFulltextAttempt,
  getJapaneseFulltextAttempts
} from '../db/database';
import {
  JapaneseFulltextAttemptRow,
  JapaneseFulltextAttemptRecord,
  JapaneseFulltextMode,
  JapaneseFulltextScenarioCompletion
} from '../db/schema';
import { recordUserStudyActivity } from '../utils/studyActivity';

export const jpFulltextRouter = Router();

const DEFAULT_USER_ID = 'user_001';
const VALID_JLPT_LEVELS = new Set(['N5', 'N4', 'N3', 'N2', 'N1']);
const VALID_MODES = new Set<JapaneseFulltextMode>(['mode_a_handwriting', 'mode_b_composition']);
const MODE_B_PASS_THRESHOLD = 70;

function extractQueryString(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (Array.isArray(value) && typeof value[0] === 'string') {
    const trimmed = value[0].trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
}

function rowToAttemptRecord(row: JapaneseFulltextAttemptRow): JapaneseFulltextAttemptRecord {
  return {
    id: row.id,
    userId: row.user_id,
    scenarioId: row.scenario_id,
    jlptLevel: row.jlpt_level,
    mode: row.mode,
    submittedText: row.submitted_text,
    compositeScore: row.composite_score,
    registerScore: row.register_score,
    keyPointsMatched: row.key_points_matched,
    keyPointsTotal: row.key_points_total,
    writableCharsCompleted: row.writable_chars_completed,
    completedAt: row.completed_at
  };
}

function buildCompletionByScenario(
  attempts: JapaneseFulltextAttemptRecord[]
): Record<string, JapaneseFulltextScenarioCompletion> {
  const completionByScenario: Record<string, JapaneseFulltextScenarioCompletion> = {};

  for (const attempt of attempts) {
    let summary = completionByScenario[attempt.scenarioId];
    if (!summary) {
      summary = {
        scenarioId: attempt.scenarioId,
        modeACompleted: false,
        modeBCompleted: false,
        bestModeAScore: null,
        bestModeBScore: null,
        attemptsCount: 0,
        lastCompletedAt: null
      };
      completionByScenario[attempt.scenarioId] = summary;
    }

    summary.attemptsCount += 1;

    if (!summary.lastCompletedAt || attempt.completedAt > summary.lastCompletedAt) {
      summary.lastCompletedAt = attempt.completedAt;
    }

    if (attempt.mode === 'mode_a_handwriting') {
      summary.modeACompleted = true;
      summary.bestModeAScore =
        summary.bestModeAScore === null
          ? attempt.compositeScore
          : Math.max(summary.bestModeAScore, attempt.compositeScore);
    } else if (attempt.mode === 'mode_b_composition') {
      if (attempt.compositeScore >= MODE_B_PASS_THRESHOLD) {
        summary.modeBCompleted = true;
      }
      summary.bestModeBScore =
        summary.bestModeBScore === null
          ? attempt.compositeScore
          : Math.max(summary.bestModeBScore, attempt.compositeScore);
    }
  }

  return completionByScenario;
}

function parseOptionalScore(value: unknown, fieldName: string): { value: number | null; error?: string } {
  if (value === undefined || value === null) {
    return { value: null };
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) {
    return { value: null, error: `${fieldName} must be a finite number between 0 and 100` };
  }
  return { value: Math.round(value * 100) / 100 };
}

function parseOptionalNonNegInt(value: unknown, fieldName: string): { value: number | null; error?: string } {
  if (value === undefined || value === null) {
    return { value: null };
  }
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    return { value: null, error: `${fieldName} must be a non-negative integer` };
  }
  return { value };
}

function syncPracticedKanjiToSrs(userId: string, practicedKanji: string[], isWeakAttempt = false): number {
  let updatedCount = 0;
  try {
    const userExists = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
    if (!userExists) {
      return 0;
    }

    const uniqueKanji = Array.from(
      new Set(
        practicedKanji
          .map(ch => ch.trim())
          .filter(ch => ch.length > 0 && /[\u4e00-\u9faf\u3400-\u4dbf]/.test(ch))
      )
    ).slice(0, 100);

    if (uniqueKanji.length === 0) {
      return 0;
    }

    const findExistingSrs = db.prepare(
      'SELECT id FROM srs_items WHERE user_id = ? AND prompt = ?'
    );
    const dueDateExpr = isWeakAttempt ? `datetime('now')` : `datetime('now', '+1 day')`;
    const updateExistingSrs = db.prepare(`
      UPDATE srs_items
      SET repetitions = repetitions + 1,
          interval_days = ${isWeakAttempt ? '0' : 'MAX(1, interval_days + 1)'},
          stability = ${isWeakAttempt ? 'MAX(0.5, ROUND(stability - 0.25, 2))' : 'ROUND(stability + 0.5, 2)'},
          last_reviewed_at = datetime('now'),
          due_date = ${dueDateExpr},
          state = ${isWeakAttempt ? "'relearning'" : "'review'"}
      WHERE id = ?
    `);
    const findJoyoKanji = db.prepare(
      'SELECT id, character, jlpt_level, primary_radical, on_yomi_json, kun_yomi_json, meanings_json, mnemonic_meaning FROM joyo_kanji WHERE character = ?'
    );
    const insertSrsItem = db.prepare(`
      INSERT INTO srs_items (
        id, user_id, item_type, reference_id, prompt, back_content_json,
        state, step, interval_days, ease_factor, stability, difficulty,
        repetitions, lapses, due_date, last_reviewed_at
      ) VALUES (?, ?, 'kanji', ?, ?, ?, ${isWeakAttempt ? "'new'" : "'review'"}, ${isWeakAttempt ? 0 : 1}, ${isWeakAttempt ? 0 : 1.0}, 2.5, 1.5, 5.0, 1, ${isWeakAttempt ? 1 : 0}, ${dueDateExpr}, datetime('now'))
    `);

    const runSync = db.transaction((chars: string[]) => {
      for (const ch of chars) {
        const existing = findExistingSrs.get(userId, ch) as { id: string } | undefined;
        if (existing) {
          updateExistingSrs.run(existing.id);
          updatedCount += 1;
          continue;
        }

        const joyo = findJoyoKanji.get(ch) as any;
        if (joyo) {
          let onYomi: string[] = [];
          let kunYomi: string[] = [];
          let meanings: string[] = [];
          try { onYomi = JSON.parse(joyo.on_yomi_json || '[]'); } catch {}
          try { kunYomi = JSON.parse(joyo.kun_yomi_json || '[]'); } catch {}
          try { meanings = JSON.parse(joyo.meanings_json || '[]'); } catch {}

          const reading = [...onYomi, ...kunYomi].join('、');
          const englishMeaning = meanings.join(', ');
          const backContent = JSON.stringify({
            reading,
            englishMeaning,
            jlptLevel: joyo.jlpt_level,
            nuanceNotes: joyo.mnemonic_meaning || undefined
          });

          const srsId = `srs_jpft_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`;
          insertSrsItem.run(srsId, userId, joyo.id, ch, backContent);
          updatedCount += 1;
        }
      }
    });

    runSync(uniqueKanji);
  } catch (err) {
    console.warn('[jpFulltext] Skipping optional SRS sync:', err);
  }

  return updatedCount;
}

/**
 * GET /api/writing/fulltext/attempts
 * Returns persisted attempts and per-scenario completion status for the active user,
 * optionally filtered by ?scenarioId=...
 */
jpFulltextRouter.get('/attempts', (req: Request, res: Response) => {
  try {
    const userId = extractQueryString(req.query.userId) || DEFAULT_USER_ID;
    const scenarioId = extractQueryString(req.query.scenarioId);

    const rows = getJapaneseFulltextAttempts(userId, scenarioId);
    const attempts = rows.map(rowToAttemptRecord);
    const completionByScenario = buildCompletionByScenario(attempts);

    res.json({
      attempts,
      completionByScenario
    });
  } catch (error) {
    console.error('Error fetching Japanese fulltext writing attempts:', error);
    res.status(500).json({ error: 'Internal server error fetching fulltext writing attempts' });
  }
});

/**
 * POST /api/writing/fulltext/attempt
 * Validates and persists a Mode A (handwriting) or Mode B (composition) attempt.
 * Optionally updates FSRS review stability for practicedKanji.
 */
jpFulltextRouter.post('/attempt', (req: Request, res: Response) => {
  try {
    const {
      userId: rawUserId,
      scenarioId,
      jlptLevel,
      mode,
      submittedText,
      compositeScore,
      registerScore,
      keyPointsMatched,
      keyPointsTotal,
      writableCharsCompleted,
      practicedKanji
    } = req.body ?? {};

    if (typeof scenarioId !== 'string' || scenarioId.trim().length === 0 || scenarioId.trim().length > 120) {
      res.status(400).json({ error: 'scenarioId is required and must be a non-empty string (max 120 chars)' });
      return;
    }

    if (typeof jlptLevel !== 'string' || !VALID_JLPT_LEVELS.has(jlptLevel)) {
      res.status(400).json({ error: 'jlptLevel must be one of N5, N4, N3, N2, N1' });
      return;
    }

    if (typeof mode !== 'string' || !VALID_MODES.has(mode as JapaneseFulltextMode)) {
      res.status(400).json({ error: 'mode must be mode_a_handwriting or mode_b_composition' });
      return;
    }

    if (typeof submittedText !== 'string' || submittedText.trim().length === 0) {
      res.status(400).json({ error: 'submittedText is required and must be a non-empty string' });
      return;
    }

    if (
      typeof compositeScore !== 'number' ||
      !Number.isFinite(compositeScore) ||
      compositeScore < 0 ||
      compositeScore > 100
    ) {
      res.status(400).json({ error: 'compositeScore must be a finite number between 0 and 100' });
      return;
    }

    const parsedRegisterScore = parseOptionalScore(registerScore, 'registerScore');
    if (parsedRegisterScore.error) {
      res.status(400).json({ error: parsedRegisterScore.error });
      return;
    }

    const parsedKeyPointsMatched = parseOptionalNonNegInt(keyPointsMatched, 'keyPointsMatched');
    if (parsedKeyPointsMatched.error) {
      res.status(400).json({ error: parsedKeyPointsMatched.error });
      return;
    }

    const parsedKeyPointsTotal = parseOptionalNonNegInt(keyPointsTotal, 'keyPointsTotal');
    if (parsedKeyPointsTotal.error) {
      res.status(400).json({ error: parsedKeyPointsTotal.error });
      return;
    }

    if (
      parsedKeyPointsMatched.value !== null &&
      parsedKeyPointsTotal.value !== null &&
      parsedKeyPointsMatched.value > parsedKeyPointsTotal.value
    ) {
      res.status(400).json({ error: 'keyPointsMatched cannot exceed keyPointsTotal' });
      return;
    }

    const parsedWritableChars = parseOptionalNonNegInt(writableCharsCompleted, 'writableCharsCompleted');
    if (parsedWritableChars.error) {
      res.status(400).json({ error: parsedWritableChars.error });
      return;
    }

    if (
      practicedKanji !== undefined &&
      (!Array.isArray(practicedKanji) || practicedKanji.some(item => typeof item !== 'string'))
    ) {
      res.status(400).json({ error: 'practicedKanji must be an array of strings when provided' });
      return;
    }

    const resolvedUserId =
      typeof rawUserId === 'string' && rawUserId.trim().length > 0
        ? rawUserId.trim()
        : DEFAULT_USER_ID;

    const nowIso = new Date().toISOString();
    const attemptRow: JapaneseFulltextAttemptRow = {
      id: `jpft_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`,
      user_id: resolvedUserId,
      scenario_id: scenarioId.trim(),
      jlpt_level: jlptLevel as JapaneseFulltextAttemptRow['jlpt_level'],
      mode: mode as JapaneseFulltextMode,
      submitted_text: submittedText.trim(),
      composite_score: Math.round(compositeScore * 100) / 100,
      register_score: parsedRegisterScore.value,
      key_points_matched: parsedKeyPointsMatched.value,
      key_points_total: parsedKeyPointsTotal.value,
      writable_chars_completed: parsedWritableChars.value,
      completed_at: nowIso
    };

    saveJapaneseFulltextAttempt(attemptRow);

    // Update daily streak and last_active_at for active user
    try {
      recordUserStudyActivity(resolvedUserId, new Date(nowIso));
    } catch {}

    const srsUpdatedCount =
      Array.isArray(practicedKanji) && practicedKanji.length > 0
        ? syncPracticedKanjiToSrs(resolvedUserId, practicedKanji, compositeScore < 60)
        : 0;

    const savedRecord = rowToAttemptRecord(attemptRow);

    res.status(201).json({
      ...savedRecord,
      attempt: savedRecord,
      srsUpdatedCount
    });
  } catch (error) {
    console.error('Error saving Japanese fulltext writing attempt:', error);
    res.status(500).json({ error: 'Internal server error saving fulltext writing attempt' });
  }
});
