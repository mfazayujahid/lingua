import joyoCatalogData from '../data/joyoCatalogData.json';
import { RubySegment } from '../../../shared/furigana';

const KANJI_CHAR_RE = /[\u4e00-\u9faf\u3400-\u4dbf々]/;
const KANJI_RUN_RE = /([\u4e00-\u9faf\u3400-\u4dbf々]+)|([^\u4e00-\u9faf\u3400-\u4dbf々]+)/g;

function kataToHira(s: string): string {
  return s.replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

const RENDAKU_MAP: Record<string, string> = {
  'か': 'が', 'き': 'ぎ', 'く': 'ぐ', 'け': 'げ', 'こ': 'ご',
  'さ': 'ざ', 'し': 'じ', 'す': 'ず', 'せ': 'ぜ', 'そ': 'ぞ',
  'た': 'だ', 'ち': 'ぢ', 'つ': 'づ', 'て': 'で', 'と': 'ど',
  'は': 'ばぱ', 'ひ': 'びぴ', 'ふ': 'ぶぷ', 'へ': 'べぺ', 'ほ': 'ぼぽ',
};

function expandReadingVariants(base: string): string[] {
  const res = new Set<string>([base]);
  if (base.length >= 2 && /[くつちき]$/.test(base)) {
    res.add(base.slice(0, -1) + 'っ');
  }
  const first = base[0];
  if (RENDAKU_MAP[first]) {
    for (const voiced of RENDAKU_MAP[first]) {
      res.add(voiced + base.slice(1));
      if (base.length >= 2 && /[くつちき]$/.test(base)) {
        res.add(voiced + base.slice(1, -1) + 'っ');
      }
    }
  }
  return Array.from(res);
}

const CHAR_READINGS: Record<string, string[]> = {};
for (const entry of joyoCatalogData as any[]) {
  if (!entry?.character) continue;
  const set = new Set<string>();
  for (const r of [...(entry.onYomi || []), ...(entry.kunYomi || [])]) {
    const clean = kataToHira(String(r).split('.')[0].replace(/-/g, ''));
    if (clean) {
      for (const variant of expandReadingVariants(clean)) {
        set.add(variant);
      }
    }
  }
  CHAR_READINGS[entry.character] = Array.from(set).sort((a, b) => b.length - a.length);
}

// Contextual euphonic & place-name variants not listed verbatim in Joyo base arrays
const EXTRA_CONTEXT_READINGS: Record<string, string[]> = {
  '日': ['に', 'び', 'っ', 'じつ', 'にち'],
  '十': ['じゅう', 'じっ', 'とお'],
  '八': ['はっ', 'や'],
  '一': ['いっ', 'いち', 'ひと'],
  '六': ['ろっ', 'ろく'],
  '三': ['さん', 'み'],
  '千': ['せん', 'ぜん'],
  '百': ['ひゃく', 'びゃく', 'ぴゃく'],
  '谷': ['や', 'たに'],
};

for (const [ch, list] of Object.entries(EXTRA_CONTEXT_READINGS)) {
  CHAR_READINGS[ch] = Array.from(new Set([...(CHAR_READINGS[ch] || []), ...list])).sort(
    (a, b) => b.length - a.length
  );
}

function splitKanjiSurfaceReading(surface: string, reading: string): string[] | null {
  const chars = Array.from(surface);
  if (chars.length === 0) return null;
  if (chars.length === 1) return [reading];

  function dfs(ci: number, ri: number): string[] | null {
    if (ci === chars.length && ri === reading.length) return [];
    if (ci === chars.length || ri >= reading.length) return null;
    const ch = chars[ci];
    const candidates = CHAR_READINGS[ch] || [];
    for (const cand of candidates) {
      if (cand && reading.startsWith(cand, ri)) {
        const rest = dfs(ci + 1, ri + cand.length);
        if (rest !== null) return [cand, ...rest];
      }
    }
    return null;
  }

  return dfs(0, 0);
}

/**
 * Aligns a raw Japanese phrase (containing kanji + kana) with its full kana `reading`
 * by anchoring on matching non-kanji substrings. Never falls back to single-kanji guessing.
 */
export function alignPhraseWithReading(japanese: string, reading?: string): RubySegment[] {
  if (!japanese) return [];
  if (!KANJI_CHAR_RE.test(japanese) || !reading) {
    return [{ text: japanese }];
  }

  const tokens: { type: 'kanji' | 'plain'; text: string }[] = [];
  let match: RegExpExecArray | null;
  KANJI_RUN_RE.lastIndex = 0;
  while ((match = KANJI_RUN_RE.exec(japanese)) !== null) {
    if (match[1]) tokens.push({ type: 'kanji', text: match[1] });
    else tokens.push({ type: 'plain', text: match[2] });
  }

  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern =
    '^' + tokens.map(t => (t.type === 'kanji' ? '(.+?)' : esc(t.text))).join('') + '$';
  const aligned = new RegExp(pattern).exec(reading);
  if (!aligned) {
    return [{ text: japanese }];
  }

  let groupIdx = 1;
  return tokens.map(t =>
    t.type === 'kanji'
      ? { text: t.text, reading: aligned[groupIdx++] }
      : { text: t.text }
  );
}

export interface CellGlossInfo {
  charReading?: string;
  wordSurface: string;
  wordReading: string;
}

function buildScenarioSurfaceReadingList(
  wordGloss: { surface: string; reading?: string }[],
  phraseBank: { japanese: string; reading?: string }[]
): { surface: string; reading: string }[] {
  const map = new Map<string, string>();

  for (const phrase of phraseBank) {
    const segs = alignPhraseWithReading(phrase.japanese, phrase.reading);
    for (const seg of segs) {
      if (seg.reading && KANJI_CHAR_RE.test(seg.text)) {
        map.set(seg.text, seg.reading);
      }
    }
  }

  // Scenario wordGloss overrides/refines any extracted phrase chunks
  for (const wg of wordGloss) {
    if (!wg.surface || !wg.reading || !KANJI_CHAR_RE.test(wg.surface)) continue;
    if (/^[\u4e00-\u9faf\u3400-\u4dbf々]+$/.test(wg.surface)) {
      map.set(wg.surface, wg.reading);
    } else {
      const segs = alignPhraseWithReading(wg.surface, wg.reading);
      for (const seg of segs) {
        if (seg.reading && KANJI_CHAR_RE.test(seg.text)) {
          map.set(seg.text, seg.reading);
        }
      }
    }
  }

  return Array.from(map.entries())
    .map(([surface, reading]) => ({ surface, reading }))
    .sort((a, b) => b.surface.length - a.surface.length);
}

/**
 * Computes per-character cell readings for Mode A handwriting strips directly from
 * scenario `wordGloss` and `phraseBank` readings (never calling single-kanji kunYomi[0]).
 */
export function buildModelTextCellGlossMap(
  modelText: string,
  wordGloss: { surface: string; reading?: string }[],
  phraseBank: { japanese: string; reading?: string }[]
): Record<number, CellGlossInfo> {
  const result: Record<number, CellGlossInfo> = {};
  if (!modelText) return result;

  const entries = buildScenarioSurfaceReadingList(wordGloss, phraseBank);
  let i = 0;
  while (i < modelText.length) {
    if (!KANJI_CHAR_RE.test(modelText[i])) {
      i += 1;
      continue;
    }

    let matchedEntry: { surface: string; reading: string } | null = null;
    for (const entry of entries) {
      if (modelText.startsWith(entry.surface, i)) {
        matchedEntry = entry;
        break;
      }
    }

    if (!matchedEntry) {
      i += 1;
      continue;
    }

    const perChar = splitKanjiSurfaceReading(matchedEntry.surface, matchedEntry.reading);
    const len = matchedEntry.surface.length;
    for (let offset = 0; offset < len; offset++) {
      result[i + offset] = {
        charReading: perChar ? perChar[offset] : undefined,
        wordSurface: matchedEntry.surface,
        wordReading: matchedEntry.reading,
      };
    }
    i += len;
  }

  return result;
}

/**
 * Injects canonical `{surface|reading}` markup into raw scenario/user text using
 * `wordGloss` and `phraseBank` pairs before passing to `renderFurigana()`.
 */
export function annotateTextWithScenarioGloss(
  text: string,
  wordGloss: { surface: string; reading?: string }[],
  phraseBank: { japanese: string; reading?: string }[]
): string {
  if (!text || !KANJI_CHAR_RE.test(text)) return text;

  const entries = buildScenarioSurfaceReadingList(wordGloss, phraseBank);
  if (entries.length === 0) return text;

  let out = '';
  let i = 0;
  while (i < text.length) {
    if (!KANJI_CHAR_RE.test(text[i])) {
      out += text[i];
      i += 1;
      continue;
    }

    let matchedEntry: { surface: string; reading: string } | null = null;
    for (const entry of entries) {
      if (text.startsWith(entry.surface, i)) {
        matchedEntry = entry;
        break;
      }
    }

    if (matchedEntry) {
      out += `{${matchedEntry.surface}|${matchedEntry.reading}}`;
      i += matchedEntry.surface.length;
    } else {
      out += text[i];
      i += 1;
    }
  }

  return out;
}
