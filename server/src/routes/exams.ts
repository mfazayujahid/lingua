// REST API Router for Multi-Mock Exam Progression, Randomization & Diagnostic Trajectory (Packs 1-5)
import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import {
  evaluateMockSubmission,
  computeBatteryTrajectory
} from '../algorithms/multiMock';
import { evaluateJLPTSubmission } from '../lib/jlptScorer';
import { assembleRandomizedExam, parseExcludeParam } from '../lib/examRandomizer';
import { getJLPTQuestionPool, getJLPTPassagePool } from '../data/jlptMockBank';
import { IELTS_ACADEMIC_QUESTION_POOL } from '../db/seeds/ieltsAcademicMockSeeds';
import { IELTS_GENERAL_QUESTION_POOL } from '../db/seeds/ieltsGeneralMockSeeds';
import {
  LevelCode,
  ExamPackageContent,
  ExamQuestionItem,
  MasterExamPackageSummary,
  UserExamAttemptRow,
  ExamPackageRow
} from '../types';

export const examsRouter = Router();

/**
 * Normalizes user track/level code input into standardized database level_code.
 */
function normalizeLevelCode(input?: string): string {
  if (!input) return 'ielts_academic';
  const norm = input.trim().toLowerCase();

  if (norm === 'ielts_academic' || norm === 'academic' || norm === 'en_ielts_academic' || norm === 'ielts') {
    return 'ielts_academic';
  }
  if (norm === 'ielts_general' || norm === 'general' || norm === 'en_ielts_general' || norm === 'gt') {
    return 'ielts_general';
  }
  if (norm === 'jlpt_n1' || norm === 'n1' || norm === 'ja_jlpt_n1') return 'jlpt_n1';
  if (norm === 'jlpt_n2' || norm === 'n2' || norm === 'ja_jlpt_n2') return 'jlpt_n2';
  if (norm === 'jlpt_n3' || norm === 'n3' || norm === 'ja_jlpt_n3') return 'jlpt_n3';
  if (norm === 'jlpt_n4' || norm === 'n4' || norm === 'ja_jlpt_n4') return 'jlpt_n4';
  if (norm === 'jlpt_n5' || norm === 'n5' || norm === 'ja_jlpt_n5') return 'jlpt_n5';

  return norm;
}

function getFullPoolForPackage(levelCode: string): ExamQuestionItem[] {
  const norm = levelCode.toLowerCase();
  if (norm.startsWith('jlpt_')) {
    return getJLPTQuestionPool(norm).map(q => ({
      ...q,
      sectionNumber: q.sessionNumber || 1
    })) as unknown as ExamQuestionItem[];
  }
  if (norm.includes('general')) {
    return IELTS_GENERAL_QUESTION_POOL;
  }
  return IELTS_ACADEMIC_QUESTION_POOL;
}

/**
 * GET /api/exams/packages?track=:levelCode
 * Returns the official exam packages for the target track/level with candidate attempt summaries.
 */
