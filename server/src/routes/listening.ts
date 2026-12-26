import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { evaluateListeningPerformance } from '../algorithms/listening';
import {
  createSeededRng,
  generateSeedString,
  parseExcludeParam,
  shuffleQuestionOptions
} from '../lib/examRandomizer';
import { IeltsListeningPackage, ListeningQuestion, ListeningSection } from '../types';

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

function assembleCohesiveListeningSections(
  baseSections: ListeningSection[],
  allPackages: IeltsListeningPackage[],
  opts: {
    seed?: string;
    excludeGroupIds?: string[];
    excludeQuestionIds?: string[];
    shuffleOptions?: boolean;
  }
) {
  const seed = opts.seed !== undefined && opts.seed !== '' ? String(opts.seed) : generateSeedString();
  const rng = createSeededRng(seed);
  const shuffleOptionsFlag = opts.shuffleOptions !== false;
  const excludeGroupSet = new Set(opts.excludeGroupIds || []);
  const excludeQuestionSet = new Set(opts.excludeQuestionIds || []);

  const poolSize = allPackages.reduce(
    (sum, pkg) => sum + pkg.sections.reduce((s, sec) => s + sec.questions.length, 0),
    0
  );

  const flatQuestions: Array<ListeningQuestion & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean }> = [];
  const selectedGroupIds: string[] = [];
  const seenGroupIds = new Set<string>();
  let excludedFallbackUsed = false;

  const sections = baseSections.map(baseSec => {
    const secNum = baseSec.sectionNumber;
    const candidates = allPackages
      .map(pkg => {
        const sec = pkg.sections.find(s => s.sectionNumber === secNum);
        if (!sec || !Array.isArray(sec.questions) || sec.questions.length === 0) return null;
        const normalizedQs = sec.questions.map((q, idx) => ({
          item: {
            ...q,
            id: q.id || `${pkg.id}_q${q.questionNumber ?? idx + 1}`
          },
          originalIndex: idx
        }));
        const groupIds = Array.from(
          new Set(
            normalizedQs
              .map(entry => entry.item.groupId)
              .filter((g): g is string => typeof g === 'string' && g.trim().length > 0)
          )
        );
        const isExcluded =
          groupIds.some(g => excludeGroupSet.has(g)) ||
          normalizedQs.some(entry => excludeQuestionSet.has(entry.item.id));
        return { pkg, sec, normalizedQs, groupIds, isExcluded };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null);

    if (candidates.length === 0) {
      return {
        ...baseSec,
        sourcePackageId: undefined as string | undefined,
        audioScript: baseSec.audioScript ? baseSec.audioScript.slice() : [],
        spatialMapConfig: baseSec.spatialMapConfig,
        questions: [] as Array<ListeningQuestion & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean }>
      };
    }

    const fresh = candidates.filter(c => !c.isExcluded);
    const eligible = fresh.length > 0 ? fresh : candidates;
    if (fresh.length === 0 && candidates.some(c => c.isExcluded)) {
      excludedFallbackUsed = true;
    }

    const chosen = eligible.length === 1 ? eligible[0] : eligible[Math.floor(rng() * eligible.length)];

    // Keep sub-blocks (e.g. q1_5, q6_10) strictly contiguous in chronological audio order (Q1-Q10)
    const orderedQs = chosen.normalizedQs.slice().sort((a, b) => {
      const qDiff = (a.item.questionNumber ?? a.originalIndex) - (b.item.questionNumber ?? b.originalIndex);
      if (qDiff !== 0) return qDiff;
      const gDiff = (a.item.groupOrder ?? a.originalIndex) - (b.item.groupOrder ?? b.originalIndex);
      if (gDiff !== 0) return gDiff;
      return a.originalIndex - b.originalIndex;
    });

    const sectionQuestions = orderedQs.map(entry => {
      const q = entry.item;
      if (q.groupId && !seenGroupIds.has(q.groupId)) {
        seenGroupIds.add(q.groupId);
        selectedGroupIds.push(q.groupId);
      }
      const processed = shuffleOptionsFlag
        ? shuffleQuestionOptions(q as any, rng)
        : {
            ...q,
            options: q.options ? q.options.slice() : q.options,
            optionsShuffled: false
          };
      const hydrated = {
        ...processed,
        displayNumber: flatQuestions.length + 1
      } as ListeningQuestion & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean };
      flatQuestions.push(hydrated);
      return hydrated;
    });

    return {
      ...chosen.sec,
      sourcePackageId: chosen.pkg.id,
      audioScript: chosen.sec.audioScript ? chosen.sec.audioScript.slice() : [],
      spatialMapConfig: chosen.sec.spatialMapConfig,
      questions: sectionQuestions
    };
  });

  return {
    seed,
    poolSize,
    sections,
    questions: flatQuestions,
    selectedGroupIds,
    excludedFallbackUsed
  };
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

      const assembled = assembleCohesiveListeningSections(packageData.sections, allPackages, {
        seed: seedParam,
        excludeGroupIds,
        excludeQuestionIds,
        shuffleOptions
      });

      const enriched = {
        ...packageData,
        totalQuestions: assembled.questions.length,
        poolSize: assembled.poolSize,
        seed: assembled.seed,
        selectedGroupIds: assembled.selectedGroupIds,
        excludedFallbackUsed: assembled.excludedFallbackUsed,
        sections: assembled.sections,
        questions: assembled.questions
      };

      res.json({ package: enriched, ...enriched });
      return;
    }

    // Non-randomized request: ensure displayNumber 1..N & flat questions convenience list
    const flatQuestions: ListeningQuestion[] = [];
    const hydratedSections = packageData.sections.map(sec => ({
      ...sec,
      sourcePackageId: packageData.id,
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
