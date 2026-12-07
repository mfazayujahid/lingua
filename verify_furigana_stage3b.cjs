// Stage 3B Verification Script: Contextual Ruby Renderer, Client Datasets, Exam/SRS Masking & Live Playwright DOM Audit
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('./node_modules/playwright');
const ts = require('./server/node_modules/typescript');

const ROOT = __dirname;
const RUBY_BRACE_RE = /\{[^{}|]+\|[^{}|]+\}/;
const BOGUS_STITCHING_SUBSTRINGS = ['おおまな', 'きざはし', 'あきなわぎまと'];

function loadTsModule(relPath, extraMocks = {}) {
  const full = path.join(ROOT, relPath);
  const code = fs.readFileSync(full, 'utf8');
  const out = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;
  const mod = { exports: {} };
  const customRequire = id => {
    if (extraMocks[id]) return extraMocks[id];
    if (id.endsWith('.json')) {
      const jsonPath = path.resolve(path.dirname(full), id);
      const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      return { __esModule: true, default: parsed };
    }
    if (id.startsWith('.')) {
      const targetTs = path.resolve(path.dirname(full), id + '.ts');
      if (fs.existsSync(targetTs)) {
        return loadTsModule(path.relative(ROOT, targetTs), extraMocks);
      }
    }
    return require(id);
  };
  new Function('require', 'module', 'exports', out)(customRequire, mod, mod.exports);
  return mod.exports;
}

// =========================================================================
// 1. STATIC & CODE INVARIANT CHECKS
// =========================================================================
const furiganaCtxSrc = fs.readFileSync(path.join(ROOT, 'client/src/context/FuriganaContext.tsx'), 'utf8');
assert.ok(!furiganaCtxSrc.includes('SINGLE_KANJI_MAP'), 'FuriganaContext.tsx must completely remove SINGLE_KANJI_MAP');
assert.ok(!furiganaCtxSrc.includes('study / science of'), 'FuriganaContext.tsx must remove legacy synthetic filter');
assert.ok(!furiganaCtxSrc.includes('great / major'), 'FuriganaContext.tsx must remove legacy synthetic filter');
assert.ok(furiganaCtxSrc.includes("from '../../../shared/furigana'"), 'FuriganaContext.tsx must import from shared/furigana');
assert.ok(furiganaCtxSrc.includes('<ruby') && furiganaCtxSrc.includes('<rt'), 'FuriganaContext.tsx must render semantic <ruby>/<rt>');
assert.ok(furiganaCtxSrc.includes('return stripFurigana(text)'), 'FuriganaContext.tsx must stripFurigana when furiganaEnabled is false');
console.log('[PASS] FuriganaContext.tsx invariants verified');

const kanjiCanvasSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/KanjiCanvasView.tsx'), 'utf8');
assert.ok(!kanjiCanvasSrc.includes('${kanjiData?.character}学'), 'KanjiCanvasView.tsx must remove synthetic <char>学 fallback');
assert.ok(!kanjiCanvasSrc.includes('大${kanjiData?.character}'), 'KanjiCanvasView.tsx must remove synthetic 大<char> fallback');
assert.ok(!kanjiCanvasSrc.includes('renderFurigana(v.compound)'), 'KanjiCanvasView.tsx Step 3 must not call renderFurigana(v.compound)');
assert.ok(!kanjiCanvasSrc.includes('renderFurigana(joyoItem.character)'), 'KanjiCanvasView.tsx must not call renderFurigana on isolated joyoItem.character');
console.log('[PASS] KanjiCanvasView.tsx Step 3 & single-kanji invariants verified');

const jlptRunnerSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/JLPTExamRunnerView.tsx'), 'utf8');
assert.ok(jlptRunnerSrc.includes('maskBracketTargetFurigana('), 'JLPTExamRunnerView.tsx must call maskBracketTargetFurigana');
assert.ok(jlptRunnerSrc.includes("examPackage.furiganaPolicy !== 'none'"), 'JLPTExamRunnerView.tsx must enforce furiganaPolicy === none');
assert.ok(jlptRunnerSrc.includes('new SpeechSynthesisUtterance(stripFurigana('), 'JLPTExamRunnerView.tsx TTS must call stripFurigana');
console.log('[PASS] JLPTExamRunnerView.tsx policy, Mondai 1 masking & TTS invariants verified');

const srsSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/SRSReviewerView.tsx'), 'utf8');
assert.ok(srsSrc.includes('const cleanText = stripFurigana(text)'), 'SRSReviewerView.tsx TTS must stripFurigana');
assert.ok(srsSrc.includes('isFlipped || showFrontReadingHint'), 'SRSReviewerView.tsx must mask front furigana until flipped or hint toggled');
console.log('[PASS] SRSReviewerView.tsx unflipped front masking & TTS invariants verified');

const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/StudioView.tsx'), 'utf8');
assert.ok(studioSrc.includes('setEssayText(stripFurigana(promptConfig.sampleStudent))'), 'StudioView.tsx insertSampleDraft must stripFurigana');
console.log('[PASS] StudioView.tsx sample draft stripFurigana verified');

const multiMockSrc = fs.readFileSync(path.join(ROOT, 'client/src/data/multiMockExamPacks.ts'), 'utf8');
assert.ok(multiMockSrc.includes('{大学|だいがく}のキャンパスで'), 'multiMockExamPacks.ts must annotate Japanese passage text');
console.log('[PASS] multiMockExamPacks.ts annotated');

// =========================================================================
// 2. UNIT TESTS: ALIGNMENT, CELL GLOSS SPLITTER & NO BOGUS STITCHING
// =========================================================================
const { stripFurigana, parseRubySegments, maskBracketTargetFurigana } = loadTsModule('shared/furigana.ts');
const { alignPhraseWithReading, buildModelTextCellGlossMap, annotateTextWithScenarioGloss } = loadTsModule(
  'client/src/lib/japaneseRubyAlignment.ts'
);
const { JAPANESE_FULLTEXT_SCENARIOS } = loadTsModule('client/src/data/japaneseFulltextScenarios.ts');
const { COMPOUND_FURIGANA_MAP } = loadTsModule('client/src/data/furiganaMap.ts');

for (const s of JAPANESE_FULLTEXT_SCENARIOS) {
  assert.ok(!RUBY_BRACE_RE.test(s.modelText), `${s.id} modelText must remain raw without {|}`);
  for (const p of s.phraseBank) {
    assert.ok(!RUBY_BRACE_RE.test(p.japanese), `${s.id}/${p.id} phrase.japanese must remain raw without {|}`);
    const segs = alignPhraseWithReading(p.japanese, p.reading);
    assert.strictEqual(segs.map(x => x.text).join(''), p.japanese, `${s.id}/${p.id} segments must reconstruct phrase.japanese`);
  }
  const cellMap = buildModelTextCellGlossMap(s.modelText, s.wordGloss, s.phraseBank);
  const annotated = annotateTextWithScenarioGloss(s.modelText, s.wordGloss, s.phraseBank);
  assert.strictEqual(stripFurigana(annotated), s.modelText, `${s.id} annotated modelText must strip cleanly back to modelText`);
  for (const bogus of BOGUS_STITCHING_SUBSTRINGS) {
    assert.ok(!annotated.includes(bogus), `${s.id} produced bogus reading ${bogus}: ${annotated}`);
    for (const info of Object.values(cellMap)) {
      if (info.charReading) {
        assert.ok(!BOGUS_STITCHING_SUBSTRINGS.includes(info.charReading), `${s.id} cellMap produced bogus charReading ${info.charReading}`);
      }
    }
  }
}

// Specific check for 土曜日 -> ど・よう・び and 日本 -> に・ほん
const n5Chat = JAPANESE_FULLTEXT_SCENARIOS.find(s => s.id === 'jp_w_n5_chat_casual');
const n5Map = buildModelTextCellGlossMap(n5Chat.modelText, n5Chat.wordGloss, n5Chat.phraseBank);
const satIdx = n5Chat.modelText.indexOf('土曜日');
assert.strictEqual(n5Map[satIdx].charReading, 'ど');
assert.strictEqual(n5Map[satIdx + 1].charReading, 'よう');
assert.strictEqual(n5Map[satIdx + 2].charReading, 'び');