examsRouter.get('/packages', (req: Request, res: Response) => {
  const trackQuery = (req.query.track || req.query.level || req.query.levelCode) as string | undefined;
  const userId = (req.query.userId as string) || 'user_001';

  try {
    let rows: ExamPackageRow[] = [];
    const isGenericJlpt = trackQuery && trackQuery.trim().toLowerCase() === 'jlpt';

    if (isGenericJlpt) {
      rows = db.prepare(`
        SELECT 
          id, level_code, pack_number, title_en, title_id,
          thematic_focus_en, thematic_focus_id, difficulty_tier,
          total_duration_minutes, pass_threshold_score, total_questions,
          package_data_json, created_at
        FROM exam_packages
        WHERE level_code LIKE 'jlpt_%'
        ORDER BY level_code DESC, pack_number ASC
      `).all() as ExamPackageRow[];
    } else {
      const levelCode = normalizeLevelCode(trackQuery);
      rows = db.prepare(`
        SELECT 
          id, level_code, pack_number, title_en, title_id,
          thematic_focus_en, thematic_focus_id, difficulty_tier,
          total_duration_minutes, pass_threshold_score, total_questions,
          package_data_json, created_at
        FROM exam_packages
        WHERE level_code = ?
        ORDER BY pack_number ASC
      `).all(levelCode) as ExamPackageRow[];
    }

    const attempts = db.prepare(`
      SELECT 
        id, user_id, package_id, level_code, pack_number,
        raw_score, total_questions, scaled_score, passed,
        sectional_breakdown, time_spent_seconds, completed_at
      FROM user_exam_attempts
      WHERE user_id = ?
      ORDER BY completed_at ASC
    `).all(userId) as UserExamAttemptRow[];

    const attemptsByPackage = new Map<string, UserExamAttemptRow[]>();
    for (const att of attempts) {
      const list = attemptsByPackage.get(att.package_id) || [];
      list.push(att);
      attemptsByPackage.set(att.package_id, list);
    }

    const packages: MasterExamPackageSummary[] = rows.map(r => {
      const pkgAttempts = attemptsByPackage.get(r.id) || [];
      const count = pkgAttempts.length;
      let actualCount = r.total_questions || 0;
      try {
        const parsed = JSON.parse(r.package_data_json);
        if (Array.isArray(parsed.questions)) {
          actualCount = parsed.questions.length;
        }
      } catch {
        // Keep stored count
      }

      let attemptSummary = null;
      if (count > 0) {
        const latest = pkgAttempts[count - 1];
        let bestScore = latest.raw_score;
        for (const att of pkgAttempts) {
          if (att.raw_score > bestScore) bestScore = att.raw_score;
        }

        attemptSummary = {
          attemptsCount: count,
          bestScore,
          latestScore: latest.raw_score,
          latestScaledScore: latest.scaled_score,
          passed: Boolean(latest.passed),
          lastAttemptedAt: latest.completed_at
        };
      }

      return {
        id: r.id,
        levelCode: r.level_code as LevelCode,
        packNumber: r.pack_number as 1 | 2 | 3 | 4 | 5,
        titleEn: r.title_en,
        titleId: r.title_id,
        thematicFocusEn: r.thematic_focus_en,
        thematicFocusId: r.thematic_focus_id,
        difficultyTier: r.difficulty_tier,
        totalDurationMinutes: r.total_duration_minutes,
        passThresholdScore: r.pass_threshold_score,
        totalQuestions: actualCount,
        attemptSummary,
        createdAt: r.created_at
      };
    });

    res.json({
      track: isGenericJlpt ? 'jlpt' : normalizeLevelCode(trackQuery),
      totalPackages: packages.length,
      packages
    });
  } catch (error: any) {
    console.error('Error fetching exam packages:', error);
    res.status(500).json({ error: 'Internal server error fetching exam packages' });
  }
});

/**
 * GET /api/exams/packages/:packageId
 * Supports optional randomization params:
 *   ?seed=<string>&excludeGroupIds=g1,g2&excludeQuestionIds=q1,q2&shuffleOptions=true|false&drawCount=<n>&poolScope=pack|all
 */
