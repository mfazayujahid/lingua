// Stage 3A Verification Script: Shared Furigana Helper, Contextual Ruby Coverage, & Synthetic Vocab Purge
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ts = require('./server/node_modules/typescript');
const { stripFurigana, parseRubySegments, maskBracketTargetFurigana } = require('./server/dist/shared/furigana');

const RUBY_RE = /\{([^{}|]+)\|([^{}|]+)\}/g;
const KANJI_CHARS_RE = /[\u4e00-\u9faf\u3400-\u4dbf々〆ヶ]+/g;

function findUnannotatedKanji(str) {
  const withoutRuby = str.replace(RUBY_RE, '');
  return withoutRuby.match(KANJI_CHARS_RE) || [];
}

// 1. Unit tests for shared/furigana.ts
assert.strictEqual(
  stripFurigana('{大学|だいがく}の{図書館|としょかん}と{json|ignored}? no {plain}'),
  '大学の図書館とjson? no {plain}'
);
assert.strictEqual(
  stripFurigana('{{外|そと}{国|こく}|がいこく} and {出|だ}す'),
  '外国 and 出す'
);
assert.deepStrictEqual(
  parseRubySegments('11{月|がつ}15{日|にち}（{土|ど}）{plain}'),
  [
    { text: '11' },
    { text: '月', reading: 'がつ' },
    { text: '15' },
    { text: '日', reading: 'にち' },
    { text: '（' },
    { text: '土', reading: 'ど' },
    { text: '）{plain}' }
  ]
);
assert.strictEqual(
  maskBracketTargetFurigana('{明日|あした}は 【{学校|がっこう}】 へ {行|い}きますか。'),
  '{明日|あした}は 【学校】 へ {行|い}きますか。'
);
assert.strictEqual(
  maskBracketTargetFurigana('【{切|き}り{替|か}え】と【{操作|そうさ}】'),
  '【切り替え】と【操作】'
);
console.log('[PASS] shared/furigana.ts helpers (stripFurigana, parseRubySegments, maskBracketTargetFurigana)');

// 2. Check TS files for 0 unannotated kanji
const tsFiles = [
  'server/src/data/jlptMockBank.ts',
  'client/src/data/jlptMockBank.ts',
  'server/src/db/seeds/curriculumSeeds.ts',
  'server/src/db/seeds/jlptN5.ts',
  'server/src/db/seeds/jlptN4.ts',
  'server/src/routes/studio.ts',
];

for (const rel of tsFiles) {
  const full = path.join(__dirname, rel);
  const code = fs.readFileSync(full, 'utf8');
  const sf = ts.createSourceFile(full, code, ts.ScriptTarget.Latest, true);
  const unannotated = [];

  function visit(node) {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      const parent = node.parent;
      if (parent && (ts.isLiteralTypeNode(parent) || ts.isTypeLiteralNode(parent) || (ts.isPropertyAssignment(parent) && parent.name === node) || ts.isImportDeclaration(parent))) return;
      if (parent && ts.isCallExpression(parent) && ts.isPropertyAccessExpression(parent.expression) && ['includes', 'startsWith', 'endsWith', 'indexOf', 'match', 'test'].includes(parent.expression.name.text)) return;
      if (parent && ts.isBinaryExpression(parent) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken].includes(parent.operatorToken.kind)) return;

      const leftover = findUnannotatedKanji(node.text);
      if (leftover.length > 0) {
        unannotated.push({ leftover, sample: node.text.slice(0, 80) });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  assert.strictEqual(unannotated.length, 0, `${rel} has unannotated kanji: ${JSON.stringify(unannotated.slice(0, 3))}`);
  console.log(`[PASS] ${rel}: 0 unannotated kanji`);
}

// 3. Verify server & client jlptMockBank.ts are identical and contain key contextual readings
const srvBank = fs.readFileSync(path.join(__dirname, 'server/src/data/jlptMockBank.ts'), 'utf8');
const cliBank = fs.readFileSync(path.join(__dirname, 'client/src/data/jlptMockBank.ts'), 'utf8');
assert.strictEqual(srvBank, cliBank, 'server/src/data/jlptMockBank.ts and client/src/data/jlptMockBank.ts must be identical');
for (const expected of [
  '{大学|だいがく}',
  '{本|ほん}',
  '3{階|がい}',
  '11{月|がつ}15{日|にち}（{土|ど}）',
  '{出|だ}して',
  '{増|ふ}えています',
  '{関|かん}する',
  '{商業|しょうぎょう}{的|てき}',
  '{大切|たいせつ}',
  '{大幅|おおはば}',
  '{聴解|ちょうかい}',
  '{日本語|にほんご}',
]) {
  assert.ok(srvBank.includes(expected), `jlptMockBank.ts missing expected annotation: ${expected}`);
}
console.log('[PASS] jlptMockBank.ts identical across server/client & contextual readings verified');

// 4. Verify staticDatabase.json Japanese fields (dashboard & curriculums) & purged kanjiCatalog
const staticDb = JSON.parse(fs.readFileSync(path.join(__dirname, 'client/src/data/staticDatabase.json'), 'utf8'));
const staticUnannotated = [];
function walkStatic(obj, p) {
  if (typeof obj === 'string') {
    const leftover = findUnannotatedKanji(obj);
    if (leftover.length > 0) staticUnannotated.push({ p, leftover });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => walkStatic(v, `${p}[${i}]`));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) walkStatic(v, `${p}.${k}`);
  }
}
walkStatic(staticDb.dashboard, 'dashboard');
walkStatic(staticDb.curriculums, 'curriculums');
assert.strictEqual(staticUnannotated.length, 0, `staticDatabase.json has unannotated kanji: ${JSON.stringify(staticUnannotated.slice(0, 3))}`);
console.log('[PASS] staticDatabase.json (dashboard & curriculums): 0 unannotated kanji');

// 5. Verify 0 synthetic entries in joyoCatalogData.json & staticDatabase.json
const isSynthetic = v => v && v.meaning && (v.meaning.startsWith('study / science of') || v.meaning.startsWith('great / major'));
const joyoCatalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'client/src/data/joyoCatalogData.json'), 'utf8'));
let joyoSynthCount = 0;
for (const entry of joyoCatalog) {
  for (const v of (entry.vocabulary || [])) {
    if (isSynthetic(v)) joyoSynthCount++;
  }
}
assert.strictEqual(joyoSynthCount, 0, `joyoCatalogData.json still has ${joyoSynthCount} synthetic entries`);

let staticSynthCount = 0;
for (const entry of (staticDb.kanjiCatalog?.items || [])) {
  for (const v of (entry.vocabulary || [])) {
    if (isSynthetic(v)) staticSynthCount++;
  }
}
assert.strictEqual(staticSynthCount, 0, `staticDatabase.json kanjiCatalog still has ${staticSynthCount} synthetic entries`);

const dai = joyoCatalog.find(k => k.character === '大');
const setsu = joyoCatalog.find(k => k.character === '切');
assert.ok(dai.vocabulary.some(v => v.compound === '大学' && v.reading === 'だいがく' && !isSynthetic(v)));
assert.ok(setsu.vocabulary.some(v => v.compound === '大切' && v.reading === 'たいせつ'));
console.log('[PASS] joyoCatalogData.json & staticDatabase.json: 0 synthetic vocab entries & curated Jukugo verified');
