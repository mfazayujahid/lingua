// Multi-Character Japanese Stroke Vector Resolver for Full-Text Writing Studio (Mode A)
// Implements docs/DOMAIN_BLUEPRINT.md Section 7.3.1:
// 1. AUTO_FILL_SET (punctuation, spaces, newlines, and 'ー' when manualChoonpu === false)
// 2. 92 base Kana from KANA_SEEDS
// 3. Unicode NFD decomposition for Dakuten (\u3099) & Handakuten (\u309A) (including 'ヴ')
// 4. SMALL_KANA_MAP with 0.68x bottom-left affine transform (x' = 0.68x + 80, y' = 0.68y + 280)
// 5. '々' (3-stroke KanjiVG) and 'ー' (1-stroke horizontal when manualChoonpu === true)
// 6. 2,136 Joyo Kanji via kanjiVgLoader.ts

import { StrokeDefinition } from '../../../shared/types';
import { KANA_SEEDS, KanaCharacterSeed } from '../data/kanaSeeds';
import {
  ensureVectorsLoaded,
  getCachedOrPreloadedVector,
  loadKanjiVgVector
} from './kanjiVgLoader';
import { localizeStrokeGuidance, StrokeLocale } from './strokeLocalization';

export interface ResolveCharacterOptions {
  manualChoonpu?: boolean;
  language?: StrokeLocale;
}

export type ResolvedCharacterStrokes =
  | {
      kind: 'auto_fill';
      char: string;
      autoFillDelayMs: number;
      isSutegana: false;
      scriptKind: 'punctuation';
      romaji?: string;
    }
  | {
      kind: 'writable';
      char: string;
      strokes: StrokeDefinition[];
      isSutegana: boolean;
      hasDakuten: boolean;
      hasHandakuten: boolean;
      scriptKind: 'hiragana' | 'katakana' | 'kanji' | 'symbol';
      romaji?: string;
    };

export const BASE_AUTO_FILL_SET = new Set<string>([
  '、',
  '。',
  '？',
  '！',
  '「',
  '」',
  '・',
  '〜',
  '　',
  ' ',
  '\n',
  '\r',
  '\t'
]);

export const SMALL_KANA_MAP: Record<string, string> = {
  'ゃ': 'や',
  'ゅ': 'ゆ',
  'ょ': 'よ',
  'っ': 'つ',
  'ぁ': 'あ',
  'ぃ': 'い',
  'ぅ': 'う',
  'ぇ': 'え',
  'ぉ': 'お',
  'ャ': 'ヤ',
  'ュ': 'ユ',
  'ョ': 'ヨ',
  'ッ': 'ツ',
  'ァ': 'ア',
  'ィ': 'イ',
  'ゥ': 'ウ',
  'ェ': 'エ',
  'ォ': 'オ'
};

const DAKUTEN_ROMAJI_MAP: Record<string, string> = {
  'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go',
  'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
  'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
  'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo',
  'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po',
  'ガ': 'ga', 'ギ': 'gi', 'グ': 'gu', 'ゲ': 'ge', 'ゴ': 'go',
  'ザ': 'za', 'ジ': 'ji', 'ズ': 'zu', 'ゼ': 'ze', 'ゾ': 'zo',
  'ダ': 'da', 'ヂ': 'ji', 'ヅ': 'zu', 'デ': 'de', 'ド': 'do',
  'バ': 'ba', 'ビ': 'bi', 'ブ': 'bu', 'ベ': 'be', 'ボ': 'bo',
  'パ': 'pa', 'ピ': 'pi', 'プ': 'pu', 'ペ': 'pe', 'ポ': 'po',
  'ヴ': 'vu'
};

const SMALL_KANA_ROMAJI_MAP: Record<string, string> = {
  'ゃ': 'ya', 'ゅ': 'yu', 'ょ': 'yo', 'っ': 'tsu',
  'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o',
  'ャ': 'ya', 'ュ': 'yu', 'ョ': 'yo', 'ッ': 'tsu',
  'ァ': 'a', 'ィ': 'i', 'ゥ': 'u', 'ェ': 'e', 'ォ': 'o'
};

// Build fast O(1) lookup table from 92 canonical Kana seeds
const KANA_SEED_BY_CHAR = new Map<string, KanaCharacterSeed>();
for (const seed of KANA_SEEDS) {
  KANA_SEED_BY_CHAR.set(seed.character, seed);
}