examsRouter.get('/packages/:packageId', (req: Request, res: Response) => {
  const { packageId } = req.params;
  const seedParam = req.query.seed as string | undefined;
  const excludeGroupIds = parseExcludeParam(req.query.excludeGroupIds);
  const excludeQuestionIds = parseExcludeParam(req.query.excludeQuestionIds);
  const shuffleOptions = req.query.shuffleOptions !== 'false';
  const randomizeFlag =
    req.query.randomize === 'true' ||
    Boolean(seedParam) ||
    excludeGroupIds.length > 0 ||
    excludeQuestionIds.length > 0;
  const poolScope = String(req.query.poolScope || '').toLowerCase();
  const rawDrawCountParam = req.query.drawCount;
  const parsedDrawCount =
    typeof rawDrawCountParam === 'string' && rawDrawCountParam.trim() !== ''
      ? Math.floor(Number(rawDrawCountParam))
      : undefined;
  const validDrawCount =
    parsedDrawCount !== undefined && Number.isFinite(parsedDrawCount) && parsedDrawCount > 0
      ? parsedDrawCount
      : undefined;

  try {
    const row = db.prepare(`
      SELECT 
        id, level_code, pack_number, title_en, title_id,
        thematic_focus_en, thematic_focus_id, difficulty_tier,
        total_duration_minutes, pass_threshold_score, total_questions,
        package_data_json, created_at
      FROM exam_packages
      WHERE id = ?
    `).get(packageId) as ExamPackageRow | undefined;

    if (!row) {
      res.status(404).json({ error: `Exam package '${packageId}' not found.` });
      return;
    }

    let parsedContent: Partial<ExamPackageContent> = {};
    try {
      parsedContent = JSON.parse(row.package_data_json);
    } catch (parseErr) {
      console.error(`Failed to parse package_data_json for package ${packageId}:`, parseErr);
    }

    const baseQuestions = (parsedContent.questions || []).map((q, idx) => ({
      ...q,
      displayNumber: q.displayNumber ?? idx + 1
    }));
    const fullPool = getFullPoolForPackage(row.level_code);
    const isJLPT = row.level_code.startsWith('jlpt_');
    const isGT = row.level_code.includes('general');

    if (randomizeFlag) {
      // Choose pool: JLPT & GT always draw from full unique pool; Academic draws from full pool if poolScope=all or excludeGroupIds given
      const useFullPool =
        poolScope === 'all' ||
        isJLPT ||
        isGT ||
        excludeGroupIds.length > 0 ||
        excludeQuestionIds.length > 0;

      const sourcePool = useFullPool ? fullPool : baseQuestions;
      const drawCount =
        validDrawCount !== undefined
          ? sourcePool.length > 0
            ? Math.max(1, Math.min(validDrawCount, sourcePool.length))
            : 0
          : undefined;
      const targetCount = drawCount ?? baseQuestions.length;

      const assembled = assembleRandomizedExam(sourcePool as any, {
        seed: seedParam,
        excludeGroupIds,
        excludeQuestionIds,
        drawCount: useFullPool ? targetCount : drawCount,
        sectionDrawCounts: isGT && useFullPool && drawCount === undefined ? { 1: 4, 2: 4, 3: 4 } : undefined,
        shuffleOptions,
        preserveSectionOrder: isJLPT || isGT ? true : false
      });

      const assembledQuestions = assembled.questions as unknown as ExamQuestionItem[];

      // Rebuild passages matching delivered questions
      let deliveredPassages = parsedContent.passages || [];
      if (useFullPool) {
        if (isJLPT) {
          const allTierPassages = getJLPTPassagePool(row.level_code);
          const usedIds = new Set(
            assembledQuestions.map(q => q.passageId).filter((id): id is string => Boolean(id))
          );
          deliveredPassages = allTierPassages
            .filter(pas => usedIds.has(pas.id))
            .map(pas => ({
              id: pas.id,
              partNumber: pas.partNumber || 1,
              title: pas.titleJp || pas.titleEn,
              titleJp: pas.titleJp,
              titleEn: pas.titleEn,
              titleId: pas.titleId || pas.titleEn,
              wordCount: (pas.textJp || '').length,
              text: pas.textJp,
              textJp: pas.textJp,
              textB: pas.textB
            })) as any;
        } else {
          const pMap = new Map<string, any>();
          for (const q of assembledQuestions) {
            const pKey = q.passageId || `part_${q.passagePart || q.sectionNumber || 1}`;
            if (!pMap.has(pKey) && q.passageText) {
              pMap.set(pKey, {
                id: q.passageId,
                partNumber: q.passagePart || q.sectionNumber || 1,
                title: q.passageTitle || pKey,
                titleId: q.passageTitle || pKey,
                wordCount: q.passageText.trim().split(/\s+/).length,
                text: q.passageText
              });
            }
          }
          deliveredPassages = Array.from(pMap.values()).sort((a, b) => a.partNumber - b.partNumber);
        }
      }

      const fullPackage: ExamPackageContent & {
        seed: string;
        poolSize: number;
        selectedGroupIds: string[];
        excludedFallbackUsed: boolean;
      } = {
        id: row.id,
        levelCode: row.level_code,
        packNumber: row.pack_number,
        titleEn: row.title_en,
        titleId: row.title_id,
        thematicFocusEn: row.thematic_focus_en,
        thematicFocusId: row.thematic_focus_id,
        difficultyTier: row.difficulty_tier,
        totalDurationMinutes: row.total_duration_minutes,
        passThresholdScore: row.pass_threshold_score,
        totalQuestions: assembledQuestions.length,
        passages: deliveredPassages,
        questions: assembledQuestions,
        seed: assembled.seed,
        poolSize: fullPool.length,
        selectedGroupIds: assembled.selectedGroupIds,
        excludedFallbackUsed: assembled.excludedFallbackUsed
      };

      res.json({
        package: fullPackage,
        ...fullPackage
      });
      return;
    }

    const fullPackage: ExamPackageContent & { poolSize: number } = {
      id: row.id,
      levelCode: row.level_code,
      packNumber: row.pack_number,
      titleEn: row.title_en,
      titleId: row.title_id,
      thematicFocusEn: row.thematic_focus_en,
      thematicFocusId: row.thematic_focus_id,
      difficultyTier: row.difficulty_tier,
      totalDurationMinutes: row.total_duration_minutes,
      passThresholdScore: row.pass_threshold_score,
      totalQuestions: baseQuestions.length,
      passages: parsedContent.passages || [],
      questions: baseQuestions,
      poolSize: fullPool.length
    };

    res.json({
      package: fullPackage,
      ...fullPackage
    });
  } catch (error: any) {
    console.error(`Error fetching exam package ${packageId}:`, error);
    res.status(500).json({ error: `Internal server error fetching package '${packageId}'` });
  }
});

