// Comprehensive Phase 1 Verification Suite: Expansion, Grouping, Randomization, Anti-Repeat & Canonical Scoring
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Database = require('./server/node_modules/better-sqlite3');

const DB_PATH = path.join(__dirname, 'server', 'lingua_mastery.db');
const db = new Database(DB_PATH);

const { assembleRandomizedExam, stripOptionPrefix } = require('./server/dist/server/src/lib/examRandomizer.js');
const { getJLPTQuestionPool, getAllJLPTQuestions, JLPT_LEVEL_SPECS } = require('./server/dist/server/src/data/jlptMockBank.js');
const { IELTS_ACADEMIC_QUESTION_POOL, IELTS_ACADEMIC_PACKS_SEED } = require('./server/dist/server/src/db/seeds/ieltsAcademicMockSeeds.js');
const { IELTS_GENERAL_QUESTION_POOL, IELTS_GENERAL_PACKS_SEED } = require('./server/dist/server/src/db/seeds/ieltsGeneralMockSeeds.js');
const { LISTENING_PACKAGES_SEED, ALL_LISTENING_QUESTIONS } = require('./server/dist/server/src/db/seeds/listeningSeeds.js');
const { evaluateMockSubmission } = require('./server/dist/server/src/algorithms/multiMock.js');
const { evaluateJLPTSubmission } = require('./server/dist/server/src/lib/jlptScorer.js');
const { evaluateListeningPerformance } = require('./server/dist/server/src/algorithms/listening.js');