const NOMA_STROKES: StrokeDefinition[] = [
  {
    strokeIndex: 1,
    svgPath: 'M430,145 C405,250 325,395 215,495',
    startPoint: [430, 145],
    endPoint: [215, 495],
    primaryAngleDeg: 121,
    strokeType: 'left_fall',
    directionalHint: 'Tarik miring dari kanan-atas ke kiri-bawah',
    pedagogicalRule: 'Goresan 1 tanda pengulangan 々 (KanjiVG).'
  },
  {
    strokeIndex: 2,
    svgPath: 'M405,285 C505,270 675,245 735,235 C765,230 785,255 760,305 C715,395 620,545 535,645',
    startPoint: [405, 285],
    endPoint: [535, 645],
    primaryAngleDeg: 70,
    strokeType: 'hook',
    directionalHint: 'Tarik ke kanan lalu berbelok turun ke kiri-bawah',
    pedagogicalRule: 'Goresan 2 tanda pengulangan 々 (KanjiVG).'
  },
  {
    strokeIndex: 3,
    svgPath: 'M355,505 C455,585 575,685 680,795',
    startPoint: [355, 505],
    endPoint: [680, 795],
    primaryAngleDeg: 42,
    strokeType: 'right_fall',
    directionalHint: 'Tarik miring dari kiri-atas ke kanan-bawah',
    pedagogicalRule: 'Goresan 3 tanda pengulangan 々 (KanjiVG).'
  }
];

const CHOONPU_STROKES: StrokeDefinition[] = [
  {
    strokeIndex: 1,
    svgPath: 'M160,500 L840,500',
    startPoint: [160, 500],
    endPoint: [840, 500],
    primaryAngleDeg: 0,
    strokeType: 'horizontal',
    directionalHint: 'Tarik garis horizontal lurus dari kiri ke kanan',
    pedagogicalRule: 'Tanda vokal panjang Katakana (ー / Chōonpu).'
  }
];

function createDakutenStrokes(startIndex: number): StrokeDefinition[] {
  return [
    {
      strokeIndex: startIndex,
      svgPath: 'M720,155 L805,255',
      startPoint: [720, 155],
      endPoint: [805, 255],
      primaryAngleDeg: 50,
      strokeType: 'dot',
      directionalHint: 'Titik miring dakuten kiri (atas-kiri ke kanan-bawah)',
      pedagogicalRule: 'Dakuten (゛) goresan 1 di sudut kanan atas.'
    },
    {
      strokeIndex: startIndex + 1,
      svgPath: 'M835,130 L920,230',
      startPoint: [835, 130],
      endPoint: [920, 230],
      primaryAngleDeg: 50,
      strokeType: 'dot',
      directionalHint: 'Titik miring dakuten kanan (atas-kiri ke kanan-bawah)',
      pedagogicalRule: 'Dakuten (゛) goresan 2 di sudut kanan atas.'
    }
  ];
}

function createHandakutenStroke(strokeIndex: number): StrokeDefinition {
  // Cubic bezier circle of radius 68 centered at [820, 213], starting at [820, 145]
  return {
    strokeIndex,
    svgPath:
      'M820,145 C858,145 888,175 888,213 C888,251 858,281 820,281 C782,281 752,251 752,213 C752,175 782,145 820,146',
    startPoint: [820, 145],
    endPoint: [820, 146],
    primaryAngleDeg: 90,
    strokeType: 'hook',
    directionalHint: 'Lingkaran kecil handakuten di sudut kanan atas',
    pedagogicalRule: 'Handakuten (゜) lingkaran kecil di sudut kanan atas.'
  };
}

/**
 * Applies an affine transform (x' = s*x + tx, y' = s*y + ty) to all commands in an SVG path string.
 * Supports M/m, L/l, C/c, S/s, Q/q, T/t, H/h, V/v, Z/z (all commands used in KanjiVG & kanaSeeds).
 */
