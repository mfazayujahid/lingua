import { StrokeDefinition } from '../../../shared/types';

export type StrokeLocale = 'id' | 'en';

export interface LocalizedStrokeGuidance {
  directionalHint: string;
  pedagogicalRule: string;
}

interface BilingualPair {
  id: string;
  en: string;
}

const STROKE_TYPE_FALLBACK_HINTS: Record<StrokeDefinition['strokeType'], BilingualPair> = {
  horizontal: {
    id: 'Tarik horizontal dari kiri ke kanan',
    en: 'Draw horizontally from left to right'
  },
  vertical: {
    id: 'Tarik vertikal dari atas ke bawah',
    en: 'Draw vertically from top to bottom'
  },
  left_fall: {
    id: 'Tarik miring dari kanan-atas ke kiri-bawah (Harai)',
    en: 'Sweep diagonally from top-right to bottom-left (Harai)'
  },
  right_fall: {
    id: 'Tarik miring dari kiri-atas ke kanan-bawah',
    en: 'Sweep diagonally from top-left to bottom-right'
  },
  dot: {
    id: 'Titikkan goresan pendek (Ten)',
    en: 'Tap a short accent dot (Ten)'
  },
  hook: {
    id: 'Tarik berbelok dengan kait (Hane/Kagi)',
    en: 'Draw with a turn or upward hook (Hane/Kagi)'
  }
};

const STROKE_TYPE_FALLBACK_RULES: Record<StrokeDefinition['strokeType'], BilingualPair> = {
  horizontal: {
    id: 'Goresan ㇐ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG horizontal (㇐) stroke.'
  },
  vertical: {
    id: 'Goresan ㇑ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG vertical (㇑) stroke.'
  },
  left_fall: {
    id: 'Goresan ㇒ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG left-sweeping (㇒) stroke.'
  },
  right_fall: {
    id: 'Goresan ㇏ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG right-sweeping (㇏) stroke.'
  },
  dot: {
    id: 'Goresan ㇔ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG dot (㇔) stroke.'
  },
  hook: {
    id: 'Goresan kait sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG hook stroke.'
  }
};

/**
 * Exact lookup table for all canonical directionalHint values across
 * kanjiVgLoader.ts, japaneseVectorResolver.ts, kanaSeeds.ts, and kanjiSeeds.ts.
 * Keys are stored lowercased and trimmed for resilient bidirectional lookup.
 */