let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    console.log(`[PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    failed++;
    process.exitCode = 1;
  }
}

function normStem(str) {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function assertGroupContiguityAndOrder(questions, label) {
  const seenGroups = new Map();
  let prevGroup = null;
  const closedGroups = new Set();

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    assert.strictEqual(q.displayNumber, i + 1, `${label}: displayNumber mismatch at index ${i}`);
    const g = q.groupId || null;
    if (g !== prevGroup) {
      if (prevGroup !== null) closedGroups.add(prevGroup);
      if (g !== null) {
        assert(!closedGroups.has(g), `${label}: groupId '${g}' is NOT contiguous (split at index ${i})`);
      }
      prevGroup = g;
    }
    if (g !== null) {
      const ord = typeof q.groupOrder === 'number' ? q.groupOrder : q.questionNumber || i;
      if (seenGroups.has(g)) {
        const prevOrd = seenGroups.get(g);
        assert(ord >= prevOrd, `${label}: groupId '${g}' out of order (${prevOrd} -> ${ord})`);
      }
      seenGroups.set(g, ord);
    }
  }
}

function assertNoDuplicateStems(items, label) {
  const seen = new Map();
  const dupes = [];
  for (const it of items) {
    const stem = normStem(it.prompt);
    if (seen.has(stem)) {
      dupes.push(`${seen.get(stem)} === ${it.id}: "${stem.slice(0, 60)}"`);
    } else {
      seen.set(stem, it.id);
    }
  }
  assert.strictEqual(dupes.length, 0, `${label}: found ${dupes.length} duplicate stems:\n  ${dupes.slice(0, 5).join('\n  ')}`);
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

async function main() {
  console.log('=== PHASE 1 RANDOMIZATION, EXPANSION & SCORING VERIFICATION ===\n');

  // 1. Byte-for-byte mirror verification
  await check('Mirrors: server/client examRandomizer.ts and jlptMockBank.ts are byte-for-byte identical', () => {
    assert.strictEqual(
      sha256('server/src/lib/examRandomizer.ts'),
      sha256('client/src/lib/examRandomizer.ts'),
      'examRandomizer.ts diverged!'
    );
    assert.strictEqual(
      sha256('server/src/data/jlptMockBank.ts'),
      sha256('client/src/data/jlptMockBank.ts'),
      'jlptMockBank.ts diverged!'
    );
  });

  // 2. Exact unique bank counts & zero duplicates
  await check('Unique counts & zero duplicate stems: JLPT N5-N1 (36/24/18/21/18 = 117)', () => {
    const expected = { n5: 36, n4: 24, n3: 18, n2: 21, n1: 18 };
    for (const [tier, count] of Object.entries(expected)) {
      const pool = getJLPTQuestionPool(tier);
      assert.strictEqual(pool.length, count, `JLPT ${tier} expected ${count}, got ${pool.length}`);
      assertNoDuplicateStems(pool, `JLPT ${tier}`);
    }
    const all = getAllJLPTQuestions();
    assert.strictEqual(all.length, 117);
    assertNoDuplicateStems(all, 'JLPT ALL');
  });

  await check('Unique counts & zero duplicate stems: IELTS Academic (15 passages, 136 Qs)', () => {
    assert.strictEqual(IELTS_ACADEMIC_QUESTION_POOL.length, 136);
    assertNoDuplicateStems(IELTS_ACADEMIC_QUESTION_POOL, 'IELTS Academic');
    assert.strictEqual(
      new Set(IELTS_ACADEMIC_PACKS_SEED.flatMap(p => p.passages.map(pas => pas.text))).size,
      15
    );
  });

  await check('Unique counts & zero duplicate stems: IELTS General (9 passages, 36 Qs)', () => {
    assert.strictEqual(IELTS_GENERAL_QUESTION_POOL.length, 36);
    assertNoDuplicateStems(IELTS_GENERAL_QUESTION_POOL, 'IELTS General');
    assert.strictEqual(
      new Set(IELTS_GENERAL_PACKS_SEED.slice(0, 3).flatMap(p => p.passages.map(pas => pas.text))).size,
      9
    );
  });

  await check('Unique counts & zero duplicate stems: IELTS Listening (Set A 40 + Set B 40 = 80 Qs, zero .opus)', () => {
    assert.strictEqual(LISTENING_PACKAGES_SEED.length, 2);
    assert.strictEqual(ALL_LISTENING_QUESTIONS.length, 80);
    assertNoDuplicateStems(ALL_LISTENING_QUESTIONS, 'IELTS Listening');
    const setAScriptLines = LISTENING_PACKAGES_SEED[0].sections.reduce((s, sec) => s + (sec.audioScript || []).length, 0);
    const setBScriptLines = LISTENING_PACKAGES_SEED[1].sections.reduce((s, sec) => s + (sec.audioScript || []).length, 0);
    assert.strictEqual(setAScriptLines, 73, `Expected 73 Set A script lines, got ${setAScriptLines}`);
    assert(setBScriptLines >= 60, `Expected >=60 Set B script lines, got ${setBScriptLines}`);
    for (const pkg of LISTENING_PACKAGES_SEED) {
      for (const sec of pkg.sections) {
        assert(!String(sec.audioUrl || '').includes('.opus'), `Unexpected .opus URL in ${pkg.id} S${sec.sectionNumber}`);
      }
    }
  });

  // 3. Database integrity & Bug 1 / Bug 2 checks
  await check('SQLite DB: EVERY exam_packages row has total_questions === actualCount and Bug 1 fields preserved', () => {
    const rows = db.prepare('SELECT id, level_code, total_questions, package_data_json FROM exam_packages').all();
    assert.strictEqual(rows.length, 35, `Expected 35 exam_packages, got ${rows.length}`);

    let jlptAudioCount = 0;
    let jlptTrapCount = 0;
    let gtCountChecked = 0;

    for (const row of rows) {
      const data = JSON.parse(row.package_data_json);
      assert.strictEqual(row.total_questions, data.questions.length, `${row.id}: DB total_questions (${row.total_questions}) !== actual (${data.questions.length})`);
      assert.strictEqual(data.totalQuestions, data.questions.length, `${row.id}: JSON totalQuestions !== actual`);

      if (row.level_code.startsWith('jlpt_')) {
        for (const q of data.questions) {
          if (q.itemType === 'chokai_audio') {
            assert(q.audioScriptJp && q.audioScriptJp.length > 10, `${row.id} ${q.id}: missing audioScriptJp in DB`);
            assert(q.audioSpeakers && q.audioSpeakers.length > 0, `${row.id} ${q.id}: missing audioSpeakers in DB`);
            assert(typeof q.audioDurationSec === 'number' && q.audioDurationSec > 0, `${row.id} ${q.id}: missing audioDurationSec in DB`);
            jlptAudioCount++;
          }
          if (q.trapNoteId || q.trapType) jlptTrapCount++;
        }
      }
      if (row.level_code === 'ielts_general') {
        assert.strictEqual(row.total_questions, 12, `${row.id}: expected 12 GT Qs, got ${row.total_questions}`);
        gtCountChecked++;
      }
    }
    assert(jlptAudioCount >= 20, `Expected >=20 persisted chokai_audio rows, got ${jlptAudioCount}`);
    assert(jlptTrapCount >= 3, `Expected >=3 persisted trapNote/trapType rows, got ${jlptTrapCount}`);
    assert.strictEqual(gtCountChecked, 5);

    const listenRows = db.prepare('SELECT id, total_questions, package_data_json FROM listening_packages').all();
    assert.strictEqual(listenRows.length, 2);
    for (const r of listenRows) {
      const d = JSON.parse(r.package_data_json);
      const qCount = d.sections.reduce((s, sec) => s + sec.questions.length, 0);
      assert.strictEqual(r.total_questions, qCount, `${r.id}: listening total_questions mismatch`);
      for (const sec of d.sections) {
        assert(Array.isArray(sec.audioScript) && sec.audioScript.length > 5, `${r.id} S${sec.sectionNumber}: missing inline audioScript`);
      }
    }
  });

  // 4. Determinism, different seeds, contiguity, option shuffling safety
  await check('Randomizer: determinism, different seeds, group contiguity & safe option shuffle', () => {
    const n5Pool = getJLPTQuestionPool('n5');
    const runA1 = assembleRandomizedExam(n5Pool, { seed: 'alpha-1', drawCount: 12, preserveSectionOrder: true });
    const runA2 = assembleRandomizedExam(n5Pool, { seed: 'alpha-1', drawCount: 12, preserveSectionOrder: true });
    const runB = assembleRandomizedExam(n5Pool, { seed: 'beta-2', drawCount: 12, preserveSectionOrder: true });

    assert.deepStrictEqual(runA1.questions.map(q => q.id), runA2.questions.map(q => q.id));
    assert.deepStrictEqual(runA1.questions.map(q => q.options), runA2.questions.map(q => q.options));
    assert.notDeepStrictEqual(runA1.questions.map(q => q.id), runB.questions.map(q => q.id));

    assertGroupContiguityAndOrder(runA1.questions, 'N5 alpha-1');
    assertGroupContiguityAndOrder(runB.questions, 'N5 beta-2');

    // Verify star_sentence options are NEVER shuffled
    for (const q of [...runA1.questions, ...runB.questions]) {
      if (q.itemType === 'star_sentence') {
        assert.strictEqual(q.optionsShuffled, false, `star_sentence ${q.id} options must NOT be shuffled!`);
      }
    }

    // Verify TFNG/matching_headings/sentence_completion options NOT shuffled on Academic
    const acRun = assembleRandomizedExam(IELTS_ACADEMIC_QUESTION_POOL, { seed: 'ac-seed-99', drawCount: 40 });
    assertGroupContiguityAndOrder(acRun.questions, 'IELTS Academic ac-seed-99');
    for (const q of acRun.questions) {
      if (['tfng', 'matching_headings', 'sentence_completion'].includes(q.itemType)) {
        assert.strictEqual(q.optionsShuffled, false, `${q.itemType} ${q.id} options must NOT be shuffled!`);
      }
    }
    // Check MCQ options actually shuffled at least once across seeds
    let optionOrderDiff = false;
    for (const q of runA1.questions) {
      if (q.optionsShuffled) {
        const orig = n5Pool.find(p => p.id === q.id);
        if (orig && JSON.stringify(orig.options) !== JSON.stringify(q.options)) {
          optionOrderDiff = true;
          break;
        }
      }
    }
    assert(optionOrderDiff, 'Expected at least one shuffled MCQ to change option order');
  });

  // 5. Anti-repeat excludeGroupIds
  await check('Randomizer: anti-repeat prefers non-excluded groups first', () => {
    const gtPool = IELTS_GENERAL_QUESTION_POOL;
    const excluded = ['gt_s1_a_grp', 'gt_s2_a_grp', 'gt_s3_a_grp'];
    const draw = assembleRandomizedExam(gtPool, {
      seed: 'gt-fresh-test',
      excludeGroupIds: excluded,
      sectionDrawCounts: { 1: 4, 2: 4, 3: 4 },
      preserveSectionOrder: true
    });
    assert.strictEqual(draw.excludedFallbackUsed, false);
    assert.strictEqual(draw.questions.length, 12);
    for (const g of excluded) {
      assert(!draw.selectedGroupIds.includes(g), `Excluded group ${g} was returned despite fresh groups available`);
    }
    assertGroupContiguityAndOrder(draw.questions, 'GT anti-repeat');
  });

  // 6. Bug 3: ID-based scoring on shuffled exams + legacy numeric fallback
  await check('Scorers: shuffled JLPT, IELTS Academic, and Listening grade identically via answers[q.id] & canonical text', () => {
    // 6a. JLPT N5 shuffled
    const n5Pool = getJLPTQuestionPool('n5');
    const n5Shuffled = assembleRandomizedExam(n5Pool, { seed: 'score-jlpt-77', drawCount: 12, preserveSectionOrder: true, shuffleOptions: true });
    const jlptIdAnswers = {};
    const jlptWrongFirstBubble = {};
    for (const q of n5Shuffled.questions) {
      jlptIdAnswers[q.id] = String(q.correctAnswer);
      // Pick wrong option that happens to start with "1: " on shuffled MCQ to prove positional index bug is DEAD
      const wrongOpt = q.options.find(o => stripOptionPrefix(o) !== stripOptionPrefix(String(q.canonicalAnswer || q.correctAnswer)));
      jlptWrongFirstBubble[q.id] = wrongOpt ? `1: ${stripOptionPrefix(wrongOpt)}` : '';
    }
    const resCorrect = evaluateJLPTSubmission({ id: 'jlpt_n5_mock_pack_01', levelCode: 'jlpt_n5', packNumber: 1, passThresholdScore: 80, questions: n5Shuffled.questions }, jlptIdAnswers, 600, 'user_test');
    assert.strictEqual(resCorrect.rawScore, n5Shuffled.questions.length, `Expected perfect JLPT score, got ${resCorrect.rawScore}/${n5Shuffled.questions.length}`);

    const resWrong = evaluateJLPTSubmission({ id: 'jlpt_n5_mock_pack_01', levelCode: 'jlpt_n5', packNumber: 1, passThresholdScore: 80, questions: n5Shuffled.questions }, jlptWrongFirstBubble, 600, 'user_test');
    assert.strictEqual(resWrong.rawScore, 0, `Positional prefix bug detected! Expected 0 on wrong text prefixed with '1: ', got ${resWrong.rawScore}`);

    // Legacy numeric fallback (unshuffled)
    const legacyAnswers = {};
    const baseN5 = n5Pool.slice(0, 12).map((q, idx) => ({ ...q, questionNumber: idx + 1 }));
    baseN5.forEach(q => { legacyAnswers[q.questionNumber] = String(q.correctAnswer); });
    const resLegacy = evaluateJLPTSubmission({ id: 'jlpt_n5_mock_pack_01', levelCode: 'jlpt_n5', packNumber: 1, passThresholdScore: 80, questions: baseN5 }, legacyAnswers, 600, 'user_test', { allowBareNumericIndex: true });
    assert.strictEqual(resLegacy.rawScore, 12);

    // 6b. IELTS Academic shuffled
    const acPkg = IELTS_ACADEMIC_PACKS_SEED[1]; // Pack 2 (24 unique Qs)
    const acShuffled = assembleRandomizedExam(acPkg.questions, { seed: 'score-ac-55', shuffleOptions: true });
    const acAnswers = {};
    acShuffled.questions.forEach(q => { acAnswers[q.id] = String(q.canonicalAnswer || q.correctAnswer); });
    const acEval = evaluateMockSubmission({ ...acPkg, totalQuestions: acShuffled.questions.length, questions: acShuffled.questions }, acAnswers, 900, 'user_test');
    assert.strictEqual(acEval.rawScore, acShuffled.questions.length);

    // 6c. Listening Set B shuffled via answers[q.id]
    const lsB = LISTENING_PACKAGES_SEED[1];
    const lsFlat = lsB.sections.flatMap(s => s.questions);
    const lsShuffled = assembleRandomizedExam(lsFlat, { seed: 'score-ls-33', preserveSectionOrder: true, shuffleOptions: true });
    const lsAnswers = {};
    lsShuffled.questions.forEach(q => { lsAnswers[q.id] = String(q.canonicalAnswer || q.correctAnswer); });
    const lsEvalPkg = {
      ...lsB,
      sections: [1, 2, 3, 4].map(n => ({ ...lsB.sections[n - 1], questions: lsShuffled.questions.filter(q => q.sectionNumber === n) }))
    };
    const lsEval = evaluateListeningPerformance(lsEvalPkg, lsAnswers);
    assert.strictEqual(lsEval.rawScore, 40, `Expected 40/40 on shuffled Listening Set B, got ${lsEval.rawScore}`);
  });

  // 7. Live HTTP smoke test against Express server
  process.env.PORT = '5017';
  const { server } = require('./server/dist/index.js');
  await new Promise(r => setTimeout(r, 900));

  try {
    await check('HTTP Live: GET /api/exams/packages/jlpt_n5_mock_pack_01 with seed & excludeGroupIds', async () => {
      const r1 = await fetch('http://localhost:5017/api/exams/packages/jlpt_n5_mock_pack_01?seed=http-s1&excludeGroupIds=n5_dokkai_g1,n5_chokai_g1');
      assert.strictEqual(r1.status, 200);
      const d1 = await r1.json();
      assert.strictEqual(d1.seed, 'http-s1');
      assert.strictEqual(d1.poolSize, 36);
      assert.strictEqual(d1.totalQuestions, d1.questions.length);
      assert(!d1.selectedGroupIds.includes('n5_dokkai_g1'));
      assert(!d1.selectedGroupIds.includes('n5_chokai_g1'));
      assertGroupContiguityAndOrder(d1.questions, 'HTTP JLPT N5');

      const r2 = await fetch('http://localhost:5017/api/exams/packages/jlpt_n5_mock_pack_01?seed=http-s1&excludeGroupIds=n5_dokkai_g1,n5_chokai_g1');
      const d2 = await r2.json();
      assert.deepStrictEqual(d1.questions.map(q => q.id), d2.questions.map(q => q.id));

      // Submit shuffled answers via q.id!
      const ans = {};
      d1.questions.forEach(q => { ans[q.id] = String(q.correctAnswer); });
      const subRes = await fetch('http://localhost:5017/api/exams/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: 'jlpt_n5_mock_pack_01',
          userId: 'user_002',
          seed: d1.seed,
          questionIds: d1.questions.map(q => q.id),
          answers: ans,
          timeSpentSeconds: 420
        })
      });
      assert.strictEqual(subRes.status, 200);
      const subData = await subRes.json();
      assert.strictEqual(subData.rawScore, d1.questions.length, `HTTP JLPT submit expected ${d1.questions.length}, got ${subData.rawScore}`);
    });

    await check('HTTP Live: GET /api/exams/packages/ielts_gen_mock_01 returns honest totalQuestions === 12', async () => {
      const r = await fetch('http://localhost:5017/api/exams/packages/ielts_gen_mock_01?seed=gt-live-1&excludeGroupIds=gt_s1_a_grp');
      assert.strictEqual(r.status, 200);
      const d = await r.json();
      assert.strictEqual(d.totalQuestions, 12);
      assert.strictEqual(d.questions.length, 12);
      assert.strictEqual(d.poolSize, 36);
      assert(!d.selectedGroupIds.includes('gt_s1_a_grp'));
      assertGroupContiguityAndOrder(d.questions, 'HTTP IELTS GT');
    });

    await check('HTTP Live: GET /api/listening/packages/pkg_listening_01 & /evaluate with shuffled Set A+B', async () => {
      const lr = await fetch('http://localhost:5017/api/listening/packages/pkg_listening_01?seed=lsn-live-1&excludeGroupIds=s1_setA_q1_5,s2_setA_q11_15,s3_setA_q21_25,s4_setA_q31_35');
      assert.strictEqual(lr.status, 200);
      const ld = await lr.json();
      assert.strictEqual(ld.totalQuestions, 40);
      assert.strictEqual(ld.poolSize, 80);
      assertGroupContiguityAndOrder(ld.questions, 'HTTP Listening');
      assert(ld.sections.every(s => Array.isArray(s.audioScript) && s.audioScript.length > 5), 'Missing inline audioScript in HTTP response');

      const ans = {};
      ld.questions.forEach(q => { ans[q.id] = String(q.canonicalAnswer || q.correctAnswer); });
      const evalRes = await fetch('http://localhost:5017/api/listening/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: 'pkg_listening_01',
          userId: 'user_002',
          seed: ld.seed,
          questionIds: ld.questions.map(q => q.id),
          answers: ans
        })
      });
      assert.strictEqual(evalRes.status, 200);
      const evalData = await evalRes.json();
      assert.strictEqual(evalData.evaluation.rawScore, 40, `Expected 40/40 live listening eval, got ${evalData.evaluation.rawScore}`);
    });

    await check('HTTP Live (P1): 10 seeds poolScope=all guarantee cohesive per-section set, matching audioScript/spatialMapConfig/sourcePackageId, and Set A+B coverage', async () => {
      const seeds = [
        'cohesive-01', 'cohesive-02', 'cohesive-03', 'cohesive-04', 'cohesive-05',
        'cohesive-06', 'cohesive-07', 'cohesive-08', 'cohesive-09', 'cohesive-10'
      ];
      const pkgMap = new Map(LISTENING_PACKAGES_SEED.map(p => [p.id, p]));
      let sawSetA = 0;
      let sawSetB = 0;
      const comboSignatures = new Set();

      for (const seed of seeds) {
        const res = await fetch(`http://localhost:5017/api/listening/packages/pkg_listening_01?seed=${encodeURIComponent(seed)}&poolScope=all`);
        assert.strictEqual(res.status, 200, `seed ${seed}: HTTP ${res.status}`);
        const data = await res.json();
        assert.strictEqual(data.totalQuestions, 40, `seed ${seed}: expected 40 totalQuestions`);
        assert.strictEqual(data.poolSize, 80, `seed ${seed}: expected poolSize 80`);
        assert.strictEqual(data.sections.length, 4, `seed ${seed}: expected 4 sections`);
        assertGroupContiguityAndOrder(data.questions, `P1 Listening ${seed}`);

        const sigParts = [];
        for (let secNum = 1; secNum <= 4; secNum++) {
          const sec = data.sections.find(s => s.sectionNumber === secNum);
          assert(sec, `seed ${seed}: missing section ${secNum}`);
          assert.strictEqual(sec.questions.length, 10, `seed ${seed} S${secNum}: expected 10 questions`);

          const allA = sec.questions.every(q => String(q.id || '').startsWith('lsn_a_'));
          const allB = sec.questions.every(q => String(q.id || '').startsWith('lsn_b_'));
          assert(allA || allB, `seed ${seed} S${secNum}: mixed sets detected! IDs=${sec.questions.map(q => q.id).join(',')}`);

          const expectedPkgId = allA ? 'pkg_listening_01' : 'pkg_listening_02';
          if (allA) sawSetA++;
          if (allB) sawSetB++;
          sigParts.push(allA ? 'A' : 'B');

          assert.strictEqual(sec.sourcePackageId, expectedPkgId, `seed ${seed} S${secNum}: sourcePackageId mismatch (${sec.sourcePackageId} !== ${expectedPkgId})`);

          const expectedQNums = sec.questions.map(q => q.questionNumber);
          const sortedQNums = [...expectedQNums].sort((a, b) => a - b);
          assert.deepStrictEqual(expectedQNums, sortedQNums, `seed ${seed} S${secNum}: questions not in chronological Q order`);

          const srcPkg = pkgMap.get(expectedPkgId);
          const srcSec = srcPkg.sections.find(s => s.sectionNumber === secNum);
          assert(Array.isArray(sec.audioScript) && sec.audioScript.length > 0, `seed ${seed} S${secNum}: empty audioScript`);
          assert.deepStrictEqual(sec.audioScript, srcSec.audioScript, `seed ${seed} S${secNum}: audioScript mismatch vs ${expectedPkgId}`);
          assert.deepStrictEqual(sec.spatialMapConfig, srcSec.spatialMapConfig, `seed ${seed} S${secNum}: spatialMapConfig mismatch vs ${expectedPkgId}`);
        }
        comboSignatures.add(sigParts.join(''));
      }

      assert(sawSetA > 0, `Expected Set A to appear across 10 seeds, saw ${sawSetA}`);
      assert(sawSetB > 0, `Expected Set B to appear across 10 seeds, saw ${sawSetB}`);
      assert(comboSignatures.size >= 2, `Expected multiple distinct S1-S4 combinations across 10 seeds, got ${comboSignatures.size}`);

      // Verify determinism on same seed
      const d1 = await (await fetch('http://localhost:5017/api/listening/packages/pkg_listening_01?seed=cohesive-01&poolScope=all')).json();
      const d2 = await (await fetch('http://localhost:5017/api/listening/packages/pkg_listening_01?seed=cohesive-01&poolScope=all')).json();
      assert.deepStrictEqual(
        d1.sections.map(s => s.sourcePackageId),
        d2.sections.map(s => s.sourcePackageId),
        'Same seed must select identical section sets'
      );
      assert.deepStrictEqual(d1.questions.map(q => q.id), d2.questions.map(q => q.id));

      console.log(`   -> P1 coverage: SetA=${sawSetA}/40 sec, SetB=${sawSetB}/40 sec, unique combos=${comboSignatures.size} [${Array.from(comboSignatures).join(', ')}]`);
    });

    await check('HTTP Live (P3): /api/exams/packages drawCount validation & clamping edge cases', async () => {
      const invalidCounts = ['NaN', 'abc', 'Infinity', '-5', '0'];
      for (const bad of invalidCounts) {
        const r = await fetch(`http://localhost:5017/api/exams/packages/jlpt_n5_mock_pack_01?seed=p3-test&drawCount=${encodeURIComponent(bad)}`);
        assert.strictEqual(r.status, 200, `drawCount=${bad}: expected HTTP 200`);
        const d = await r.json();
        assert.strictEqual(d.totalQuestions, 12, `drawCount=${bad}: expected default 12 Qs, got ${d.totalQuestions}`);
        assert.strictEqual(d.questions.length, 12, `drawCount=${bad}: questions.length mismatch`);
      }

      const rHuge = await fetch('http://localhost:5017/api/exams/packages/jlpt_n5_mock_pack_01?seed=p3-huge&drawCount=999');
      assert.strictEqual(rHuge.status, 200);
      const dHuge = await rHuge.json();
      assert.strictEqual(dHuge.totalQuestions, dHuge.poolSize, `drawCount=999: expected clamped poolSize ${dHuge.poolSize}, got ${dHuge.totalQuestions}`);
      assert.strictEqual(dHuge.questions.length, 36);

      const rGtHuge = await fetch('http://localhost:5017/api/exams/packages/ielts_gen_mock_01?seed=p3-gt-huge&drawCount=999');
      assert.strictEqual(rGtHuge.status, 200);
      const dGtHuge = await rGtHuge.json();
      assert.strictEqual(dGtHuge.totalQuestions, 36, `GT drawCount=999: expected clamped 36, got ${dGtHuge.totalQuestions}`);
    });

    await check('HTTP Live: GET /api/exams/trajectory?track=ielts_academic works (fixed stray SQL paren bug)', async () => {
      const tr = await fetch('http://localhost:5017/api/exams/trajectory?track=ielts_academic&userId=user_001');
      assert.strictEqual(tr.status, 200);
      const td = await tr.json();
      assert.strictEqual(td.levelCode, 'ielts_academic');
      assert.strictEqual(td.totalCompletedPacks, 3);
    });
  } finally {
    if (server && server.close) {
      server.close();
    }
    // Clean up smoke-test attempt rows written to user_002 so DB stays clean
    db.prepare("DELETE FROM user_exam_attempts WHERE user_id = 'user_002'").run();
    db.prepare("DELETE FROM listening_sessions WHERE user_id = 'user_002'").run();
  }

  console.log(`\n=== VERIFY RANDOMIZATION SUMMARY: ${passed} passed, ${failed} failed ===`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