export function transformSvgPath(d: string, scale: number, tx: number, ty: number): string {
  const fmt = (n: number) => Number(n.toFixed(1));
  const cmdRegex = /([MmLlCcSsQqTtHhVvZz])([^MmLlCcSsQqTtHhVvZz]*)/g;
  const out: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = cmdRegex.exec(d)) !== null) {
    const cmd = match[1];
    const rawArgs = match[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi);
    if (!rawArgs || cmd === 'Z' || cmd === 'z') {
      out.push(cmd);
      continue;
    }
    const nums = rawArgs.map(Number);
    const transformed: number[] = [];

    if (cmd === 'H') {
      for (const x of nums) transformed.push(fmt(scale * x + tx));
    } else if (cmd === 'h') {
      for (const dx of nums) transformed.push(fmt(scale * dx));
    } else if (cmd === 'V') {
      for (const y of nums) transformed.push(fmt(scale * y + ty));
    } else if (cmd === 'v') {
      for (const dy of nums) transformed.push(fmt(scale * dy));
    } else {
      const isRelative = cmd === cmd.toLowerCase();
      for (let i = 0; i < nums.length; i += 2) {
        const x = nums[i];
        const y = nums[i + 1];
        if (x === undefined) break;
        if (y === undefined) {
          transformed.push(fmt(isRelative ? scale * x : scale * x + tx));
          break;
        }
        if (isRelative) {
          transformed.push(fmt(scale * x), fmt(scale * y));
        } else {
          transformed.push(fmt(scale * x + tx), fmt(scale * y + ty));
        }
      }
    }

    out.push(`${cmd}${transformed.join(',')}`);
  }

  return out.join('');
}

function scaleStrokesForSutegana(strokes: StrokeDefinition[]): StrokeDefinition[] {
  const scale = 0.68;
  const tx = 80;
  const ty = 280;

  return strokes.map(s => ({
    ...s,
    svgPath: transformSvgPath(s.svgPath, scale, tx, ty),
    startPoint: [Math.round(scale * s.startPoint[0] + tx), Math.round(scale * s.startPoint[1] + ty)],
    endPoint: [Math.round(scale * s.endPoint[0] + tx), Math.round(scale * s.endPoint[1] + ty)]
  }));
}

function cloneStrokes(
  strokes: StrokeDefinition[],
  language?: StrokeLocale,
  char?: string
): StrokeDefinition[] {
  return strokes.map((s, idx) => {
    const cloned: StrokeDefinition = {
      ...s,
      strokeIndex: idx + 1,
      startPoint: [s.startPoint[0], s.startPoint[1]],
      endPoint: [s.endPoint[0], s.endPoint[1]]
    };
    if (!language) return cloned;
    const localized = localizeStrokeGuidance(cloned, language, char);
    return {
      ...cloned,
      directionalHint: localized.directionalHint,
      pedagogicalRule: localized.pedagogicalRule
    };
  });
}

export function isAutoFillChar(ch: string, options?: ResolveCharacterOptions): boolean {
  if (!ch) return true;
  if (BASE_AUTO_FILL_SET.has(ch)) return true;
  if (ch === 'ー' && !options?.manualChoonpu) return true;
  return false;
}

/**
 * Synchronous resolver for Kana, Dakuten/Handakuten, Sutegana, Punctuation, 々, ー,
 * and pre-cached Joyo Kanji. Call ensureVectorsLoaded() once before batch sync resolution.
 */