const DIRECTIONAL_HINT_PAIRS: Array<BilingualPair & { aliases?: string[] }> = [
  // KanjiVG TYPE_MAP hints
  {
    id: 'Tarik horizontal dari kiri ke kanan',
    en: 'Draw horizontally from left to right'
  },
  {
    id: 'Tarik vertikal dari atas ke bawah',
    en: 'Draw vertically from top to bottom'
  },
  {
    id: 'Tarik miring dari kanan-atas ke kiri-bawah (Harai)',
    en: 'Sweep diagonally from top-right to bottom-left (Harai)'
  },
  {
    id: 'Tarik miring dari kiri-atas ke kanan-bawah',
    en: 'Sweep diagonally from top-left to bottom-right'
  },
  {
    id: 'Titikkan goresan pendek (Ten)',
    en: 'Tap a short accent dot (Ten)'
  },
  {
    id: 'Tarik berbelok dengan kait (Hane/Kagi)',
    en: 'Draw with a turn or hook (Hane/Kagi)'
  },

  // japaneseVectorResolver.ts hints (Noma, Choonpu, Dakuten, Handakuten)
  {
    id: 'Tarik miring dari kanan-atas ke kiri-bawah',
    en: 'Sweep diagonally from top-right to bottom-left'
  },
  {
    id: 'Tarik ke kanan lalu berbelok turun ke kiri-bawah',
    en: 'Draw right, then turn down toward bottom-left'
  },
  {
    id: 'Tarik garis horizontal lurus dari kiri ke kanan',
    en: 'Draw a straight horizontal line from left to right'
  },
  {
    id: 'Titik miring dakuten kiri (atas-kiri ke kanan-bawah)',
    en: 'Left dakuten diagonal dot (top-left to bottom-right)'
  },
  {
    id: 'Titik miring dakuten kanan (atas-kiri ke kanan-bawah)',
    en: 'Right dakuten diagonal dot (top-left to bottom-right)'
  },
  {
    id: 'Lingkaran kecil handakuten di sudut kanan atas',
    en: 'Small handakuten circle in the top-right corner'
  },

  // Kana & Kanji seed directionalHint values
  { id: 'Tarik dari kiri ke kanan', en: 'Left to Right' },
  { id: 'Tarik dari atas ke bawah', en: 'Top to Bottom' },
  { id: 'Tarik miring ke kiri-bawah', en: 'Down-Left Slant' },
  { id: 'Tarik miring ke kanan-bawah', en: 'Down-Right Slant' },
  { id: 'Lengkung halus berkesinambungan', en: 'Smooth Continuous Curve' },
  { id: 'Tarik ke kanan lalu melengkung turun-kiri berkait', en: 'Across and curving down-left hook' },
  { id: 'Tarik ke kanan lalu turun ke bawah', en: 'Across then down' },
  { id: 'Tarik ke kanan lalu turun-kiri', en: 'Across then down-left' },
  { id: 'Tarik diagonal ke kiri-bawah', en: 'Down-left diagonal' },
  { id: 'Lengkung diagonal ke kiri-bawah', en: 'Down-left diagonal curve' },
  { id: 'Titik diagonal ke kiri-bawah', en: 'Down-left diagonal dot' },
  { id: 'Sapuan diagonal ke kiri-bawah', en: 'Down-left diagonal sweep' },
  { id: 'Titik miring ke kiri-bawah', en: 'Down-left dot' },
  { id: 'Kaki miring ke kiri-bawah', en: 'Down-left foot' },
  { id: 'Langkah miring ke kiri-bawah', en: 'Down-left step' },
  { id: 'Sapuan ke kiri-bawah', en: 'Down-left sweep' },
  { id: 'Tulang sapuan ke kiri-bawah', en: 'Down-left sweeping spine' },
  { id: 'Lipatan ke kiri-bawah lalu kanan-bawah', en: 'Down-left then down-right fold' },
  { id: 'Kaki diagonal ke kanan-bawah', en: 'Down-right diagonal leg' },
  { id: 'Miring diagonal ke kanan-bawah', en: 'Down-right diagonal slant' },
  { id: 'Titik miring ke kanan-bawah', en: 'Down-right dot' },
  { id: 'Kaki miring ke kanan-bawah', en: 'Down-right foot' },
  { id: 'Tarik horizontal ke kanan lalu miring ke kiri-bawah', en: 'Horizontal across then down-left' },
  { id: 'Aksen keseimbangan bagian dalam', en: 'Interior balance accent' },
  { id: 'Tarik miring ke bawah-kiri', en: 'Left downward slant' },
  { id: 'Miring ke kiri', en: 'Left slant' },
  { id: 'Garis dasar dari kiri ke kanan', en: 'Left to Right baseline' },
  { id: 'Garis penutup dari kiri ke kanan', en: 'Left to Right closing' },
  { id: 'Tarik dari kiri ke kanan sedikit naik', en: 'Left to Right slightly rising' },
  { id: 'Tarik dari kiri ke kanan lalu turun ke bawah', en: 'Left to Right then Downward', aliases: ['Left to Right, then down'] },
  { id: 'Tarik dari kiri ke kanan, belok turun dan kait ke kiri', en: 'Left to Right, bend down and hook left' },
  { id: 'Tarik dari kiri ke kanan, lalu dari atas ke bawah', en: 'Left to Right, then Top to Bottom' },
  { id: 'Tarik dari kiri ke kanan, lalu turun dengan kait', en: 'Left to Right, then Top to Bottom with hook' },
  { id: 'Sapuan panjang ke kiri-bawah', en: 'Long down-left sweep' },
  { id: 'Titik di sebelah kanan', en: 'Right dot' },
  { id: 'Tarik miring ke bawah-kanan', en: 'Right downward slant' },
  { id: 'Miring ke kanan', en: 'Right slant' },
  { id: 'Miring pendek ke kiri-bawah', en: 'Short slant down-left' },
  { id: 'Sapuan meluncur ke kiri-bawah', en: 'Sweeping down-left' },
  { id: 'Lengkung sapuan ke kiri-bawah', en: 'Sweeping down-left curve' },
  { id: 'Kaki sapuan ke kiri-bawah', en: 'Sweeping down-left leg' },
  { id: 'Sapuan meluncur ke kanan-bawah', en: 'Sweeping down-right' },
  { id: 'Kaki sapuan ke kanan-bawah', en: 'Sweeping down-right leg' },
  { id: 'Miring sapuan ke kanan-bawah', en: 'Sweeping down-right slant' },
  { id: 'Titik mahkota di bagian atas', en: 'Top crown dot' },
  { id: 'Tarik dari atas ke bawah lalu melengkung ke kanan atas', en: 'Top to Bottom bending right upward' },
  { id: 'Tarik dari atas ke bawah sedikit melengkung ke kiri', en: 'Top to Bottom bending slightly left' },
  { id: 'Tarik dari atas ke bawah dengan kait', en: 'Top to Bottom hook', aliases: ['Top to Bottom, hooked at end', 'Vertical down with hook'] },
  { id: 'Tarik dari atas ke bawah dengan kait kecil', en: 'Top to Bottom with small hook' },
  { id: 'Tarik dari atas ke bawah dengan kait ke atas', en: 'Top to Bottom with upward hook', aliases: ['Vertical Downward with Upward Hook'] },
  { id: 'Tarik dari atas ke bawah, sedikit melengkung ke kanan', en: 'Top to Bottom, bending slightly right' },
  { id: 'Tarik dari atas ke bawah, lalu dari kiri ke kanan', en: 'Top to Bottom, then Left to Right' },
  { id: 'Tarik miring dari atas ke kiri-bawah', en: 'Top to Bottom-left slant' },
  { id: 'Titik di kiri-atas', en: 'Top-left dot' },
  { id: 'Tarik dari kanan-atas ke kiri-bawah', en: 'Top-right to Bottom-left' },
  { id: 'Jentikan diagonal ke kanan-atas', en: 'Up-right diagonal flick' },
  { id: 'Jentikan ke kanan-atas', en: 'Upward-right flick' },
  { id: 'Jentikan miring ke atas', en: 'Upward-slanted flick' }
];

