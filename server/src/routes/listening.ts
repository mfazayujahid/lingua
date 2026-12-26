import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { evaluateListeningPerformance } from '../algorithms/listening';
import { assembleRandomizedExam, parseExcludeParam } from '../lib/examRandomizer';
import { IeltsListeningPackage, ListeningQuestion } from '../types';

export const listeningRouter = Router();

function loadAllListeningPackages(): IeltsListeningPackage[] {
  const rows = db.prepare(`
    SELECT package_data_json
    FROM listening_packages
    ORDER BY id ASC
  `).all() as Array<{ package_data_json: string }>;

  const result: IeltsListeningPackage[] = [];
  for (const r of rows) {
    try {
      result.push(JSON.parse(r.package_data_json) as IeltsListeningPackage);
    } catch {
      // Skip malformed rows
    }
  }
  return result;
}

/**
 * GET /api/listening/packages
 * Returns the list of all available listening simulation packages.
 */
listeningRouter.get('/packages', (req: Request, res: Response) => {
  try {
    const rows = db.prepare(`
      SELECT id, title, description, level_code, total_duration_seconds, total_questions, package_data_json, created_at
      FROM listening_packages
      ORDER BY id ASC
    `).all() as any[];

    const packages = rows.map(r => {
      let data: Partial<IeltsListeningPackage> = {};
      try {
        data = JSON.parse(r.package_data_json);
      } catch (err) {
        console.error('Failed to parse package_data_json for listening package', r.id, err);
      }

      const actualCount = (data.sections || []).reduce(
        (sum, s) => sum + (s.questions?.length ?? 0),
        0
      );

      return {
        id: r.id,
        title: r.title,
        description: r.description,
        levelCode: r.level_code,
        totalDurationSeconds: r.total_duration_seconds,
        totalQuestions: actualCount || r.total_questions,
        createdAt: r.created_at,
        sectionCount: data.sections?.length ?? 0,
        sections: data.sections?.map(s => ({
          sectionNumber: s.sectionNumber,
          title: s.title,
          contextDescription: s.contextDescription,
          durationSeconds: s.durationSeconds,
          speakers: s.speakers,
          scriptLineCount: s.audioScript?.length ?? 0,
          questionCount: s.questions?.length ?? 0
        })) ?? []
      };
    });

    res.json({ packages });
  } catch (error: any) {
    console.error('Error fetching listening packages:', error);
    res.status(500).json({ error: 'Internal server error fetching listening packages' });
  }
});

/**
 * GET /api/listening/packages/:packageId
 * Supports optional randomization params:
 *   ?seed=<string>&excludeGroupIds=g1,g2&excludeQuestionIds=q1,q2&shuffleOptions=true|false&poolScope=pack|all
 */