export function resolveCharacterStrokesSync(
  ch: string,
  options: ResolveCharacterOptions = {}
): ResolvedCharacterStrokes | null {
  const manualChoonpu = Boolean(options.manualChoonpu);
  const language = options.language;

  // 1. AUTO_FILL_SET (including 'ー' when manualChoonpu === false)
  if (isAutoFillChar(ch, { manualChoonpu })) {
    return {
      kind: 'auto_fill',
      char: ch,
      autoFillDelayMs: 220,
      isSutegana: false,
      scriptKind: 'punctuation'
    };
  }

  // 2. Direct 92 Base Kana lookup
  const directKana = KANA_SEED_BY_CHAR.get(ch);
  if (directKana) {
    return {
      kind: 'writable',
      char: ch,
      strokes: cloneStrokes(directKana.strokes, language, ch),
      isSutegana: false,
      hasDakuten: false,
      hasHandakuten: false,
      scriptKind: directKana.syllabary === 'KATAKANA' ? 'katakana' : 'hiragana',
      romaji: directKana.romaji
    };
  }

  // 3. Unicode NFD Decomposition for Dakuten (\u3099) & Handakuten (\u309A)
  const nfd = ch === 'ヴ' ? 'ウ\u3099' : ch.normalize('NFD');
  if (nfd.length >= 2) {
    const baseChar = nfd[0];
    const mark = nfd[1];
    if (mark === '\u3099' || mark === '\u309A') {
      const baseSeed = KANA_SEED_BY_CHAR.get(baseChar);
      if (baseSeed) {
        const baseStrokes = cloneStrokes(baseSeed.strokes, language, baseChar);
        const isDakuten = mark === '\u3099';
        const rawExtraStrokes = isDakuten
          ? createDakutenStrokes(baseStrokes.length + 1)
          : [createHandakutenStroke(baseStrokes.length + 1)];
        const extraStrokes = language
          ? rawExtraStrokes.map(s => {
              const localized = localizeStrokeGuidance(s, language, ch);
              return {
                ...s,
                directionalHint: localized.directionalHint,
                pedagogicalRule: localized.pedagogicalRule
              };
            })
          : rawExtraStrokes;

        return {
          kind: 'writable',
          char: ch,
          strokes: [...baseStrokes, ...extraStrokes],
          isSutegana: false,
          hasDakuten: isDakuten,
          hasHandakuten: !isDakuten,
          scriptKind: baseSeed.syllabary === 'KATAKANA' ? 'katakana' : 'hiragana',
          romaji: DAKUTEN_ROMAJI_MAP[ch] || baseSeed.romaji
        };
      }
    }
  }

  // 4. SMALL_KANA_MAP (Sutegana 0.68x bottom-left affine scale)
  const smallBaseChar = SMALL_KANA_MAP[ch];
  if (smallBaseChar) {
    const baseSeed = KANA_SEED_BY_CHAR.get(smallBaseChar);
    if (baseSeed) {
      return {
        kind: 'writable',
        char: ch,
        strokes: scaleStrokesForSutegana(cloneStrokes(baseSeed.strokes, language, ch)),
        isSutegana: true,
        hasDakuten: false,
        hasHandakuten: false,
        scriptKind: baseSeed.syllabary === 'KATAKANA' ? 'katakana' : 'hiragana',
        romaji: SMALL_KANA_ROMAJI_MAP[ch] || baseSeed.romaji
      };
    }
  }

  // 5. Iteration mark '々' or manual 'ー'
  if (ch === '々') {
    return {
      kind: 'writable',
      char: ch,
      strokes: cloneStrokes(NOMA_STROKES, language, ch),
      isSutegana: false,
      hasDakuten: false,
      hasHandakuten: false,
      scriptKind: 'symbol',
      romaji: 'noma'
    };
  }

  if (ch === 'ー' && manualChoonpu) {
    return {
      kind: 'writable',
      char: ch,
      strokes: cloneStrokes(CHOONPU_STROKES, language, ch),
      isSutegana: false,
      hasDakuten: false,
      hasHandakuten: false,
      scriptKind: 'katakana',
      romaji: '—'
    };
  }

  // 6. Cached Joyo Kanji (2,136 KanjiVG vectors)
  const cachedKanji = getCachedOrPreloadedVector(ch);
  if (cachedKanji && cachedKanji.length > 0) {
    return {
      kind: 'writable',
      char: ch,
      strokes: cloneStrokes(cachedKanji, language, ch),
      isSutegana: false,
      hasDakuten: false,
      hasHandakuten: false,
      scriptKind: 'kanji'
    };
  }

  return null;
}

/**
 * Async character stroke resolver ensuring Joyo Kanji vectors are hydrated.
 */
export async function resolveCharacterStrokes(
  ch: string,
  options: ResolveCharacterOptions = {}
): Promise<ResolvedCharacterStrokes> {
  const syncResult = resolveCharacterStrokesSync(ch, options);
  if (syncResult) return syncResult;

  await ensureVectorsLoaded();
  const kanjiStrokes = await loadKanjiVgVector(ch);
  if (kanjiStrokes && kanjiStrokes.length > 0) {
    return {
      kind: 'writable',
      char: ch,
      strokes: cloneStrokes(kanjiStrokes, options.language, ch),
      isSutegana: false,
      hasDakuten: false,
      hasHandakuten: false,
      scriptKind: 'kanji'
    };
  }

  // Safe fallback for any unexpected non-Joyo symbol/punctuation so Mode A never stalls
  return {
    kind: 'auto_fill',
    char: ch,
    autoFillDelayMs: 220,
    isSutegana: false,
    scriptKind: 'punctuation'
  };
}

/**
 * Resolves an entire Japanese text string into an ordered array of character stroke descriptors.
 */
export async function resolveTextSequence(
  text: string,
  options: ResolveCharacterOptions = {}
): Promise<ResolvedCharacterStrokes[]> {
  await ensureVectorsLoaded();
  const chars = Array.from(text);
  const resolved: ResolvedCharacterStrokes[] = [];
  for (const ch of chars) {
    resolved.push(await resolveCharacterStrokes(ch, options));
  }
  return resolved;
}