const HINT_INDEX = new Map<string, BilingualPair>();
for (const entry of DIRECTIONAL_HINT_PAIRS) {
  const pair: BilingualPair = { id: entry.id, en: entry.en };
  HINT_INDEX.set(entry.id.trim().toLowerCase(), pair);
  HINT_INDEX.set(entry.en.trim().toLowerCase(), pair);
  if (entry.aliases) {
    for (const alias of entry.aliases) {
      HINT_INDEX.set(alias.trim().toLowerCase(), pair);
    }
  }
}

/**
 * Exact lookup table for all canonical pedagogicalRule values across
 * kanjiVgLoader.ts, japaneseVectorResolver.ts, and kanjiSeeds.ts.
 */
const PEDAGOGICAL_RULE_PAIRS: BilingualPair[] = [
  // KanjiVG TYPE_MAP rules
  {
    id: 'Goresan ㇐ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG horizontal (㇐) stroke.'
  },
  {
    id: 'Goresan ㇑ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG vertical (㇑) stroke.'
  },
  {
    id: 'Goresan ㇒ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG left-sweeping (㇒) stroke.'
  },
  {
    id: 'Goresan ㇏ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG right-sweeping (㇏) stroke.'
  },
  {
    id: 'Goresan ㇔ sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG dot (㇔) stroke.'
  },
  {
    id: 'Goresan kait sesuai standar kaligrafi KanjiVG.',
    en: 'Standard KanjiVG hook stroke.'
  },

  // japaneseVectorResolver.ts rules
  {
    id: 'Goresan 1 tanda pengulangan 々 (KanjiVG).',
    en: 'Stroke 1 of iteration mark 々 (KanjiVG).'
  },
  {
    id: 'Goresan 2 tanda pengulangan 々 (KanjiVG).',
    en: 'Stroke 2 of iteration mark 々 (KanjiVG).'
  },
  {
    id: 'Goresan 3 tanda pengulangan 々 (KanjiVG).',
    en: 'Stroke 3 of iteration mark 々 (KanjiVG).'
  },
  {
    id: 'Tanda vokal panjang Katakana (ー / Chōonpu).',
    en: 'Katakana long vowel mark (ー / Chōonpu).'
  },
  {
    id: 'Dakuten (゛) goresan 1 di sudut kanan atas.',
    en: 'Dakuten (゛) stroke 1 at the top-right corner.'
  },
  {
    id: 'Dakuten (゛) goresan 2 di sudut kanan atas.',
    en: 'Dakuten (゛) stroke 2 at the top-right corner.'
  },
  {
    id: 'Handakuten (゜) lingkaran kecil di sudut kanan atas.',
    en: 'Handakuten (゜) small circle at the top-right corner.'
  },

  // Seed Kanji pedagogical rules (kanjiSeeds.ts)
  { id: 'Garis horizontal dasar yang menutup bingkai bawah dengan mantap.', en: 'Baseline horizontal firmly sealing the bottom enclosure.' },
  { id: 'Garis horizontal dasar di bagian bawah.', en: 'Bottom baseline bar.' },
  { id: 'Garis horizontal dasar penutup bagian bawah.', en: 'Bottom closing baseline horizontal.' },
  { id: 'Garis horizontal penutup bagian bawah.', en: 'Bottom closing horizontal seal.' },
  { id: 'Garis horizontal bawah yang menutup bingkai dengan rapat.', en: 'Bottom horizontal bar securely sealing the enclosure.' },
  { id: 'Garis horizontal bawah sebagai fondasi terpanjang.', en: 'Bottom horizontal bar, longest base foundation.' },
  { id: 'Garis dasar horizontal bawah yang lebih lebar.', en: 'Bottom horizontal baseline, wider foundation.' },
  { id: 'Garis horizontal penutup kotak bagian bawah.', en: 'Bottom horizontal box closure.' },
  { id: 'Garis horizontal penutup bawah pada elemen mulut (口).', en: 'Bottom horizontal closing stroke of the mouth (口) element.' },
  { id: 'Garis horizontal fondasi penyeimbang bagian bawah.', en: 'Bottom stabilizing horizontal foundation bar.' },
  { id: 'Garis dasar lebar sebagai fondasi bawah.', en: 'Bottom wide baseline foundation.' },
  { id: 'Titik mahkota di tengah atas.', en: 'Central crown dot.' },
  { id: 'Puncak gunung tertinggi di bagian tengah.', en: 'Central highest mountain peak.' },
  { id: 'Tulang vertikal panjang di tengah yang menembus seluruh lapisan.', en: 'Central long vertical spine piercing all levels.' },
  { id: 'Tulang vertikal tengah yang menembus bagian dalam.', en: 'Central piercing vertical spine.' },
  { id: 'Tulang sapuan tengah meluncur ke kiri bawah.', en: 'Central sweeping spine to bottom left.' },
  { id: 'Tulang sapuan bagian tengah.', en: 'Central sweeping spine.' },
  { id: 'Tulang vertikal tengah dengan kait.', en: 'Central vertical hook spine.' },
  { id: 'Kait vertikal di bagian tengah.', en: 'Central vertical hook.' },
  { id: 'Tulang vertikal tengah berkait di ujung bawah.', en: 'Central vertical hooked spine.' },
  { id: 'Batang vertikal tengah yang menembus lurus.', en: 'Central vertical piercing bar.' },
  { id: 'Tulang vertikal bagian tengah.', en: 'Central vertical spine.' },
  { id: 'Batang vertikal utama di bagian tengah.', en: 'Central vertical trunk.' },
  { id: 'Atap bingkai mahkota di bagian atas.', en: 'Crown enclosure roof.' },
  { id: 'Garis horizontal tengah pada bagian mahkota.', en: 'Crown middle horizontal.' },
  { id: 'Tulang vertikal luar kiri pada bagian mahkota.', en: 'Crown outer left vertical spine.' },
  { id: 'Garis horizontal komponen paling kanan.', en: 'Far right component horizontal.' },
  { id: 'Kaki sapuan kiri komponen paling kanan.', en: 'Far right component sweeping left leg.' },
  { id: 'Goresan miring kiri-atas komponen paling kanan.', en: 'Far right component upper left slant.' },
  { id: 'Kaki lebar miring ke kanan-bawah komponen paling kanan.', en: 'Far right component wide right-falling foot.' },
  { id: 'Garis horizontal fondasi dasar yang mantap.', en: 'Firm baseline foundation horizontal.' },
  { id: 'Garis horizontal pertama.', en: 'First horizontal bar.' },
  { id: 'Garis horizontal lalu berbelok turun kanan pada elemen mulut (口).', en: 'Horizontal and right-falling bend of the mouth (口) element.' },
  { id: 'Rentangan garis horizontal yang lebar.', en: 'Horizontal arms spread wide.' },
  { id: 'Palang cabang horizontal.', en: 'Horizontal branch crossbar.' },
  { id: 'Palang horizontal yang berbelok turun membentuk kait.', en: 'Horizontal cross bending down into hook.' },
  { id: 'Palang horizontal ditarik terlebih dahulu.', en: 'Horizontal crossbeam drawn first.' },
  { id: 'Cabang melengkung kiri bagian dalam.', en: 'Inner left curved branch.' },
  { id: 'Garis vertikal kiri bagian dalam.', en: 'Inner left vertical.' },
  { id: 'Goresan kanan bagian dalam yang sedikit melengkung.', en: 'Inner right stroke bending slightly.' },
  { id: 'Garis vertikal kanan bagian dalam.', en: 'Inner right vertical.' },
  { id: 'Titik aksen dalam pada komponen kanan.', en: 'Interior accent dot of right component.' },
  { id: 'Garis horizontal dasar bagian dalam.', en: 'Interior baseline horizontal.' },
  { id: 'Garis pembagi tengah bagian dalam sebelum menutup.', en: 'Interior central dividing bar before closing.' },
  { id: 'Kaki kiri bawah bagian dalam.', en: 'Interior lower left foot.' },
  { id: 'Kaki kanan bawah bagian dalam.', en: 'Interior lower right foot.' },
  { id: 'Garis horizontal tengah bagian dalam.', en: 'Interior middle horizontal.' },
  { id: 'Garis horizontal atas bagian dalam.', en: 'Interior top horizontal.' },
  { id: 'Pembatas vertikal bagian dalam.', en: 'Interior vertical divider.' },
  { id: 'Garis horizontal dasar komponen kiri.', en: 'Left component baseline horizontal.' },
  { id: 'Goresan miring naik di dasar komponen kiri.', en: 'Left component bottom upward slant.' },
  { id: 'Tulang tengah komponen kiri.', en: 'Left component central spine.' },
  { id: 'Garis vertikal atas tengah komponen kiri.', en: 'Left component central upper vertical.' },
  { id: 'Garis vertikal bawah komponen kiri.', en: 'Left component lower vertical.' },
  { id: 'Garis horizontal tengah komponen kiri.', en: 'Left component middle horizontal.' },
  { id: 'Garis horizontal atas komponen kiri.', en: 'Left component upper horizontal.' },
  { id: 'Goresan miring atas komponen kiri.', en: 'Left component upper slant.' },
  { id: 'Goresan aksen diagonal kiri.', en: 'Left diagonal accent stroke.' },
  { id: 'Cabang diagonal kiri ditarik ketiga.', en: 'Left diagonal branch drawn third.' },
  { id: 'Titik diagonal sebelah kiri.', en: 'Left diagonal dot.' },
  { id: 'Akar diagonal sebelah kiri.', en: 'Left diagonal root.' },
  { id: 'Tulang diagonal kiri menyapu halus ke kiri-bawah.', en: 'Left diagonal spine sweeping gently down-left.' },
  { id: 'Goresan diagonal kiri menyapu ke kiri-bawah.', en: 'Left diagonal stroke sweeping down-left.' },
  { id: 'Sapuan diagonal kiri.', en: 'Left diagonal sweep.' },
  { id: 'Lengkung turun kiri memotong secara diagonal.', en: 'Left downward curve slicing diagonally.' },
  { id: 'Percikan api sebelah kiri.', en: 'Left flame spark.' },
  { id: 'Percikan dalam sebelah kiri.', en: 'Left inner spark.' },
  { id: 'Garis dasar penutup radikal mulut sebelah kiri.', en: 'Left mouth radical closing baseline.' },
  { id: 'Dinding atas dan kanan radikal mulut sebelah kiri.', en: 'Left mouth radical top and right wall.' },
  { id: 'Dinding vertikal radikal mulut sebelah kiri.', en: 'Left mouth radical vertical wall.' },
  { id: 'Dinding bingkai luar sebelah kiri.', en: 'Left outer framing wall.' },
  { id: 'Lereng kiri turun lalu bersambung horizontal membentuk lembah.', en: 'Left ridge descending and horizontal connecting valley.' },
  { id: 'Aliran sungai kiri melengkung halus ke kiri.', en: 'Left river stream bending gently left.' },
  { id: 'Kait vertikal tengah radikal benang kiri.', en: 'Left thread radical central vertical hook.' },
  { id: 'Titik kiri radikal benang kiri.', en: 'Left thread radical left dot.' },
  { id: 'Lipatan bawah radikal benang kiri.', en: 'Left thread radical lower fold.' },
  { id: 'Titik kanan radikal benang kiri.', en: 'Left thread radical right dot.' },
  { id: 'Lipatan atas radikal benang kiri.', en: 'Left thread radical upper fold.' },
  { id: 'Dinding vertikal kiri kotak.', en: 'Left vertical box wall.' },
  { id: 'Garis vertikal kiri elemen mulut (口).', en: 'Left vertical line of the mouth (口) element.' },
  { id: 'Batas vertikal tegak sebelah kiri bingkai.', en: 'Left vertical upright boundary of enclosure.' },
  { id: 'Batas vertikal tegak sebelah kiri.', en: 'Left vertical upright boundary.' },
  { id: 'Bingkai pembatas vertikal tegak sebelah kiri.', en: 'Left vertical upright bounding frame.' },
  { id: 'Goresan vertikal tegak sebelah kiri.', en: 'Left vertical upright stroke.' },
  { id: 'Dinding vertikal kiri mulut bagian bawah.', en: 'Left vertical wall of bottom mouth.' },
  { id: 'Goresan miring jatuh-kiri pada radikal ninben (亻).', en: 'Left-falling slant stroke of ninben (亻) radical.' },
  { id: 'Palang horizontal dasar yang panjang.', en: 'Long base horizontal crossbeam.' },
  { id: 'Balok horizontal tengah yang panjang.', en: 'Long middle horizontal beam.' },
  { id: 'Balok horizontal utama yang panjang.', en: 'Long primary horizontal beam.' },
  { id: 'Goresan vertikal panjang pada 丁 diakhiri kait naik yang tegas.', en: 'Long vertical stroke of 丁 ending with a crisp upward hook.' },
  { id: 'Aksen keseimbangan tengah komponen bawah.', en: 'Lower component center balance accent.' },
  { id: 'Palang horizontal besar komponen bawah.', en: 'Lower component large horizontal crossbeam.' },
  { id: 'Kaki sapuan kiri komponen bawah.', en: 'Lower component sweeping left leg.' },
  { id: 'Kaki sapuan kanan komponen bawah.', en: 'Lower component sweeping right leg.' },
  { id: 'Garis horizontal pendek di bawah menandai asal/akar.', en: 'Lower horizontal dash marks origin/root.' },
  { id: 'Garis horizontal bagian dalam bawah.', en: 'Lower interior horizontal bar.' },
  { id: 'Garis pembagi horizontal dalam bagian bawah.', en: 'Lower internal dividing horizontal.' },
  { id: 'Langkah diagonal kiri bawah.', en: 'Lower left diagonal step.' },
  { id: 'Goresan naik di kiri bawah.', en: 'Lower left rising stroke.' },
  { id: 'Garis horizontal pendek di bagian bawah.', en: 'Lower short horizontal bar.' },
  { id: 'Garis horizontal penghubung bagian tengah.', en: 'Middle connecting horizontal bar.' },
  { id: 'Garis horizontal tengah, paling pendek di antara ketiganya.', en: 'Middle horizontal bar, shortest of the three.' },
  { id: 'Garis horizontal tengah.', en: 'Middle horizontal bar.' },
  { id: 'Garis horizontal tengah yang berbelok turun ke kanan.', en: 'Middle horizontal bending down right.' },
  { id: 'Garis pembagi horizontal dalam bagian tengah.', en: 'Middle internal dividing horizontal.' },
  { id: 'Aliran sungai tengah yang lebih pendek.', en: 'Middle shorter river stream.' },
  { id: 'Dinding bingkai luar sebelah kanan.', en: 'Outer right framing wall.' },
  { id: 'Jentikan naik pada radikal.', en: 'Radical rising flick.' },
  { id: 'Garis horizontal atas pada radikal.', en: 'Radical upper horizontal bar.' },
  { id: 'Garis horizontal bagian atas radikal.', en: 'Radical upper horizontal.' },
  { id: 'Goresan miring naik pada radikal.', en: 'Radical upward rising slash.' },
  { id: 'Tulang kait vertikal pada radikal.', en: 'Radical vertical hook spine.' },
  { id: 'Titik aksen penyeimbang kanan pada radikal.', en: 'Right balancing accent dot of radical.' },
  { id: 'Ekor bawah komponen kanan dengan kait tegas.', en: 'Right component bottom tail with decisive hook.' },
  { id: 'Garis horizontal komponen kanan.', en: 'Right component horizontal bar.' },
  { id: 'Tulang vertikal kiri komponen kanan.', en: 'Right component left vertical spine.' },
  { id: 'Sapuan panjang jatuh-kiri komponen kanan.', en: 'Right component long left-falling sweep.' },
  { id: 'Garis horizontal tengah komponen kanan.', en: 'Right component middle horizontal bar.' },
  { id: 'Kaki kuat jatuh-kanan komponen kanan.', en: 'Right component powerful right-falling leg.' },
  { id: 'Kotak berkait atas komponen kanan.', en: 'Right component top hook box.' },
  { id: 'Goresan miring kiri-atas komponen kanan.', en: 'Right component upper left slant.' },
  { id: 'Tulang kait vertikal komponen kanan.', en: 'Right component vertical hook spine.' },
  { id: 'Goresan aksen diagonal kanan.', en: 'Right diagonal accent stroke.' },
  { id: 'Cabang diagonal kanan ditarik keempat.', en: 'Right diagonal branch drawn fourth.' },
  { id: 'Kaki diagonal kanan menyapu ke kanan-bawah.', en: 'Right diagonal leg sweeping down right.' },
  { id: 'Akar diagonal sebelah kanan.', en: 'Right diagonal root.' },
  { id: 'Goresan miring diagonal kanan.', en: 'Right diagonal slant.' },
  { id: 'Goresan diagonal kanan mulai lebih tinggi lalu menyapu ke kanan-bawah.', en: 'Right diagonal stroke starting higher and sweeping down-right.' },
  { id: 'Goresan turun sebelah kanan.', en: 'Right downward stroke.' },
  { id: 'Percikan api sebelah kanan.', en: 'Right flame spark.' },
  { id: 'Percikan dalam sebelah kanan.', en: 'Right inner spark.' },
  { id: 'Lipatan bawah sebelah kanan.', en: 'Right lower fold.' },
  { id: 'Kaki sapuan kiri bagian kanan bawah.', en: 'Right lower sweeping left leg.' },
  { id: 'Kaki sapuan kanan bagian kanan bawah.', en: 'Right lower sweeping right leg.' },
  { id: 'Garis horizontal dasar bagian kanan tengah.', en: 'Right middle baseline horizontal.' },
  { id: 'Garis horizontal bagian kanan tengah.', en: 'Right middle horizontal.' },
  { id: 'Goresan miring kiri bagian kanan tengah.', en: 'Right middle left slant.' },
  { id: 'Garis vertikal menembus bagian kanan tengah.', en: 'Right middle piercing vertical.' },
  { id: 'Punggung gunung sebelah kanan.', en: 'Right mountain ridge.' },
  { id: 'Aliran sungai kanan yang lurus dan panjang.', en: 'Right straight long river stream.' },
  { id: 'Kaki penopang kanan bercabang dari goresan 1.', en: 'Right supporting leg branching from stroke 1.' },
  { id: 'Kaki penopang sebelah kanan.', en: 'Right supporting leg.' },
  { id: 'Garis horizontal tengah komponen kanan atas.', en: 'Right upper component middle horizontal.' },
  { id: 'Garis horizontal atas komponen kanan atas.', en: 'Right upper component top horizontal.' },
  { id: 'Garis vertikal komponen kanan atas.', en: 'Right upper component vertical.' },
  { id: 'Palang horizontal mahkota kanan atas.', en: 'Right upper crown horizontal crossbar.' },
  { id: 'Lipatan horizontal mahkota kanan atas.', en: 'Right upper crown horizontal-fold.' },
  { id: 'Miring atap jatuh-kanan yang seimbang.', en: 'Right-falling balanced roof slant.' },
  { id: 'Garis horizontal kedua.', en: 'Second horizontal bar.' },
  { id: 'Garis horizontal pendek berbelok ke kiri-bawah menjadi miring diagonal.', en: 'Short horizontal bending down-left into diagonal slant.' },
  { id: 'Batang vertikal pendek bagian dalam.', en: 'Short inner vertical stem.' },
  { id: 'Garis horizontal pendek bagian atas.', en: 'Short upper horizontal.' },
  { id: 'Satu goresan horizontal tegas ditarik mantap dari kiri ke kanan.', en: 'Single bold horizontal stroke drawn firmly from left to right.' },
  { id: 'Goresan vertikal tengah yang sedikit miring.', en: 'Slanted central vertical stroke.' },
  { id: 'Palang horizontal sedikit menanjak.', en: 'Slightly rising horizontal crossbar.' },
  { id: 'Tulang vertikal lurus turun melewati komponen kiri.', en: 'Straight vertical spine descending through left component.' },
  { id: 'Puncak atap sapuan jatuh-kiri.', en: 'Sweeping left-falling roof apex.' },
  { id: 'Titik atau goresan pendek di tengah atas.', en: 'Top central dot/dash.' },
  { id: 'Titik mahkota atas pada radikal.', en: 'Top crown dot of radical.' },
  { id: 'Garis horizontal atas melintang lalu dinding vertikal kanan kotak.', en: 'Top horizontal across and right vertical box wall.' },
  { id: 'Garis horizontal atas melintang lalu bingkai vertikal kanan.', en: 'Top horizontal across and right vertical frame.' },
  { id: 'Garis horizontal atas melintang lalu berbelok turun ke bingkai kanan.', en: 'Top horizontal across, bending down right vertical frame.' },
  { id: 'Garis horizontal atas melintang, berbelok turun kanan dengan kait.', en: 'Top horizontal across, bending down right vertical with hook.' },
  { id: 'Garis horizontal atas melintang lalu berbelok tajam 90 derajat ke bawah.', en: 'Top horizontal across, bending sharply 90 deg down.' },
  { id: 'Garis horizontal atas dan dinding vertikal kanan mulut.', en: 'Top horizontal and right vertical wall of mouth.' },
  { id: 'Garis horizontal atas berukuran sedang.', en: 'Top horizontal bar of medium length.' },
  { id: 'Garis horizontal atas pada komponen 可.', en: 'Top horizontal bar of the 可 component.' },
  { id: 'Garis horizontal atas, lebih pendek dari garis dasar.', en: 'Top horizontal bar, shorter than base.' },
  { id: 'Palang horizontal bagian atas.', en: 'Top horizontal crossbar.' },
  { id: 'Mahkota horizontal bagian atas.', en: 'Top horizontal crown.' },
  { id: 'Goresan diagonal pendek di kiri atas.', en: 'Top left short diagonal.' },
  { id: 'Atap sapuan kiri atas.', en: 'Top left sweeping roof.' },
  { id: 'Atap sapuan kanan atas.', en: 'Top right sweeping roof.' },
  { id: 'Goresan miring tengah atas.', en: 'Upper central slant.' },
  { id: 'Garis horizontal atas pada komponen kanan.', en: 'Upper horizontal bar of right component.' },
  { id: 'Garis horizontal bagian atas.', en: 'Upper horizontal bar.' },
  { id: 'Garis horizontal atas bagian dalam.', en: 'Upper interior horizontal bar.' },
  { id: 'Garis horizontal bawah komponen kiri atas.', en: 'Upper left component bottom horizontal.' },
  { id: 'Garis horizontal atas komponen kiri atas.', en: 'Upper left component top horizontal.' },
  { id: 'Tulang vertikal komponen kiri atas.', en: 'Upper left component vertical spine.' },
  { id: 'Goresan diagonal kiri atas.', en: 'Upper left diagonal stroke.' },
  { id: 'Sabetan melengkung komponen kanan atas.', en: 'Upper right component curved slash.' },
  { id: 'Kait pedang komponen kanan atas.', en: 'Upper right component sword hook.' },
  { id: 'Tulang vertikal tengah membelah garis horizontal.', en: 'Vertical central spine bisecting the horizontal.' },
  { id: 'Batang vertikal bagian tengah.', en: 'Vertical central stem.' },
  { id: 'Batang vertikal turun pada radikal ninben (亻).', en: 'Vertical downward stem of ninben (亻) radical.' },
  { id: 'Garis vertikal turun, melengkung halus ke kanan dengan sedikit kait ke atas.', en: 'Vertical dropping down, bending smoothly right with slight upturn.' },
  { id: 'Garis horizontal dasar lebar yang menyempurnakan karakter.', en: 'Wide bottom ground horizontal completing character.' },
  { id: 'Palang horizontal yang lebar.', en: 'Wide horizontal crossbar.' },
  { id: 'Balok silang horizontal yang lebar.', en: 'Wide horizontal crossbeam.' }
];

