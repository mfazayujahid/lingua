import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import {
  KanjiStrokeData,
  PatternCourseProgress,
  PatternCourseProgressSavePayload,
  StrokeDefinition
} from '../types';
import { queuePatternSrsCards, QueuedPatternSrsResult } from './srs';
import { recordUserStudyActivity } from '../utils/studyActivity';

export const kanjiRouter = Router();

// Catalog endpoint for all 2,136 Joyo Kanji
kanjiRouter.get('/catalog', (req: Request, res: Response) => {
  const level = (req.query.level as string || '').toUpperCase();
  const search = (req.query.search as string || '').trim();
  const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 200);
  const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

  let whereClauses: string[] = [];
  let params: any[] = [];

  if (level && ['N5', 'N4', 'N3', 'N2', 'N1'].includes(level)) {
    whereClauses.push('jlpt_level = ?');
    params.push(level);
  }

  if (search) {
    whereClauses.push('(character = ? OR meanings_json LIKE ? OR on_yomi_json LIKE ? OR kun_yomi_json LIKE ?)');
    params.push(search, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const totalRow = db.prepare(`SELECT count(*) as count FROM joyo_kanji ${whereSql}`).get(...params) as any;
  const total = totalRow?.count || 0;

  const rows = db.prepare(`
    SELECT id, character, jlpt_level, grade, stroke_count, freq,
           primary_radical, radicals_json, on_yomi_json, kun_yomi_json,
           meanings_json, mnemonic_meaning, mnemonic_reading, vocabulary_json
    FROM joyo_kanji
    ${whereSql}
    ORDER BY CASE jlpt_level
      WHEN 'N5' THEN 1
      WHEN 'N4' THEN 2
      WHEN 'N3' THEN 3
      WHEN 'N2' THEN 4
      WHEN 'N1' THEN 5
      ELSE 6 END,
      stroke_count ASC, freq ASC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset) as any[];

  const items = rows.map(r => ({
    id: r.id,
    character: r.character,
    jlptLevel: r.jlpt_level,
    grade: r.grade,
    strokeCount: r.stroke_count,
    freq: r.freq,
    primaryRadical: r.primary_radical,
    radicals: JSON.parse(r.radicals_json || '[]'),
    onYomi: JSON.parse(r.on_yomi_json || '[]'),
    kunYomi: JSON.parse(r.kun_yomi_json || '[]'),
    meanings: JSON.parse(r.meanings_json || '[]'),
    mnemonicMeaning: r.mnemonic_meaning,
    mnemonicReading: r.mnemonic_reading,
    vocabulary: JSON.parse(r.vocabulary_json || '[]')
  }));

  // Global tier stats
  const statsRows = db.prepare(`
    SELECT jlpt_level, count(*) as count FROM joyo_kanji GROUP BY jlpt_level
  `).all() as any[];
  const stats: Record<string, number> = { total: 0 };
  statsRows.forEach(s => {
    stats[s.jlpt_level] = s.count;
    stats.total += s.count;
  });

  res.json({
    total,
    limit,
    offset,
    stats,
    items
  });
});

// Single Joyo Kanji detailed record with full 4-step formula data
kanjiRouter.get('/detail/:character', (req: Request, res: Response) => {
  const { character } = req.params;

  const row = db.prepare(`
    SELECT * FROM joyo_kanji WHERE character = ? OR id = ?
  `).get(character, character) as any;

  if (!row) {
    return res.status(404).json({ error: 'Joyo kanji not found' });
  }

  // Check if vector stroke data exists
  const strokeRow = db.prepare(`
    SELECT stroke_paths_json, stroke_metadata_json FROM kanji_stroke_data WHERE character = ?
  `).get(row.character) as any;

  let strokePaths: string[] = [];
  let strokeMetadata: StrokeDefinition[] = [];

  if (strokeRow) {
    strokePaths = JSON.parse(strokeRow.stroke_paths_json);
    strokeMetadata = JSON.parse(strokeRow.stroke_metadata_json);
  }

  res.json({
    id: row.id,
    character: row.character,
    jlptLevel: row.jlpt_level,
    grade: row.grade,
    strokeCount: row.stroke_count,
    freq: row.freq,
    primaryRadical: row.primary_radical,
    radicals: JSON.parse(row.radicals_json || '[]'),
    onYomi: JSON.parse(row.on_yomi_json || '[]'),
    kunYomi: JSON.parse(row.kun_yomi_json || '[]'),
    meanings: JSON.parse(row.meanings_json || '[]'),
    mnemonicMeaning: row.mnemonic_meaning,
    mnemonicReading: row.mnemonic_reading,
    vocabulary: JSON.parse(row.vocabulary_json || '[]'),
    hasStrokeVector: Boolean(strokeRow),
    strokePaths,
    strokeMetadata
  });
});

// Schedule a Kanji into active FSRS spaced repetition deck
kanjiRouter.post('/schedule-srs', (req: Request, res: Response) => {
  const { character, pacing = 'SUSTAINABLE' } = req.body;

  if (!character) {
    return res.status(400).json({ error: 'Missing character' });
  }

  const joyo = db.prepare('SELECT * FROM joyo_kanji WHERE character = ?').get(character) as any;
  if (!joyo) {
    return res.status(404).json({ error: 'Character not found in Joyo catalog' });
  }

  const user = db.prepare('SELECT id FROM users LIMIT 1').get() as any;
  const userId = user?.id || 'user_001';

  const onYomi = JSON.parse(joyo.on_yomi_json || '[]');
  const kunYomi = JSON.parse(joyo.kun_yomi_json || '[]');
  const meanings = JSON.parse(joyo.meanings_json || '[]');
  const reading = [...onYomi, ...kunYomi].join('・') || '読み';
  const meaning = meanings.join(', ') || 'Meaning';

  const existingCard = db.prepare(`
    SELECT id FROM srs_items WHERE user_id = ? AND prompt = ?
  `).get(userId, character) as any;

  const now = new Date();
  const nextDue = new Date(now.getTime() + (pacing === 'SUSTAINABLE' ? 24 * 3600 * 1000 : 12 * 3600 * 1000)).toISOString();

  if (existingCard) {
    db.prepare(`
      UPDATE srs_items
      SET due_date = ?, repetitions = repetitions + 1, interval_days = ?
      WHERE id = ?
    `).run(nextDue, pacing === 'SUSTAINABLE' ? 1 : 0.5, existingCard.id);

    return res.json({
      success: true,
      action: 'updated',
      cardId: existingCard.id,
      character,
      pacing,
      nextDue,
      message: `Kanji 「${character}」 SRS card refreshed in ${pacing === 'SUSTAINABLE' ? 'Sustainable Habit' : 'Accelerated Sprint'} queue.`
    });
  }

  const newId = `srs_joyo_${Date.now()}_${encodeURIComponent(character)}`;
  const backContent = JSON.stringify({
    reading,
    meaning,
    primaryRadical: joyo.primary_radical,
    mnemonic: joyo.mnemonic_meaning,
    vocabulary: JSON.parse(joyo.vocabulary_json || '[]')
  });

  db.prepare(`
    INSERT INTO srs_items (
      id, user_id, item_type, reference_id, prompt, back_content_json,
      state, step, interval_days, ease_factor, stability, difficulty,
      repetitions, lapses, due_date
    ) VALUES (?, ?, 'kanji', ?, ?, ?, 'learning', 0, ?, 2.5, 1.0, 5.0, 0, 0, ?)
  `).run(newId, userId, joyo.id, character, backContent, pacing === 'SUSTAINABLE' ? 1 : 0.5, nextDue);

  res.json({
    success: true,
    action: 'created',
    cardId: newId,
    character,
    pacing,
    nextDue,
    message: `Kanji 「${character}」 added to FSRS review queue (${pacing === 'SUSTAINABLE' ? 'Sustainable Habit: 3–6/day' : 'Sprint: 10–25/day'}).`
  });
});

function recordLessonCompletion(userId: string, lessonId: string, title?: string) {
  const existing = db.prepare('SELECT id FROM lessons WHERE id = ?').get(lessonId);
  if (!existing) {
    const unit = db.prepare('SELECT id FROM units WHERE id = ?').get('u_n5_vocab_1');
    if (unit) {
      db.prepare(`
        INSERT OR IGNORE INTO lessons (id, unit_id, title, lesson_type, estimated_minutes, order_index)
        VALUES (?, 'u_n5_vocab_1', ?, 'kanji_writing', 15, 0)
      `).run(lessonId, title || lessonId);
    }
  }

  db.prepare(`
    INSERT OR REPLACE INTO user_lesson_completions (user_id, lesson_id, completed_at, score, max_score, accuracy_pct)
    VALUES (?, ?, datetime('now'), 100, 100, 100)
  `).run(userId, lessonId);
}

// Record completed handwriting practice session (Kana or Kanji)
kanjiRouter.post('/record-practice', (req: Request, res: Response) => {
  const {
    userId = 'user_001',
    character,
    syllabary = 'HIRAGANA',
    kanjiId,
    score = 100,
    timeSpentSec = 15,
    strokeOrderCompliance = 100,
    geometrySimilarity = 95
  } = req.body;

  if (!character) {
    return res.status(400).json({ error: 'Missing character' });
  }

  // 1. Insert session record
  const sessionId = `sess_write_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  db.prepare(`
    INSERT INTO practice_sessions (
      id, user_id, session_type, track_code, level_code, started_at, completed_at, time_spent_sec, score_raw, score_scaled, band_estimate, pass_status
    ) VALUES (?, ?, 'kanji_writing', 'jlpt', 'n5', datetime('now', '-15 seconds'), datetime('now'), ?, ?, ?, ?, 'passed')
  `).run(sessionId, userId, timeSpentSec, score, score, 80);

  // 2. Insert writing attempt
  const attemptId = `kwa_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const resolvedKanjiId = kanjiId || character;
  let strokeData = db.prepare('SELECT id, character, jlpt_level FROM kanji_stroke_data WHERE id = ? OR character = ?').get(resolvedKanjiId, resolvedKanjiId) as any;

  if (!strokeData) {
    const joyo = db.prepare('SELECT * FROM joyo_kanji WHERE id = ? OR character = ?').get(resolvedKanjiId, resolvedKanjiId) as any;
    if (joyo) {
      db.prepare(`
        INSERT OR IGNORE INTO kanji_stroke_data (id, character, jlpt_level, on_yomi, kun_yomi, english_gloss, radical, stroke_count, stroke_paths_json, stroke_metadata_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]')
      `).run(
        joyo.id,
        joyo.character,
        joyo.jlpt_level || 'N5',
        JSON.parse(joyo.on_yomi_json || '[]').join('、'),
        JSON.parse(joyo.kun_yomi_json || '[]').join('、'),
        JSON.parse(joyo.meanings_json || '[]').join(', '),
        joyo.primary_radical,
        joyo.stroke_count || 1
      );
      strokeData = { id: joyo.id, character: joyo.character, jlpt_level: joyo.jlpt_level || 'N5' };
    }
  }

  const targetKanjiStrokeId = strokeData?.id || kanjiId || character;

  try {
    db.prepare(`
      INSERT INTO kanji_writing_attempts (
        id, session_id, user_id, kanji_id, mode, stroke_order_compliance_pct, geometry_similarity_pct, composite_score, mastery_badge, time_spent_sec
      ) VALUES (?, ?, ?, ?, 'guided', ?, ?, ?, 'MASTERED', ?)
    `).run(attemptId, sessionId, userId, targetKanjiStrokeId, strokeOrderCompliance, geometrySimilarity, score, timeSpentSec);
  } catch (err) {
    // If kanji_stroke_data foreign key fails, fallback with strokeData?.id if available
    if (strokeData?.id && targetKanjiStrokeId !== strokeData.id) {
      db.prepare(`
        INSERT INTO kanji_writing_attempts (
          id, session_id, user_id, kanji_id, mode, stroke_order_compliance_pct, geometry_similarity_pct, composite_score, mastery_badge, time_spent_sec
        ) VALUES (?, ?, ?, ?, 'guided', ?, ?, ?, 'MASTERED', ?)
      `).run(attemptId, sessionId, userId, strokeData.id, strokeOrderCompliance, geometrySimilarity, score, timeSpentSec);
    }
  }

  // 3. Update user daily streak using calendar-day diff
  const newStreak = recordUserStudyActivity(userId);

  // 4. Update / Insert SRS flashcard (weak/low score < 60 => due immediately)
  const isWeakAttempt = Number(score) < 60;
  const dueDateExpr = isWeakAttempt ? `datetime('now')` : `datetime('now', '+1 day')`;
  const existingSrs = db.prepare('SELECT id, repetitions, interval_days, stability FROM srs_items WHERE user_id = ? AND prompt = ?').get(userId, character) as any;
  if (existingSrs) {
    db.prepare(`
      UPDATE srs_items
      SET repetitions = repetitions + 1,
          interval_days = ${isWeakAttempt ? '0' : 'interval_days + 1'},
          stability = ${isWeakAttempt ? 'MAX(0.5, stability - 0.25)' : 'stability + 0.5'},
          last_reviewed_at = datetime('now'),
          due_date = ${dueDateExpr},
          state = ${isWeakAttempt ? "'relearning'" : "'review'"}
      WHERE id = ?
    `).run(existingSrs.id);
  } else {
    const srsId = `srs_write_${Date.now()}_${encodeURIComponent(character)}`;
    db.prepare(`
      INSERT INTO srs_items (
        id, user_id, item_type, reference_id, prompt, back_content_json, state, step, interval_days, ease_factor, stability, difficulty, repetitions, lapses, due_date, last_reviewed_at
      ) VALUES (?, ?, 'character', ?, ?, ?, ${isWeakAttempt ? "'new'" : "'review'"}, ${isWeakAttempt ? 0 : 1}, ${isWeakAttempt ? 0 : 1.0}, 2.5, 1.5, 5.0, 1, ${isWeakAttempt ? 1 : 0}, ${dueDateExpr}, datetime('now'))
    `).run(srsId, userId, character, character, JSON.stringify({ character, syllabary, trackCode: 'jlpt' }));
  }

  // 5. Sync to user_lesson_completions
  const effectiveSyllabary = (syllabary || strokeData?.jlpt_level || '').toUpperCase();
  const isKana =
    effectiveSyllabary === 'HIRAGANA' ||
    effectiveSyllabary === 'KATAKANA' ||
    Boolean(resolvedKanjiId && resolvedKanjiId.startsWith('kana_'));

  const isKanji =
    ['N5', 'N4', 'N3', 'N2', 'N1', 'KANJI'].includes(effectiveSyllabary) ||
    Boolean(
      (resolvedKanjiId && (
        resolvedKanjiId.toLowerCase().includes('nichi') ||
        resolvedKanjiId.toLowerCase().includes('n5') ||
        resolvedKanjiId.toLowerCase().includes('kanji')
      )) ||
      (character && character === '日') ||
      (strokeData && ['N5', 'N4', 'N3', 'N2', 'N1'].includes(strokeData.jlpt_level))
    );

  if (isKana) {
    recordLessonCompletion(userId, 'kana_a_h', 'Kana Literacy: Hiragana & Katakana (92 Characters)');
  }

  if (isKanji) {
    recordLessonCompletion(userId, 'kanji_n5_01_nichi', 'Foundational Daily Kanji (日, 本, 人, etc.)');
    const lesVocab1 = db.prepare('SELECT id FROM lessons WHERE id = ?').get('les_n5_vocab_1');
    if (lesVocab1) {
      recordLessonCompletion(userId, 'les_n5_vocab_1', 'Kana & Kanji Foundation: 日・本・人 (Vector Stroke Practice)');
    }
  }

  // Calculate new completed sessions & progressPct
  const sessionCountRow = db.prepare(`SELECT COUNT(*) as sessionCount FROM practice_sessions WHERE user_id = ? AND pass_status != 'pending'`).get(userId) as any;
  const completedSessions = sessionCountRow ? sessionCountRow.sessionCount : 1;
  const totalLessonsRow = db.prepare('SELECT COUNT(*) as totalLessons FROM lessons').get() as any;
  const totalLessons = totalLessonsRow ? totalLessonsRow.totalLessons : 25;
  const progressPct = Math.min(100, Math.round((completedSessions / totalLessons) * 100));

  res.json({
    success: true,
    sessionId,
    character,
    completedSessions,
    progressPct,
    streakDays: newStreak,
    xpGained: 25,
    message: `Karakter 「${character}」 berhasil dikuasai! Progres kesiapan meningkat menjadi ${progressPct}%.`
  });
});

// GET /api/kanji/mastered-characters
kanjiRouter.get('/mastered-characters', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || 'user_001';

  const rows = db.prepare(`
    SELECT DISTINCT kwa.kanji_id, ksd.character, kwa.composite_score 
    FROM kanji_writing_attempts kwa
    LEFT JOIN kanji_stroke_data ksd ON kwa.kanji_id = ksd.id
    WHERE kwa.user_id = ? AND (kwa.mastery_badge = 'MASTERED' OR kwa.composite_score >= 80)
  `).all(userId) as any[];

  const masteredIds = Array.from(new Set(rows.map(r => r.kanji_id).filter(Boolean)));
  const masteredCharacters = Array.from(new Set(rows.map(r => r.character || r.kanji_id).filter(Boolean)));

  res.json({
    masteredIds,
    masteredCharacters,
    characters: masteredCharacters
  });
});

// GET /api/kanji/pattern/progress
function parseStringArrayJson(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function sanitizeStringArray(
  input: unknown,
  fieldName: string
): { ok: true; values: string[] } | { ok: false; error: string } {
  if (!Array.isArray(input)) {
    return { ok: false, error: `${fieldName} must be an array of strings` };
  }
  const deduped = Array.from(
    new Set(
      input
        .filter((x): x is string => typeof x === 'string')
        .map(s => s.trim())
        .filter(Boolean)
    )
  );
  return { ok: true, values: deduped };
}

function loadPatternCourseProgress(userId: string): PatternCourseProgress {
  const row = db.prepare(`
    SELECT user_id, completed_phase_ids, mastered_component_ids, unlocked_family_ids,
           completed_template_ids, pattern_kanji_mastered, contextual_quiz_accuracy_pct, updated_at
    FROM pattern_kanji_progress
    WHERE user_id = ?
  `).get(userId) as any;

  if (!row) {
    return {
      userId,
      completedPhaseIds: [],
      masteredComponentIds: [],
      unlockedFamilyIds: [],
      completedTemplateIds: [],
      patternKanjiMastered: [],
      contextualQuizAccuracyPct: 0
    };
  }

  return {
    userId: row.user_id,
    completedPhaseIds: parseStringArrayJson(row.completed_phase_ids),
    masteredComponentIds: parseStringArrayJson(row.mastered_component_ids),
    unlockedFamilyIds: parseStringArrayJson(row.unlocked_family_ids),
    completedTemplateIds: parseStringArrayJson(row.completed_template_ids),
    patternKanjiMastered: parseStringArrayJson(row.pattern_kanji_mastered),
    contextualQuizAccuracyPct: Number(row.contextual_quiz_accuracy_pct || 0),
    updatedAt: row.updated_at || undefined
  };
}

kanjiRouter.get('/pattern/progress', (req: Request, res: Response) => {
  const userId = (typeof req.query.userId === 'string' && req.query.userId.trim()) ? req.query.userId.trim() : 'user_001';
  const progress = loadPatternCourseProgress(userId);
  res.json(progress);
});

// POST /api/kanji/pattern/progress
kanjiRouter.post('/pattern/progress', (req: Request, res: Response) => {
  const body = (req.body || {}) as PatternCourseProgressSavePayload;
  const userId = (typeof body.userId === 'string' && body.userId.trim()) ? body.userId.trim() : 'user_001';
  const current = loadPatternCourseProgress(userId);

  const nextCompletedPhaseIds =
    body.completedPhaseIds !== undefined
      ? sanitizeStringArray(body.completedPhaseIds, 'completedPhaseIds')
      : { ok: true as const, values: current.completedPhaseIds };
  if (!nextCompletedPhaseIds.ok) return res.status(400).json({ error: nextCompletedPhaseIds.error });

  const nextMasteredComponentIds =
    body.masteredComponentIds !== undefined
      ? sanitizeStringArray(body.masteredComponentIds, 'masteredComponentIds')
      : { ok: true as const, values: current.masteredComponentIds };
  if (!nextMasteredComponentIds.ok) return res.status(400).json({ error: nextMasteredComponentIds.error });

  const nextUnlockedFamilyIds =
    body.unlockedFamilyIds !== undefined
      ? sanitizeStringArray(body.unlockedFamilyIds, 'unlockedFamilyIds')
      : { ok: true as const, values: current.unlockedFamilyIds };
  if (!nextUnlockedFamilyIds.ok) return res.status(400).json({ error: nextUnlockedFamilyIds.error });

  const nextCompletedTemplateIds =
    body.completedTemplateIds !== undefined
      ? sanitizeStringArray(body.completedTemplateIds, 'completedTemplateIds')
      : { ok: true as const, values: current.completedTemplateIds };
  if (!nextCompletedTemplateIds.ok) return res.status(400).json({ error: nextCompletedTemplateIds.error });

  const nextPatternKanjiMastered =
    body.patternKanjiMastered !== undefined
      ? sanitizeStringArray(body.patternKanjiMastered, 'patternKanjiMastered')
      : { ok: true as const, values: current.patternKanjiMastered };
  if (!nextPatternKanjiMastered.ok) return res.status(400).json({ error: nextPatternKanjiMastered.error });

  let nextAccuracy = current.contextualQuizAccuracyPct;
  if (body.contextualQuizAccuracyPct !== undefined) {
    const parsedAcc = Number(body.contextualQuizAccuracyPct);
    if (!Number.isFinite(parsedAcc)) {
      return res.status(400).json({ error: 'contextualQuizAccuracyPct must be a finite number' });
    }
    nextAccuracy = Math.max(0, Math.min(100, Math.round(parsedAcc * 100) / 100));
  }

  let queuedSrsCards: QueuedPatternSrsResult[] = [];
  if (body.queueSrsCards !== undefined) {
    if (!Array.isArray(body.queueSrsCards)) {
      return res.status(400).json({ error: 'queueSrsCards must be an array' });
    }
    if (body.queueSrsCards.length > 0) {
      const srsOutcome = queuePatternSrsCards(userId, body.queueSrsCards);
      if (!srsOutcome.ok) {
        return res.status(srsOutcome.status).json({ error: srsOutcome.error });
      }
      queuedSrsCards = srsOutcome.results;
    }
  }

  const updatedAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO pattern_kanji_progress (
      user_id, completed_phase_ids, mastered_component_ids, unlocked_family_ids,
      completed_template_ids, pattern_kanji_mastered, contextual_quiz_accuracy_pct, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      completed_phase_ids = excluded.completed_phase_ids,
      mastered_component_ids = excluded.mastered_component_ids,
      unlocked_family_ids = excluded.unlocked_family_ids,
      completed_template_ids = excluded.completed_template_ids,
      pattern_kanji_mastered = excluded.pattern_kanji_mastered,
      contextual_quiz_accuracy_pct = excluded.contextual_quiz_accuracy_pct,
      updated_at = excluded.updated_at
  `).run(
    userId,
    JSON.stringify(nextCompletedPhaseIds.values),
    JSON.stringify(nextMasteredComponentIds.values),
    JSON.stringify(nextUnlockedFamilyIds.values),
    JSON.stringify(nextCompletedTemplateIds.values),
    JSON.stringify(nextPatternKanjiMastered.values),
    nextAccuracy,
    updatedAt
  );

  const saved = loadPatternCourseProgress(userId);
  return res.json({
    success: true,
    progress: saved,
    queuedSrsCards
  });
});

// Standard list for canvas handwriting engine
kanjiRouter.get('/', (req: Request, res: Response) => {
  const level = req.query.level as string;
  let query = 'SELECT id, character, jlpt_level, on_yomi, kun_yomi, english_gloss, radical, stroke_count FROM kanji_stroke_data';
  const params: any[] = [];

  if (level) {
    query += ' WHERE jlpt_level = ?';
    params.push(level.toUpperCase());
  }

  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

// Character stroke vector details
kanjiRouter.get('/:kanjiId', (req: Request, res: Response) => {
  const { kanjiId } = req.params;

  let row = db.prepare(`
    SELECT * FROM kanji_stroke_data WHERE id = ? OR character = ?
  `).get(kanjiId, kanjiId) as any;

  if (row) {
    const strokePaths: string[] = JSON.parse(row.stroke_paths_json);
    const strokeMetadata: StrokeDefinition[] = JSON.parse(row.stroke_metadata_json);

    const kanjiData: KanjiStrokeData = {
      id: row.id,
      character: row.character,
      jlptLevel: row.jlpt_level,
      onYomi: row.on_yomi,
      kunYomi: row.kun_yomi,
      englishGloss: row.english_gloss,
      radical: row.radical,
      strokeCount: row.stroke_count,
      strokePaths,
      strokeMetadata
    };
    return res.json(kanjiData);
  }

  // Fallback to joyo_kanji catalog if not pre-seeded in stroke data
  const joyoRow = db.prepare(`
    SELECT * FROM joyo_kanji WHERE id = ? OR character = ?
  `).get(kanjiId, kanjiId) as any;

  if (joyoRow) {
    const kanjiData: KanjiStrokeData = {
      id: joyoRow.id,
      character: joyoRow.character,
      jlptLevel: joyoRow.jlpt_level || 'N5',
      onYomi: JSON.parse(joyoRow.on_yomi_json || '[]').join('、'),
      kunYomi: JSON.parse(joyoRow.kun_yomi_json || '[]').join('、'),
      englishGloss: JSON.parse(joyoRow.meanings_json || '[]').join(', '),
      radical: joyoRow.primary_radical,
      strokeCount: joyoRow.stroke_count || 1,
      strokePaths: [],
      strokeMetadata: []
    };
    return res.json(kanjiData);
  }

  return res.status(404).json({ error: 'Kanji not found' });
});

kanjiRouter.post('/:kanjiId/attempt', (req: Request, res: Response) => {
  const kanjiId = (req.params.kanjiId as string) || '';
  const { score = 100, completedInMs = 5000, strokesAttempted = 1, userId = 'user_001', syllabary } = req.body;

  // 1. Also record to practice_sessions so readiness updates
  const sessionId = `sess_attempt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  db.prepare(`
    INSERT INTO practice_sessions (
      id, user_id, session_type, track_code, level_code, started_at, completed_at, time_spent_sec, score_raw, score_scaled, band_estimate, pass_status
    ) VALUES (?, ?, 'kanji_writing', 'jlpt', 'n5', datetime('now', '-10 seconds'), datetime('now'), ?, ?, ?, ?, 'passed')
  `).run(sessionId, userId, Math.round(completedInMs / 1000), score, score, 80);

  // 2. Also record to kanji_writing_attempts
  let strokeData = db.prepare('SELECT id, character, jlpt_level FROM kanji_stroke_data WHERE id = ? OR character = ?').get(kanjiId, kanjiId) as any;
  if (!strokeData) {
    const joyo = db.prepare('SELECT * FROM joyo_kanji WHERE id = ? OR character = ?').get(kanjiId, kanjiId) as any;
    if (joyo) {
      db.prepare(`
        INSERT OR IGNORE INTO kanji_stroke_data (id, character, jlpt_level, on_yomi, kun_yomi, english_gloss, radical, stroke_count, stroke_paths_json, stroke_metadata_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]')
      `).run(
        joyo.id,
        joyo.character,
        joyo.jlpt_level || 'N5',
        JSON.parse(joyo.on_yomi_json || '[]').join('、'),
        JSON.parse(joyo.kun_yomi_json || '[]').join('、'),
        JSON.parse(joyo.meanings_json || '[]').join(', '),
        joyo.primary_radical,
        joyo.stroke_count || 1
      );
      strokeData = { id: joyo.id, character: joyo.character, jlpt_level: joyo.jlpt_level || 'N5' };
    }
  }
  const validKanjiId = strokeData?.id || (db.prepare('SELECT id FROM kanji_stroke_data WHERE id = ?').get(kanjiId) ? kanjiId : null);
  if (validKanjiId) {
    const attemptId = `kwa_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    db.prepare(`
      INSERT INTO kanji_writing_attempts (
        id, session_id, user_id, kanji_id, mode, stroke_order_compliance_pct, geometry_similarity_pct, composite_score, mastery_badge, time_spent_sec
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      attemptId,
      sessionId,
      userId,
      validKanjiId,
      req.body.mode || 'guided',
      req.body.hitsujunOrderPct ?? req.body.strokeOrderCompliance ?? 100,
      req.body.geometrySimilarityPct ?? req.body.geometrySimilarity ?? 95,
      score,
      score >= 80 ? 'MASTERED' : 'PRACTICED',
      Math.round(completedInMs / 1000)
    );
  }

  // 3. Update daily streak using calendar-day diff
  recordUserStudyActivity(userId);

  // 4. Sync to user_lesson_completions
  const effectiveSyllabary = ((syllabary as string) || strokeData?.jlpt_level || '').toUpperCase();
  const isKana =
    effectiveSyllabary === 'HIRAGANA' ||
    effectiveSyllabary === 'KATAKANA' ||
    Boolean(kanjiId && kanjiId.startsWith('kana_'));

  const isKanji =
    ['N5', 'N4', 'N3', 'N2', 'N1', 'KANJI'].includes(effectiveSyllabary) ||
    Boolean(
      (kanjiId && (
        kanjiId.toLowerCase().includes('nichi') ||
        kanjiId.toLowerCase().includes('n5') ||
        kanjiId.toLowerCase().includes('kanji')
      )) ||
      (strokeData && ['N5', 'N4', 'N3', 'N2', 'N1'].includes(strokeData.jlpt_level))
    );

  if (isKana) {
    recordLessonCompletion(userId, 'kana_a_h', 'Kana Literacy: Hiragana & Katakana (92 Characters)');
  }

  if (isKanji) {
    recordLessonCompletion(userId, 'kanji_n5_01_nichi', 'Foundational Daily Kanji (日, 本, 人, etc.)');
    const lesVocab1 = db.prepare('SELECT id FROM lessons WHERE id = ?').get('les_n5_vocab_1');
    if (lesVocab1) {
      recordLessonCompletion(userId, 'les_n5_vocab_1', 'Kana & Kanji Foundation: 日・本・人 (Vector Stroke Practice)');
    }
  }

  res.json({
    status: 'recorded',
    sessionId,
    kanjiId,
    score,
    completedInMs,
    strokesAttempted,
    timestamp: new Date().toISOString()
  });
});