listeningRouter.get('/packages/:packageId', (req: Request, res: Response) => {
  const { packageId } = req.params;
  const seedParam = req.query.seed as string | undefined;
  const excludeGroupIds = parseExcludeParam(req.query.excludeGroupIds);
  const excludeQuestionIds = parseExcludeParam(req.query.excludeQuestionIds);
  const shuffleOptions = req.query.shuffleOptions !== 'false';
  const poolScope = String(req.query.poolScope || '').toLowerCase();
  const randomizeFlag =
    req.query.randomize === 'true' ||
    Boolean(seedParam) ||
    excludeGroupIds.length > 0 ||
    excludeQuestionIds.length > 0;

  try {
    const row = db.prepare(`
      SELECT id, title, description, level_code, total_duration_seconds, total_questions, package_data_json, created_at
      FROM listening_packages
      WHERE id = ?
    `).get(packageId) as any;

    if (!row) {
      res.status(404).json({ error: `Listening package '${packageId}' not found.` });
      return;
    }

    const packageData = JSON.parse(row.package_data_json) as IeltsListeningPackage;

    if (randomizeFlag) {
      const useAllSets = poolScope === 'all' || excludeGroupIds.length > 0;
      const allPackages = useAllSets ? loadAllListeningPackages() : [packageData];
      const poolQuestions: ListeningQuestion[] = [];
      for (const p of allPackages) {
        for (const s of p.sections) {
          for (const q of s.questions) {
            poolQuestions.push({
              ...q,
              id: q.id || `${p.id}_q${q.questionNumber}`
            });
          }
        }
      }

      const assembled = assembleRandomizedExam(poolQuestions as any, {
        seed: seedParam,
        excludeGroupIds,
        excludeQuestionIds,
        sectionDrawCounts: useAllSets ? { 1: 10, 2: 10, 3: 10, 4: 10 } : undefined,
        shuffleOptions,
        preserveSectionOrder: true
      });

      const assembledQs = assembled.questions as unknown as ListeningQuestion[];
      const sectionsWithRandomized = packageData.sections.map(sec => {
        const secQs = assembledQs.filter(q => q.sectionNumber === sec.sectionNumber);
        // Attach the script belonging to the package whose group appears in this section
        let matchedScript = sec.audioScript;
        if (useAllSets && secQs.length > 0) {
          const firstId = secQs[0].id || '';
          const srcPkg = allPackages.find(p =>
            p.sections.some(ps => ps.questions.some(pq => pq.id === firstId))
          );
          const srcSec = srcPkg?.sections.find(ps => ps.sectionNumber === sec.sectionNumber);
          if (srcSec?.audioScript) matchedScript = srcSec.audioScript;
        }
        return {
          ...sec,
          audioScript: matchedScript,
          questions: secQs
        };
      });

      const enriched = {
        ...packageData,
        totalQuestions: assembledQs.length,
        poolSize: poolQuestions.length,
        seed: assembled.seed,
        selectedGroupIds: assembled.selectedGroupIds,
        excludedFallbackUsed: assembled.excludedFallbackUsed,
        sections: sectionsWithRandomized,
        questions: assembledQs
      };

      res.json({ package: enriched, ...enriched });
      return;
    }

    // Non-randomized request: ensure displayNumber 1..N & flat questions convenience list
    const flatQuestions: ListeningQuestion[] = [];
    const hydratedSections = packageData.sections.map(sec => ({
      ...sec,
      questions: sec.questions.map(q => {
        const hydrated: ListeningQuestion = {
          ...q,
          id: q.id || `${packageData.id}_q${q.questionNumber}`,
          displayNumber: flatQuestions.length + 1
        };
        flatQuestions.push(hydrated);
        return hydrated;
      })
    }));

    const enriched = {
      ...packageData,
      totalQuestions: flatQuestions.length,
      sections: hydratedSections,
      questions: flatQuestions
    };

    res.json({ package: enriched, ...enriched });
  } catch (error: any) {
    console.error(`Error fetching listening package ${packageId}:`, error);
    res.status(500).json({ error: `Internal server error fetching listening package '${packageId}'` });
  }
});

/**
 * POST /api/listening/evaluate
 * Evaluates candidate responses canonically by q.id FIRST (numeric fallback for legacy).
 * Supports randomized subsets across Set A + Set B by looking up submitted question IDs from the DB pool.
 */