const jpSegments = alignPhraseWithReading('日本', 'にほん');
assert.deepStrictEqual(jpSegments, [{ text: '日本', reading: 'にほん' }]);
const jpMap = buildModelTextCellGlossMap('日本', [{ surface: '日本', reading: 'にほん' }], []);
assert.strictEqual(jpMap[0].charReading, 'に');
assert.strictEqual(jpMap[1].charReading, 'ほん');

// Specific check on COMPOUND_FURIGANA_MAP & joyoCatalogData multi-char matches
assert.strictEqual(COMPOUND_FURIGANA_MAP['学校'], 'がっこう');
assert.strictEqual(COMPOUND_FURIGANA_MAP['土曜日'], 'どようび');
assert.strictEqual(COMPOUND_FURIGANA_MAP['日本'], 'にほん');
const joyoCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/data/joyoCatalogData.json'), 'utf8'));
const daiEntry = joyoCatalog.find(e => e.character === '大');
assert.ok(daiEntry.vocabulary.some(v => v.compound === '大学' && v.reading === 'だいがく'));
console.log('[PASS] Alignment, cell gloss splitter & zero bogus kunYomi[0] stitching verified across all 10 scenarios');

// =========================================================================
// 3. LIVE PLAYWRIGHT DOM VERIFICATION AGAINST BUILT client/dist
// =========================================================================
function startDistServer() {
  const distDir = path.join(ROOT, 'client/dist');
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.woff2': 'font/woff2'
  };
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, 'index.html');
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await startDistServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'chrome' });
  } catch {
    try {
      browser = await chromium.launch({ headless: true, channel: 'msedge' });
    } catch {
      browser = await chromium.launch({ headless: true });
    }
  }

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await context.newPage();

    // Seed localStorage so onboarding is complete on JLPT N5 and Furigana is ON
    await page.addInitScript(() => {
      localStorage.setItem('lingua_onboarding_completed', 'true');
      localStorage.setItem('lingua_active_track', 'jlpt_n5');
      localStorage.setItem('lingua_interface_language', 'id');
      localStorage.setItem('lingua_furigana_enabled', 'true');
      localStorage.setItem('lingua_user_goal', JSON.stringify({
        track: 'jlpt',
        level: 'jlpt_n5',
        dailyPace: 'standard',
        completedAhaChallenge: true
      }));
    });

    const assertNoRawBraces = async label => {
      const bodyText = await page.evaluate(() => document.body.innerText || '');
      const m = bodyText.match(/\{[^{}|]+\|[^{}|]+\}/g);
      assert.strictEqual(m, null, `[${label}] Raw {| } braces found in DOM: ${JSON.stringify(m)}`);
      for (const bogus of ['おおまな', 'きざはし', 'あきなわぎまと']) {
        assert.ok(!bodyText.includes(bogus), `[${label}] Bogus kunYomi[0] reading "${bogus}" found in DOM`);
      }
    };

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await assertNoRawBraces('Dashboard');

    // A) Curriculum + LectureView (Stage 2 -> Pelajari Teori opens Japanese N5 Grammar Lecture)
    await page.getByRole('button', { name: /Kurikulum|Curriculum/i }).locator('visible=true').first().click();
    await page.waitForTimeout(350);
    await assertNoRawBraces('Curriculum');

    await page.locator('button:has-text("#2")').first().click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Pelajari Teori|Study Theory/i }).first().click();
    await page.waitForTimeout(350);
    await assertNoRawBraces('LectureView-Tab1');
    await page.getByRole('button', { name: /Fokus Tata Bahasa|Grammar Spotlight/i }).first().click();
    await page.waitForTimeout(200);
    await assertNoRawBraces('LectureView-Tab2');
    await page.getByRole('button', { name: /Bank Kosakata|Vocabulary & Collocations/i }).first().click();
    await page.waitForTimeout(200);
    const lectureRubyCount = await page.locator('ruby rt').count();
    assert.ok(lectureRubyCount > 0, 'LectureView vocab tab should render semantic <ruby><rt> tags');
    await assertNoRawBraces('LectureView-Tab3');
    console.log('[PASS] Live DOM: Dashboard, Curriculum & LectureView verified');

    // B) JLPT Exam Hub -> N5 Exam (Mondai 1 masking) -> Scorecard
    await page.getByRole('button', { name: /Simulasi Ujian|Mock Exam/i }).locator('visible=true').first().click();
    await page.waitForTimeout(350);
    await assertNoRawBraces('JLPTExamHub');

    await page.getByRole('button', { name: /Mode Latihan Bebas|Untimed Practice/i }).first().click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Mulai Simulasi JLPT|Start JLPT Mock Exam/i }).first().click();
    await page.waitForTimeout(350);
    await assertNoRawBraces('JLPTExamRunner-N5-Q1');
    const q1Text = await page.evaluate(() => document.body.innerText || '');
    assert.ok(q1Text.includes('【学校】'), 'N5 Q1 must render 【学校】');
    const q1PromptHtml = await page.locator('.font-jp.text-base').first().innerHTML();
    assert.ok(!q1PromptHtml.includes('<rt>がっこう</rt>'), `Mondai 1 Q1 leaked がっこう in prompt: ${q1PromptHtml}`);
    await page.screenshot({ path: path.join(ROOT, 'docs/proof/180_stage3b_jlpt_n5_mondai1_masked.png') });

    // Submit N5 exam to inspect JLPTScorecardModal
    await page.getByRole('button', { name: /Kumpulkan|Submit/i }).first().click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Ya, Kumpulkan|Yes, Submit/i }).first().click();
    await page.waitForTimeout(400);
    await assertNoRawBraces('JLPTScorecardModal');
    const verdictBadgeText = await page.locator('.w-14.h-14.rounded-full').first().innerText();
    assert.ok(!verdictBadgeText.includes('{') && (verdictBadgeText.includes('合格') || verdictBadgeText.includes('不合格')),
      `Scorecard verdict badge corrupted: ${verdictBadgeText}`);
    await page.screenshot({ path: path.join(ROOT, 'docs/proof/181_stage3b_jlpt_scorecard_clean.png') });

    // Exit Scorecard to Hub and launch N1 (furiganaPolicy === 'none')
    await page.getByRole('button', { name: /Kembali ke Pusat|Return to/i }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /N1/i }).first().click();
    await page.waitForTimeout(200);
    await assertNoRawBraces('JLPTExamHub-N1');
    await page.getByRole('button', { name: /Mulai Simulasi JLPT|Start JLPT Mock Exam/i }).first().click();
    await page.waitForTimeout(350);
    await assertNoRawBraces('JLPTExamRunner-N1-PolicyNone');
    const n1RtCount = await page.locator('ruby rt').count();
    assert.strictEqual(n1RtCount, 0, `JLPT N1 (furiganaPolicy: 'none') must render 0 <rt> elements, got ${n1RtCount}`);

    // Exit N1 back to Hub
    await page.getByTitle(/Keluar|Exit/i).first().click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Ya, Keluar|Yes, Exit/i }).first().click();
    await page.waitForTimeout(250);
    console.log('[PASS] Live DOM: JLPT N5 Mondai 1 masking, Scorecard & N1 Policy=none verified');

    // C) SRS Reviewer View: unflipped front masking
    await page.getByRole('button', { name: /Kartu SRS|SRS Review/i }).locator('visible=true').first().click();
    await page.waitForTimeout(400);
    await assertNoRawBraces('SRSReviewer-Front');
    const cardCount = await page.locator('text=/Kartu|Card/i').count();
    if (cardCount > 0) {
      for (let step = 0; step < 3; step++) {
        const isKanjiBadge = await page.locator('span:text-is("Kanji")').count();
        if (isKanjiBadge > 0) break;
        await page.getByRole('button', { name: /Tampilkan Jawaban|Show Answer/i }).click();
        await page.waitForTimeout(150);
        await page.getByRole('button', { name: /3: Baik|3: Good/i }).click();
        await page.waitForTimeout(200);
      }
      const frontRt = await page.locator('.min-h-\\[340px\\] ruby rt').count();
      assert.strictEqual(frontRt, 0, 'SRS unflipped kanji card front must have 0 <rt> tags');
      const frontText = await page.locator('.min-h-\\[340px\\]').innerText();
      assert.ok(!frontText.includes('【いち】'), `SRS unflipped kanji front leaked 【いち】: ${frontText}`);
      await page.screenshot({ path: path.join(ROOT, 'docs/proof/182_stage3b_srs_unflipped_masked.png') });
    }
    console.log('[PASS] Live DOM: SRS unflipped front masking verified');

    // D) Kanji Canvas Studio Step 3 ('大' -> '大学')
    await page.locator('header nav button').filter({ hasText: /Studio & Latihan|More Practice/i }).first().click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Studio Kanji & Kana|Kana & Kanji Studio/i }).locator('visible=true').first().click();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: /常用漢字/ }).first().click();
    await page.waitForTimeout(450);
    await assertNoRawBraces('KanjiCanvasView');
    const daiBtn = page.locator('button:has-text("大")').first();
    if (await daiBtn.count()) {
      await daiBtn.click();
      await page.waitForTimeout(250);
    }
    await page.getByRole('button', { name: /Kata Majemuk|Vocabulary/i }).first().click();
    await page.waitForTimeout(250);
    await assertNoRawBraces('KanjiCanvasView-Step3');
    const step3Text = await page.evaluate(() => document.body.innerText || '');
    assert.ok(!step3Text.includes('おおまな'), 'KanjiCanvas Step 3 must not contain bogus おおまな reading');
    await page.screenshot({ path: path.join(ROOT, 'docs/proof/183_stage3b_kanji_step3_clean.png') });
    console.log('[PASS] Live DOM: KanjiCanvas Step 3 verified');

    // E) Japanese Full-Text Studio Mode A & Mode B + Furigana OFF toggle
    await page.locator('header nav button').filter({ hasText: /Studio & Latihan|More Practice/i }).first().click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Studio Menulis|Writing Studio/i }).locator('visible=true').first().click();
    await page.waitForTimeout(450);
    await assertNoRawBraces('JapaneseFulltextStudio-ModeA');
    const stripRtTexts = await page.locator('[data-testid="mode-a-strip"] ruby rt').allInnerTexts();
    assert.ok(stripRtTexts.length > 0, 'Mode A strip should render wordGloss-backed <rt> readings');
    assert.ok(!stripRtTexts.includes('つち') && !stripRtTexts.includes('ひ'),
      `Mode A strip leaked bogus readings: ${JSON.stringify(stripRtTexts.slice(0, 10))}`);
    assert.ok(stripRtTexts.slice(0, 3).join('') === 'どようび',
      `Expected 土曜日 strip readings to be どようび, got ${stripRtTexts.slice(0, 3).join('')}`);
    await page.screenshot({ path: path.join(ROOT, 'docs/proof/184_stage3b_fulltext_mode_a.png') });

    await page.locator('[data-testid="mode-b-tab"]').click();
    await page.waitForTimeout(300);
    await assertNoRawBraces('JapaneseFulltextStudio-ModeB');
    const pbRtTexts = await page.locator('[data-testid="phrase-bank-rail"] ruby rt').allInnerTexts();
    assert.ok(pbRtTexts.includes('どようび'), `Phrase Bank must render どようび over 土曜日, got ${JSON.stringify(pbRtTexts)}`);

    // Toggle global Furigana OFF and verify 0 <rt> and 0 {|} braces!
    await page.locator('header button:has-text("ふりがな")').first().click();
    await page.waitForTimeout(250);
    const rtAfterOff = await page.locator('ruby rt').count();
    assert.strictEqual(rtAfterOff, 0, `After toggling Furigana OFF, expected 0 <rt> elements, got ${rtAfterOff}`);
    await assertNoRawBraces('JapaneseFulltextStudio-FuriganaOFF');
    await page.screenshot({ path: path.join(ROOT, 'docs/proof/185_stage3b_fulltext_furigana_off.png') });

    console.log('[PASS] Live Playwright DOM verification passed across Dashboard, Curriculum, Lecture, JLPT N5/N1 Exam & Scorecard, SRS, KanjiCanvas Step 3, and JapaneseFulltextStudio Mode A/B + Toggle OFF');
  } finally {
    await browser.close();
    server.close();
  }
})();