/**
 * POST /api/exams/submit
 * Records a full exam attempt, evaluates canonically by q.id FIRST (legacy numeric fallback preserved).
 * When a randomized subset is submitted (`seed` or `questionIds` or answers keyed by pool IDs),
 * grades accurately against the full question pool.
 */
examsRouter.post('/submit', (req: Request, res: Response) => {
  const {
    packageId,
    userId = 'user_001',
    answers = {},
    timeSpentSeconds = 0,
    seed,
    questionIds
  } = req.body;

  if (!packageId || typeof packageId !== 'string') {
    res.status(400).json({ error: 'packageId is required and must be a valid string.' });
    return;
  }

  try {
    const row = db.prepare(`
      SELECT 
        id, level_code, pack_number, title_en, title_id,
        thematic_focus_en, thematic_focus_id, difficulty_tier,
        total_duration_minutes, pass_threshold_score, total_questions,
        package_data_json
      FROM exam_packages
      WHERE id = ?
    `).get(packageId) as ExamPackageRow | undefined;

    if (!row) {
      res.status(404).json({ error: `Exam package '${packageId}' not found.` });
      return;
    }

    const packageContent: ExamPackageContent = JSON.parse(row.package_data_json);
    const isJLPT = row.level_code.startsWith('jlpt_') || packageId.startsWith('jlpt_');
    const isGT = row.level_code.includes('general');
    const fullPool = getFullPoolForPackage(row.level_code);
    const fullPoolById = new Map(fullPool.map(q => [q.id, q]));

    // Build scoring question set:
    // 1. Explicit questionIds list -> resolve from full pool
    // 2. Seed without explicit questionIds -> reassemble deterministically matching GET behavior
    // 3. Answer keys referencing IDs outside base pack -> resolve matching questions from full pool
    // 4. Default -> stored package questions
    let scoringQuestions = packageContent.questions;
    const answerKeys = Object.keys(answers || {});
    const baseIdSet = new Set(packageContent.questions.map(q => q.id));
    const hasForeignPoolId = answerKeys.some(k => !baseIdSet.has(k) && fullPoolById.has(k));

    if (Array.isArray(questionIds) && questionIds.length > 0) {
      const resolved = questionIds
        .map((id: string) => fullPoolById.get(id))
        .filter((q): q is ExamQuestionItem => Boolean(q));
      if (resolved.length > 0) {
        scoringQuestions = resolved;
      }
    } else if (seed && (isJLPT || isGT || hasForeignPoolId)) {
      const assembled = assembleRandomizedExam(fullPool as any, {
        seed: String(seed),
        drawCount: packageContent.questions.length,
        sectionDrawCounts: isGT ? { 1: 4, 2: 4, 3: 4 } : undefined,
        shuffleOptions: true,
        preserveSectionOrder: isJLPT || isGT ? true : false
      });
      scoringQuestions = assembled.questions as unknown as ExamQuestionItem[];
    } else if (hasForeignPoolId) {
      const matched = answerKeys
        .map(k => fullPoolById.get(k))
        .filter((q): q is ExamQuestionItem => Boolean(q));
      if (matched.length > 0) {
        scoringQuestions = matched;
      }
    }

    const scoringPkg: ExamPackageContent = {
      ...packageContent,
      totalQuestions: scoringQuestions.length,
      questions: scoringQuestions
    };

    if (isJLPT) {
      const jlptResult = evaluateJLPTSubmission(
        scoringPkg,
        answers,
        Number(timeSpentSeconds) || 0,
        userId,
        { allowBareNumericIndex: !seed }
      );

      db.prepare(`
        INSERT INTO user_exam_attempts (
          id, user_id, package_id, level_code, pack_number,
          raw_score, total_questions, scaled_score, passed,
          sectional_breakdown, time_spent_seconds, seed_used, completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).run(
        jlptResult.attemptId,
        userId,
        packageId,
        jlptResult.levelCode,
        packageContent.packNumber || row.pack_number || 1,
        jlptResult.rawScore,
        jlptResult.totalQuestions,
        jlptResult.scaledScore,
        jlptResult.overallPassed ? 1 : 0,
        JSON.stringify(jlptResult.sectionalScores),
        Number(timeSpentSeconds) || 0,
        seed ? String(seed) : null
      );

      res.json(jlptResult);
      return;
    }

    const evaluation = evaluateMockSubmission(
      scoringPkg,
      answers,
      Number(timeSpentSeconds) || 0,
      userId
    );

    db.prepare(`
      INSERT INTO user_exam_attempts (
        id, user_id, package_id, level_code, pack_number,
        raw_score, total_questions, scaled_score, passed,
        sectional_breakdown, time_spent_seconds, seed_used, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(
      evaluation.attemptId,
      userId,
      packageId,
      evaluation.levelCode,
      evaluation.packNumber,
      evaluation.rawScore,
      evaluation.totalQuestions,
      evaluation.scaledScore,
      evaluation.passed ? 1 : 0,
      JSON.stringify(evaluation.sectionalBreakdown),
      evaluation.timeSpentSeconds,
      seed ? String(seed) : null
    );

    res.json(evaluation);
  } catch (error: any) {
    console.error('Error evaluating exam submission:', error);
    res.status(500).json({ error: 'Internal server error evaluating exam submission' });
  }
});

/**
 * GET /api/exams/trajectory?track=:levelCode
 * Returns candidate's longitudinal attempt history, exponential recency-weighted readiness index (WRI),
 * and headroom margin over official target thresholds.
 */
examsRouter.get('/trajectory', (req: Request, res: Response) => {
  const trackQuery = (req.query.track || req.query.level || req.query.levelCode) as string | undefined;
  const userId = (req.query.userId as string) || 'user_001';
  const levelCode = normalizeLevelCode(trackQuery);

  let targetScore: number | undefined = req.query.targetScore ? Number(req.query.targetScore) : undefined;
  if (targetScore === undefined) {
    const userRow = db.prepare(`SELECT active_track, target_score FROM users WHERE id = ?`).get(userId) as any;
    if (userRow && userRow.target_score && (userRow.active_track === levelCode || (levelCode.includes('ielts') && userRow.target_score <= 9.0))) {
      targetScore = userRow.target_score;
    } else if (levelCode.includes('ielts')) {
      targetScore = 7.0;
    }
  }

  try {
    const attempts = db.prepare(`
      SELECT 
        id, user_id, package_id, level_code, pack_number,
        raw_score, total_questions, scaled_score, passed,
        sectional_breakdown, time_spent_seconds, completed_at
      FROM user_exam_attempts
      WHERE user_id = ? AND level_code = ?
      ORDER BY completed_at ASC
    `).all(userId, levelCode) as UserExamAttemptRow[];

    const trajectoryResult = computeBatteryTrajectory(levelCode, attempts, targetScore);

    res.json(trajectoryResult);
  } catch (error: any) {
    console.error('Error calculating exam trajectory:', error);
    res.status(500).json({ error: 'Internal server error calculating exam trajectory' });
  }
});