listeningRouter.post('/evaluate', (req: Request, res: Response) => {
  let { packageId } = req.body;
  if (!packageId) packageId = 'pkg_listening_01';
  const {
    answers = {},
    timeSpentSeconds = 0,
    mode = 'strict',
    userId = 'user_001',
    seed,
    questionIds
  } = req.body;

  if (!packageId || typeof packageId !== 'string') {
    res.status(400).json({ error: 'packageId is required and must be a valid string.' });
    return;
  }

  try {
    const row = db.prepare(`
      SELECT id, title, description, level_code, package_data_json
      FROM listening_packages
      WHERE id = ?
    `).get(packageId) as any;

    if (!row) {
      res.status(404).json({ error: `Listening package '${packageId}' not found.` });
      return;
    }

    const pkg = JSON.parse(row.package_data_json) as IeltsListeningPackage;

    // Resolve foreign question IDs across all listening packages if randomized subset submitted
    const baseIds = new Set(
      pkg.sections.flatMap(s => s.questions.map(q => q.id || `${pkg.id}_q${q.questionNumber}`))
    );
    const answerKeys = Object.keys(answers || {});
    const needsPoolLookup =
      Array.isArray(questionIds) && questionIds.length > 0
        ? true
        : answerKeys.some(k => !baseIds.has(k) && /^lsn_[a-z]_q\d+$/.test(k));

    let evalPkg = pkg;
    if (needsPoolLookup) {
      const allPkgs = loadAllListeningPackages();
      const qMap = new Map<string, ListeningQuestion>();
      for (const p of allPkgs) {
        for (const s of p.sections) {
          for (const q of s.questions) {
            const qid = q.id || `${p.id}_q${q.questionNumber}`;
            qMap.set(qid, { ...q, id: qid });
          }
        }
      }
      const targetIds = Array.isArray(questionIds) && questionIds.length > 0
        ? questionIds
        : answerKeys.filter(k => qMap.has(k));
      const matchedQs = targetIds
        .map((id: string) => qMap.get(id))
        .filter((q): q is ListeningQuestion => Boolean(q));

      if (matchedQs.length > 0) {
        evalPkg = {
          ...pkg,
          totalQuestions: matchedQs.length,
          sections: [1, 2, 3, 4].map(secNum => {
            const baseSec = pkg.sections.find(s => s.sectionNumber === secNum) || pkg.sections[0];
            return {
              ...baseSec,
              sectionNumber: secNum,
              questions: matchedQs.filter(q => q.sectionNumber === secNum)
            };
          })
        };
      }
    }

    const evaluation = evaluateListeningPerformance(evalPkg, answers);

    const sessionId = `lsn_session_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    try {
      db.prepare(`
        INSERT INTO listening_sessions (
          id, package_id, user_id, raw_score, overall_band, sectional_scores_json, evaluation_json, seed_used
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        sessionId,
        packageId,
        userId,
        evaluation.rawScore,
        evaluation.overallBand,
        JSON.stringify(evaluation.sectionalScores),
        JSON.stringify(evaluation),
        seed ? String(seed) : null
      );
    } catch (dbErr) {
      console.warn('Warning: Could not persist listening session to database:', dbErr);
    }

    res.json({
      sessionId,
      packageId,
      userId,
      mode,
      timeSpentSeconds,
      seed: seed || null,
      evaluation
    });
  } catch (error: any) {
    console.error('Error evaluating listening performance:', error);
    res.status(500).json({ error: 'Internal server error evaluating listening performance' });
  }
});

/**
 * GET /api/listening/sessions
 * Returns user's past listening evaluation history.
 */
listeningRouter.get('/sessions', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || 'user_001';

  try {
    const rows = db.prepare(`
      SELECT s.*, p.title as package_title
      FROM listening_sessions s
      LEFT JOIN listening_packages p ON s.package_id = p.id
      WHERE s.user_id = ?
      ORDER BY s.created_at DESC
      LIMIT 20
    `).all(userId) as any[];

    const sessions = rows.map(r => {
      let evaluation = null;
      let sectionalScores = null;
      try {
        evaluation = JSON.parse(r.evaluation_json);
      } catch (e) {}
      try {
        sectionalScores = JSON.parse(r.sectional_scores_json);
      } catch (e) {}

      return {
        id: r.id,
        packageId: r.package_id,
        packageTitle: r.package_title,
        userId: r.user_id,
        rawScore: r.raw_score,
        overallBand: r.overall_band,
        sectionalScores,
        evaluation,
        seedUsed: r.seed_used || null,
        createdAt: r.created_at
      };
    });

    res.json({ sessions });
  } catch (error: any) {
    console.error('Error fetching listening sessions:', error);
    res.status(500).json({ error: 'Internal server error fetching listening sessions' });
  }
});