const RULE_INDEX = new Map<string, BilingualPair>();
for (const pair of PEDAGOGICAL_RULE_PAIRS) {
  RULE_INDEX.set(pair.id.trim().toLowerCase(), pair);
  RULE_INDEX.set(pair.en.trim().toLowerCase(), pair);
}

function normalizeLocale(language: string | undefined): StrokeLocale {
  return language === 'en' ? 'en' : 'id';
}

export function localizeDirectionalHint(
  hint: string | undefined,
  language: string = 'id',
  strokeType?: StrokeDefinition['strokeType']
): string {
  const locale = normalizeLocale(language);
  const raw = (hint || '').trim();

  if (raw) {
    const exact = HINT_INDEX.get(raw.toLowerCase());
    if (exact) {
      return exact[locale];
    }
  }

  if (strokeType && STROKE_TYPE_FALLBACK_HINTS[strokeType]) {
    return STROKE_TYPE_FALLBACK_HINTS[strokeType][locale];
  }

  return locale === 'id'
    ? 'Tarik goresan di dalam kisi kaligrafi.'
    : 'Draw the stroke inside the calligraphic grid.';
}

export function localizePedagogicalRule(
  rule: string | undefined,
  language: string = 'id',
  stroke?: Partial<StrokeDefinition>,
  char?: string
): string {
  const locale = normalizeLocale(language);
  const raw = (rule || '').trim();

  if (raw) {
    const exact = RULE_INDEX.get(raw.toLowerCase());
    if (exact) {
      return exact[locale];
    }

    // Dynamic Kana/character pattern: "Stroke N of X" <-> "Goresan N dari X"
    const enStrokeOfMatch = raw.match(/^Stroke\s+(\d+)\s+of\s+(.+?)\.?$/i);
    if (enStrokeOfMatch) {
      const [, idx, target] = enStrokeOfMatch;
      return locale === 'id' ? `Goresan ${idx} dari ${target}` : `Stroke ${idx} of ${target}`;
    }

    const idStrokeOfMatch = raw.match(/^Goresan\s+(\d+)\s+dari\s+(.+?)\.?$/i);
    if (idStrokeOfMatch) {
      const [, idx, target] = idStrokeOfMatch;
      return locale === 'id' ? `Goresan ${idx} dari ${target}` : `Stroke ${idx} of ${target}`;
    }

    // Dynamic KanjiVG pattern: "Goresan <glyph> sesuai standar kaligrafi KanjiVG."
    const kvgMatch = raw.match(/^Goresan\s+(.+?)\s+sesuai standar kaligrafi KanjiVG\.?$/i);
    if (kvgMatch) {
      const glyph = kvgMatch[1];
      return locale === 'id'
        ? `Goresan ${glyph} sesuai standar kaligrafi KanjiVG.`
        : `Standard KanjiVG ${glyph} stroke.`;
    }
  }

  if (stroke?.strokeType && STROKE_TYPE_FALLBACK_RULES[stroke.strokeType]) {
    return STROKE_TYPE_FALLBACK_RULES[stroke.strokeType][locale];
  }

  if (stroke?.strokeIndex && char) {
    return locale === 'id'
      ? `Goresan ${stroke.strokeIndex} dari ${char}`
      : `Stroke ${stroke.strokeIndex} of ${char}`;
  }

  return '';
}

export function localizeStrokeGuidance(
  stroke: Partial<StrokeDefinition> | undefined,
  language: string = 'id',
  char?: string
): LocalizedStrokeGuidance {
  if (!stroke) {
    const locale = normalizeLocale(language);
    return {
      directionalHint:
        locale === 'id'
          ? 'Tarik goresan di dalam kisi kaligrafi.'
          : 'Draw the stroke inside the calligraphic grid.',
      pedagogicalRule: ''
    };
  }

  return {
    directionalHint: localizeDirectionalHint(stroke.directionalHint, language, stroke.strokeType),
    pedagogicalRule: localizePedagogicalRule(stroke.pedagogicalRule, language, stroke, char)
  };
}
