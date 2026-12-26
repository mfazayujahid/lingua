// Authentic 5-Tier JLPT Official Mock Exam Bank & Scoring Utilities (N5 to N1)
// Expanded 3x unique pool: N5=36, N4=24, N3=18, N2=21, N1=18 (117 unique authentic questions total)
// Conforms to docs/SPEC.md §1-6 and docs/USER_FLOWS.md Scenarios 69-75

import { stripFurigana } from '../../../shared/furigana';
import { assembleRandomizedExam, stripOptionPrefix } from '../lib/examRandomizer';

export type JLPTLevelTier = 'n5' | 'n4' | 'n3' | 'n2' | 'n1';

export interface JLPTSessionSpec {
  sessionNumber: number;
  titleJp: string;
  titleEn: string;
  titleId: string;
  durationMinutes: number;
  categories: ('language_knowledge' | 'reading' | 'listening')[];
}

export interface JLPTLevelMetadata {
  tier: JLPTLevelTier;
  levelCode: `jlpt_${JLPTLevelTier}`;
  label: string;
  subtitleId: string;
  subtitleEn: string;
  passThreshold: number;
  totalScale: number;
  sectionalCutoff: number;
  combinedLangReadCutoff?: number; // 38/120 for N4 & N5
  totalDurationMinutes: number;
  furiganaRuleId: string;
  furiganaRuleEn: string;
  furiganaPolicy: 'full' | 'partial' | 'none';
  sessions: JLPTSessionSpec[];
  colorAccent: string;
  packSize: number;
}

export interface JLPTPassageItem {
  id: string;
  partNumber: number;
  passageType: 'short' | 'medium' | 'long' | 'comparative' | 'information_retrieval';
  titleJp: string;
  titleEn: string;
  titleId: string;
  textJp: string;
  textB?: string; // For comparative dual-text in N2/N1
}

export interface JLPTQuestionItem {
  id: string;
  questionNumber: number;
  sessionNumber: number;
  mondaiNumber: number;
  mondaiTitleJp: string;
  mondaiTitleId: string;
  mondaiTitleEn: string;
  sectionCategory: 'language_knowledge' | 'reading' | 'listening';
  itemType: 'mcq' | 'star_sentence' | 'cloze' | 'chokai_audio';
  prompt: string;
  stimulusText?: string;
  passageId?: string;
  audioScriptJp?: string;
  audioSpeakers?: string;
  audioDurationSec?: number;
  scrambledChunks?: [string, string, string, string];
  starPosition?: 1 | 2 | 3 | 4;
  options: string[];
  correctAnswer: string;
  explanation: string;
  explanationId: string;
  trapType?: string;
  trapNoteId?: string;
  trapNoteEn?: string;
  groupId?: string;
  groupOrder?: number;
  groupTitle?: string;
  displayNumber?: number;
  canonicalAnswer?: string;
  optionsShuffled?: boolean;
}

export interface JLPTFullExamPackage {
  id: string;
  levelCode: `jlpt_${JLPTLevelTier}`;
  tier: JLPTLevelTier;
  packNumber: number;
  titleEn: string;
  titleId: string;
  titleJp: string;
  thematicFocusEn: string;
  thematicFocusId: string;
  totalDurationMinutes: number;
  passThresholdScore: number;
  furiganaPolicy: 'full' | 'partial' | 'none';
  sessions: JLPTSessionSpec[];
  passages: JLPTPassageItem[];
  questions: JLPTQuestionItem[];
  poolSize?: number;
}

export interface JLPTDetailedScoreResult {
  attemptId: string;
  packageId: string;
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  packNumber: number;
  rawScore: number;
  totalQuestions: number;
  accuracyPct: number;
  scaledScore: number;
  passThreshold: number;
  overallPassed: boolean;
  sectionalCutoffFailed: boolean;
  verdictJp: '合格' | '不合格' | '{合格|ごうかく}' | '{不合格|ふごうかく}';
  verdictId: 'LULUS' | 'TIDAK LULUS';
  verdictEn: 'PASSED' | 'FAILED';
  cutoffAlertId?: string;
  cutoffAlertEn?: string;
  isLowerTier: boolean;
  sectionalScores: {
    languageKnowledge: { raw: number; total: number; scaled: number; maxScaled: number; cutoff: number; cutoffPassed: boolean };
    reading: { raw: number; total: number; scaled: number; maxScaled: number; cutoff: number; cutoffPassed: boolean };
    listening: { raw: number; total: number; scaled: number; maxScaled: number; cutoff: number; cutoffPassed: boolean };
    combinedLangRead?: { raw: number; total: number; scaled: number; maxScaled: number; cutoff: number; cutoffPassed: boolean };
  };
  radarCriteria: {
    kanjiVocabPct: number;
    grammarPct: number;
    readingPct: number;
    listeningPct: number;
  };
  questionEvaluations: {
    questionId: string;
    questionNumber: number;
    sessionNumber: number;
    sectionCategory: 'language_knowledge' | 'reading' | 'listening';
    itemType: string;
    prompt: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    explanationId: string;
    trapNoteId?: string;
    trapNoteEn?: string;
    scrambledChunks?: [string, string, string, string];
    starPosition?: 1 | 2 | 3 | 4;
  }[];
  timeSpentSeconds: number;
  completedAt: string;
}

export const JLPT_LEVEL_SPECS: Record<JLPTLevelTier, JLPTLevelMetadata> = {
  n5: {
    tier: 'n5',
    levelCode: 'jlpt_n5',
    label: 'JLPT N5',
    subtitleId: 'Tingkat Dasar Fondasional (Pemula)',
    subtitleEn: 'Foundational Beginner Level',
    passThreshold: 80,
    totalScale: 180,
    sectionalCutoff: 19,
    combinedLangReadCutoff: 38,
    totalDurationMinutes: 90,
    furiganaRuleId: '100% Penuh (Seluruh Kanji dilengkapi Furigana)',
    furiganaRuleEn: '100% Full Furigana on all Kanji',
    furiganaPolicy: 'full',
    colorAccent: 'emerald',
    packSize: 12,
    sessions: [
      { sessionNumber: 1, titleJp: '{言語|げんご}{知識|ちしき}（{文字|もじ}・{語彙|ごい}）', titleEn: 'Language Knowledge (Kanji/Vocab)', titleId: 'Sesi 1: Huruf & Kosakata', durationMinutes: 20, categories: ['language_knowledge'] },
      { sessionNumber: 2, titleJp: '{言語|げんご}{知識|ちしき}（{文法|ぶんぽう}）・{読解|どっかい}', titleEn: 'Grammar & Reading (Dokkai)', titleId: 'Sesi 2: Tata Bahasa & Membaca', durationMinutes: 40, categories: ['language_knowledge', 'reading'] },
      { sessionNumber: 3, titleJp: '{聴解|ちょうかい}', titleEn: 'Listening Comprehension (Chokai)', titleId: 'Sesi 3: Menyimak (Chokai)', durationMinutes: 30, categories: ['listening'] }
    ]
  },
  n4: {
    tier: 'n4',
    levelCode: 'jlpt_n4',
    label: 'JLPT N4',
    subtitleId: 'Komunikasi Sehari-hari Dasar',
    subtitleEn: 'Basic Everyday Communication',
    passThreshold: 90,
    totalScale: 180,
    sectionalCutoff: 19,
    combinedLangReadCutoff: 38,
    totalDurationMinutes: 115,
    furiganaRuleId: '100% Penuh (Seluruh Kanji dilengkapi Furigana)',
    furiganaRuleEn: '100% Full Furigana on all Kanji',
    furiganaPolicy: 'full',
    colorAccent: 'teal',
    packSize: 8,
    sessions: [
      { sessionNumber: 1, titleJp: '{言語|げんご}{知識|ちしき}（{文字|もじ}・{語彙|ごい}）', titleEn: 'Language Knowledge (Kanji/Vocab)', titleId: 'Sesi 1: Huruf & Kosakata', durationMinutes: 25, categories: ['language_knowledge'] },
      { sessionNumber: 2, titleJp: '{言語|げんご}{知識|ちしき}（{文法|ぶんぽう}）・{読解|どっかい}', titleEn: 'Grammar & Reading (Dokkai)', titleId: 'Sesi 2: Tata Bahasa & Membaca', durationMinutes: 55, categories: ['language_knowledge', 'reading'] },
      { sessionNumber: 3, titleJp: '{聴解|ちょうかい}', titleEn: 'Listening Comprehension (Chokai)', titleId: 'Sesi 3: Menyimak (Chokai)', durationMinutes: 35, categories: ['listening'] }
    ]
  },
  n3: {
    tier: 'n3',
    levelCode: 'jlpt_n3',
    label: 'JLPT N3',
    subtitleId: 'Jembatan Menuju Tingkat Menengah',
    subtitleEn: 'Bridge to Intermediate Fluency',
    passThreshold: 95,
    totalScale: 180,
    sectionalCutoff: 19,
    totalDurationMinutes: 140,
    furiganaRuleId: 'Parsial (Kanji N5/N4 polos, Kanji N3+ ber-Furigana)',
    furiganaRuleEn: 'Partial (No Furigana on N5/N4, kept on N3+)',
    furiganaPolicy: 'partial',
    colorAccent: 'amber',
    packSize: 6,
    sessions: [
      { sessionNumber: 1, titleJp: '{言語|げんご}{知識|ちしき}（{文字|もじ}・{語彙|ごい}）', titleEn: 'Language Knowledge (Kanji/Vocab)', titleId: 'Sesi 1: Huruf & Kosakata', durationMinutes: 30, categories: ['language_knowledge'] },
      { sessionNumber: 2, titleJp: '{言語|げんご}{知識|ちしき}（{文法|ぶんぽう}）・{読解|どっかい}', titleEn: 'Grammar & Reading (Dokkai)', titleId: 'Sesi 2: Tata Bahasa & Membaca', durationMinutes: 70, categories: ['language_knowledge', 'reading'] },
      { sessionNumber: 3, titleJp: '{聴解|ちょうかい}', titleEn: 'Listening Comprehension (Chokai)', titleId: 'Sesi 3: Menyimak (Chokai)', durationMinutes: 40, categories: ['listening'] }
    ]
  },
  n2: {
    tier: 'n2',
    levelCode: 'jlpt_n2',
    label: 'JLPT N2',
    subtitleId: 'Kefasihan Bisnis & Akademik',
    subtitleEn: 'Business & Academic Proficiency',
    passThreshold: 90,
    totalScale: 180,
    sectionalCutoff: 19,
    totalDurationMinutes: 155,
    furiganaRuleId: 'Nol pada 2.136 Kanji Jōyō Standar',
    furiganaRuleEn: 'Zero Furigana on Jōyō Kanji',
    furiganaPolicy: 'none',
    colorAccent: 'indigo',
    packSize: 7,
    sessions: [
      { sessionNumber: 1, titleJp: '{言語|げんご}{知識|ちしき}（{文字|もじ}・{語彙|ごい}・{文法|ぶんぽう}）・{読解|どっかい}', titleEn: 'Integrated Language Knowledge & Reading', titleId: 'Sesi 1: Pengetahuan Bahasa & Membaca', durationMinutes: 105, categories: ['language_knowledge', 'reading'] },
      { sessionNumber: 2, titleJp: '{聴解|ちょうかい}', titleEn: 'Listening Comprehension (Chokai)', titleId: 'Sesi 2: Menyimak (Chokai)', durationMinutes: 50, categories: ['listening'] }
    ]
  },
  n1: {
    tier: 'n1',
    levelCode: 'jlpt_n1',
    label: 'JLPT N1',
    subtitleId: 'Kemahiran Tertinggi & Nuansa Kompleks',
    subtitleEn: 'Mastery & High Literary Nuance',
    passThreshold: 100,
    totalScale: 180,
    sectionalCutoff: 19,
    totalDurationMinutes: 170,
    furiganaRuleId: 'Nol (Hanya Kanji Non-Jōyō langka)',
    furiganaRuleEn: 'None (Only rare Non-Jōyō Kanji)',
    furiganaPolicy: 'none',
    colorAccent: 'vermilion',
    packSize: 6,
    sessions: [
      { sessionNumber: 1, titleJp: '{言語|げんご}{知識|ちしき}（{文字|もじ}・{語彙|ごい}・{文法|ぶんぽう}）・{読解|どっかい}', titleEn: 'Integrated Language Knowledge & Reading', titleId: 'Sesi 1: Pengetahuan Bahasa & Membaca', durationMinutes: 110, categories: ['language_knowledge', 'reading'] },
      { sessionNumber: 2, titleJp: '{聴解|ちょうかい}', titleEn: 'Listening Comprehension (Chokai)', titleId: 'Sesi 2: Menyimak (Chokai)', durationMinutes: 60, categories: ['listening'] }
    ]
  }
};

// ============================================================================
// PASSAGE BANKS (3 distinct passages per JLPT tier = 15 unique passages)
// ============================================================================
const N5_PASSAGES: JLPTPassageItem[] = [
  {
    id: 'n5_pas_1',
    partNumber: 1,
    passageType: 'short',
    titleJp: '{大学|だいがく}の{図書館|としょかん}のお{知|し}らせ',
    titleEn: 'University Library Notice',
    titleId: 'Pengumuman Perpustakaan Universitas',
    textJp: `[1] さくら{大学|だいがく}の{図書館|としょかん}は、{月曜日|げつようび}から{金曜日|きんようび}まで{午前|ごぜん}{九|きゅう}{時|じ}から{午後|ごご}{八|はち}{時|じ}まであいています。{土曜日|どようび}と{日曜日|にちようび}は{午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{五|ご}{時|じ}までです。

[2] {毎月|まいつき}{第|だい}{一|いち}{水曜日|すいようび}は{休|やす}みです。{本|ほん}は{一人|ひとり}{五|ご}さつまで、{二|に}{週間|しゅうかん}かりることができます。テストの{前|まえ}の{週|しゅう}はとてもこみますから、{早|はや}めにかりてください。`
  },
  {
    id: 'n5_pas_2',
    partNumber: 2,
    passageType: 'information_retrieval',
    titleJp: '{日本語|にほんご}スピーチ{大会|たいかい}の{案内|あんない}',
    titleEn: 'Japanese Speech Contest Flyer',
    titleId: 'Selebaran Lomba Pidato Bahasa Jepang',
    textJp: `【{日本語|にほんご}スピーチ{大会|たいかい}】
{日|にち}　{時|じ}：11{月|がつ}15{日|にち}（{土|ど}）13:00〜16:00
{場|ば}　{所|しょ}：{市民|しみん}センター 3{階|がい} ホール
{参加|さんか}{費|ひ}：{無料|むりょう}（{飲|の}み{物|もの}は{各自|かくじ}でお{持|も}ちください）
※ {発表|はっぴょう}したい{人|ひと}は、10{月|がつ}31{日|にち}までに{受付|うけつけ}で{申|もう}し{込|こ}んでください。`
  },
  {
    id: 'n5_pas_3',
    partNumber: 3,
    passageType: 'short',
    titleJp: '{週末|しゅうまつ}の{京都|きょうと}{旅行|りょこう}のメール',
    titleEn: 'Email About a Weekend Trip to Kyoto',
    titleId: 'Email tentang Perjalanan Akhir Pekan ke Kyoto',
    textJp: `[1] リーさんへ
お{元気|げんき}ですか。{先週末|せんしゅうまつ}、{姉|あね}と{電車|でんしゃ}で{京都|きょうと}へ{行|い}きました。{朝|あさ}{七|しち}{時|じ}の{電車|でんしゃ}に{乗|の}って、{九|きゅう}{時|じ}{半|はん}に{着|つ}きました。{天気|てんき}がよくて、{写真|しゃしん}をたくさん{撮|と}りました。

[2] お{昼|ひる}に{駅|えき}の{近|ちか}くでそばを{食|た}べました。とてもおいしかったです。お{土産|みやげ}に{お茶|おちゃ}と{おかし}を{買|か}いましたから、{木曜日|もくようび}に{学校|がっこう}でわたしますね。
たなか より`
  }
];

const N4_PASSAGES: JLPTPassageItem[] = [
  {
    id: 'n4_pas_1',
    partNumber: 1,
    passageType: 'medium',
    titleJp: 'ゴミの{出|だ}し{方|かた}についてのお{願|ねが}い',
    titleEn: 'Apartment Waste Disposal Guidelines',
    titleId: 'Panduan Pemilahan Sampah Apartemen',
    textJp: `[1] {住民|じゅうみん}のみなさまへ
{最近|さいきん}、ゴミ{出|だ}しのルールを{守|まも}らない{人|ひと}が{増|ふ}えています。もえるゴミは{火曜日|かようび}と{金曜日|きんようび}の{朝|あさ}{八|はち}{時|じ}までに{出|だ}してください。{夜|よる}のうちに{出|だ}すと、カラスがゴミを{散|ち}らかしてしまいます。

[2] ペットボトルはキャップとラベルをとって、{中|なか}を{水|みず}で{洗|あら}ってから{水曜日|すいようび}に{出|だ}してください。みなさんのご{協力|きょうりょく}をお{願|ねが}いいたします。`
  },
  {
    id: 'n4_pas_2',
    partNumber: 2,
    passageType: 'information_retrieval',
    titleJp: '{料理|りょうり}{教室|きょうしつ}の{スケジュール|すけじゅーる}{変更|へんこう}',
    titleEn: 'Cooking Class Schedule Change Notice',
    titleId: 'Pemberitahuan Perubahan Jadwal Kelas Memasak',
    textJp: `【{市民|しみん}{料理|りょうり}{教室|きょうしつ}のお{知|し}らせ】
{来週|らいしゅう}{火曜日|かようび}（6{月|がつ}10{日|にち}）の{和食|わしょく}クラスは、{先生|せんせい}が{出張|しゅっちょう}のため、{木曜日|もくようび}（6{月|がつ}12{日|にち}）の{同|おな}じ{時間|じかん}（18:30〜20:30）に{変更|へんこう}します。
※ {木曜日|もくようび}に来られない{人|ひと}は、{月曜日|げつようび}の{夕方|ゆうがた}5{時|じ}までに{電話|でんわ}で{連絡|れんらく}してください。{材料|ざいりょう}{代|だい}（1,500{円|えん}）をお{返|かえ}しします。エプロンとタオルを{忘|わす}れずに{持|も}ってきてください。`
  },
  {
    id: 'n4_pas_3',
    partNumber: 3,
    passageType: 'short',
    titleJp: '{引|ひ}っ{越|こ}しした{後|あと}の{手紙|てがみ}',
    titleEn: 'Letter After Moving to a New Town',
    titleId: 'Surat Setelah Pindah ke Kota Baru',
    textJp: `[1] {森|もり}さん、お{久|ひさ}しぶりです。{先月|せんげつ}{港|みなと}{町|まち}に{引|ひ}っ{越|こ}してから、{毎日|まいにち}いそがしくしていますが、{生活|せいかつ}にもやっと{慣|な}れました。{駅|えき}から{家|いえ}までは{歩|ある}いて15{分|ふん}かかりますが、{道|みち}に{木|き}が{多|おお}いので{散歩|さんぽ}する{気持|きも}ちで{通|かよ}っています。

[2] {近|ちか}くに{安|やす}くて{新鮮|しんせん}な{魚|さかな}を{売|う}る{店|みせ}を{見|み}つけました。{来月|らいげつ}、お{休|やす}みの{日|ひ}にぜひ{遊|あそ}びに{来|き}てください。いっしょにお{刺|さ}し{身|み}を{食|た}べましょう。`
  }
];

const N3_PASSAGES: JLPTPassageItem[] = [
  {
    id: 'n3_pas_1',
    partNumber: 1,
    passageType: 'medium',
    titleJp: '{職場|しょくば}におけるデジタル・デトックスの{試|こころ}み',
    titleEn: 'Digital Detox Initiatives in the Workplace',
    titleId: 'Inisiatif Detoks Digital di Tempat Kerja',
    textJp: `[1] スマートフォンの{普及|ふきゅう}により、{勤務|きんむ}{時間|じかん}{外|がい}でも{仕事|しごと}のメールや{連絡|れんらく}を{確認|かくにん}できる{環境|かんきょう}が{整|ととの}った。{一見|いっけん}すると{便利|べんり}に{思|おも}えるが、{常|つね}に{仕事|しごと}から{離|はな}れられない{状態|じょうたい}が{続|つづ}くことで、{社員|しゃいん}の{精神|せいしん}{的|てき}な{疲労|ひろう}が{蓄積|ちくせき}するという{問題|もんだい}が{指摘|してき}されている。

[2] これに{対|たい}して、{午後|ごご}{八|はち}{時|じ}{以降|いこう}の{業務|ぎょうむ}{連絡|れんらく}を{原則|げんそく}として{禁止|きんし}する{企業|きぎょう}が{増|ふ}えつつある。{最初|さいしょ}は「{急|いそ}ぎの{案件|あんけん}に{対応|たいおう}できないのではないか」という{懸念|けねん}の{声|こえ}もあったが、{実際|じっさい}には{勤務|きんむ}{時間|じかん}{内|ない}の{集中|しゅうちゅう}{力|りょく}が{高|たか}まり、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}したという{報告|ほうこく}が{多|おお}い。`
  },
  {
    id: 'n3_pas_2',
    partNumber: 2,
    passageType: 'medium',
    titleJp: '{町|まち}の{小|ちい}さな「{図書|としょ}{棚|だな}」の{広|ひろ}がり',
    titleEn: 'The Spread of Neighborhood Mini Book-Sharing Shelves',
    titleId: 'Berkembangnya Rak Berbagi Buku di Lingkungan Warga',
    textJp: `[1] {最近|さいきん}、{カフェ|かふぇ}や{美容院|びよういん}の{入口|いりぐち}に、{地域|ちいき}の{人|ひと}が{自由|じゆう}に{本|ほん}を{置|お}いたり{借|か}りたりできる{小|ちい}さな「{図書|としょ}{棚|だな}」を{設|もう}ける{活動|かつどう}が{広|ひろ}がっている。{手続|てつづ}きも{貸出|かしだし}{期限|きげん}もなく、{読|よ}み{終|お}わった{本|ほん}を{戻|もど}したり、{自分|じぶん}のおすすめの{一冊|いっさつ}を入れたりするだけで{誰|だれ}でも{参加|さんか}できる。

[2] この{仕組|しく}みの{魅力|みりょく}は、{本|ほん}を{通|とお}じて{普段|ふだん}{話|はな}す{機会|きかい}のない{世代|せだい}{間|かん}で{交流|こうりゅう}が{生|う}まれることにある。{中|なか}には{本|ほん}に{感想|かんそう}メモをはさむ{人|ひと}もいて、{見|み}ず{知|し}らずの{誰|だれ}かとの{静|しず}かな{対話|たいわ}を{楽|たの}しむ{場|ば}になっている。`
  },
  {
    id: 'n3_pas_3',
    partNumber: 3,
    passageType: 'information_retrieval',
    titleJp: '{防災|ぼうさい}{訓練|くんれん}ボランティア{募集|ぼしゅう}{案内|あんない}',
    titleEn: 'Community Disaster-Drill Volunteer Recruitment Notice',
    titleId: 'Pengumuman Perekrutan Relawan Latihan Mitigasi Bencana',
    textJp: `【{緑丘|みどりがおか}{地区|ちく} {秋|あき}の{防災|ぼうさい}{訓練|くんれん}】
{開催日|かいさいび}：10{月|がつ}19{日|にち}（{日|にち}）9:00〜12:00（{雨天|うてん}{時|じ}は{体育館|たいいくかん}で{実施|じっし}）
{集合場所|しゅうごうばしょ}：{緑丘|みどりがおか}{公園|こうえん} {北口|きたぐち} {広場|ひろば}（8:40{受付|うけつけ}{開始|かいし}）
{内容|ないよう}：{消火器|しょうかき}の{使|つか}い{方|かた}、{非常食|ひじょうしょく}の{配布|はいふ}、{避難|ひなん}ルート{確認|かくにん}
{申込|もうしこみ}：10{月|がつ}10{日|にち}までに{市役所|しやくしょ}のホームページまたは{窓口|まどぐち}へ。`
  }
];

const N2_PASSAGES: JLPTPassageItem[] = [
  {
    id: 'n2_pas_1',
    partNumber: 1,
    passageType: 'long',
    titleJp: '{遠隔|えんかく}{勤務|きんむ}における{生産|せいさん}{性|せい}{評価|ひょうか}と{自律|じりつ}{的|てき}{組織|そしき}{運営|うんえい}',
    titleEn: 'Productivity Evaluation & Autonomy in Remote Work',
    titleId: 'Evaluasi Produktivitas Kerja Jarak Jauh & Manajemen Mandiri',
    textJp: `[1] リモートワークの{普及|ふきゅう}に{伴|ともな}い、{多|おお}くの{企業|きぎょう}で{労働|ろうどう}{生産|せいさん}{性|せい}に{関|かん}する{再|さい}{評価|ひょうか}が{進|すす}められている。{従来|じゅうらい}の{対面|たいめん}{型|がた}{勤務|きんむ}では、オフィスに{滞在|たいざい}する{時間|じかん}の{長|なが}さが{暗黙|あんもく}のうちに{勤務|きんむ}{態度|たいど}の{評価|ひょうか}{基準|きじゅん}とされがちであったが、{遠隔|えんかく}{勤務|きんむ}{環境|かんきょう}においては、{明確|めいかく}な{成果|せいか}{物|ぶつ}やタスクの{達成|たっせい}{度|ど}に{基|もと}づく{客観|きゃっかん}{的|てき}{指標|しひょう}の{導入|どうにゅう}が{不可欠|ふかけつ}となった。

[2] しかしながら、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}したと{感|かん}じる{社員|しゃいん}がいる{一方|いっぽう}で、{非|ひ}{言語|げんご}{的|てき}コミュニケーションの{減少|げんしょう}により、{同僚|どうりょう}との{協調|きょうちょう}や{偶発|ぐうはつ}{的|てき}なアイデアの{創出|そうしゅつ}が{妨|さまた}げられているとの{指摘|してき}も{根強|ねづよ}い。{企業|きぎょう}が{真|しん}の{生産|せいさん}{性|せい}{向上|こうじょう}を{果|は}たすためには、{単|たん}に{業務|ぎょうむ}ツールをデジタル{化|か}するにとどまらず、{組織|そしき}{内|ない}の{信頼|しんらい}{関係|かんけい}と{自律|じりつ}{的|てき}な{業務|ぎょうむ}{遂行|すいこう}を{両立|りょうりつ}させる{新|あら}たな{評価|ひょうか}{制度|せいど}の{構築|こうちく}が{求|もと}められているのである。`
  },
  {
    id: 'n2_pas_2',
    partNumber: 2,
    passageType: 'comparative',
    titleJp: '{伝統|でんとう}{工芸|こうげい}の{継承|けいしょう}に{関|かん}する{二|ふた}つの{視点|してん}（A・B）',
    titleEn: 'Two Perspectives on Preserving Traditional Crafts (Text A & B)',
    titleId: 'Dua Perspektif Pelestarian Kriya Tradisional (Teks A & B)',
    textJp: `【{文章|ぶんしょう}A】かつて{徒弟|とてい}{制度|せいど}によって{守|まも}られてきた{高度|こうど}な{職人|しょくにん}{技|わざ}は、{後継|こうけい}{者|しゃ}{不足|ふそく}により{危機|きき}に{瀕|ひん}している。{都市|とし}{部|ぶ}の{若者|わかもの}が{持|も}つ{現代|げんだい}{的|てき}デザイン{感覚|かんかく}を{取|と}り{入|い}れ、{海外|かいがい}{市場|しじょう}の{開拓|かいたく}や{異|い}{業種|ぎょうしゅ}とのコラボレーションを{推進|すいしん}することこそが、{工芸|こうげい}を{生|い}き{残|のこ}らせる{唯一|ゆいいつ}の{道|みち}である。`,
    textB: `【{文章|ぶんしょう}B】{時代|じだい}の{要請|ようせい}に{応|おう}じた{柔軟|じゅうなん}な{変化|へんか}は{重要|じゅうよう}だが、{単|たん}に{伝統|でんとう}の{形態|けいたい}を{現代|げんだい}{風|ふう}・{商業|しょうぎょう}{的|てき}に{改変|かいへん}するだけでは、{長|なが}い{歴史|れきし}の{中|なか}で{培|つちか}われた{技術|ぎじゅつ}の{本質|ほんしつ}や{精神|せいしん}{性|せい}が{損|そこ}なわれかねない。{素材|そざい}への{敬意|けいい}と{基礎|きそ}{技術|ぎじゅつ}の{厳格|げんかく}な{伝承|でんしょう}なくして、{真|しん}の{革新|かくしん}はあり{得|え}ないのである。`
  },
  {
    id: 'n2_pas_3',
    partNumber: 3,
    passageType: 'medium',
    titleJp: '{都市|とし}{部}のヒートアイランド{対策|たいさく}と{屋上|おくじょう}{緑化|りょっか}の{課題|かだい}',
    titleEn: 'Urban Heat Island Countermeasures and Rooftop Greening Challenges',
    titleId: 'Penanggulangan Pulau Panas Perkotaan dan Tantangan Penghijauan Atap',
    textJp: `[1] {夏季|かき}の{都心|としん}{部}において、アスファルトやコンクリートによる{蓄熱|ちくねつ}で{気温|きおん}が{上昇|じょうしょう}するヒートアイランド{現象|げんしょう}が{深刻|しんこく}{化|か}している。その{有力|ゆうりょく}な{緩和|かんわ}{策|さく}として、ビルの{屋上|おくじょう}に{芝生|しばふ}や{樹木|じゅもく}を{植|う}える{屋上|おくじょう}{緑化|りょっか}を{義務化|ぎむか}する{自治体|じちたい}が{増加|ぞうか}している。

[2] {確|たし}かに{緑化|りょっか}は{断熱|だんねつ}{効果|こうか}による{冷房|れいぼう}{負荷|ふか}の{低減|ていげん}や{雨水|あまみず}の{一時|いちじ}{貯留|ちょりゅう}に{寄与|きよ}するものの、{既存|きそん}の{建築物|けんちくぶつ}では{耐荷重|たいかじゅう}の{制約|せいやく}や{防水|ぼうすい}{層|そう}の{維持|いじ}{管理|かんり}コストが{障壁|しょうへき}となり{導入|どうにゅう}が{進|すす}みにくい。{普及|ふきゅう}を{加速|かそく}するには、{軽量|けいりょう}{土壌|どじょう}の{開発|かいはつ}と{併|あわ}せて、{長期|ちょうき}{的|てき}な{保守|ほしゅ}{費用|ひよう}への{支援|しえん}{制度|せいど}を{拡充|かくじゅう}する{必要|ひつよう}がある。`
  }
];

const N1_PASSAGES: JLPTPassageItem[] = [
  {
    id: 'n1_pas_1',
    partNumber: 1,
    passageType: 'long',
    titleJp: 'アルゴリズム{的|てき}{最適|さいてき}{化|か}と{人間|にんげん}の{認識|にんしき}{論|ろん}{的|てき}{自律|じりつ}{性|せい}',
    titleEn: 'Algorithmic Optimization and Human Epistemic Autonomy',
    titleId: 'Optimalisasi Algoritmik dan Otonomi Epistemik Manusia',
    textJp: `[1] {人工|じんこう}{知能|ちのう}による{推薦|すいせん}システムが{日常|にちじょう}のあらゆる{選択|せんたく}を{先取|さきど}りする{現代|げんだい}において、{我々|われわれ}が「{自|みずか}らの{意志|いし}で{選|えら}んだ」と{確信|かくしん}している{嗜好|しこう}や{判断|はんだん}は、{往々|おうおう}にして{過去|かこ}の{行動|こうどう}{履歴|りれき}を{統計|とうけい}{的|てき}に{再|さい}{構成|こうせい}した{鏡|かがみ}{像|ぞう}に{過|す}ぎない。{快適|かいてき}さと{効率|こうりつ}{性|せい}を{極限|きょくげん}まで{追求|ついきゅう}する{最適|さいてき}{化|か}の{論理|ろんり}は、{偶然|ぐうぜん}の{出会|であ}いや{認知|にんち}{的|てき}{摩擦|まさつ}を{排除|はいじょ}することで、{思考|しこう}の{均質|きんしつ}{化|か}を{静|しず}かに{進行|しんこう}させる。

[2] {真|しん}の{知的|ちてき}{主体性|しゅたいせい}を{回復|かいふく}するためには、アルゴリズムが{提示|ていじ}する{最適|さいてき}{解|かい}を{無|む}{批判|ひはん}に{受容|じゅよう}するのではなく、あえて{非|ひ}{効率|こうりつ}な{試行錯誤|しこうさくご}や{異質|いしつ}な{他者|たしゃ}との{対話|たいわ}に{身|み}を{晒|さら}し、{自|みずか}らの{判断|はんだん}{基準|きじゅん}そのものを{絶|た}えず{相対|そうたい}{化|か}する{批判|ひはん}{的|てき}{省察|せいさつ}が{不可欠|ふかけつ}となるのである。`
  },
  {
    id: 'n1_pas_2',
    partNumber: 2,
    passageType: 'comparative',
    titleJp: '{言語|げんご}と{思考|しこう}の{相関|そうかん}をめぐる{比較|ひかく}{読解|どっかい}（{文章|ぶんしょう}A・{文章|ぶんしょう}B）',
    titleEn: 'Comparative Reading: Language and Cognition (A & B)',
    titleId: 'Membaca Komparatif: Bahasa dan Kognisi (Teks A & B)',
    textJp: `【{文章|ぶんしょう}A】{言語|げんご}は{単|たん}なる{情報|じょうほう}{伝達|でんたつ}の{道具|どうぐ}ではなく、{人間|にんげん}の{世界|せかい}{認識|にんしき}の{枠組|わくぐ}みそのものを{規定|きてい}する「{思考|しこう}の{鋳型|いがた}」である。{語彙|ごい}{体系|たいけい}や{文法|ぶんぽう}{構造|こうぞう}の{違|ちが}いは、{話者|わしゃ}が{事象|じしょう}のどの{側面|そくめん}に{注意|ちゅうい}を{向|む}けるかを{無意識|むいしき}のうちに{方向|ほうこう}づけており、{異|い}{言語|げんご}の{習得|しゅうとく}は{世界|せかい}{観|かん}の{再|さい}{構築|こうちく}にほかならない。`,
    textB: `【{文章|ぶんしょう}B】{言語|げんご}{構造|こうぞう}が{認知|にんち}{的|てき}{傾向|けいこう}に{影響|えいきょう}を{及|およ}ぼす{側面|そくめん}は{否定|ひてい}できないものの、{言語|げんご}{的|てき}{決定|けってい}{論|ろん}は{人間|にんげん}の{普遍|ふへん}{的|てき}な{概念|がいねん}{形成|けいせい}{能力|のうりょく}を{過小|かしょう}{評価|ひょうか}している。たとえ{特定|とくてい}の{語彙|ごい}を{欠|か}く{言語|げんご}であっても、{話者|わしゃ}は{文脈|ぶんみゃく}や{比喩|ひゆ}を{駆使|くし}して{同|おな}じ{論理|ろんり}{的|てき}・{抽象|ちゅうしょう}{的|てき}{概念|がいねん}を{自在|じざい}に{構築|こうちく}し{得|え}るのである。`
  },
  {
    id: 'n1_pas_3',
    partNumber: 3,
    passageType: 'long',
    titleJp: 'デジタル{記録|きろく}{社会|しゃかい}における「{忘却|ぼうきゃく}」の{意味|いみ}',
    titleEn: 'The Meaning of Forgetting in a Digital Archival Society',
    titleId: 'Makna Melupakan dalam Masyarakat Arsip Digital',
    textJp: `[1] {過去|かこ}の{発言|はつげん}や{失策|しっさく}を{永続|えいぞく}{的|てき}に{検索|けんさく}{可能|かのう}な{データ|でーた}として{保存|ほぞん}し{続|つづ}けるデジタル{社会|しゃかい}においては、かつて{人間|にんげん}の{記憶|きおく}が{自然|しぜん}に{帯|お}びていた「{風化|ふうか}」と「{忘却|ぼうきゃく}」の{機能|きのう}が{著|いちじる}しく{後退|こうたい}している。{記録|きろく}の{完全性|かんぜんせい}は{説明責任|せつめいせきにん}や{歴史|れきし}{検証|けんしょう}を{支|ささ}える{一方|いっぽう}で、{過|あやま}ちを{経|へ}て{再生|さいせい}する{個人|こじん}の{余白|よはく}を{奪|うば}い{去|さ}る{危うさ|あやうさ}をも{孕|はら}んでいる。

[2] {本来|ほんらい}、{記憶|きおく}とは{単|たん}なる{複製|ふくせい}ではなく、{現在|げんざい}の{文脈|ぶんみゃく}に{即|そく}した{取捨選択|しゅしゃせんたく}の{営|いとな}みである。{何|なに}を{残|のこ}し{何|なに}を{手放|てばな}すかという{編集|へんしゅう}{的|てき}{倫理|りんり}を{社会|しゃかい}が{取|と}り{戻|もど}さない{限|かぎ}り、{過剰|かじょう}な{記録|きろく}は{我々|われわれ}を{未来|みらい}への{跳躍|ちょうやく}から{縛|しば}り{付|つ}ける{重荷|おもに}へと{転化|てんか}しかねない。`
  }
];

// ============================================================================
// FULL UNIQUE QUESTION POOLS (N5=36, N4=24, N3=18, N2=21, N1=18 => 117 Qs)
// ============================================================================
function buildN5Pool(): JLPTQuestionItem[] {
  return [
    // --- Existing 12 N5 questions (preserved verbatim with groupId metadata) ---
    {
      id: 'jlpt_n5_q01', questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'あしたは 【{学校|がっこう}】 へ いきますか。',
      stimulusText: '{学校|がっこう}',
      options: ['1: がっこう', '2: がくこう', '3: かっこう', '4: がっこ'],
      correctAnswer: '1: がっこう',
      explanation: '「{学校|がっこう}」は「がっこう（gakkou）」と{読|よ}みます。',
      explanationId: 'Kanji 【{学校|がっこう}】 dibaca "gakkou" (sekolah).',
      trapType: 'sokuon_long_vowel',
      trapNoteId: 'Hati-hati pada pelafalan geminasi (っ) dan vokal panjang (う).', trapNoteEn: 'Watch out for small tsu and long vowel.'
    },
    {
      id: 'jlpt_n5_q02', questionNumber: 2, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'まいにち 【{時間|じかん}】 が ありません。',
      stimulusText: '{時間|じかん}',
      options: ['1: じかん', '2: しがん', '3: しかん', '4: じがん'],
      correctAnswer: '1: じかん',
      explanation: '「{時間|じかん}」の{正|ただ}しい{読|よ}み{方|かた}は「じかん」です。',
      explanationId: 'Kanji 【{時間|じかん}】 dibaca "jikan" (waktu).',
      trapType: 'dakuten_confusion',
      trapNoteId: 'Perhatikan tanda suara (dakuten) pada じ dan bukan がん.', trapNoteEn: 'Watch voicing marks on ji vs kan.'
    },
    {
      id: 'jlpt_n5_q03', questionNumber: 3, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{表記|ひょうき}（ひらがな→{漢字|かんじ}）', mondaiTitleId: 'Mondai 2: Penulisan Kanji', mondaiTitleEn: 'Mondai 2: Orthography',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'きのうは あめが ふって 【さむかった】 です。',
      stimulusText: 'さむかった',
      options: ['1: {寒|さむ}かった', '2: {安|やす}かった', '3: {高|たか}かった', '4: {暑|あつ}かった'],
      correctAnswer: '1: {寒|さむ}かった',
      explanation: '「さむい」の{漢字|かんじ}は「{寒|さむ}い」です。',
      explanationId: 'Kata sifat "samui" (dingin) ditulis dengan kanji 【{寒|さむ}い】 -> {寒|さむ}かった.',
      trapType: 'antonym_kanji',
      trapNoteId: 'Jangan tertukar dengan 暑かった (panas).', trapNoteEn: 'Do not confuse with 暑かった (hot).'
    },
    {
      id: 'jlpt_n5_q04', questionNumber: 4, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 3: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 3: Context Vocabulary',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'へやが くらいですから、でんきを （　　） ください。',
      options: ['1: つけて', '2: けして', '3: あけて', '4: しめて'],
      correctAnswer: '1: つけて',
      explanation: '{暗|くら}いので「{電気|でんき}をつける（menyalakan lampu）」が{自然|しぜん}です。',
      explanationId: 'Karena ruangan gelap (kurai), tindakan yang tepat adalah menyalakan lampu: 【つけて】 (tsukete).'
    },
    {
      id: 'jlpt_n5_q05', questionNumber: 5, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa & Partikel', mondaiTitleEn: 'Mondai 1: Grammar Form',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'わたしは まいあさ バス（　　） {大学|だいがく}へ いきます。',
      options: ['1: で', '2: を', '3: に', '4: へ'],
      correctAnswer: '1: で',
      explanation: '{交通|こうつう}{手段|しゅだん}を{表|あらわ}すときは{助詞|じょし}「で」を{使|つか}います。',
      explanationId: 'Partikel 【で】 (de) digunakan untuk menunjukkan sarana transportasi.'
    },
    {
      id: 'jlpt_n5_q06', questionNumber: 6, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'あした _____ _____ _★_ _____ に いきます。',
      scrambledChunks: ['1: としょかんへ', '2: ともだちと', '3: べんきょう', '4: し'],
      starPosition: 3,
      options: ['1: としょかんへ', '2: ともだちと', '3: べんきょう', '4: し'],
      correctAnswer: '3: べんきょう',
      explanation: '{正|ただ}しい{語順|ごじゅん}：ともだちと(2) としょかんへ(1) べんきょう(3★) し(4) に いきます。',
      explanationId: 'Urutan benar: ともだちと (bersama teman) → としょかんへ (ke perpustakaan) → べんきょう (★) → し に いきます (pergi untuk belajar).'
    },
    {
      id: 'jlpt_n5_q07', questionNumber: 7, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'この みせの _____ _____ _★_ _____ やすいです。',
      scrambledChunks: ['1: とても', '2: ケーキは', '3: おいしくて', '4: しかも'],
      starPosition: 3,
      options: ['1: とても', '2: ケーキは', '3: おいしくて', '4: しかも'],
      correctAnswer: '3: おいしくて',
      explanation: '{正|ただ}しい{語順|ごじゅん}：ケーキは(2) とても(1) おいしくて(3★) しかも(4) やすいです。',
      explanationId: 'Urutan sintaksis: この みせの ケーキは(2) → とても(1) → おいしくて(3★) → しかも(4) → やすいです (Kue toko ini sangat enak dan juga murah).'
    },
    {
      id: 'jlpt_n5_q08', questionNumber: 8, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{内容|ないよう}{理解|りかい}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_1',
      groupId: 'n5_dokkai_g1', groupOrder: 1, groupTitle: 'University Library Notice',
      prompt: '{土曜日|どようび}に{図書館|としょかん}は{何|なん}{時|じ}から{何|なん}{時|じ}まであいていますか。',
      options: ['1: {午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{五|ご}{時|じ}まで', '2: {午前|ごぜん}{九|きゅう}{時|じ}から{午後|ごご}{八|はち}{時|じ}まで', '3: {午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{八|はち}{時|じ}まで', '4: {毎月|まいつき}{第|だい}{一|いち}{水曜日|すいようび}だけ'],
      correctAnswer: '1: {午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{五|ご}{時|じ}まで',
      explanation: '{本文|ほんぶん}に「{土曜日|どようび}と{日曜日|にちようび}は{午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{五|ご}{時|じ}までです」とあります。',
      explanationId: 'Dalam pengumuman paragraf [1], pada hari Sabtu dan Minggu perpustakaan buka pukul 10:00 pagi hingga 17:00 sore.'
    },
    {
      id: 'jlpt_n5_q09', questionNumber: 9, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{内容|ないよう}{理解|りかい}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_1',
      groupId: 'n5_dokkai_g1', groupOrder: 2, groupTitle: 'University Library Notice',
      prompt: 'この{図書館|としょかん}で{一|いち}{度|ど}に{何|なに}さつまで{本|ほん}をかりられますか。また、どのくらいかりられますか。',
      options: ['1: {五|ご}さつまで、{二|に}{週間|しゅうかん}', '2: {二|に}さつまで、{五|ご}{週間|しゅうかん}', '3: {五|ご}さつまで、{一|いち}{週間|しゅうかん}', '4: {十|じゅう}さつまで、{二|に}{週間|しゅうかん}'],
      correctAnswer: '1: {五|ご}さつまで、{二|に}{週間|しゅうかん}',
      explanation: '「{本|ほん}は{一人|ひとり}{五|ご}さつまで、{二|に}{週間|しゅうかん}かりることができます」と{書|か}かれています。',
      explanationId: 'Teks paragraf [2] menjelaskan batas peminjaman adalah maksimal 5 buku per orang selama 2 minggu.'
    },
    {
      id: 'jlpt_n5_q10', questionNumber: 10, sessionNumber: 2, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{情報|じょうほう}{検索|けんさく}', mondaiTitleId: 'Mondai 4: Pencarian Informasi (Selebaran)', mondaiTitleEn: 'Mondai 4: Information Retrieval',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_2',
      groupId: 'n5_dokkai_g2', groupOrder: 1, groupTitle: 'Japanese Speech Contest Flyer',
      prompt: 'スピーチ{大会|たいかい}で{発表|はっぴょう}したい{人|ひと}は、いつまでに{申|もう}し{込|こ}みますか。',
      options: ['1: 10{月|がつ}31{日|にち}まで', '2: 11{月|がつ}15{日|にち}まで', '3: 13{時|じ}まで', '4: 16{時|じ}まで'],
      correctAnswer: '1: 10{月|がつ}31{日|にち}まで',
      explanation: '{案内|あんない}{文|ぶん}の※{印|しるし}に「10{月|がつ}31{日|にち}までに{受付|うけつけ}で{申|もう}し{込|こ}んでください」と{記載|きさい}されています。',
      explanationId: 'Pada catatan selebaran tertulis pendaftaran peserta pidato paling lambat tanggal 31 Oktober.'
    },
    {
      id: 'jlpt_n5_q11', questionNumber: 11, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n5_chokai_g1', groupOrder: 1, groupTitle: 'Classroom Test Instructions',
      audioSpeakers: '{先生|せんせい}と{留学生|りゅうがくせい}', audioDurationSec: 22,
      audioScriptJp: '{先生|せんせい}：{来週|らいしゅう}のテストに、えんぴつと{消|け}しゴムを{持|も}ってきてください。{辞書|じしょ}は{使|つか}ってはいけません。ノートもだめです。{質問|しつもん}：{学生|がくせい}はテストの{時|とき}、{何|なに}を{持|も}ってきますか。',
      prompt: '{学生|がくせい}は{来週|らいしゅう}のテストに{何|なに}を{持|も}ってきますか。',
      options: ['1: えんぴつと {消|け}しゴム', '2: えんぴつと {辞書|じしょ}', '3: {消|け}しゴムと ノート', '4: {辞書|じしょ}と ノート'],
      correctAnswer: '1: えんぴつと {消|け}しゴム',
      explanation: '{先生|せんせい}は「{辞書|じしょ}は{使|つか}ってはいけません。ノートもだめです」と{言|い}い、{鉛筆|えんぴつ}と{消|け}しゴムだけ{持|も}ってくるよう{指示|しじ}しました。',
      explanationId: 'Guru berpesan membawa pensil (enpitsu) dan penghapus (keshigomu). Kamus dan buku catatan dilarang keras.',
      trapType: 'negation',
      trapNoteId: 'Kamus (辞書) dan catatan (ノート) disebut namun dilarang.', trapNoteEn: 'Dictionary and notebook are mentioned as prohibited.'
    },
    {
      id: 'jlpt_n5_q12', questionNumber: 12, sessionNumber: 3, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{即時|そくじ}{応答|おうとう}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Respon Cepat', mondaiTitleEn: 'Mondai 2: Quick Response',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n5_chokai_g1', groupOrder: 2, groupTitle: 'Classroom Test Instructions',
      audioSpeakers: '{同僚|どうりょう}の{会話|かいわ}', audioDurationSec: 15,
      audioScriptJp: '{女|おんな}の{人|ひと}：あ、{雨|あめ}がふってきましたよ。{傘|かさ}を{持|も}っていますか。{男|おとこ}の{人|ひと}：……。',
      prompt: '{女|おんな}の{人|ひと}の{質問|しつもん}に{対|たい}する{最|もっと}も{適切|てきせつ}な{返事|へんじ}を{選|えら}びなさい。',
      options: ['1: いいえ、{持|も}っていません。どうしましょう。', '2: はい、{昨日|きのう}は{晴|は}れでした。', '3: ええ、{傘|かさ}はあちらに{買|か}いました。', '4: いいえ、{雨|あめ}は{好|す}きじゃありません。'],
      correctAnswer: '1: いいえ、{持|も}っていません。どうしましょう。',
      explanation: '「{傘|かさ}を{持|も}っていますか」に{対|たい}して「いいえ、{持|も}っていません」が{最|もっと}も{自然|しぜん}な{応答|おうとう}です。',
      explanationId: 'Pertanyaan "Apakah kamu membawa payung?" paling tepat dijawab "Tidak, saya tidak membawanya. Bagaimana ya."'
    },

    // --- 24 NEW Authentic N5 Questions (q13 - q36) ---
    {
      id: 'jlpt_n5_q13', questionNumber: 13, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{駅|えき}の 【{東|ひがし}】 に ゆうびんきょくが あります。',
      stimulusText: '{東|ひがし}',
      options: ['1: ひがし', '2: にし', '3: みなみ', '4: きた'],
      correctAnswer: '1: ひがし',
      explanation: '「{東|ひがし}」は「ひがし（timur）」と{読|よ}みます。',
      explanationId: 'Kanji 【{東|ひがし}】 dibaca "higashi" (timur).'
    },
    {
      id: 'jlpt_n5_q14', questionNumber: 14, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'その {靴|くつ}は 【{五千|ごせん}{円|えん}】 でした。',
      stimulusText: '{五千|ごせん}{円|えん}',
      options: ['1: ごせんえん', '2: ごひゃくえん', '3: ごまんえん', '4: いつせんえん'],
      correctAnswer: '1: ごせんえん',
      explanation: '「{五千|ごせん}{円|えん}」は「ごせんえん（5.000 yen）」です。',
      explanationId: '【{五千|ごせん}{円|えん}】 dibaca "gosen-en" (5.000 yen).',
      trapType: 'number_unit',
      trapNoteId: 'Bedakan 百 (ratus), 千 (ribu), dan 万 (puluh ribu).', trapNoteEn: 'Distinguish hyaku (100), sen (1,000), and man (10,000).'
    },
    {
      id: 'jlpt_n5_q15', questionNumber: 15, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'あそこで 【{白|しろ}い】 ねこが ねています。',
      stimulusText: '{白|しろ}い',
      options: ['1: しろい', '2: くろい', '3: あかい', '4: あおい'],
      correctAnswer: '1: しろい',
      explanation: '「{白|しろ}い」は「しろい（putih）」と{読|よ}みます。',
      explanationId: 'Kanji 【{白|しろ}い】 dibaca "shiroi" (putih).'
    },
    {
      id: 'jlpt_n5_q16', questionNumber: 16, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{表記|ひょうき}（ひらがな→{漢字|かんじ}）', mondaiTitleId: 'Mondai 2: Penulisan Kanji', mondaiTitleEn: 'Mondai 2: Orthography',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'かいしゃの まえに おおきな 【やま】 が みえます。',
      stimulusText: 'やま',
      options: ['1: {山|やま}', '2: {川|かわ}', '3: {海|うみ}', '4: {森|もり}'],
      correctAnswer: '1: {山|やま}',
      explanation: '「やま」は{漢字|かんじ}で「{山|やま}」と{書|か}きます。',
      explanationId: '"Yama" (gunung) ditulis dengan kanji 【{山|やま}】.'
    },
    {
      id: 'jlpt_n5_q17', questionNumber: 17, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{表記|ひょうき}（ひらがな→{漢字|かんじ}）', mondaiTitleId: 'Mondai 2: Penulisan Kanji', mondaiTitleEn: 'Mondai 2: Orthography',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'わたしは 【らいしゅう】 くにへ かえります。',
      stimulusText: 'らいしゅう',
      options: ['1: {来週|らいしゅう}', '2: {先週|せんしゅう}', '3: {今週|こんしゅう}', '4: {来月|らいげつ}'],
      correctAnswer: '1: {来週|らいしゅう}',
      explanation: '「らいしゅう（minggu depan）」は「{来週|らいしゅう}」と{書|か}きます。',
      explanationId: '"Raishuu" (minggu depan) ditulis 【{来週|らいしゅう}】.'
    },
    {
      id: 'jlpt_n5_q18', questionNumber: 18, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 3: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 3: Context Vocabulary',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'まいあさ 6{時|じ}に （　　）、かおを あらいます。',
      options: ['1: おきて', '2: ねて', '3: のんで', '4: すわって'],
      correctAnswer: '1: おきて',
      explanation: '「{朝|あさ} {起|お}きて {顔|かお}を {洗|あら}う」が{正|ただ}しい{表現|ひょうげん}です。',
      explanationId: 'Setelah bangun tidur jam 6 pagi (okite), lalu mencuci muka.'
    },
    {
      id: 'jlpt_n5_q19', questionNumber: 19, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 3: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 3: Context Vocabulary',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'この {荷物|にもつ}は とても （　　） ですね。てつだいましょうか。',
      options: ['1: おもい', '2: かるい', '3: ながい', '4: ちいさい'],
      correctAnswer: '1: おもい',
      explanation: '{手伝|てつだ}うので、{荷物|にもつ}は「{重|おも}い（berat）」はずです。',
      explanationId: 'Karena menawarkan bantuan membawakan barang, berarti barang tersebut berat: 【おもい】.'
    },
    {
      id: 'jlpt_n5_q20', questionNumber: 20, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 3: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 3: Context Vocabulary',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{病院|びょういん}で {医者|いしゃ}に （　　） を もらいました。',
      options: ['1: くすり', '2: きっぷ', '3: はがき', '4: ざっし'],
      correctAnswer: '1: くすり',
      explanation: '{病院|びょういん}で{医者|いしゃ}にもらうものは「くすり（obat）」です。',
      explanationId: 'Di rumah sakit, yang diterima dari dokter adalah obat: 【くすり】 (kusuri).'
    },
    {
      id: 'jlpt_n5_q21', questionNumber: 21, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa & Partikel', mondaiTitleEn: 'Mondai 1: Grammar Form',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'きのう {買|か}った りんごは あまり （　　）。',
      options: ['1: おいしくなかったです', '2: おいしかったです', '3: おいしいです', '4: おいしくありません'],
      correctAnswer: '1: おいしくなかったです',
      explanation: '「きのう（{過去|かこ}）」と「あまり（{否定|ひてい}）」なので、{過去否定形|かこひていけい}「おいしくなかったです」です。',
      explanationId: 'Karena ada penanda lampau "kinou" dan negatif "amari", gunakan bentuk lampau negatif: 【おいしくなかったです】.',
      trapType: 'tense_polarity',
      trapNoteId: 'Kata あまり wajib diikuti bentuk negatif, dan きのう menuntut bentuk lampau.', trapNoteEn: 'Amari requires negative polarity; kinou requires past tense.'
    },
    {
      id: 'jlpt_n5_q22', questionNumber: 22, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa & Partikel', mondaiTitleEn: 'Mondai 1: Grammar Form',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'つくえの うえ（　　） えんぴつが {三|さん}{本|ぼん} あります。',
      options: ['1: に', '2: で', '3: を', '4: から'],
      correctAnswer: '1: に',
      explanation: '{存在|そんざい}（あります・います）の{場所|ばしょ}を{表|あらわ}す{助詞|じょし}は「に」です。',
      explanationId: 'Partikel 【に】 menandai lokasi keberadaan benda bersama kata kerja あります.'
    },
    {
      id: 'jlpt_n5_q23', questionNumber: 23, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa & Partikel', mondaiTitleEn: 'Mondai 1: Grammar Form',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'ここは しずかですから、ここで べんきょう （　　）。',
      options: ['1: しましょう', '2: しないで', '3: した', '4: する前'],
      correctAnswer: '1: しましょう',
      explanation: '{相手|あいて}を{誘|さそ}う・{提案|ていあん}する{表現|ひょうげん}「〜ましょう」が{自然|しぜん}です。',
      explanationId: 'Ungkapan ajakan sopan "Mari belajar di sini" menggunakan akhiran 【しましょう】.'
    },
    {
      id: 'jlpt_n5_q24', questionNumber: 24, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa & Partikel', mondaiTitleEn: 'Mondai 1: Grammar Form',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{兄|あに}は {私|わたし}（　　） {背|せ}が たかいです。',
      options: ['1: より', '2: まで', '3: ごろ', '4: だけ'],
      correctAnswer: '1: より',
      explanation: '{比較|ひかく}するときは「Aは Bより 〜」を{使|つか}います。',
      explanationId: 'Partikel perbandingan "dibandingkan dengan" adalah 【より】 (yori).'
    },
    {
      id: 'jlpt_n5_q25', questionNumber: 25, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'きのう _____ _____ _★_ _____ よみました。',
      scrambledChunks: ['1: で', '2: へや', '3: {本|ほん}', '4: を'],
      starPosition: 3,
      options: ['1: で', '2: へや', '3: {本|ほん}', '4: を'],
      correctAnswer: '3: {本|ほん}',
      explanation: '{正|ただ}しい{語順|ごじゅん}：へや(2) で(1) {本|ほん}(3★) を(4) よみました。',
      explanationId: 'Urutan benar: へや(2) で(1) {本|ほん}(3★) を(4) よみました (Kemarin saya membaca buku di kamar).'
    },
    {
      id: 'jlpt_n5_q26', questionNumber: 26, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'にちようびは _____ _____ _★_ _____ いです。',
      scrambledChunks: ['1: えいが', '2: わたしは', '3: みたい', '4: を'],
      starPosition: 3,
      options: ['1: えいが', '2: わたしは', '3: みたい', '4: を'],
      correctAnswer: '4: を',
      explanation: '{正|ただ}しい{語順|ごじゅん}：わたしは(2) えいが(1) を(4★) みたい(3) です。',
      explanationId: 'Urutan benar: わたしは(2) えいが(1) を(4★) みた(3)いです (Pada hari Minggu saya ingin menonton film).'
    },
    {
      id: 'jlpt_n5_q27', questionNumber: 27, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'まいばん _____ _____ _★_ _____ ねます。',
      scrambledChunks: ['1: きいて', '2: おんがく', '3: から', '4: を'],
      starPosition: 3,
      options: ['1: きいて', '2: おんがく', '3: から', '4: を'],
      correctAnswer: '1: きいて',
      explanation: '{正|ただ}しい{語順|ごじゅん}：おんがく(2) を(4) きいて(1★) から(3) ねます。',
      explanationId: 'Urutan benar: おんがく(2) を(4) きいて(1★) から(3) ねます (Setiap malam saya tidur setelah mendengarkan musik).'
    },
    {
      id: 'jlpt_n5_q28', questionNumber: 28, sessionNumber: 2, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{情報|じょうほう}{検索|けんさく}', mondaiTitleId: 'Mondai 4: Pencarian Informasi (Selebaran)', mondaiTitleEn: 'Mondai 4: Information Retrieval',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_2',
      groupId: 'n5_dokkai_g2', groupOrder: 2, groupTitle: 'Japanese Speech Contest Flyer',
      prompt: 'この{大会|たいかい}に{参加|さんか}する{人|ひと}が、{自分|じぶん}で{持|も}ってくるものは{何|なに}ですか。',
      options: ['1: {飲|の}み{物|もの}', '2: {参加|さんか}{費|ひ}', '3: お{弁当|べんとう}', '4: {辞書|じしょ}'],
      correctAnswer: '1: {飲|の}み{物|もの}',
      explanation: '「{参加|さんか}{費|ひ}：{無料|むりょう}（{飲|の}み{物|もの}は{各自|かくじ}でお{持|も}ちください）」と{書|か}かれています。',
      explanationId: 'Biaya gratis, dan peserta diminta membawa minuman sendiri ({飲|の}み{物|もの}).'
    },
    {
      id: 'jlpt_n5_q29', questionNumber: 29, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{内容|ないよう}{理解|りかい}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_3',
      groupId: 'n5_dokkai_g3', groupOrder: 1, groupTitle: 'Weekend Trip to Kyoto Email',
      prompt: 'たなかさんは{先週末|せんしゅうまつ}、だれと{京都|きょうと}へ{行|い}きましたか。',
      options: ['1: {姉|あね}', '2: リーさん', '3: {友|とも}だち', '4: 一人'],
      correctAnswer: '1: {姉|あね}',
      explanation: 'メールに「{先週末|せんしゅうまつ}、{姉|あね}と{電車|でんしゃ}で{京都|きょうと}へ{行|い}きました」とあります。',
      explanationId: 'Di email paragraf [1], Tanaka pergi ke Kyoto bersama kakak perempuannya ({姉|あね}).'
    },
    {
      id: 'jlpt_n5_q30', questionNumber: 30, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{内容|ないよう}{理解|りかい}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_3',
      groupId: 'n5_dokkai_g3', groupOrder: 2, groupTitle: 'Weekend Trip to Kyoto Email',
      prompt: 'たなかさんは{木曜日|もくようび}に、リーさんに{何|なに}をわたしますか。',
      options: ['1: {お茶|おちゃ}とおかし', '2: {写真|しゃしん}とそば', '3: {電車|でんしゃ}のきっぷ', '4: {京都|きょうと}の{地図|ちず}'],
      correctAnswer: '1: {お茶|おちゃ}とおかし',
      explanation: '「お{土産|みやげ}に{お茶|おちゃ}と{おかし}を{買|か}いましたから、{木曜日|もくようび}に{学校|がっこう}でわたしますね」と{書|か}かれています。',
      explanationId: 'Tanaka membeli teh ({お茶|おちゃ}) dan kue/camilan (おかし) sebagai oleh-oleh untuk diberikan hari Kamis.'
    },
    {
      id: 'jlpt_n5_q31', questionNumber: 31, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n5_chokai_g2', groupOrder: 1, groupTitle: 'Cafe Order & Payment',
      audioSpeakers: 'カフェの{店員|てんいん}と{客|きゃく}', audioDurationSec: 24,
      audioScriptJp: '{客|きゃく}：すみません、ホットコーヒーを{一|ひと}つと、サンドイッチを{一|ひと}つください。{店員|てんいん}：はい、コーヒーが300{円|えん}、サンドイッチが450{円|えん}で、ぜんぶで750{円|えん}です。{客|きゃく}：じゃあ、1,000{円|えん}で。{質問|しつもん}：おつりはいくらですか。',
      prompt: '{客|きゃく}はいくらおつりを{受|う}け{取|と}りますか。',
      options: ['1: 250{円|えん}', '2: 300{円|えん}', '3: 450{円|えん}', '4: 750{円|えん}'],
      correctAnswer: '1: 250{円|えん}',
      explanation: '合計750{円|えん}に1,000{円|えん}を{払|はら}ったので、おつりは250{円|えん}です。',
      explanationId: 'Total belanja 300 + 450 = 750 yen. Dibayar 1.000 yen, maka kembaliannya 250 yen.'
    },
    {
      id: 'jlpt_n5_q32', questionNumber: 32, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n5_chokai_g2', groupOrder: 2, groupTitle: 'Cafe Order & Payment',
      audioSpeakers: 'カフェの{店員|てんいん}と{客|きゃく}', audioDurationSec: 20,
      audioScriptJp: '{店員|てんいん}：{店内|てんない}でお{召|め}し{上|あ}がりですか、お{持|も}ち{帰|かえ}りですか。{客|きゃく}：ここで{飲|の}んでいきます。{店員|てんいん}：かしこまりました。{二階|にかい}の{窓際|まどぎわ}がすいていますよ。',
      prompt: '{客|きゃく}はどこでコーヒーを{飲|の}みますか。',
      options: ['1: {店|みせ}の{中|なか}（{二階|にかい}）', '2: {駅|えき}のホーム', '3: {自分|じぶん}の{家|いえ}', '4: {会社|かいしゃ}の{部屋|へや}'],
      correctAnswer: '1: {店|みせ}の{中|なか}（{二階|にかい}）',
      explanation: '「ここで{飲|の}んでいきます」と{答|こた}え、{店員|てんいん}が{二階|にかい}を{案内|あんない}しました。',
      explanationId: 'Pelanggan memilih minum di tempat (koko de nonde ikimasu) di lantai 2 kafe.'
    },
    {
      id: 'jlpt_n5_q33', questionNumber: 33, sessionNumber: 3, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{即時|そくじ}{応答|おうとう}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Respon Cepat', mondaiTitleEn: 'Mondai 2: Quick Response',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n5_chokai_g3', groupOrder: 1, groupTitle: 'Station Meeting & Directions',
      audioSpeakers: '{友|とも}だちの{電話|でんわ}', audioDurationSec: 18,
      audioScriptJp: '{男|おとこ}の{人|ひと}：{今|いま}、{駅|えき}に{着|つ}きました。{東口|ひがしぐち}と{西口|にしぐち}、どちらで{待|ま}てばいいですか。{女|おんな}の{人|ひと}：{本屋|ほんや}が{近|ちか}い{東口|ひがしぐち}でお{願|ねが}いします。',
      prompt: '{二人|ふたり}は{駅|えき}のどこで{会|あ}いますか。',
      options: ['1: {東口|ひがしぐち}', '2: {西口|にしぐち}', '3: {南口|みなみぐち}', '4: {改札|かいさつ}の{中|なか}'],
      correctAnswer: '1: {東口|ひがしぐち}',
      explanation: '{女|おんな}の{人|ひと}は「{東口|ひがしぐち}でお{願|ねが}いします」と{言|い}っています。',
      explanationId: 'Mereka sepakat bertemu di pintu keluar timur ({東口|ひがしぐち}) dekat toko buku.'
    },
    {
      id: 'jlpt_n5_q34', questionNumber: 34, sessionNumber: 3, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{即時|そくじ}{応答|おうとう}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Respon Cepat', mondaiTitleEn: 'Mondai 2: Quick Response',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n5_chokai_g3', groupOrder: 2, groupTitle: 'Station Meeting & Directions',
      audioSpeakers: '{友|とも}だちの{電話|でんわ}', audioDurationSec: 16,
      audioScriptJp: '{男|おとこ}の{人}：あと{何分|なんぷん}ぐらいで{着|つ}きますか。{女|おんな}の{人}：もうバスに{乗|の}りましたから、10{分|ぷん}ぐらいで{着|つ}きます。ごめんなさい。',
      prompt: '{女|おんな}の{人}はあとどのくらいで{駅|えき}に{着|つ}きますか。',
      options: ['1: 10{分|ぷん}ぐらい', '2: 30{分|ぷん}ぐらい', '3: 1{時間|じかん}ぐらい', '4: もう{着|つ}いている'],
      correctAnswer: '1: 10{分|ぷん}ぐらい',
      explanation: '「10{分|ぷん}ぐらいで{着|つ}きます」と{明確|めいかく}に{答|こた}えています。',
      explanationId: 'Perempuan tersebut akan tiba dalam waktu sekitar 10 menit.'
    },
    {
      id: 'jlpt_n5_q35', questionNumber: 35, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{内容|ないよう}{理解|りかい}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_1',
      groupId: 'n5_dokkai_g1', groupOrder: 3, groupTitle: 'University Library Notice',
      prompt: 'さくら{大学|だいがく}の{図書館|としょかん}は、いつ{休|やす}みですか。',
      options: ['1: {毎月|まいつき}{第|だい}{一|いち}{水曜日|すいようび}', '2: {毎週|まいしゅう}{土曜日|どようび}と{日曜日|にちようび}', '3: {月曜日|げつようび}から{金曜日|きんようび}', '4: テストの{前|まえ}の{週|しゅう}'],
      correctAnswer: '1: {毎月|まいつき}{第|だい}{一|いち}{水曜日|すいようび}',
      explanation: '{本文|ほんぶん}に「{毎月|まいつき}{第|だい}{一|いち}{水曜日|すいようび}は{休|やす}みです」とあります。',
      explanationId: 'Perpustakaan tutup setiap hari Rabu pertama setiap bulan ({毎月|まいつき}{第|だい}{一|いち}{水曜日|すいようび}).'
    },
    {
      id: 'jlpt_n5_q36', questionNumber: 36, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa & Partikel', mondaiTitleEn: 'Mondai 1: Grammar Form',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'このへやで {写真|しゃしん}を （　　） はいけません。',
      options: ['1: とって', '2: とった', '3: とる', '4: とります'],
      correctAnswer: '1: とって',
      explanation: '{禁止|きんし}の{文型|ぶんけい}「〜てはいけません」を{使|つか}います。',
      explanationId: 'Pola larangan "tidak boleh mengambil foto" adalah bentuk-て + はいけません: 【とって】.'
    }
  ];
}

function buildN4Pool(): JLPTQuestionItem[] {
  return [
    // --- Existing 8 N4 questions ---
    {
      id: 'jlpt_n4_q01', questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'このきかいは 【{特別|とくべつ}】 な {使|つか}い{方|かた}をします。',
      options: ['1: とくべつ', '2: どくべつ', '3: とくぺつ', '4: とっべつ'],
      correctAnswer: '1: とくべつ',
      explanation: '「{特別|とくべつ}」は「とくべつ（khusus/spesial）」と{読|よ}みます。',
      explanationId: 'Kanji 【{特別|とくべつ}】 dibaca "tokubetsu" (khusus / spesial).'
    },
    {
      id: 'jlpt_n4_q02', questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'えきの まえで {友|とも}だちに （　　） と、ちょうど でんしゃが {来|き}ました。',
      options: ['1: {別|わか}れた', '2: {出|で}かけた', '3: {始|はじ}まった', '4: {間|ま}に{合|あ}った'],
      correctAnswer: '1: {別|わか}れた',
      explanation: '「{友|とも}だちに{別|わか}れる（berpisah dengan teman）」が{文脈|ぶんみゃく}に{合|あ}います。',
      explanationId: 'Kata kerja yang tepat setelah partikel に adalah 【{別|わか}れた】 (berpisah dengan teman tepat saat kereta tiba).'
    },
    {
      id: 'jlpt_n4_q03', questionNumber: 3, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}（{授受|じゅじゅ}{表現|ひょうげん}・{敬語|けいご}）', mondaiTitleId: 'Mondai 1: Tata Bahasa N4', mondaiTitleEn: 'Mondai 1: N4 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{先生|せんせい}が わたしの さくぶんを なおして （　　）。',
      options: ['1: くださいました', '2: あげました', '3: いただきました', '4: {差|さ}し{上|あ}げました'],
      correctAnswer: '1: くださいました',
      explanation: '{先生|せんせい}が{主語|しゅご}（〜が）なので、{尊敬|そんけい}{語|ご}の「くださる→くださいました」が{正解|せいかい}です。',
      explanationId: 'Karena subjeknya adalah Sensei (guru yang lebih tinggi statusnya) melakukan aksi untuk pembelajar, wajib memakai 【くださいました】.'
    },
    {
      id: 'jlpt_n4_q04', questionNumber: 4, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'ねつが あるなら、きょうは _____ _____ _★_ _____ ほうがいいですよ。',
      scrambledChunks: ['1: むりを', '2: はやく', '3: しないで', '4: ねた'],
      starPosition: 3,
      options: ['1: むりを', '2: はやく', '3: しないで', '4: ねた'],
      correctAnswer: '2: はやく',
      explanation: '{語順|ごじゅん}：むりを(1) しないで(3) はやく(2★) ねた(4) ほうがいいですよ。',
      explanationId: 'Urutan benar: むりを (1) しないで (3) [tanpa memaksakan diri] → はやく (2★) [cepat] → ねた (4) ほうがいいですよ.'
    },
    {
      id: 'jlpt_n4_q05', questionNumber: 5, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: '{日本|にほん}の _____ _____ _★_ _____ に ついて {調|しら}べました。',
      scrambledChunks: ['1: ごみの', '2: {正|ただ}しい', '3: {分別|ふんべつ}の', '4: しかた'],
      starPosition: 3,
      options: ['1: ごみの', '2: {正|ただ}しい', '3: {分別|ふんべつ}の', '4: しかた'],
      correctAnswer: '3: {分別|ふんべつ}の',
      explanation: '{正|ただ}しい{語順|ごじゅん}：{正|ただ}しい(2) ごみの(1) {分別|ふんべつ}の(3★) しかた(4) に ついて {調|しら}べました。',
      explanationId: 'Urutan sintaksis: {正|ただ}しい (2) → ごみの (1) → {分別|ふんべつ}の (3★) → しかた (4) [cara pemilahan sampah yang benar di Jepang].'
    },
    {
      id: 'jlpt_n4_q06', questionNumber: 6, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{生活|せいかつ}{案内|あんない}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_1',
      groupId: 'n4_dokkai_g1', groupOrder: 1, groupTitle: 'Apartment Waste Disposal Guidelines',
      prompt: 'なぜ{夜|よる}のうちにゴミを{出|だ}してはいけませんか。',
      options: ['1: カラスがゴミを{散|ち}らかしてしまうから', '2: {火曜日|かようび}と{金曜日|きんようび}だけ{回収|かいしゅう}するから', '3: ペットボトルを{洗|あら}わないといけないから', '4: {朝|あさ}{八|はち}{時|じ}{前|まえ}に{車|くるま}が{通|とお}るから'],
      correctAnswer: '1: カラスがゴミを{散|ち}らかしてしまうから',
      explanation: '{本文|ほんぶん}に「{夜|よる}のうちに{出|だ}すと、カラスがゴミを{散|ち}らかしてしまいます」と{明記|めいき}されています。',
      explanationId: 'Dalam paragraf [1], membuang sampah malam hari dilarang karena burung gagak (karasu) akan mengacak-acak sampah.'
    },
    {
      id: 'jlpt_n4_q07', questionNumber: 7, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{生活|せいかつ}{案内|あんない}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_1',
      groupId: 'n4_dokkai_g1', groupOrder: 2, groupTitle: 'Apartment Waste Disposal Guidelines',
      prompt: 'ペットボトルを{出|だ}すとき、{何|なに}をしなければなりませんか。',
      options: ['1: キャップとラベルをとって、{中|なか}を{水|みず}で{洗|あら}う', '2: {火曜日|かようび}の{朝|あさ}{八|はち}{時|じ}までに{出|だ}す', '3: もえるゴミと{一緒|いっしょ}の{袋|ふくろ}に{入|い}れる', '4: {水|みず}で{洗|あら}わずにそのまま{出|だ}す'],
      correctAnswer: '1: キャップとラベルをとって、{中|なか}を{水|みず}で{洗|あら}う',
      explanation: '「キャップとラベルをとって、{中|なか}を{水|みず}で{洗|あら}ってから{水曜日|すいようび}に{出|だ}してください」と{書|か}いてあります。',
      explanationId: 'Paragraf [2] mewajibkan melepas tutup dan label botol plastik lalu mencuci bagian dalamnya dengan air sebelum dibuang pada hari Rabu.'
    },
    {
      id: 'jlpt_n4_q08', questionNumber: 8, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：ポイント{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Poin Utama', mondaiTitleEn: 'Mondai 1: Key Point Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n4_chokai_g1', groupOrder: 1, groupTitle: 'Part-Time Shift Replacement',
      audioSpeakers: 'アルバイトの{店長|てんちょう}と{店員|てんいん}', audioDurationSec: 25,
      audioScriptJp: '{店長|てんちょう}：すみません、{明日|あした}のシフトですが、{佐藤|さとう}さんが{風邪|かぜ}で{休|やす}むことになりました。{山田|やまだ}さん、{午前中|ごぜんちゅう}から{入|い}れますか。{山田|やまだ}：すみません、{午前|ごぜん}は{大学|だいがく}の{授業|じゅぎょう}があって…。{午後|ごご}{二|に}{時|じ}からなら{大丈夫|だいじょうぶ}です。{店長|てんちょう}：わかりました。じゃあ、それでお{願|ねが}いします。',
      prompt: '{山田|やまだ}さんは{明日|あした}、{何|なん}{時|じ}からアルバイトに{入|はい}りますか。',
      options: ['1: {午後|ごご}{二|に}{時|じ}から', '2: {午前中|ごぜんちゅう}から', '3: {風邪|かぜ}のため{休|やす}み', '4: {大学|だいがく}の{授業|じゅぎょう}の{前|まえ}'],
      correctAnswer: '1: {午後|ごご}{二|に}{時|じ}から',
      explanation: '{山田|やまだ}さんは{午前中|ごぜんちゅう}{授業|じゅぎょう}があるため「{午後|ごご}{二|に}{時|じ}からなら{大丈夫|だいじょうぶ}です」と{答|こた}え、{店長|てんちょう}が{了承|りょうしょう}しました。',
      explanationId: 'Yamada memiliki kelas pagi sehingga baru bisa masuk kerja paruh waktu mulai pukul 2 siang ({午後|ごご}{二|に}{時|じ}).'
    },

    // --- 16 NEW Authentic N4 Questions (q09 - q24) ---
    {
      id: 'jlpt_n4_q09', questionNumber: 9, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{会議|かいぎ}の 【{準備|じゅんび}】 は もう おわりましたか。',
      stimulusText: '{準備|じゅんび}',
      options: ['1: じゅんび', '2: しゅんび', '3: じゅんぴ', '4: ちゅんび'],
      correctAnswer: '1: じゅんび',
      explanation: '「{準備|じゅんび}」は「じゅんび（persiapan）」と{読|よ}みます。',
      explanationId: 'Kanji 【{準備|じゅんび}】 dibaca "junbi" (persiapan).'
    },
    {
      id: 'jlpt_n4_q10', questionNumber: 10, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'その {映画|えいが}は 【{経験|けいけん}】 が ゆたかな {監督|かんとく}が {作|つく}りました。',
      stimulusText: '{経験|けいけん}',
      options: ['1: けいけん', '2: けけん', '3: けいげん', '4: げいけん'],
      correctAnswer: '1: けいけん',
      explanation: '「{経験|けいけん}」は「けいけん（pengalaman）」と{読|よ}みます。',
      explanationId: 'Kanji 【{経験|けいけん}】 dibaca "keiken" (pengalaman).'
    },
    {
      id: 'jlpt_n4_q11', questionNumber: 11, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'パスポートを {落|お}としてしまったので、{大使館|たいしかん}で （　　） しなければなりません。',
      options: ['1: {連絡|れんらく}', '2: {相談|そうだん}', '3: {予約|よやく}', '4: {見学|けんがく}'],
      correctAnswer: '2: {相談|そうだん}',
      explanation: '{困|こま}ったとき{助言|じょげん}を{求|もと}めるのは「{相談|そうだん}する（berkonsultasi）」です。',
      explanationId: 'Jika kehilangan paspor, kata kerja yang paling sesuai untuk meminta solusi di kedutaan adalah 【{相談|そうだん}】 (berkonsultasi).'
    },
    {
      id: 'jlpt_n4_q12', questionNumber: 12, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'あしたは {台風|たいふう}が {来|く}るので、{運動会|うんどうかい}は （　　） になりました。',
      options: ['1: {中止|ちゅうし}', '2: {出発|しゅっぱつ}', '3: {紹介|しょうかい}', '4: {説明|せつめい}'],
      correctAnswer: '1: {中止|ちゅうし}',
      explanation: '{台風|たいふう}のためイベントをとりやめることは「{中止|ちゅうし}」です。',
      explanationId: 'Acara yang dibatalkan karena topan disebut 【{中止|ちゅうし}】 (chuushi).'
    },
    {
      id: 'jlpt_n4_q13', questionNumber: 13, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}（{条件|じょうけん}・{仮定|かてい}）', mondaiTitleId: 'Mondai 1: Tata Bahasa N4', mondaiTitleEn: 'Mondai 1: N4 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'もし {日本|にほん}へ {行|い}く （　　）、{北海道|ほっかいどう}で {雪|ゆき}を {見|み}たいです。',
      options: ['1: なら', '2: ても', '3: のに', '4: ながら'],
      correctAnswer: '1: なら',
      explanation: '「〜なら」は{相手|あいて}や{仮定|かてい}の{話題|わだい}に{対|たい}する{条件|じょうけん}・{希望|きぼう}を{表|あらわ}します。',
      explanationId: 'Bentuk pengandaian "kalau/jika (memang jadi pergi ke Jepang)" menggunakan 【なら】.'
    },
    {
      id: 'jlpt_n4_q14', questionNumber: 14, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}（{受身|うけみ}・{使役|しえき}）', mondaiTitleId: 'Mondai 1: Tata Bahasa N4', mondaiTitleEn: 'Mondai 1: N4 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{雨|あめ}が {降|ふ}っていたので、{服|ふく}が すっかり （　　） しまいました。',
      options: ['1: ぬれて', '2: ぬらして', '3: ぬるくて', '4: ぬって'],
      correctAnswer: '1: ぬれて',
      explanation: '{自然|しぜん}に{濡|ぬ}れる（{自動詞|じどうし}）ので「ぬれてしまいました」が{正|ただ}しいです。',
      explanationId: 'Gunakan kata kerja intransitif 【ぬれて】 (menjadi basah kuyup secara tidak sengaja).'
    },
    {
      id: 'jlpt_n4_q15', questionNumber: 15, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}（{予定|よてい}・{推測|すいそく}）', mondaiTitleId: 'Mondai 1: Tata Bahasa N4', mondaiTitleEn: 'Mondai 1: N4 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{空|そら}が {暗|くら}くなりました。もうすぐ {雨|あめ}が {降|ふ}り （　　） です。',
      options: ['1: そう', '2: よう', '3: らしい', '4: ため'],
      correctAnswer: '1: そう',
      explanation: '{見|み}た{目|め}から{直前|ちょくぜん}の{変化|へんか}を{推測|すいそく}するときは「Vます＋そうです」を{使|つか}います。',
      explanationId: 'Pola V-masu + 【そう】 menyatakan sesuatu terlihat hampir terjadi berdasarkan pengamatan visual.'
    },
    {
      id: 'jlpt_n4_q16', questionNumber: 16, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: '{日本語|にほんご}が _____ _____ _★_ _____ ために、{毎日|まいにち} {練習|れんしゅう}しています。',
      scrambledChunks: ['1: ように', '2: はなせる', '3: じょうずに', '4: なる'],
      starPosition: 3,
      options: ['1: ように', '2: はなせる', '3: じょうずに', '4: なる'],
      correctAnswer: '1: ように',
      explanation: '{正|ただ}しい{語順|ごじゅん}：じょうずに(3) はなせる(2) ように(1★) なる(4) ために。',
      explanationId: 'Urutan benar: じょうずに(3) はなせる(2) ように(1★) なる(4) ために (agar bisa berbicara bahasa Jepang dengan mahir).'
    },
    {
      id: 'jlpt_n4_q17', questionNumber: 17, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{情報|じょうほう}{検索|けんさく}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_2',
      groupId: 'n4_dokkai_g2', groupOrder: 1, groupTitle: 'Cooking Class Schedule Change Notice',
      prompt: '{来週|らいしゅう}の{和食|わしょく}クラスは、いつ{開|ひら}かれますか。',
      options: ['1: 6{月|がつ}12{日|にち}（{木|もく}）18:30〜20:30', '2: 6{月|がつ}10{日|にち}（{火|か}）18:30〜20:30', '3: 6{月|がつ}12{日|にち}（{木|もく}）17:00〜19:00', '4: {月曜日|げつようび}の{夕方|ゆうがた}5{時|じ}'],
      correctAnswer: '1: 6{月|がつ}12{日|にち}（{木|もく}）18:30〜20:30',
      explanation: '{先生|せんせい}が{出張|しゅっちょう}のため、{木曜日|もくようび}6{月|がつ}12{日|にち}の{同|おな}じ{時間|じかん}（18:30〜20:30）に{変更|へんこう}されました。',
      explanationId: 'Kelas dipindahkan ke hari Kamis, 12 Juni pukul 18:30–20:30.'
    },
    {
      id: 'jlpt_n4_q18', questionNumber: 18, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{情報|じょうほう}{検索|けんさく}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_2',
      groupId: 'n4_dokkai_g2', groupOrder: 2, groupTitle: 'Cooking Class Schedule Change Notice',
      prompt: '{木曜日|もくようび}に{参加|さんか}できない{人|ひと}は、どうすればいいですか。',
      options: ['1: {月曜日|げつようび}の{夕方|ゆうがた}5{時|じ}までに{電話|でんわ}で{連絡|れんらく}する', '2: {木曜日|もくようび}に{会場|かいじょう}へ行って{お金|おかね}をもらう', '3: エプロンとタオルを{郵便|ゆうびん}で{送|おく}る', '4: {何|なに}も{連絡|れんらく}せずに{休|やす}む'],
      correctAnswer: '1: {月曜日|げつようび}の{夕方|ゆうがた}5{時|じ}までに{電話|でんわ}で{連絡|れんらく}する',
      explanation: '「{月曜日|げつようび}の{夕方|ゆうがた}5{時|じ}までに{電話|でんわ}で{連絡|れんらく}してください」と{明記|めいき}されています。',
      explanationId: 'Peserta yang berhalangan hadir diminta menelepon paling lambat Senin pukul 17:00 untuk pengembalian biaya bahan.'
    },
    {
      id: 'jlpt_n4_q19', questionNumber: 19, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{短文|たんぶん}{手紙|てがみ}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_3',
      groupId: 'n4_dokkai_g3', groupOrder: 1, groupTitle: 'Letter After Moving',
      prompt: '{手紙|てがみ}を{書|か}いた{人|ひと}が{駅|えき}までの15{分|ふん}の{道|みち}についてどう{思|おも}っていますか。',
      options: ['1: {木|き}が{多|おお}くて{散歩|さんぽ}する{気持|きも}ちで{通|かよ}っている', '2: {遠|とお}すぎて{毎日|まいにち}とても{疲|つか}れている', '3: {車|くるま}が{多|おお}くて{危|あぶ}ないと感じている', '4: {雨|あめ}の{日|ひ}しか{歩|ある}かないことにしている'],
      correctAnswer: '1: {木|き}が{多|おお}くて{散歩|さんぽ}する{気持|きも}ちで{通|かよ}っている',
      explanation: '「{道|みち}に{木|き}が{多|おお}いので{散歩|さんぽ}する{気持|きも}ちで{通|かよ}っています」と{好意的|こういてき}に{述|の}べています。',
      explanationId: 'Penulis menikmati perjalanan kaki 15 menit karena banyak pohon dan terasa seperti jalan santai.'
    },
    {
      id: 'jlpt_n4_q20', questionNumber: 20, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{短文|たんぶん}{手紙|てがみ}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_3',
      groupId: 'n4_dokkai_g3', groupOrder: 2, groupTitle: 'Letter After Moving',
      prompt: '{手紙|てがみ}を{書|か}いた{人|ひと}は、{森|もり}さんに{来月|らいげつ}してほしいことは{何|なに}ですか。',
      options: ['1: {家|いえ}に{遊|あそ}びに{来|き}て、いっしょに{刺身|さしみ}を{食|た}べること', '2: {引|ひ}っ{越|こ}しの{荷物|にもつ}を{運|はこ}ぶのを{手伝|てつだ}うこと', '3: {駅|えき}の{前|まえ}に{安|やす}い{魚屋|さかなや}を{探|さが}すこと', '4: {新|あたら}しい{町|まち}の{地図|ちず}を{郵送|ゆうそう}すること'],
      correctAnswer: '1: {家|いえ}に{遊|あそ}びに{来|き}て、いっしょに{刺身|さしみ}を{食|た}べること',
      explanation: '「{来月|らいげつ}、お{休|やす}みの{日|ひ}にぜひ{遊|あそ}びに{来|き}てください。いっしょにお{刺|さ}し{身|み}を{食|た}べましょう」とあります。',
      explanationId: 'Penulis mengundang Mori berkunjung bulan depan untuk makan sashimi bersama.'
    },
    {
      id: 'jlpt_n4_q21', questionNumber: 21, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：ポイント{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Poin Utama', mondaiTitleEn: 'Mondai 1: Key Point Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n4_chokai_g1', groupOrder: 2, groupTitle: 'Part-Time Shift Replacement',
      audioSpeakers: 'アルバイトの{店長|てんちょう}と{店員|てんいん}', audioDurationSec: 22,
      audioScriptJp: '{店長|てんちょう}：あ、{山田|やまだ}さん、もう{一|ひと}つ。{来週|らいしゅう}の{火曜日|かようび}に{新|あたら}しいユニフォームを{渡|わた}しますから、サイズを{教|おし}えてください。{山田|やまだ}：はい、Mサイズでお{願|ねが}いします。Sだとちょっと{小|ちい}さいので。',
      prompt: '{山田|やまだ}さんはどのサイズのユニフォームをたのみましたか。',
      options: ['1: Mサイズ', '2: Sサイズ', '3: Lサイズ', '4: LLサイズ'],
      correctAnswer: '1: Mサイズ',
      explanation: '「Mサイズでお{願|ねが}いします。Sだとちょっと{小|ちい}さいので」と{答|こた}えました。',
      explanationId: 'Yamada memesan seragam ukuran M karena ukuran S terlalu kecil.'
    },
    {
      id: 'jlpt_n4_q22', questionNumber: 22, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n4_chokai_g2', groupOrder: 1, groupTitle: 'Doctor Clinic Instructions',
      audioSpeakers: '{医者|いしゃ}と{患者|かんじゃ}', audioDurationSec: 26,
      audioScriptJp: '{医者|いしゃ}：のどが{赤|あか}いですね。お{薬|くすり}を3{日分|にちぶん}{出|だ}します。{朝|あさ}と{夜|よる}、{食事|しょくじ}の{後|あと}に{飲|の}んでください。おふろは、{熱|ねつ}がなかったら{入|はい}ってもいいですよ。',
      prompt: '{患者|かんじゃ}はこの{薬|くすり}をいつ{飲|の}みますか。',
      options: ['1: {朝|あさ}と{夜|よる}の{食事|しょくじ}の{後|あと}', '2: {朝|あさ}と{昼|ひる}と{夜|よる}の{食事|しょくじ}の{前|まえ}', '3: {寝|ね}る{前|まえ}に1{回|かい}だけ', '4: {熱|ねつ}がある{時|とき}だけ'],
      correctAnswer: '1: {朝|あさ}と{夜|よる}の{食事|しょくじ}の{後|あと}',
      explanation: '「{朝|あさ}と{夜|よる}、{食事|しょくじ}の{後|あと}に{飲|の}んでください」と{指示|しじ}しました。',
      explanationId: 'Dokter meminta pasien minum obat setelah makan pagi dan malam selama 3 hari.'
    },
    {
      id: 'jlpt_n4_q23', questionNumber: 23, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n4_chokai_g2', groupOrder: 2, groupTitle: 'Doctor Clinic Instructions',
      audioSpeakers: '{医者|いしゃ}と{患者|かんじゃ}', audioDurationSec: 20,
      audioScriptJp: '{患者|かんじゃ}：{先生|せんせい}、あした{仕事|しごと}に{行|い}ってもいいですか。{医者|いしゃ}：そうですね、{明日|あした}の{朝|あさ}までゆっくり{休|やす}んで、{熱|ねつ}が36{度|ど}{台|だい}に{下|さ}がったら{行|い}ってもいいですよ。',
      prompt: '{患者|かんじゃ}はどんな{時|とき}にあした{仕事|しごと}に{行|い}ってもいいですか。',
      options: ['1: {熱|ねつ}が36{度|ど}{台|だい}に{下|さ}がった{時|とき}', '2: のどがもっと{痛|いた}くなった{時|とき}', '3: お{薬|くすり}を{全部|ぜんぶ}{飲|の}み{終|お}わった{時|とき}', '4: {必|かなら}ず1{週間|しゅうかん}{休|やす}んだ{時|とき}'],
      correctAnswer: '1: {熱|ねつ}が36{度|ど}{台|だい}に{下|さ}がった{時|とき}',
      explanation: '「{熱|ねつ}が36{度|ど}{台|だい}に{下|さ}がったら{行|い}ってもいい」と{説明|せつめい}しました。',
      explanationId: 'Pasien boleh bekerja besok bila suhu tubuhnya turun ke kisaran 36 derajat.'
    },
    {
      id: 'jlpt_n4_q24', questionNumber: 24, sessionNumber: 3, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{発話|はつわ}{表現|ひょうげん}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Ungkapan Situasional', mondaiTitleEn: 'Mondai 2: Listening Expression',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n4_chokai_g3', groupOrder: 1, groupTitle: 'Borrowing Umbrella Politely',
      audioSpeakers: '{同僚|どうりょう}との{会話|かいわ}', audioDurationSec: 16,
      audioScriptJp: '{状況|じょうきょう}：{帰|かえ}ろうとしたら{雨|あめ}です。{会社|かいしゃ}の{傘|かさ}を{借|か}りたいです。{部長|ぶちょう}に{何|なん}と{言|い}いますか。',
      prompt: 'この{場合|ばあい}、{何|なん}と{言|い}うのが{最|もっと}も{丁寧|ていねい}で{適切|てきせつ}ですか。',
      options: ['1: すみません、この{傘|かさ}を{借|か}りてもいいですか。', '2: {傘|かさ}を{貸|か}してくれませんか。あした{売|う}ります。', '3: {傘|かさ}を{持|も}ってきてくださいね。', '4: {雨|あめ}なので{傘|かさ}をあげます。'],
      correctAnswer: '1: すみません、この{傘|かさ}を{借|か}りてもいいですか。',
      explanation: '{許可|きょか}を{求|もと}める{表現|ひょうげん}「〜てもいいですか」で「{借|か}りてもいいですか」が{正|ただ}しいです。',
      explanationId: 'Ungkapan sopan meminta izin meminjam barang adalah "〜を借りてもいいですか".'
    }
  ];
}

function buildN3Pool(): JLPTQuestionItem[] {
  return [
    // --- Existing 6 N3 questions ---
    {
      id: 'jlpt_n3_q01', questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{新|あたら}しいシステムへの 【{切|き}り{替|か}え】 が{無事|ぶじ}に{完了|かんりょう}した。',
      options: ['1: きりかえ', '2: せつりかえ', '3: きりかわり', '4: せつかえ'],
      correctAnswer: '1: きりかえ',
      explanation: '「{切|き}り{替|か}える」の{名詞|めいし}{形|がた}「{切|き}り{替|か}え」は「きりかえ」と{読|よ}みます。',
      explanationId: 'Nomina 【{切|き}り{替|か}え】 dibaca "kirikae" (peralihan / pergantian sistem).'
    },
    {
      id: 'jlpt_n3_q02', questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{言|い}い{換|か}え{類義|るいぎ}', mondaiTitleId: 'Mondai 2: Sinonim & Parafrase', mondaiTitleEn: 'Mondai 2: Paraphrase',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{会議|かいぎ}の{時間|じかん}が 【{変更|へんこう}】 になったので、{連絡|れんらく}してください。',
      options: ['1: {変|か}わった', '2: {決|き}まった', '3: {中止|ちゅうし}になった', '4: {延|の}びた'],
      correctAnswer: '1: {変|か}わった',
      explanation: '「{変更|へんこう}になる」は「{変|か}わる（berubah）」とほぼ{同|おな}じ{意味|いみ}です。',
      explanationId: 'Kata 【{変更|へんこう}】 (henkou - perubahan) bersinonim erat dengan 【{変|か}わった】 (berubah).'
    },
    {
      id: 'jlpt_n3_q03', questionNumber: 3, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{判断|はんだん}（{対比|たいひ}・{逆接|ぎゃくせつ}）', mondaiTitleId: 'Mondai 1: Tata Bahasa N3', mondaiTitleEn: 'Mondai 1: N3 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{兄|あに}はいつも{計画|けいかく}{的|てき}に{貯金|ちょきん}している（　　）、{弟|おとうと}はすぐにお{金|かね}を{使|つか}ってしまう。',
      options: ['1: のに{対|たい}して', '2: にしたがって', '3: にくらべて', '4: ばかりか'],
      correctAnswer: '1: のに{対|たい}して',
      explanation: '{二|に}{者|しゃ}{間|かん}の{対照|たいしょう}{的|てき}な{性格|せいかく}や{行動|こうどう}を{述|の}べるため「〜のに{対|たい}して（sedangkan/berbeda dengan）」を{使|つか}います。',
      explanationId: 'Pola 【〜のに{対|たい}して】 (no ni taishite) digunakan untuk mengontraskan dua hal yang bertolak belakang.'
    },
    {
      id: 'jlpt_n3_q04', questionNumber: 4, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: '{大切|たいせつ}な{約束|やくそく}をしたので、どんなに _____ _____ _★_ _____ いかない。',
      scrambledChunks: ['1: {忙|いそが}しくても', '2: {今日|きょう}だけは', '3: {行|い}かない', '4: わけには'],
      starPosition: 3,
      options: ['1: {忙|いそが}しくても', '2: {今日|きょう}だけは', '3: {行|い}かない', '4: わけには'],
      correctAnswer: '3: {行|い}かない',
      explanation: '{正|ただ}しい{語順|ごじゅん}：{忙|いそが}しくても(1) {今日|きょう}だけは(2) {行|い}かない(3★) わけには(4) いかない。',
      explanationId: 'Urutan benar: {忙|いそが}しくても(1) {今日|きょう}だけは(2) {行|い}かない(3★) わけには(4) いかない (tidak boleh tidak pergi hari ini).'
    },
    {
      id: 'jlpt_n3_q05', questionNumber: 5, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{評論|ひょうろん}{文|ぶん}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n3_pas_1',
      groupId: 'n3_dokkai_g1', groupOrder: 1, groupTitle: 'Digital Detox in the Workplace',
      prompt: '{午後|ごご}{八|はち}{時|じ}{以降|いこう}の{業務|ぎょうむ}{連絡|れんらく}を{禁止|きんし}した{結果|けっか}、どのような{効果|こうか}があったと{報告|ほうこく}されているか。',
      options: ['1: {勤務|きんむ}{時間|じかん}{内|ない}の{集中|しゅうちゅう}{力|りょく}が{高|たか}まり、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}した', '2: {社員|しゃいん}の{残業|ざんぎょう}{手当|てあて}が{大幅|おおはば}に{増加|ぞうか}した', '3: {急|いそ}ぎの{案件|あんけん}に{全|まった}く{対応|たいおう}できなくなった', '4: スマートフォンの{支給|しきゅう}{台数|だいすう}が{減少|げんしょう}した'],
      correctAnswer: '1: {勤務|きんむ}{時間|じかん}{内|ない}の{集中|しゅうちゅう}{力|りょく}が{高|たか}まり、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}した',
      explanation: '{第|だい}2{段落|だんらく}の{最後|さいご}に「{勤務|きんむ}{時間|じかん}{内|ない}の{集中|しゅうちゅう}{力|りょく}が{高|たか}まり、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}したという{報告|ほうこく}が{多|おお}い」とあります。',
      explanationId: 'Paragraf [2] melaporkan bahwa pelarangan pesan kerja setelah jam 8 malam justru meningkatkan konsentrasi di jam kerja dan efisiensi operasional.'
    },
    {
      id: 'jlpt_n3_q06', questionNumber: 6, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{概要|がいよう}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Garis Besar', mondaiTitleEn: 'Mondai 1: Listening Gist',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n3_chokai_g1', groupOrder: 1, groupTitle: 'Showa Retro Trend Radio Segment',
      audioSpeakers: 'ラジオ{番組|ばんぐみ}のキャスター', audioDurationSec: 28,
      audioScriptJp: 'キャスター：{最近|さいきん}、{若者|わかもの}の{間|ま}で「{昭和|しょうわ}レトロ」と{呼|よ}ばれる{昔|むかし}ながらの{喫茶店|きっさてん}や{雑貨|ざっか}が{人気|にんき}を{集|あつ}めています。デジタル{化|か}が{進|すす}む{一方|いっぽう}で、{手触|てざわ}りのある{温|あたた}かみや{落|お}ち{着|つ}いた{空間|くうかん}に{新鮮|しんせん}さを{感|かん}じる{人|ひと}が{増|ふ}えているようです。{質問|しつもん}：この{話|はなし}のテーマは{何|なに}ですか。',
      prompt: 'この{話|はなし}の{最|もっと}も{中心|ちゅうしん}{的|てき}なテーマは{何|なに}ですか。',
      options: ['1: {若者|わかもの}の{間|ま}で{昔|むかし}の{文化|ぶんか}が{再|さい}{評価|ひょうか}されている{理由|りゆう}', '2: {若者|わかもの}がスマートフォンを{使|つか}わなくなった{原因|げんいん}', '3: {喫茶店|きっさてん}の{経営|けいえい}が{難|むずか}しくなっている{現状|げんじょう}', '4: {最新|さいしん}のデジタル{機器|きき}の{販売|はんばい}{動向|どうこう}'],
      correctAnswer: '1: {若者|わかもの}の{間|ま}で{昔|むかし}の{文化|ぶんか}が{再|さい}{評価|ひょうか}されている{理由|りゆう}',
      explanation: '「{昭和|しょうわ}レトロが{人気|にんき}の{理由|りゆう}＝{手触|てざわ}りの{温|あたた}かみや{落|お}ち{着|つ}いた{空間|くうかん}に{新鮮|しんせん}さを{感|かん}じるから」を{説明|せつめい}しています。',
      explanationId: 'Siaran tersebut membahas alasan mengapa budaya retro era Showa kembali diminati kalangan anak muda.'
    },

    // --- 12 NEW Authentic N3 Questions (q07 - q18) ---
    {
      id: 'jlpt_n3_q07', questionNumber: 7, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{将来|しょうらい}の{夢|ゆめ}を 【{実現|じつげん}】 するために、{毎日|まいにち}{努力|どりょく}している。',
      stimulusText: '{実現|じつげん}',
      options: ['1: じつげん', '2: じつけん', '3: しつげん', '4: じげん'],
      correctAnswer: '1: じつげん',
      explanation: '「{実現|じつげん}」は「じつげん（mewujudkan）」と{読|よ}みます。',
      explanationId: 'Kanji 【{実現|じつげん}】 dibaca "jitsugen" (realisasi / perwujudan).'
    },
    {
      id: 'jlpt_n3_q08', questionNumber: 8, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{風邪|かぜ}がなかなか{治|なお}らないので、{念|ねん}のため{病院|びょういん}で{検査|けんさ}を （　　） ことにした。',
      options: ['1: {受|う}ける', '2: {開|ひら}く', '3: {落|お}とす', '4: {払|はら}う'],
      correctAnswer: '1: {受|う}ける',
      explanation: '{検査|けんさ}や{試験|しけん}と{組|く}み{合|あ}わせる{動詞|どうし}は「{受|う}ける（menjalani）」です。',
      explanationId: 'Kolokasi yang tepat untuk pemeriksaan medis (検査) adalah 【{受|う}ける】.'
    },
    {
      id: 'jlpt_n3_q09', questionNumber: 9, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{言|い}い{換|か}え{類義|るいぎ}', mondaiTitleId: 'Mondai 3: Sinonim & Parafrase', mondaiTitleEn: 'Mondai 3: Paraphrase',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'その{問題|もんだい}は【{単純|たんじゅん}】ではないので、{時間|じかん}がかかる。',
      options: ['1: かんたん', '2: {複雑|ふくざつ}', '3: たいせつ', '4: あんぜん'],
      correctAnswer: '1: かんたん',
      explanation: '「{単純|たんじゅん}」は「{簡単|かんたん}（sederhana）」と{近|ちか}い{意味|いみ}です。',
      explanationId: '【{単純|たんじゅん}】 bersinonim dengan 【かんたん】 (sederhana).'
    },
    {
      id: 'jlpt_n3_q10', questionNumber: 10, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa N3', mondaiTitleEn: 'Mondai 1: N3 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{駅|えき}の{前|まえ}に{新|あたら}しいショッピングセンターができて（　　）、{町|まち}がずっとにぎやかになった。',
      options: ['1: からというもの', '2: にしたがって', '3: たびにかかわらず', '4: わりに'],
      correctAnswer: '1: からというもの',
      explanation: '「〜からというもの」は{変化|へんか}が{起|お}きた{時点|じてん}からずっと{状態|じょうたい}が{続|つづ}くことを{強調|きょうちょう}します。',
      explanationId: 'Pola 【〜からというもの】 menegaskan perubahan kondisi yang terus berlanjut sejak suatu peristiwa terjadi.'
    },
    {
      id: 'jlpt_n3_q11', questionNumber: 11, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa N3', mondaiTitleEn: 'Mondai 1: N3 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{天気|てんき}{予報|よほう}によると、{午後|ごご}は{晴|は}れる（　　）になっている。',
      options: ['1: こと', '2: もの', '3: せい', '4: おかげ'],
      correctAnswer: '1: こと',
      explanation: '「〜ことになっている」は{予定|よてい}・{規則|きそく}・{決定|けってい}{事項|じこう}を{表|あらわ}します。',
      explanationId: 'Pola 【〜ことになっている】 menyatakan jadwal atau ketetapan yang sudah diputuskan.'
    },
    {
      id: 'jlpt_n3_q12', questionNumber: 12, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 2: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 2: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: '{彼|かれ}は{料理|りょうり}が _____ _____ _★_ _____ {店|みせ}まで{開|ひら}いた。',
      scrambledChunks: ['1: ばかりか', '2: {自分|じぶん}で', '3: {得意|とくい}', '4: な'],
      starPosition: 3,
      options: ['1: ばかりか', '2: {自分|じぶん}で', '3: {得意|とくい}', '4: な'],
      correctAnswer: '1: ばかりか',
      explanation: '{正|ただ}しい{語順|ごじゅん}：{得意|とくい}(3) な(4) ばかりか(1★) {自分|じぶん}で(2) {店|みせ}まで{開|ひら}いた。',
      explanationId: 'Urutan: {得意|とくい}(3) な(4) ばかりか(1★) {自分|じぶん}で(2) (tidak hanya pandai memasak, bahkan sampai membuka toko sendiri).'
    },
    {
      id: 'jlpt_n3_q13', questionNumber: 13, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{短文|たんぶん}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n3_pas_2',
      groupId: 'n3_dokkai_g2', groupOrder: 1, groupTitle: 'Neighborhood Mini Book-Sharing Shelves',
      prompt: '「{図書|としょ}{棚|だな}」に{参加|さんか}するために{必要|ひつよう}なことは{何|なに}ですか。',
      options: ['1: {特別|とくべつ}な{手続|てつづ}きや{期限|きげん}はなく、{誰|だれ}でも{自由|じゆう}に{利用|りよう}できる', '2: {毎月|まいつき}{有料|ゆうりょう}の{会員|かいいん}{登録|とうろく}をしなければならない', '3: {カフェ|かふぇ}で{飲|の}み{物|もの}を{買|か}わないと{借|か}りられない', '4: 1{週間|しゅうかん}{以内|いない}に{必|かなら}ず{本|ほん}を{返却|へんきゃく}しなければならない'],
      correctAnswer: '1: {特別|とくべつ}な{手続|てつづ}きや{期限|きげん}はなく、{誰|だれ}でも{自由|じゆう}に{利用|りよう}できる',
      explanation: '{第|だい}1{段落|だんらく}に「{手続|てつづ}きも{貸出|かしだし}{期限|きげん}もなく…{誰|だれ}でも{参加|さんか}できる」とあります。',
      explanationId: 'Tidak ada prosedur atau batas waktu pinjaman; siapa pun boleh ikut berpartisipasi secara bebas.'
    },
    {
      id: 'jlpt_n3_q14', questionNumber: 14, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{短文|たんぶん}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n3_pas_2',
      groupId: 'n3_dokkai_g2', groupOrder: 2, groupTitle: 'Neighborhood Mini Book-Sharing Shelves',
      prompt: '{筆者|ひっしゃ}は、この{仕組|しく}みの{一番|いちばん}の{魅力|みりょく}は何だと{述|の}べていますか。',
      options: ['1: {本|ほん}を{通|とお}じて{普段|ふだん}{話|はな}さない{世代|せだい}{間|かん}で{交流|こうりゅう}が{生|う}まれること', '2: {新刊|しんかん}の{高|たか}い{本|ほん}を{安|やす}く{買|か}えること', '3: {図書館|としょかん}を{建|た}てる{費用|ひよう}が{全|まった}くかからないこと', '4: {古|ふる}い{本|ほん}を{大量|たいりょう}に{処分|しょぶん}できること'],
      correctAnswer: '1: {本|ほん}を{通|とお}じて{普段|ふだん}{話|はな}さない{世代|せだい}{間|かん}で{交流|こうりゅう}が{生|う}まれること',
      explanation: '{第|だい}2{段落|だんらく}に「{本|ほん}を{通|とお}じて{普段|ふだん}{話|はな}す{機会|きかい}のない{世代|せだい}{間|かん}で{交流|こうりゅう}が{生|う}まれることにある」とあります。',
      explanationId: 'Daya tarik utamanya adalah terciptanya interaksi antargenerasi melalui buku dan catatan kesan.'
    },
    {
      id: 'jlpt_n3_q15', questionNumber: 15, sessionNumber: 2, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{情報|じょうほう}{検索|けんさく}', mondaiTitleId: 'Mondai 4: Pencarian Informasi', mondaiTitleEn: 'Mondai 4: Information Retrieval',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n3_pas_3',
      groupId: 'n3_dokkai_g3', groupOrder: 1, groupTitle: 'Disaster-Drill Volunteer Notice',
      prompt: '10{月|がつ}19{日|にち}が{雨|あめ}の{場合|ばあい}、{防災|ぼうさい}{訓練|くんれん}はどうなりますか。',
      options: ['1: {体育館|たいいくかん}で{実施|じっし}される', '2: {次|つぎ}の{日曜日|にちようび}に{延期|えんき}される', '3: {中止|ちゅうし}になって{非常食|ひじょうしょく}だけ{配|くば}る', '4: {公園|こうえん}の{北口|きたぐち}でそのまま{行|おこな}う'],
      correctAnswer: '1: {体育館|たいいくかん}で{実施|じっし}される',
      explanation: '「（{雨天|うてん}{時|じ}は{体育館|たいいくかん}で{実施|じっし}）」と{書|か}かれています。',
      explanationId: 'Apabila hujan, latihan mitigasi bencana tetap dilaksanakan di dalam gedung olahraga ({体育館|たいいくかん}).'
    },
    {
      id: 'jlpt_n3_q16', questionNumber: 16, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n3_chokai_g2', groupOrder: 1, groupTitle: 'Office Printer Maintenance',
      audioSpeakers: '{先輩|せんぱい}と{新入社員|しんにゅうしゃいん}', audioDurationSec: 26,
      audioScriptJp: '{先輩|せんぱい}：佐藤くん、{資料|しりょう}のコピー、{三階|さんがい}のコピー{機|き}が{故障|こしょう}してるから、{五階|ごかい}のを{使|つか}ってくれる？あ、{帰|かえ}りに{総務部|そうむぶ}へ{修理|しゅうり}の{依頼書|いらいしょ}も{出|だ}しておいてね。{新入社員|しんにゅうしゃいん}：はい、まず{五階|ごかい}でコピーしてから{届|とど}けます。',
      prompt: '{新入社員|しんにゅうしゃいん}はこれから、{最初|さいしょ}に{何|なに}をしますか。',
      options: ['1: {五階|ごかい}のコピー{機|き}で{資料|しりょう}をコピーする', '2: {三階|さんがい}のコピー{機|き}を{自分|じぶん}で{修理|しゅうり}する', '3: {先|さき}に{総務部|そうむぶ}で{新|あたら}しい{紙|かみ}を{買|か}う', '4: {部長|ぶちょう}に{資料|しりょう}の{内容|ないよう}を{確認|かくにん}する'],
      correctAnswer: '1: {五階|ごかい}のコピー{機|き}で{資料|しりょう}をコピーする',
      explanation: '「まず{五階|ごかい}でコピーしてから{届|とど}けます」と{答|こた}えています。',
      explanationId: 'Langkah pertama karyawan baru tersebut adalah menyalin dokumen di mesin lantai 5 sebelum menyerahkan formulir perbaikan.'
    },
    {
      id: 'jlpt_n3_q17', questionNumber: 17, sessionNumber: 3, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n3_chokai_g2', groupOrder: 2, groupTitle: 'Office Printer Maintenance',
      audioSpeakers: '{先輩|せんぱい}と{新入社員|しんにゅうしゃいん}', audioDurationSec: 21,
      audioScriptJp: '{先輩|せんぱい}：{資料|しりょう}は{全部|ぜんぶ}で20{部|ぶ}いるけど、{両面|りょうめん}{印刷|いんさつ}にしてね。{紙|かみ}を{節約|せつやく}したいから。{ホチキス|ほちきす}で{左上|ひだりうえ}を{止|と}めるのも{忘|わす}れないで。',
      prompt: '{資料|しりょう}をコピーするとき、どのようにつくりますか。',
      options: ['1: {両面|りょうめん}{印刷|いんさつ}で20{部|ぶ}、{左上|ひだりうえ}を{止|と}める', '2: {片面|かためん}{印刷|いんさつ}で10{部|ぶ}、{右上|みぎうえ}を{止|と}める', '3: カラーで20{部|ぶ}、{折|お}って{配|くば}る', '4: {両面|りょうめん}{印刷|いんさつ}で10{部|ぶ}、{止|と}めずに{渡|わた}す'],
      correctAnswer: '1: {両面|りょうめん}{印刷|いんさつ}で20{部|ぶ}、{左上|ひだりうえ}を{止|と}める',
      explanation: '「20{部|ぶ}」「{両面|りょうめん}{印刷|いんさつ}」「{左上|ひだりうえ}をホチキスで{止|と}める」の3{点|てん}が{条件|じょうけん}です。',
      explanationId: 'Senior meminta 20 rangkap cetak bolak-balik (両面印刷) dan distaples di sudut kiri atas.'
    },
    {
      id: 'jlpt_n3_q18', questionNumber: 18, sessionNumber: 3, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{ポイント|ぽいんと}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Poin Utama', mondaiTitleEn: 'Mondai 2: Key Point Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n3_chokai_g3', groupOrder: 1, groupTitle: 'Rescheduling Dinner Reservation',
      audioSpeakers: '{客|きゃく}とレストランの{店員|てんいん}', audioDurationSec: 23,
      audioScriptJp: '{客|きゃく}：すみません、{金曜|きんよう}の7{時|じ}に4{名|めい}で{予約|よやく}した{高橋|たかはし}ですが、{一人|ひとり}{増|ふ}えて5{名|めい}になりそうです。{店員|てんいん}：5{名|めい}{様|さま}ですね。{窓側|まどがわ}のテーブルは4{名|めい}{様|さま}までなので、{奥|おく}の{個室|こしつ}に{変更|へんこう}させていただけますか。',
      prompt: '{予約|よやく}はどのように{変更|へんこう}されますか。',
      options: ['1: 5{名|めい}になり、{奥|おく}の{個室|こしつ}になる', '2: 4{名|めい}のまま、{窓側|まどがわ}の{席|せき}になる', '3: {土曜日|どようび}の7{時|じ}に{延期|えんき}される', '4: {満席|まんせき}のため{予約|よやく}が{取消|とりけ}しになる'],
      correctAnswer: '1: 5{名|めい}になり、{奥|おく}の{個室|こしつ}になる',
      explanation: '人数が5{名|めい}に{増|ふ}えるため、{窓側|まどがわ}から{奥|おく}の{個室|こしつ}へ{変更|へんこう}することになりました。',
      explanationId: 'Jumlah tamu bertambah menjadi 5 orang sehingga meja pindah dari dekat jendela ke ruang privat di bagian dalam.'
    }
  ];
}

function buildN2Pool(): JLPTQuestionItem[] {
  return [
    // --- Existing 7 N2 questions ---
    {
      id: 'jlpt_n2_q01', questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji Bisnis', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'プロジェクトの{現状|げんじょう}を{正確|せいかく}に 【{把握|はあく}】 する{必要|ひつよう}がある。',
      options: ['1: はあく', '2: はかく', '3: ばあく', '4: はけん'],
      correctAnswer: '1: はあく',
      explanation: '「{把握|はあく}」の{正|ただ}しい{読|よ}み{方|かた}は「はあく」です。',
      explanationId: 'Kanji 【{把握|はあく}】 dibaca "haaku" (memahami secara menyeluruh).'
    },
    {
      id: 'jlpt_n2_q02', questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Konteks Formal', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{不公平|ふこうへい}な{待遇|たいぐう}を （　　） するために、{新|あら}たな{給与|きゅうよ}{規定|きてい}が{制定|せいてい}された。',
      options: ['1: {是正|ぜせい}', '2: {是認|ぜにん}', '3: {妥協|だきょう}', '4: {凌駕|りょうが}'],
      correctAnswer: '1: {是正|ぜせい}',
      explanation: '{不都合|ふつごう}や{誤|あやま}りを{正|ただ}しく{改|あらた}めることは「{是正|ぜせい}」です。',
      explanationId: 'Kata yang tepat untuk mengoreksi ketidakadilan adalah 【{是正|ぜせい}】 (zesei - meremediasi/memperbaiki).'
    },
    {
      id: 'jlpt_n2_q03', questionNumber: 3, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 3: Tata Bahasa Lanjut N2', mondaiTitleEn: 'Mondai 3: N2 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{彼|かれ}が{成功|せいこう}したのは、{長年|ながねん}の{地道|じみち}な{努力|どりょく}の{賜物|たまもの} （　　）。',
      options: ['1: にほかならない', '2: に{過|す}ぎない', '3: に{限|かぎ}らない', '4: を{余儀|よぎ}なくされる'],
      correctAnswer: '1: にほかならない',
      explanation: '「〜にほかならない」は「まさに〜である（tidak lain adalah）」と{強|つよ}く{断定|だんてい}する{表現|ひょうげん}です。',
      explanationId: 'Pola N2 【〜にほかならない】 bermakna penegasan mutlak "tidak lain adalah buah usaha".'
    },
    {
      id: 'jlpt_n2_q04', questionNumber: 4, sessionNumber: 1, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 4: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 4: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: '{急|きゅう}な{予算|よさん}{削減|さくげん}により、{新規|しんき}{計画|けいかく}を _____ _____ _★_ _____ ことになった。',
      scrambledChunks: ['1: {縮小|しゅくしょう}', '2: せざるを', '3: {得|え}ない', '4: {大幅|おおはば}に'],
      starPosition: 3,
      options: ['1: {大幅|おおはば}に', '2: {縮小|しゅくしょう}', '3: せざるを', '4: {得|え}ない'],
      correctAnswer: '3: せざるを',
      explanation: '{語順|ごじゅん}：{大幅|おおはば}に(4) {縮小|しゅくしょう}(1) せざるを(2★) {得|え}ない(3) → {大幅|おおはば}に {縮小|しゅくしょう} せざるを{得|え}ない ことになった。',
      explanationId: 'Urutan sintaksis benar: {大幅|おおはば}に (secara besar-besaran) → {縮小|しゅくしょう} (penciutan) → せざるを (★) → {得|え}ない (terpaksa dilakukan).'
    },
    {
      id: 'jlpt_n2_q05', questionNumber: 5, sessionNumber: 1, mondaiNumber: 5,
      mondaiTitleJp: '{問題|もんだい}5：{読解|どっかい}（{論説|ろんせつ}{文|ぶん}）', mondaiTitleId: 'Mondai 5: Pemahaman Bacaan Editorial', mondaiTitleEn: 'Mondai 5: Editorial Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n2_pas_1',
      groupId: 'n2_dokkai_g1', groupOrder: 1, groupTitle: 'Remote Work Productivity Editorial',
      prompt: '{本文|ほんぶん}で{筆者|ひっしゃ}が{最|もっと}も{主張|しゅちょう}したいことは{何|なに}か。',
      options: [
        '1: ツール{導入|どうにゅう}にとどまらず、{信頼|しんらい}{関係|かんけい}と{自律|じりつ}{性|せい}を{両立|りょうりつ}させた{新|あら}たな{評価|ひょうか}{制度|せいど}が{必要|ひつよう}である。',
        '2: リモートワークは{生産|せいさん}{性|せい}が{確実|かくじつ}に{劣|おと}るため{全面|ぜんめん}{廃止|はいし}すべきである。',
        '3: {滞在|たいざい}{時間|じかん}の{長|なが}さのみを{基準|きじゅん}に{評価|ひょうか}することが{最|もっと}も{客観|きゃっかん}{的|てき}である。',
        '4: {職場|しょくば}のコミュニケーションはすべてチャットツールで{完全|かんぜん}に{代替|だいたい}できる。'
      ],
      correctAnswer: '1: ツール{導入|どうにゅう}にとどまらず、{信頼|しんらい}{関係|かんけい}と{自律|じりつ}{性|せい}を{両立|りょうりつ}させた{新|あら}たな{評価|ひょうか}{制度|せいど}が{必要|ひつよう}である。',
      explanation: '{文章|ぶんしょう}{末尾|まつび}の「{単|たん}に{業務|ぎょうむ}ツールをデジタル{化|か}するにとどまらず…」に{筆者|ひっしゃ}の{主張|しゅちょう}が{明示|めいじ}されています。',
      explanationId: 'Paragraf [2] menyimpulkan bahwa sekadar digitalisasi tidak cukup; perlu sistem evaluasi baru yang menyeimbangkan kepercayaan dan otonomi.'
    },
    {
      id: 'jlpt_n2_q06', questionNumber: 6, sessionNumber: 1, mondaiNumber: 6,
      mondaiTitleJp: '{問題|もんだい}6：{統合|とうごう}{理解|りかい}（A・B{比較|ひかく}{読解|どっかい}）', mondaiTitleId: 'Mondai 6: Membaca Komparatif (Teks A & B)', mondaiTitleEn: 'Mondai 6: Comparative Dual-Text',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n2_pas_2',
      groupId: 'n2_dokkai_g2', groupOrder: 1, groupTitle: 'Traditional Crafts Dual-Text',
      prompt: '{伝統|でんとう}{工芸|こうげい}の{継承|けいしょう}について、AとBの{見解|けんかい}が{異|こと}なっている{点|てん}はどれか。',
      options: [
        '1: Aは{現代|げんだい}{的|てき}デザインと{市場|しじょう}{開拓|かいたく}を{優先|ゆうせん}するのに{対|たい}し、Bは{技術|ぎじゅつ}の{本質|ほんしつ}と{精神|せいしん}{性|せい}の{厳守|げんしゅ}を{重視|じゅうし}している。',
        '2: Aは{後継|こうけい}{者|しゃ}{不足|ふそく}を{否定|ひてい}しており、Bは{徒弟|とてい}{制度|せいど}の{完全|かんぜん}{復活|ふっかつ}を{主張|しゅちょう}している。',
        '3: AとBはともに{海外|かいがい}{市場|しじょう}への{進出|しんしゅつ}を{厳|きび}しく{批判|ひはん}している。',
        '4: Aは{伝統|でんとう}{形態|けいたい}の{保存|ほぞん}のみを{訴|うった}え、Bは{全面|ぜんめん}{的|てき}な{商業|しょうぎょう}{化|か}を{支持|しじ}している。'
      ],
      correctAnswer: '1: Aは{現代|げんだい}{的|てき}デザインと{市場|しじょう}{開拓|かいたく}を{優先|ゆうせん}するのに{対|たい}し、Bは{技術|ぎじゅつ}の{本質|ほんしつ}と{精神|せいしん}{性|せい}の{厳守|げんしゅ}を{重視|じゅうし}している。',
      explanation: 'Aは「{現代|げんだい}{的|てき}デザインや{異|い}{業種|ぎょうしゅ}コラボ」を{生存|せいぞん}の{道|みち}とし、Bは「{単|たん}なる{現代|げんだい}{風|ふう}・{商業|しょうぎょう}{的|てき}{改変|かいへん}」が{本質|ほんしつ}を{損|そこ}なうと{警告|けいこく}しています。',
      explanationId: 'Teks A berfokus pada inovasi desain modern dan ekspansi pasar, sementara Teks B memperingatkan agar tidak mengorbankan esensi tradisional demi komersialisasi.'
    },
    {
      id: 'jlpt_n2_q07', questionNumber: 7, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{発話|はつわ}{表現|ひょうげん}・{総合|そうごう}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Negosiasi Bisnis', mondaiTitleEn: 'Mondai 1: Business Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n2_chokai_g1', groupOrder: 1, groupTitle: 'Exhibition Budget Negotiation',
      audioSpeakers: '{部長|ぶちょう}と{企画|きかく}{担当|たんとう}', audioDurationSec: 32,
      audioScriptJp: '{企画|きかく}：{部長|ぶちょう}、{来月|らいげつ}の{展示|てんじ}{会|かい}ですが、{予算|よさん}の{関係|かんけい}でブースの{規模|きぼ}を{縮小|しゅくしょう}するしかないでしょうか。{部長|ぶちょう}：いや、{集客|しゅうきゃく}{効果|こうか}を{考|かんが}えると{規模|きぼ}は{維持|いじ}したい。{代|か}わりに{配布|はいふ}するパンフレットの{印刷|いんさつ}{部数|ぶすう}を{減|へ}らしてコストを{調整|ちょうせい}できないか。{企画|きかく}：{承知|しょうち}しました、すぐに{見積|みつ}もりを{取|と}り{直|なお}します。{質問|しつもん}：{部長|ぶちょう}はコスト{削減|さくげん}のためにどうすることを{提案|ていあん}しましたか。',
      prompt: '{部長|ぶちょう}はコスト{削減|さくげん}のためにどうすることを{提案|ていあん}しましたか。',
      options: [
        '1: ブースの{規模|きぼ}は{維持|いじ}し、パンフレットの{印刷|いんさつ}{部数|ぶすう}を{減|へ}らす',
        '2: {来月|らいげつ}の{展示|てんじ}{会|かい}への{出展|しゅってん}そのものを{中止|ちゅうし}する',
        '3: ブースの{規模|きぼ}を{半分|はんぶん}に{縮小|しゅくしょう}して{費用|ひよう}を{抑|おさ}える',
        '4: パンフレットの{印刷|いんさつ}{部数|ぶすう}を{倍増|ばいぞう}させて{宣伝|せんでん}{効果|こうか}を{高|たか}める'
      ],
      correctAnswer: '1: ブースの{規模|きぼ}は{維持|いじ}し、パンフレットの{印刷|いんさつ}{部数|ぶすう}を{減|へ}らす',
      explanation: '{部長|ぶちょう}は「{規模|きぼ}は{維持|いじ}したい。{代|か}わりにパンフレットの{印刷|いんさつ}{部数|ぶすう}を{減|へ}らして{調整|ちょうせい}できないか」と{提案|ていあん}しています。',
      explanationId: 'Kepala divisi meminta mempertahankan ukuran stan pameran, dan menekan biaya dengan mengurangi jumlah cetakan brosur.'
    },

    // --- 14 NEW Authentic N2 Questions (q08 - q21) ---
    {
      id: 'jlpt_n2_q08', questionNumber: 8, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji Bisnis', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{新商品|しんしょうひん}の{開発|かいはつ}を 【{円滑|えんかつ}】 に{進|すす}めるため、{部署間|ぶしょかん}の{連携|れんけい}を{強|つよ}める。',
      stimulusText: '{円滑|えんかつ}',
      options: ['1: えんかつ', '2: えんこつ', '3: えんすべ', '4: かんかつ'],
      correctAnswer: '1: えんかつ',
      explanation: '「{円滑|えんかつ}」は「えんかつ（lancar tanpa hambatan）」と{読|よ}みます。',
      explanationId: 'Kanji 【{円滑|えんかつ}】 dibaca "enkatsu" (berjalan mulus/lancar).'
    },
    {
      id: 'jlpt_n2_q09', questionNumber: 9, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji Bisnis', mondaiTitleEn: 'Mondai 1: Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{景気|けいき}の{回復|かいふく}が 【{鈍|にぶ}って】 おり、{輸出|ゆしゅつ}も{伸び悩|のびなや}んでいる。',
      stimulusText: '{鈍|にぶ}って',
      options: ['1: にぶって', '2: なまって', '3: かすんで', '4: にごって'],
      correctAnswer: '1: にぶって',
      explanation: '「{鈍|にぶ}る」は「にぶる（melambat/melemah）」と{読|よ}みます。',
      explanationId: 'Kata kerja 【{鈍|にぶ}る】 dibaca "niburu" (melemah / melambat).'
    },
    {
      id: 'jlpt_n2_q10', questionNumber: 10, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Konteks Formal', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{長期間|ちょうきかん}にわたる{交渉|こうしょう}の{末|すえ}、{双方|そうほう}が （　　） して{合意|ごうい}に{至|いた}った。',
      options: ['1: {譲歩|じょうほ}', '2: {放棄|ほうき}', '3: {干渉|かんしょう}', '4: {撤回|てっかい}'],
      correctAnswer: '1: {譲歩|じょうほ}',
      explanation: '{意見|いけん}の{対立|たいりつ}から{互|たが}いに{一歩|いっぽ}{譲|ゆず}り{合|あ}うことは「{譲歩|じょうほ}」です。',
      explanationId: '【{譲歩|じょうほ}】 (jouho) berarti berkompromi/saling mengalah agar mencapai kesepakatan.'
    },
    {
      id: 'jlpt_n2_q11', questionNumber: 11, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{用法|ようほう}', mondaiTitleId: 'Mondai 2: Penggunaan Kosakata N2', mondaiTitleEn: 'Mondai 2: Word Usage',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '「{不可欠|ふかけつ}」の{使|つか}い{方|かた}として{最|もっと}も{適切|てきせつ}なものはどれか。',
      options: [
        '1: {健康|けんこう}を{維持|いじ}するには、{適度|てきど}な{運動|うんどう}と{睡眠|すいみん}が{不可欠|ふかけつ}だ。',
        '2: {駅|えき}までの{道|みち}が{不可欠|ふかけつ}だったので、{電車|でんしゃ}に{乗|の}り{遅|おく}れた。',
        '3: この{問題|もんだい}は{不可欠|ふかけつ}だから、{誰|だれ}でも{すぐ}に{解|と}ける。',
        '4: {部屋|へや}が{不可欠|ふかけつ}になったので、{掃除|そうじ}をすることにした。'
      ],
      correctAnswer: '1: {健康|けんこう}を{維持|いじ}するには、{適度|てきど}な{運動|うんどう}と{睡眠|すいみん}が{不可欠|ふかけつ}だ。',
      explanation: '「{不可欠|ふかけつ}」は「なくてはならない（mutlak diperlukan）」の{意味|いみ}です。',
      explanationId: '【{不可欠|ふかけつ}】 (fukaketsu) berarti "mutlak diperlukan / esensial".'
    },
    {
      id: 'jlpt_n2_q12', questionNumber: 12, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 3: Tata Bahasa Lanjut N2', mondaiTitleEn: 'Mondai 3: N2 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{経験|けいけん}が{浅|あさ}いとはいえ、{プロ|ぷろ}の{契約|けいやく}を{結|むす}んだ （　　）、{結果|けっか}に{責任|せきにん}を{持|も}つべきだ。',
      options: ['1: {以上|いじょう}は', '2: に{反|はん}して', '3: を{皮切|かわき}りに', '4: かねない'],
      correctAnswer: '1: {以上|いじょう}は',
      explanation: '「〜{以上|いじょう}は」は「〜したからには{当然|とうぜん}…」という{義務|ぎむ}・{覚悟|かくご}を{表|あらわ}します。',
      explanationId: 'Pola 【〜{以上|いじょう}は】 menyatakan "karena sudah (berkontrak), sudah sewajarnya bertanggung jawab".'
    },
    {
      id: 'jlpt_n2_q13', questionNumber: 13, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 3: Tata Bahasa Lanjut N2', mondaiTitleEn: 'Mondai 3: N2 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{一度|いちど}の{失敗|しっぱい}で{自信|じしん}を{失|うしな}う （　　）{必要|ひつよう}はない。{次|つぎ}に{活|い}かせばいいのだ。',
      options: ['1: ほどの', '2: なんて', '3: どころか', '4: にすぎない'],
      correctAnswer: '2: なんて',
      explanation: '「〜なんて{必要|ひつよう}はない」は{驚|おどろ}きや{軽|かろ}い{否定|ひてい}・{助言|じょげん}を{表|あらわ}す{自然|しぜん}な{接続|せつぞく}です。',
      explanationId: 'Partikel 【なんて】 menekankan bahwa "tidak perlu sampai kehilangan percaya diri hanya karena sekali gagal".'
    },
    {
      id: 'jlpt_n2_q14', questionNumber: 14, sessionNumber: 1, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 4: Susunan Kalimat (★)', mondaiTitleEn: 'Mondai 4: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: '{市民|しみん}からの{反対|はんたい}が{強|つよ}かったため、{新|あたら}しい{道路|どうろ}{計画|けいかく}は _____ _____ _★_ _____ れた。',
      scrambledChunks: ['1: を', '2: {余儀|よぎ}なく', '3: さ', '4: {見直|みなお}し'],
      starPosition: 3,
      options: ['1: を', '2: {余儀|よぎ}なく', '3: さ', '4: {見直|みなお}し'],
      correctAnswer: '2: {余儀|よぎ}なく',
      explanation: '{正|ただ}しい{語順|ごじゅん}：{見直|みなお}し(4) を(1) {余儀|よぎ}なく(2★) さ(3) れた。',
      explanationId: 'Urutan N2: {見直|みなお}し を {余儀|よぎ}なく (★) さ れた (terpaksa ditinjau ulang).'
    },
    {
      id: 'jlpt_n2_q15', questionNumber: 15, sessionNumber: 1, mondaiNumber: 5,
      mondaiTitleJp: '{問題|もんだい}5：{読解|どっかい}（{論説|ろんせつ}{文|ぶん}）', mondaiTitleId: 'Mondai 5: Pemahaman Bacaan Editorial', mondaiTitleEn: 'Mondai 5: Editorial Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n2_pas_1',
      groupId: 'n2_dokkai_g1', groupOrder: 2, groupTitle: 'Remote Work Productivity Editorial',
      prompt: '{遠隔|えんかく}{勤務|きんむ}において、{課題|かだい}として{指摘|してき}されているのはどのような{点|てん}か。',
      options: [
        '1: {非|ひ}{言語|げんご}{的|てき}コミュニケーションの{減少|げんしょう}により、{協調|きょうちょう}や{偶発|ぐうはつ}{的|てき}アイデアの{創出|そうしゅつ}が{妨|さまた}げられること',
        '2: オフィスに{滞在|たいざい}する{時間|じかん}が{長|なが}くなり{過|す}ぎること',
        '3: すべての{社員|しゃいん}がデジタルツールの{操作|そうさ}を{拒否|きょひ}していること',
        '4: {明確|めいかく}な{成果|せいか}{物|ぶつ}の{指標|しひょう}が{法律|ほうりつ}で{禁止|きんし}されていること'
      ],
      correctAnswer: '1: {非|ひ}{言語|げんご}{的|てき}コミュニケーションの{減少|げんしょう}により、{協調|きょうちょう}や{偶発|ぐうはつ}{的|てき}アイデアの{創出|そうしゅつ}が{妨|さまた}げられること',
      explanation: '{第|だい}2{段落|だんらく}に「{非|ひ}{言語|げんご}{的|てき}コミュニケーションの{減少|げんしょう}により…」と{明記|めいき}されています。',
      explanationId: 'Berkurangnya komunikasi non-verbal disebut menghambat kolaborasi dan munculnya ide spontan.'
    },
    {
      id: 'jlpt_n2_q16', questionNumber: 16, sessionNumber: 1, mondaiNumber: 5,
      mondaiTitleJp: '{問題|もんだい}5：{読解|どっかい}（{論説|ろんせつ}{文|ぶん}）', mondaiTitleId: 'Mondai 5: Pemahaman Bacaan Editorial', mondaiTitleEn: 'Mondai 5: Editorial Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n2_pas_3',
      groupId: 'n2_dokkai_g3', groupOrder: 1, groupTitle: 'Rooftop Greening Challenges',
      prompt: '{既存|きそん}のビルで{屋上|おくじょう}{緑化|りょっか}の{導入|どうにゅう}が{進|すす}みにくい{理由|りゆう}として{挙|あ}げられているものはどれか。',
      options: [
        '1: {耐荷重|たいかじゅう}の{制約|せいやく}と{防水|ぼうすい}{層|そう}の{維持|いじ}{管理|かんり}コスト',
        '2: {断熱|だんねつ}{効果|こうか}が{冷房|れいぼう}{負荷|ふか}を{増加|ぞうか}させる{点|てん}',
        '3: {雨水|あまみず}が{屋上|おくじょう}に{溜|た}まりにくくなる{問題|もんだい}',
        '4: {自治体|じちたい}が{屋上|おくじょう}{緑化|りょっか}を{条例|じょうれい}で{禁止|きんし}していること'
      ],
      correctAnswer: '1: {耐荷重|たいかじゅう}の{制約|せいやく}と{防水|ぼうすい}{層|そう}の{維持|いじ}{管理|かんり}コスト',
      explanation: '{第|だい}2{段落|だんらく}に「{耐荷重|たいかじゅう}の{制約|せいやく}や{防水|ぼうすい}{層|そう}の{維持|いじ}{管理|かんり}コストが{障壁|しょうへき}となり」とあります。',
      explanationId: 'Hambatan utama pada gedung lama adalah keterbatasan daya dukung beban dan biaya perawatan lapisan kedap air.'
    },
    {
      id: 'jlpt_n2_q17', questionNumber: 17, sessionNumber: 1, mondaiNumber: 5,
      mondaiTitleJp: '{問題|もんだい}5：{読解|どっかい}（{論説|ろんせつ}{文|ぶん}）', mondaiTitleId: 'Mondai 5: Pemahaman Bacaan Editorial', mondaiTitleEn: 'Mondai 5: Editorial Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n2_pas_3',
      groupId: 'n2_dokkai_g3', groupOrder: 2, groupTitle: 'Rooftop Greening Challenges',
      prompt: '{屋上|おくじょう}{緑化|りょっか}の{普及|ふきゅう}を{加速|かそく}するために{筆者|ひっしゃ}が{必要|ひつよう}だと{述|の}べていることは{何|なに}か。',
      options: [
        '1: {軽量|けいりょう}{土壌|どじょう}の{開発|かいはつ}と{長期|ちょうき}{的|てき}な{保守|ほしゅ}{費用|ひよう}への{支援|しえん}{制度|せいど}の{拡充|かくじゅう}',
        '2: すべての{既存|きそん}ビルを{直|ただ}ちに{解体|かいたい}して{建|た}て{替|か}えること',
        '3: {夏季|かき}の{冷房|れいぼう}の{使用|しよう}を{法的|ほうてき}に{全面|ぜんめん}{禁止|きんし}すること',
        '4: {屋上|おくじょう}をアスファルトで{厚|あつ}く{舗装|ほそう}し{直|なお}すこと'
      ],
      correctAnswer: '1: {軽量|けいりょう}{土壌|どじょう}の{開発|かいはつ}と{長期|ちょうき}{的|てき}な{保守|ほしゅ}{費用|ひよう}への{支援|しえん}{制度|せいど}の{拡充|かくじゅう}',
      explanation: '{最終文|さいしゅうぶん}に「{軽量|けいりょう}{土壌|どじょう}の{開発|かいはつ}と{併|あわ}せて、{長期|ちょうき}{的|てき}な{保守|ほしゅ}{費用|ひよう}への{支援|しえん}{制度|せいど}を{拡充|かくじゅう}する{必要|ひつよう}がある」とあります。',
      explanationId: 'Penulis menyarankan pengembangan tanah ringan dan perluasan skema subsidi perawatan jangka panjang.'
    },
    {
      id: 'jlpt_n2_q18', questionNumber: 18, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{総合|そうごう}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Negosiasi Bisnis', mondaiTitleEn: 'Mondai 1: Business Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n2_chokai_g1', groupOrder: 2, groupTitle: 'Exhibition Budget Negotiation',
      audioSpeakers: '{部長|ぶちょう}と{企画|きかく}{担当|たんとう}', audioDurationSec: 27,
      audioScriptJp: '{企画|きかく}：パンフレットを{減|へ}らす{代|か}わりに、QRコードをブースに{設置|せっち}してPDFを{見|み}てもらうのはいかがでしょうか。{部長|ぶちょう}：それはいい{案|あん}だな。{印刷|いんさつ}{費|ひ}が{浮|う}くし、{見込|みこ}み{客|きゃく}のアクセス{数|すう}も{把握|はあく}できる。さっそく{進め|すすめ}てくれ。',
      prompt: '{部長|ぶちょう}がQRコード{設置|せっち}{案|あん}を{評価|ひょうか}した{理由|りゆう}はどれか。',
      options: [
        '1: {印刷|いんさつ}{費|ひ}を{節約|せつやく}でき、アクセス{数|すう}も{把握|はあく}できるから',
        '2: ブースの{面積|めんせき}を{半額|はんがく}で{拡張|かくちょう}できるから',
        '3: {展示|てんじ}{会|かい}の{開催|かいさい}{期間|きかん}を{短縮|たんしゅく}できるから',
        '4: {紙|かみ}のパンフレットより{重厚|じゅうこう}{感|かん}があるから'
      ],
      correctAnswer: '1: {印刷|いんさつ}{費|ひ}を{節約|せつやく}でき、アクセス{数|すう}も{把握|はあく}できるから',
      explanation: '「{印刷|いんさつ}{費|ひ}が{浮|う}くし、アクセス{数|すう}も{把握|はあく}できる」と2つの{利点|りてん}を{挙|あ}げています。',
      explanationId: 'Kepala divisi menyetujui karena menghemat biaya cetak sekaligus memungkinkan pelacakan jumlah akses calon klien.'
    },
    {
      id: 'jlpt_n2_q19', questionNumber: 19, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 2: Task-Based Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n2_chokai_g2', groupOrder: 1, groupTitle: 'University Research Seminar',
      audioSpeakers: '{指導|しどう}{教員|きょういん}と{大学院生|だいがくいんせい}', audioDurationSec: 30,
      audioScriptJp: '{教員|きょういん}：{調査|ちょうさ}{結果|けっか}のグラフはわかりやすいが、{母集団|ぼしゅうだん}の{年齢|ねんれい}{構成|こうせい}に{偏|かたよ}りがある{点|てん}を{脚注|きゃくちゅう}で{補|おぎな}っておいた{方|ほう}がいい。{学生|がくせい}：{承知|しょうち}しました。{発表|はっぴょう}{資料|しりょう}を{修正|しゅうせい}して、{明日|あした}の{正午|しょうご}までにメールします。',
      prompt: '{学生|がくせい}はこの{後|あと}、{何|なに}をするか。',
      options: [
        '1: {年齢|ねんれい}{構成|こうせい}の{偏|かたよ}りについて{脚注|きゃくちゅう}を{加|くわ}えて{資料|しりょう}を{送|おく}る',
        '2: {調査|ちょうさ}そのものを{一|いち}からやり{直|なお}して{来月|らいげつ}{提出|ていしゅつ}する',
        '3: グラフをすべて{削除|さくじょ}して{文章|ぶんしょう}だけにする',
        '4: {教員|きょういん}の{許可|きょか}なく{発表|はっぴょう}を{中止|ちゅうし}する'
      ],
      correctAnswer: '1: {年齢|ねんれい}{構成|こうせい}の{偏|かたよ}りについて{脚注|きゃくちゅう}を{加|くわ}えて{資料|しりょう}を{送|おく}る',
      explanation: '{教員|きょういん}は「{偏|かたよ}りがある{点|てん}を{脚注|きゃくちゅう}で{補|おぎな}ってほしい」と{指示|しじ}しました。',
      explanationId: 'Mahasiswa diminta menambahkan catatan kaki terkait ketimpangan komposisi usia sampel lalu mengirim ulang lewat email.'
    },
    {
      id: 'jlpt_n2_q20', questionNumber: 20, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{ポイント|ぽいんと}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Poin Utama', mondaiTitleEn: 'Mondai 2: Key Point Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n2_chokai_g2', groupOrder: 2, groupTitle: 'University Research Seminar',
      audioSpeakers: '{指導|しどう}{教員|きょういん}と{大学院生|だいがくいんせい}', audioDurationSec: 25,
      audioScriptJp: '{教員|きょういん}：それから、{学会|がっかい}の{質疑|しつぎ}{応答|おうとう}は5{分|ふん}しかないから、{結論|けつろん}を{先|さき}に{述|の}べる{構成|こうせい}にした{方|ほう}が{説得力|せっとくりょく}が{増|ま}すよ。{学生|がくせい}：ありがとうございます。{冒頭|ぼうとう}のスライドを{入|い}れ{替|か}えてみます。',
      prompt: '{教員|きょういん}が{発表|はっぴょう}の{構成|こうせい}についてアドバイスしたことは{何|なに}か。',
      options: [
        '1: {結論|けつろん}を{先|さき}に{述|の}べる{構成|こうせい}にすること',
        '2: {質疑|しつぎ}{応答|おうとう}の{時間|じかん}を30{分|ふん}に{延長|えんちょう}すること',
        '3: スライドを{一切|いっさい}{使|つか}わず{口頭|こうとう}で{話|はな}すこと',
        '4: {結論|けつろん}を{伏|ふ}せて{聴衆|ちょうしゅう}に{推測|すいそく}させること'
      ],
      correctAnswer: '1: {結論|けつろん}を{先|さき}に{述|の}べる{構成|こうせい}にすること',
      explanation: '「{結論|けつろん}を{先|さき}に{述|の}べる{構成|こうせい}にした{方|ほう}が{説得力|せっとくりょく}が{増|ま}す」とアドバイスしています。',
      explanationId: 'Dosen menyarankan memaparkan kesimpulan terlebih dahulu agar presentasi lebih persuasif.'
    },
    {
      id: 'jlpt_n2_q21', questionNumber: 21, sessionNumber: 2, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{即時|そくじ}{応答|おうとう}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 3: Chokai Respon Cepat Bisnis', mondaiTitleEn: 'Mondai 3: Quick Response',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n2_chokai_g3', groupOrder: 1, groupTitle: 'Client Apology Response',
      audioSpeakers: '{取引先|とりひきさき}の{会話|かいわ}', audioDurationSec: 18,
      audioScriptJp: '{女|おんな}：{納入|のうにゅう}が1{日|にち}{遅|おく}れてしまい、{誠|まこと}に{申|もう}し{訳|わけ}ございません。{男|おとこ}：……。',
      prompt: '{取引先|とりひきさき}への{適切|てきせつ}な{ビジネス|びじねす}{応答|おうとう}はどれか。',
      options: [
        '1: {連絡|れんらく}ありがとうございます。{明後日|あさって}の{午前中|ごぜんちゅう}までにお{届|とど}けいただければ{問題|もんだい}ありません。',
        '2: {遅|おく}れて{当然|とうぜん}ですから、こちらから{謝罪|しゃざい}します。',
        '3: お{気|き}になさらず、{今後|こんご}は{一切|いっさい}{納入|のうにゅう}しないでください。',
        '4: {契約|けいやく}したのは{昨日|きのう}のことではないでしょうか。'
      ],
      correctAnswer: '1: {連絡|れんらく}ありがとうございます。{明後日|あさって}の{午前中|ごぜんちゅう}までにお{届|とど}けいただければ{問題|もんだい}ありません。',
      explanation: '{相手|あいて}の{謝罪|しゃざい}を{受|う}け{止|と}めつつ、{具体的|ぐたいてき}な{代替|だいたい}{期限|きげん}を{丁寧|ていねい}に{示|しめ}すのが{最|もっと}も{適切|てきせつ}です。',
      explanationId: 'Respon bisnis yang profesional menerima permohonan maaf sambil memberikan batas pengiriman pengganti secara jelas dan sopan.'
    }
  ];
}

function buildN1Pool(): JLPTQuestionItem[] {
  return [
    // --- Existing 6 N1 questions ---
    {
      id: 'jlpt_n1_q01', questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Kanji Tingkat Lanjut N1', mondaiTitleEn: 'Mondai 1: N1 Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{両者|りょうしゃ}の{見解|けんかい}には{埋|う}めがたい 【{乖離|かいり}】 が{見|み}られる。',
      options: ['1: かいり', '2: きり', '3: じょうり', '4: ひり'],
      correctAnswer: '1: かいり',
      explanation: '「{乖離|かいり}」は「かいり」と{読|よ}み、{食|く}い{違|ちが}うこと・かけ{離|はな}れることを{意味|いみ}します。',
      explanationId: 'Kanji N1 【{乖離|かいり}】 dibaca "kairi" (divergensi / kesenjangan pandangan yang lebar).'
    },
    {
      id: 'jlpt_n1_q02', questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 2: Tata Bahasa Sastra & Akademik N1', mondaiTitleEn: 'Mondai 2: N1 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{長年|ながねん}の{研究|けんきゅう}の{成果|せいか}がこの{一|いち}{冊|さつ}に{集約|しゅうやく}されていると{言|い}っても （　　）。',
      options: ['1: {過言|かごん}ではない', '2: {禁|きん}じ{得|え}ない', '3: やむを{得|え}ない', '4: {余儀|よぎ}なくされる'],
      correctAnswer: '1: {過言|かごん}ではない',
      explanation: '「〜と{言|い}っても{過言|かごん}ではない」は「〜と{言|い}っても{言|い}い{過|す}ぎではない（tidak berlebihan jika dikatakan...）」を{表|あらわ}すN1{重要|じゅうよう}{表現|ひょうげん}です。',
      explanationId: 'Ungkapan idiomatik N1 【{過言|かごん}ではない】 (kagon de wa nai) berarti "tidak berlebihan untuk dikatakan".'
    },
    {
      id: 'jlpt_n1_q03', questionNumber: 3, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 3: Susunan Kalimat Puncak (★)', mondaiTitleEn: 'Mondai 3: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'その{画期的|かっきてき}な{理論|りろん}は、{発表|はっぴょう} _____ _____ _★_ _____ {世界中|せかいじゅう}の{研究|けんきゅう}{者|しゃ}の{注目|ちゅうもく}を{集|あつ}めた。',
      scrambledChunks: ['1: {各地|かくち}で', '2: を{皮切|かわき}りに', '3: たちまち', '4: {熱|あつ}い{議論|ぎろん}を{呼|よ}び'],
      starPosition: 3,
      options: ['1: {各地|かくち}で', '2: を{皮切|かわき}りに', '3: たちまち', '4: {熱|あつ}い{議論|ぎろん}を{呼|よ}び'],
      correctAnswer: '4: {熱|あつ}い{議論|ぎろん}を{呼|よ}び',
      explanation: '{正|ただ}しい{語順|ごじゅん}：を{皮切|かわき}りに(2) {各地|かくち}で(1) {熱|あつ}い{議論|ぎろん}を{呼|よ}び(4★) たちまち(3)。',
      explanationId: 'Urutan sintaksis: {発表|はっぴょう} を{皮切|かわき}りに(2) → {各地|かくち}で(1) → {熱|あつ}い{議論|ぎろん}を{呼|よ}び(4★) → たちまち(3) (dimulai dari presentasi tersebut, memicu diskusi hangat di berbagai tempat).'
    },
    {
      id: 'jlpt_n1_q04', questionNumber: 4, sessionNumber: 1, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{読解|どっかい}（{主張|しゅちょう}{理解|りかい}）', mondaiTitleId: 'Mondai 4: Membaca Kritis Filosofis', mondaiTitleEn: 'Mondai 4: Critical Essay Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n1_pas_1',
      groupId: 'n1_dokkai_g1', groupOrder: 1, groupTitle: 'Algorithmic Optimization Essay',
      prompt: '{筆者|ひっしゃ}がアルゴリズムによる「{最適|さいてき}{化|か}の{論理|ろんり}」に{対|たい}して{抱|だ}いている{危機|きき}{感|かん}は{何|なに}か。',
      options: [
        '1: {偶然|ぐうぜん}の{出会|であ}いや{認知|にんち}{的|てき}{摩擦|まさつ}を{排除|はいじょ}することで、{思考|しこう}の{均質|きんしつ}{化|か}が{進|すす}み{主体性|しゅたいせい}が{損|そこ}なわれること',
        '2: {統計|とうけい}{的|てき}{計算|けいさん}の{速度|そくど}が{遅|おそ}すぎるため{日常|にちじょう}の{選択|せんたく}に{支障|ししょう}が{出|で}ること',
        '3: {推薦|すいせん}システムの{維持|いじ}コストが{社会|しゃかい}{全体|ぜんたい}の{経済|けいざい}{成長|せいちょう}を{阻害|そがい}すること',
        '4: {過去|かこ}の{行動|こうどう}{履歴|りれき}が{外部|がいぶ}に{漏洩|ろうせつ}して{法的|ほうてき}{紛争|ふんそう}が{増加|ぞうか}すること'
      ],
      correctAnswer: '1: {偶然|ぐうぜん}の{出会|であ}いや{認知|にんち}{的|てき}{摩擦|まさつ}を{排除|はいじょ}することで、{思考|しこう}の{均質|きんしつ}{化|か}が{進|すす}み{主体性|しゅたいせい}が{損|そこ}なわれること',
      explanation: '{第|だい}1{段落|だんらく}に「{偶然|ぐうぜん}の{出会|であ}いや{認知|にんち}{的|てき}{摩擦|まさつ}を{排除|はいじょ}することで、{思考|しこう}の{均質|きんしつ}{化|か}を{静|しず}かに{進行|しんこう}させる」と{明確|めいかく}に{論|ろん}じられています。',
      explanationId: 'Paragraf [1] mengkritik bahwa optimalisasi menghilangkan friksi kognitif dan pertemuan tak terduga sehingga menyeragamkan pemikiran.'
    },
    {
      id: 'jlpt_n1_q05', questionNumber: 5, sessionNumber: 1, mondaiNumber: 5,
      mondaiTitleJp: '{問題|もんだい}5：{統合|とうごう}{理解|りかい}（A・B{比較|ひかく}{読解|どっかい}）', mondaiTitleId: 'Mondai 5: Membaca Komparatif N1 (A & B)', mondaiTitleEn: 'Mondai 5: Comparative Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n1_pas_2',
      groupId: 'n1_dokkai_g2', groupOrder: 1, groupTitle: 'Language & Cognition Comparative Text',
      prompt: '{文章|ぶんしょう}Aと{文章|ぶんしょう}Bの{主張|しゅちょう}の{相違|そうい}{点|てん}として{最|もっと}も{適切|てきせつ}なものはどれか。',
      options: [
        '1: Aは{言語|げんご}{構造|こうぞう}が{思考|しこう}の{枠組|わくぐ}みを{強|つよ}く{規定|きてい}すると{捉|とら}えるが、Bは{言語|げんご}{的|てき}{決定|けってい}{論|ろん}を{退|しりぞ}け{普遍|ふへん}{的|てき}{思考|しこう}{力|りょく}を{重視|じゅうし}している。',
        '2: Aは{比喩|ひゆ}の{重要|じゅうよう}{性|せい}を{主張|しゅちょう}しているが、Bは{語彙|ごい}{数|すう}のみが{思考|しこう}を{決|き}めるとしている。',
        '3: Aは{異|い}{言語|げんご}{学習|がくしゅう}を{無意味|むいみ}だと{断|だん}じ、Bは{多言|たげん}{語|ご}{教育|きょういく}の{義務|ぎむ}{化|か}を{提案|ていあん}している。',
        '4: AとBはともに、{言語|げんご}は{単|たん}なる{客観|きゃっかん}{的|てき}{伝達|でんたつ}ツールに{過|す}ぎない{点|てん}で{一致|いっち}している。'
      ],
      correctAnswer: '1: Aは{言語|げんご}{構造|こうぞう}が{思考|しこう}の{枠組|わくぐ}みを{強|つよ}く{規定|きてい}すると{捉|とら}えるが、Bは{言語|げんご}{的|てき}{決定|けってい}{論|ろん}を{退|しりぞ}け{普遍|ふへん}{的|てき}{思考|しこう}{力|りょく}を{重視|じゅうし}している。',
      explanation: 'Aは{相対|そうたい}{性|せい}・{思考|しこう}の{鋳型|いがた}を{主張|しゅちょう}し、Bは{言語|げんご}{的|てき}{決定|けってい}{論|ろん}（{過小|かしょう}{評価|ひょうか}）に{対|たい}して{普遍|ふへん}{的|てき}{概念|がいねん}{形成|けいせい}{能力|のうりょく}を{強調|きょうちょう}しています。',
      explanationId: 'Teks A mendukung relativitas bahasa sebagai cetakan pikiran, sedangkan Teks B menolak determinisme linguistik dan menekankan kapasitas kognitif universal.'
    },
    {
      id: 'jlpt_n1_q06', questionNumber: 6, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{統合|とうごう}{理解|りかい}（{聴解|ちょうかい}・{複数|ふくすう}{話者|わしゃ}）', mondaiTitleId: 'Mondai 1: Chokai Diskusi Kritis', mondaiTitleEn: 'Mondai 1: Multi-Speaker Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n1_chokai_g1', groupOrder: 1, groupTitle: 'Historic Architecture Redevelopment Debate',
      audioSpeakers: '{司会|しかい}{者|しゃ}・{教授|きょうじゅ}A・{教授|きょうじゅ}B', audioDurationSec: 36,
      audioScriptJp: '{司会|しかい}：{都市|とし}の{再|さい}{開発|かいはつ}において、{歴史|れきし}{的|てき}{建造|けんぞう}{物|ぶつ}をどう{扱|あつか}うべきでしょうか。{教授|きょうじゅ}A：{老朽|ろうきゅう}{化|か}した{建物|たてもの}の{維持|いじ}{費|ひ}は{自治体|じちたい}の{財政|ざいせい}を{圧迫|あっぱく}しています。{耐震|たいしん}{性|せい}に{優|すぐ}れた{最新|さいしん}ビルへ{建|た}て{替|か}え、{経済|けいざい}{的|てき}{活力|かつりょく}を{生|う}み{出|だ}すべきです。{教授|きょうじゅ}B：しかし{一度|いちど}{失|うしな}われた{街|まち}の{記憶|きおく}や{景観|けいかん}は{二度|にど}と{戻|もど}らない。{外観|がいかん}を{保存|ほぞん}しつつ{内部|ないぶ}を{補強|ほきょう}するリノベーションこそ、{都市|とし}のブランド{価値|かち}を{高|たか}める{投資|とうし}になります。{質問|しつもん}：{教授|きょうじゅ}Bの{主張|しゅちょう}として{正|ただ}しいものはどれか。',
      prompt: '{歴史|れきし}{的|てき}{建造|けんぞう}{物|ぶつ}の{再|さい}{開発|かいはつ}について、{教授|きょうじゅ}Bはどのように{主張|しゅちょう}しているか。',
      options: [
        '1: {外観|がいかん}を{保存|ほぞん}しながら{内部|ないぶ}を{改修|かいしゅう}する{手法|しゅほう}が{長期|ちょうき}{的|てき}な{都市|とし}{価値|かち}を{高|たか}める。',
        '2: {財政|ざいせい}{負担|ふたん}を{軽減|けいげん}するためにすべての{旧|きゅう}{建築|けんちく}{物|ぶつ}を{撤去|てっきょ}すべきである。',
        '3: {経済|けいざい}{的|てき}{活力|かつりょく}よりも{新築|しんちく}{高層|こうそう}ビルの{建築|けんちく}{速度|そくど}を{最|さい}{優先|ゆうせん}すべきである。',
        '4: {歴史|れきし}{的|てき}{景観|けいかん}の{保存|ほぞん}は{自治体|じちたい}の{予算|よさん}{上|じょう}、{完全|かんぜん}に{不可能|ふかのう}である。'
      ],
      correctAnswer: '1: {外観|がいかん}を{保存|ほぞん}しながら{内部|ないぶ}を{改修|かいしゅう}する{手法|しゅほう}が{長期|ちょうき}{的|てき}な{都市|とし}{価値|かち}を{高|たか}める。',
      explanation: '{教授|きょうじゅ}Bは「{外観|がいかん}を{保存|ほぞん}しつつ{内部|ないぶ}を{補強|ほきょう}するリノベーションこそ、{都市|とし}のブランド{価値|かち}を{高|たか}める{投資|とうし}になる」と{述|の}べています。',
      explanationId: 'Profesor B berargumen bahwa renovasi yang melestarikan fasad eksterior sambil memperkuat interior justru merupakan investasi nilai kota jangka panjang.'
    },

    // --- 12 NEW Authentic N1 Questions (q07 - q18) ---
    {
      id: 'jlpt_n1_q07', questionNumber: 7, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Kanji Tingkat Lanjut N1', mondaiTitleEn: 'Mondai 1: N1 Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{外交|がいこう}{交渉|こうしょう}において、{双方|そうほう}の{思惑|おもわく}が 【{錯綜|さくそう}】 し{結論|けつろん}は{持|も}ち{越|こ}された。',
      stimulusText: '{錯綜|さくそう}',
      options: ['1: さくそう', '2: しゃくそう', '3: さくそく', '4: ざくそう'],
      correctAnswer: '1: さくそう',
      explanation: '「{錯綜|さくそう}」は「さくそう（saling berkelindan rumit）」と{読|よ}みます。',
      explanationId: 'Kanji N1 【{錯綜|さくそう}】 dibaca "sakusou" (simpang siur / berkelindan rumit).'
    },
    {
      id: 'jlpt_n1_q08', questionNumber: 8, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Kanji Tingkat Lanjut N1', mondaiTitleEn: 'Mondai 1: N1 Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{新|しん}{制度|せいど}の{導入|どうにゅう}は、{現場|げんば}の{切実|せつじつ}な{声|こえ}を 【{斟酌|しんしゃく}】 した{上|うえ}で{決定|けってい}すべきだ。',
      stimulusText: '{斟酌|しんしゃく}',
      options: ['1: しんしゃく', '2: かんしゃく', '3: ちんしゃく', '4: しんせき'],
      correctAnswer: '1: しんしゃく',
      explanation: '「{斟酌|しんしゃく}」は「しんしゃく（mempertimbangkan situasi dengan saksama）」と{読|よ}みます。',
      explanationId: 'Kanji N1 【{斟酌|しんしゃく}】 dibaca "shinshaku" (mempertimbangkan konteks/situasi pihak lain).'
    },
    {
      id: 'jlpt_n1_q09', questionNumber: 9, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Sastra & Abstrak N1', mondaiTitleEn: 'Mondai 2: N1 Context Vocab',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: 'その{評論家|ひょうろんか}の{指摘|してき}は、{現代|げんだい}{社会|しゃかい}が{抱|かか}える{矛盾|むじゅん}を （　　） に{突|つ}いていた。',
      options: ['1: {鋭利|えいり}', '2: {的|まと}を{射|い}て', '3: {辛辣|しんらつ}', '4: {曖昧|あいまい}'],
      correctAnswer: '3: {辛辣|しんらつ}',
      explanation: '「{辛辣|しんらつ}」は{批判|ひはん}などが{厳|きび}しく{核心|かくしん}を{突|つ}く{様子|ようす}を{表|あらわ}すナ{形容詞|けいようし}です。',
      explanationId: 'Kata sifat-na 【{辛辣|しんらつ}】 (shinratsu) bermakna tajam/pedas menusuk sasaran dalam kritik.'
    },
    {
      id: 'jlpt_n1_q10', questionNumber: 10, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 2: Tata Bahasa Sastra & Akademik N1', mondaiTitleEn: 'Mondai 2: N1 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{災害|さいがい}の{発生|はっせい}は{予測|よそく}{困難|こんなん}である （　　）、{日頃|ひごろ}からの{備|そな}えだけは{怠|おこた}ってはならない。',
      options: ['1: がゆえに', '2: かと思いきや', '3: とはいえ', '4: に至っては'],
      correctAnswer: '3: とはいえ',
      explanation: '「〜とはいえ」は{前件|ぜんけん}の{事実|じじつ}を{認|みと}めつつ「そうであっても」と{逆接|ぎゃくせつ}に{つなぐ|繋ぐ}N1{表現|ひょうげん}です。',
      explanationId: 'Konjungsi 【〜とはいえ】 berarti "meskipun diakui demikian, tetap tidak boleh lalai".'
    },
    {
      id: 'jlpt_n1_q11', questionNumber: 11, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 2: Tata Bahasa Sastra & Akademik N1', mondaiTitleEn: 'Mondai 2: N1 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{彼女|かのじょ}の{演奏|えんそう}は、{聴衆|ちょうしゅう}の{心|こころ}を{揺|ゆ}さぶって （　　） ものがあった。',
      options: ['1: やまない', '2: きわまりない', '3: てやまない', '4: べからざる'],
      correctAnswer: '1: やまない',
      explanation: '「Vてやまない」の{硬質|こうしつ}な{文語的|ぶんごてき}{表現|ひょうげん}として、{感情|かんじょう}が{止|と}まらない「〜てやまない」を{用|もち}います。',
      explanationId: 'Ungkapan N1 【〜てやまない】 menyatakan perasaan/dampak yang tak henti-hentinya menggetarkan hati.'
    },
    {
      id: 'jlpt_n1_q12', questionNumber: 12, sessionNumber: 1, mondaiNumber: 3,
      mondaiTitleJp: '{問題|もんだい}3：{文|ぶん}の{組|く}み{立|た}て（★{並|なら}べ{替|か}え）', mondaiTitleId: 'Mondai 3: Susunan Kalimat Puncak (★)', mondaiTitleEn: 'Mondai 3: Star Reordering (★)',
      sectionCategory: 'language_knowledge', itemType: 'star_sentence',
      prompt: 'その{企業|きぎょう}の{抜本的|ばっぽんてき}な{改革|かいかく}の{成功|せいこう}は、 _____ _____ _★_ _____ に{他|ほか}ならない。',
      scrambledChunks: ['1: の', '2: {結果|けっか}', '3: {意識|いしき}{改革|かいかく}', '4: {粘|ねば}り{強|づよ}い'],
      starPosition: 3,
      options: ['1: の', '2: {結果|けっか}', '3: {意識|いしき}{改革|かいかく}', '4: {粘|ねば}り{強|づよ}い'],
      correctAnswer: '1: の',
      explanation: '{正|ただ}しい{語順|ごじゅん}：{粘|ねば}り{強|づよ}い(4) {意識|いしき}{改革|かいかく}(3) の(1★) {結果|けっか}(2) に{他|ほか}ならない。',
      explanationId: 'Urutan N1: {粘|ねば}り{強|づよ}い(4) {意識|いしき}{改革|かいかく}(3) の(1★) {結果|けっか}(2) に{他|ほか}ならない (tidak lain adalah hasil dari reformasi kesadaran yang gigih).'
    },
    {
      id: 'jlpt_n1_q13', questionNumber: 13, sessionNumber: 1, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{読解|どっかい}（{主張|しゅちょう}{理解|りかい}）', mondaiTitleId: 'Mondai 4: Membaca Kritis Filosofis', mondaiTitleEn: 'Mondai 4: Critical Essay Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n1_pas_1',
      groupId: 'n1_dokkai_g1', groupOrder: 2, groupTitle: 'Algorithmic Optimization Essay',
      prompt: '{真|しん}の{知的|ちてき}{主体性|しゅたいせい}を{回復|かいふく}するために{筆者|ひっしゃ}が{不可欠|ふかけつ}だと{説|と}いている{姿勢|しせい}はどれか。',
      options: [
        '1: あえて{非|ひ}{効率|こうりつ}な{試行錯誤|しこうさくご}や{異質|いしつ}な{他者|たしゃ}との{対話|たいわ}を通じ、{自|みずか}らの{判断|はんだん}{基準|きじゅん}を{相対|そうたい}{化|か}する{省察|せいさつ}',
        '2: アルゴリズムが{提示|ていじ}する{最適|さいてき}{解|かい}を{最優先|さいゆうせん}に{実行|じっこう}し{迷|まよ}いを{減|へ}らすこと',
        '3: {過去|かこ}の{行動|こうどう}{履歴|りれき}を{細|こま}かく{分析|ぶんせき}して{自分|じぶん}だけの{快適|かいてき}{空間|くうかん}を{固|かた}めること',
        '4: {統計|とうけい}{的|てき}{計算|けいさん}の{精度|せいど}を{高|たか}めるため{全|すべ}ての{選択|せんたく}を{自動|じどう}{化|か}すること'
      ],
      correctAnswer: '1: あえて{非|ひ}{効率|こうりつ}な{試行錯誤|しこうさくご}や{異質|いしつ}な{他者|たしゃ}との{対話|たいわ}を通じ、{自|みずか}らの{判断|はんだん}{基準|きじゅん}を{相対|そうたい}{化|か}する{省察|せいさつ}',
      explanation: '{第|だい}2{段落|だんらく}に「{非|ひ}{効率|こうりつ}な{試行錯誤|しこうさくご}や{異質|いしつ}な{他者|たしゃ}との{対話|たいわ}に{身|み}を{晒|さら}し、{批判|ひはん}{的|てき}{省察|せいさつ}が{不可欠|ふかけつ}」と{明記|めいき}されています。',
      explanationId: 'Penulis menekankan perlunya refleksi kritis dengan membuka diri pada proses coba-coba yang tak efisien serta dialog dengan pihak berbeda.'
    },
    {
      id: 'jlpt_n1_q14', questionNumber: 14, sessionNumber: 1, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{読解|どっかい}（{長文|ちょうぶん}{評論|ひょうろん}）', mondaiTitleId: 'Mondai 4: Membaca Kritis Filosofis', mondaiTitleEn: 'Mondai 4: Critical Essay Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n1_pas_3',
      groupId: 'n1_dokkai_g3', groupOrder: 1, groupTitle: 'Forgetting in a Digital Archival Society',
      prompt: 'デジタル{社会|しゃかい}における{永続|えいぞく}{的|てき}な{記録|きろく}{保存|ほぞん}の「{危うさ|あやうさ}」として{筆者|ひっしゃ}が{指摘|してき}していることは{何|なに}か。',
      options: [
        '1: {記憶|きおく}の{風化|ふうか}や{忘却|ぼうきゃく}が{後退|こうたい}し、{過|あやま}ちを{経|へ}て{再生|さいせい}する{個人|こじん}の{余白|よはく}が{奪|うば}われること',
        '2: {歴史|れきし}{的|てき}{事実|じじつ}の{検証|けんしょう}や{説明責任|せつめいせきにん}が{完全|かんぜん}に{不可能|ふかのう}になること',
        '3: サーバーの{電力|でんりょく}{消費|しょうひ}によって{情報|じょうほう}の{検索|けんさく}が{停止|ていし}すること',
        '4: {過去|かこ}の{資料|しりょう}が{紙|かみ}より{短期間|たんきかん}で{物理|ぶつり}{的|てき}に{消滅|しょうめつ}すること'
      ],
      correctAnswer: '1: {記憶|きおく}の{風化|ふうか}や{忘却|ぼうきゃく}が{後退|こうたい}し、{過|あやま}ちを{経|へ}て{再生|さいせい}する{個人|こじん}の{余白|よはく}が{奪|うば}われること',
      explanation: '{第|だい}1{段落|だんらく}に「{過|あやま}ちを{経|へ}て{再生|さいせい}する{個人|こじん}の{余白|よはく}を{奪|うば}い{去|さ}る{危うさ|あやうさ}をも{孕|はら}んでいる」とあります。',
      explanationId: 'Risiko arsip permanen adalah hilangnya ruang bagi individu untuk pulih dan memulai kembali setelah membuat kesalahan.'
    },
    {
      id: 'jlpt_n1_q15', questionNumber: 15, sessionNumber: 1, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{読解|どっかい}（{長文|ちょうぶん}{評論|ひょうろん}）', mondaiTitleId: 'Mondai 4: Membaca Kritis Filosofis', mondaiTitleEn: 'Mondai 4: Critical Essay Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n1_pas_3',
      groupId: 'n1_dokkai_g3', groupOrder: 2, groupTitle: 'Forgetting in a Digital Archival Society',
      prompt: '{第|だい}2{段落|だんらく}で{筆者|ひっしゃ}が{提言|ていげん}している「{編集|へんしゅう}{的|てき}{倫理|りんり}」とはどのようなものか。',
      options: [
        '1: {現在|げんざい}の{文脈|ぶんみゃく}に{即|そく}して、{何|なに}を{残|のこ}し{何|なに}を{手放|てばな}すかを{取捨選択|しゅしゃせんたく}する{倫理|りんり}',
        '2: {一切|いっさい}の{過去|かこ}{記録|きろく}を{無条件|むじょうけん}に{全削除|ぜんさくじょ}する{規範|きはん}',
        '3: すべての{私的|してき}{発言|はつげん}を{国家|こっか}が{一元管理|いちげんかんり}する{制度|せいど}',
        '4: {情報|じょうほう}の{複製|ふくせい}{速度|そくど}だけを{最大|さいだい}{化|か}する{技術|ぎじゅつ}'
      ],
      correctAnswer: '1: {現在|げんざい}の{文脈|ぶんみゃく}に{即|そく}して、{何|なに}を{残|のこ}し{何|なに}を{手放|てばな}すかを{取捨選択|しゅしゃせんたく}する{倫理|りんり}',
      explanation: '{第|だい}2{段落|だんらく}の「{何|なに}を{残|のこ}し{何|なに}を{手放|てばな}すかという{編集|へんしゅう}{的|てき}{倫理|りんり}」に{要約|ようやく}されています。',
      explanationId: 'Etika editorial bermakna kebijaksanaan menyeleksi apa yang layak disimpan dan apa yang harus dilepaskan sesuai konteks masa kini.'
    },
    {
      id: 'jlpt_n1_q16', questionNumber: 16, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{統合|とうごう}{理解|りかい}（{聴解|ちょうかい}・{複数|ふくすう}{話者|わしゃ}）', mondaiTitleId: 'Mondai 1: Chokai Diskusi Kritis', mondaiTitleEn: 'Mondai 1: Multi-Speaker Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n1_chokai_g1', groupOrder: 2, groupTitle: 'Historic Architecture Redevelopment Debate',
      audioSpeakers: '{司会|しかい}{者|しゃ}・{教授|きょうじゅ}A・{教授|きょうじゅ}B', audioDurationSec: 34,
      audioScriptJp: '{司会|しかい}：{お二人|おふたり}とも{都市|とし}の{魅力|みりょく}{向上|こうじょう}という{目的|もくてき}は{共通|きょうつう}しているようですね。{教授|きょうじゅ}A：{ええ}、ただし{防災|ぼうさい}{基準|きじゅん}を{満|み}たさないまま{放置|ほうち}することだけは{避|さ}けるべきです。{教授|きょうじゅ}B：{そこは|そのてんは}{同感|どうかん}です。{補助金|ほじょきん}の{配分|はいぶん}と{耐震|たいしん}{技術|ぎじゅつ}の{活用|かつよう}を{両立|りょうりつ}させる{現実|げんじつ}{的|てき}な{枠組|わくぐ}みが{必要|ひつよう}でしょう。',
      prompt: '{教授|きょうじゅ}Aと{教授|きょうじゅ}Bが{一致|いっち}している{意見|いけん}はどれか。',
      options: [
        '1: {防災|ぼうさい}{基準|きじゅん}を{満|み}たさない{状態|じょうたい}での{放置|ほうち}は{避|さ}け、{都市|とし}の{魅力|みりょく}を{高|たか}めるべきだ。',
        '2: すべての{耐震|たいしん}{技術|ぎじゅつ}は{効果|こうか}がないため{補助金|ほじょきん}を{廃止|はいし}すべきだ。',
        '3: {歴史|れきし}{的|てき}{価値|かち}のある{建物|たてもの}でも{一切|いっさい}{補強|ほきょう}せずに{使|つか}い{続|つづ}けるべきだ。',
        '4: {自治体|じちたい}の{財政|ざいせい}とは{無関係|むかんけい}に{新築|しんちく}ビルのみを{増|ふ}やすべきだ。'
      ],
      correctAnswer: '1: {防災|ぼうさい}{基準|きじゅん}を{満|み}たさない{状態|じょうたい}での{放置|ほうち}は{避|さ}け、{都市|とし}の{魅力|みりょく}を{高|たか}めるべきだ。',
      explanation: '{教授|きょうじゅ}Bが「{同感|どうかん}です」と{応|おう}じており、{防災|ぼうさい}{上|じょう}の{放置|ほうち}を{避|さ}ける{点|てん}で{一致|いっち}しています。',
      explanationId: 'Kedua profesor sepakat bahwa membiarkan bangunan tak memenuhi standar tahan bencana adalah hal yang harus dihindari.'
    },
    {
      id: 'jlpt_n1_q17', questionNumber: 17, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{概要|がいよう}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Kuliah Akademik', mondaiTitleEn: 'Mondai 2: Academic Lecture Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n1_chokai_g2', groupOrder: 1, groupTitle: 'Economic Indicators Lecture',
      audioSpeakers: '{経済|けいざい}{学|がく}{講師|こうし}', audioDurationSec: 33,
      audioScriptJp: '{講師|こうし}：GDP{成長率|せいちょうりつ}は{経済|けいざい}{規模|きぼ}の{推移|すいい}を{捉|とら}える{有用|ゆうよう}な{指標|しひょう}ですが、{所得|しょとく}{格差|かくさ}や{環境|かんきょう}{負荷|ふか}、{無償|むしょう}の家事労働といった{側面|そくめん}は{数値|すうち}に{反映|はんえい}されにくい。{したがいまして}、{単一|たんいつ}の{指標|しひょう}に{依存|いぞん}した{政策|せいさく}{評価|ひょうか}には{限界|げんかい}があると{言|い}えます。',
      prompt: '{講師|こうし}がこの{講義|こうぎ}で{強調|きょうちょう}したい{主旨|しゅし}は{何|なに}か。',
      options: [
        '1: GDP{単一|たんいつ}では{捉|とら}えきれない{側面|そくめん}があるため、{政策|せいさく}{評価|ひょうか}には{多角的|たかくてき}な{視点|してん}が{要|い}る。',
        '2: GDP{成長率|せいちょうりつ}は{無意味|むいみ}であるため{国際|こくさい}{統計|とうけい}から{直|ただ}ちに{廃止|はいし}すべきだ。',
        '3: {環境|かんきょう}{負荷|ふか}や{格差|かくさ}はGDPの{計算|けいさん}に{常|つね}に{完全|かんぜん}に{含|ふく}まれている。',
        '4: {無償|むしょう}の{労働|ろうどう}のみが{経済|けいざい}{成長|せいちょう}を{決定|けってい}づける{唯一|ゆいいつ}の{要因|よういん}である。'
      ],
      correctAnswer: '1: GDP{単一|たんいつ}では{捉|とら}えきれない{側面|そくめん}があるため、{政策|せいさく}{評価|ひょうか}には{多角的|たかくてき}な{視点|してん}が{要|い}る。',
      explanation: '「{単一|たんいつ}の{指標|しひょう}に{依存|いぞん}した{政策|せいさく}{評価|ひょうか}には{限界|げんかい}がある」と{結論|けつろん}づけています。',
      explanationId: 'Dosen menekankan bahwa bergantung pada satu indikator GDP saja memiliki keterbatasan karena mengabaikan kesenjangan, lingkungan, dan kerja tak berbayar.'
    },
    {
      id: 'jlpt_n1_q18', questionNumber: 18, sessionNumber: 2, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{概要|がいよう}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Kuliah Akademik', mondaiTitleEn: 'Mondai 2: Academic Lecture Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
      groupId: 'n1_chokai_g2', groupOrder: 2, groupTitle: 'Economic Indicators Lecture',
      audioSpeakers: '{経済|けいざい}{学|がく}{講師|こうし}', audioDurationSec: 28,
      audioScriptJp: '{講師|こうし}：{実際|じっさい}、{北欧|ほくおう}{諸国|しょこく}では{幸福度|こうふくど}{調査|ちょうさ}や{健康|けんこう}{寿命|じゅみょう}を{GDP|じーでぃーぴー}と{併用|へいよう}することで、{長期|ちょうき}{的|てき}な{社会|しゃかい}{安定|あんてい}を{図|はか}る{試|こころ}みが{進|すす}んでいます。{ただし}、{主観的|しゅかんてき}データの{国際|こくさい}{比較|ひかく}には{文化差|ぶんかさ}による{バイアス|ばいあす}の{補正|ほせい}が{課題|かだい}となります。',
      prompt: '{北欧|ほくおう}{諸国|しょこく}の{試|こころ}みに{伴|ともな}う{課題|かだい}として{挙|あ}げられたものはどれか。',
      options: [
        '1: {主観的|しゅかんてき}データを{国際|こくさい}{比較|ひかく}する{際|さい}の{文化差|ぶんかさ}による{偏|かたよ}りの{補正|ほせい}',
        '2: {健康|けんこう}{寿命|じゅみょう}の{統計|とうけい}そのものが{収集|しゅうしゅう}できないこと',
        '3: GDP{統計|とうけい}との{併用|へいよう}が{憲法|けんぽう}で{禁|きん}じられていること',
        '4: {社会|しゃかい}{安定|あんてい}よりも{短期|たんき}{利益|りえき}ばかりを{重視|じゅうし}していること'
      ],
      correctAnswer: '1: {主観的|しゅかんてき}データを{国際|こくさい}{比較|ひかく}する{際|さい}の{文化差|ぶんかさ}による{偏|かたよ}りの{補正|ほせい}',
      explanation: '「{主観的|しゅかんてき}データの{国際|こくさい}{比較|ひかく}には{文化差|ぶんかさ}によるバイアスの{補正|ほせい}が{課題|かだい}」と{明言|めいげん}しています。',
      explanationId: 'Tantangan yang disebut adalah perlunya mengoreksi bias perbedaan budaya saat membandingkan data subjektif secara internasional.'
    }
  ];
}

const JLPT_QUESTION_POOLS: Record<JLPTLevelTier, JLPTQuestionItem[]> = {
  n5: buildN5Pool(),
  n4: buildN4Pool(),
  n3: buildN3Pool(),
  n2: buildN2Pool(),
  n1: buildN1Pool()
};

const JLPT_PASSAGE_POOLS: Record<JLPTLevelTier, JLPTPassageItem[]> = {
  n5: N5_PASSAGES,
  n4: N4_PASSAGES,
  n3: N3_PASSAGES,
  n2: N2_PASSAGES,
  n1: N1_PASSAGES
};

/**
 * Returns the full unique authentic question pool for a JLPT tier.
 * Totals: N5=36, N4=24, N3=18, N2=21, N1=18 (117 unique questions).
 */
export function getJLPTQuestionPool(levelCode: string): JLPTQuestionItem[] {
  const norm = levelCode.toLowerCase();
  if (norm.includes('n1')) return JLPT_QUESTION_POOLS.n1;
  if (norm.includes('n2')) return JLPT_QUESTION_POOLS.n2;
  if (norm.includes('n3')) return JLPT_QUESTION_POOLS.n3;
  if (norm.includes('n4')) return JLPT_QUESTION_POOLS.n4;
  return JLPT_QUESTION_POOLS.n5;
}

/**
 * Returns all unique passages for a JLPT tier.
 */
export function getJLPTPassagePool(levelCode: string): JLPTPassageItem[] {
  const norm = levelCode.toLowerCase();
  if (norm.includes('n1')) return JLPT_PASSAGE_POOLS.n1;
  if (norm.includes('n2')) return JLPT_PASSAGE_POOLS.n2;
  if (norm.includes('n3')) return JLPT_PASSAGE_POOLS.n3;
  if (norm.includes('n4')) return JLPT_PASSAGE_POOLS.n4;
  return JLPT_PASSAGE_POOLS.n5;
}

/**
 * Returns ALL 117 unique JLPT questions across N5-N1.
 */
export function getAllJLPTQuestions(): JLPTQuestionItem[] {
  return [
    ...JLPT_QUESTION_POOLS.n5,
    ...JLPT_QUESTION_POOLS.n4,
    ...JLPT_QUESTION_POOLS.n3,
    ...JLPT_QUESTION_POOLS.n2,
    ...JLPT_QUESTION_POOLS.n1
  ];
}

/**
 * Returns a JLPT mock package.
 * - Packs 1, 2, 3 draw distinct non-overlapping slices of the tier's 3x unique pool!
 * - Packs 4 & 5 draw deterministic seeded assemblies from the full pool.
 * - `totalQuestions` always matches `questions.length` exactly.
 */
export function getJLPTMockPackage(levelCode: string, packNumber: number = 1): JLPTFullExamPackage {
  const norm = levelCode.toLowerCase();
  let tier: JLPTLevelTier = 'n5';
  if (norm.includes('n1')) tier = 'n1';
  else if (norm.includes('n2')) tier = 'n2';
  else if (norm.includes('n3')) tier = 'n3';
  else if (norm.includes('n4')) tier = 'n4';

  const spec = JLPT_LEVEL_SPECS[tier];
  const fullPool = JLPT_QUESTION_POOLS[tier];
  const allPassages = JLPT_PASSAGE_POOLS[tier];
  const packSize = spec.packSize;

  let selectedQuestions: JLPTQuestionItem[];
  if (packNumber >= 1 && packNumber <= 3) {
    const start = (packNumber - 1) * packSize;
    selectedQuestions = fullPool.slice(start, start + packSize).map((q, idx) => ({
      ...q,
      questionNumber: idx + 1,
      displayNumber: idx + 1
    }));
  } else {
    const assembled = assembleRandomizedExam(fullPool, {
      seed: `jlpt_${tier}_pack_${packNumber}_v1`,
      drawCount: packSize,
      preserveSectionOrder: true,
      shuffleOptions: true
    });
    selectedQuestions = assembled.questions.map((q, idx) => ({
      ...q,
      questionNumber: idx + 1,
      displayNumber: idx + 1
    }));
  }

  const usedPassageIds = new Set(
    selectedQuestions.map(q => q.passageId).filter((id): id is string => Boolean(id))
  );
  const passages = usedPassageIds.size > 0
    ? allPassages.filter(p => usedPassageIds.has(p.id))
    : allPassages;

  return {
    id: `jlpt_${tier}_mock_pack_0${packNumber}`,
    levelCode: `jlpt_${tier}`,
    tier,
    packNumber,
    titleEn: `${spec.label} Official Simulation Pack ${packNumber}`,
    titleId: `Simulasi Resmi ${spec.label} Paket ${packNumber}`,
    titleJp: `{日本語|にほんご}{能力|のうりょく}{試験|しけん} ${tier.toUpperCase()} {模擬|もぎ}{試験|しけん} {第|だい}${packNumber}{回|かい}`,
    thematicFocusEn: spec.subtitleEn,
    thematicFocusId: spec.subtitleId,
    totalDurationMinutes: spec.totalDurationMinutes,
    passThresholdScore: spec.passThreshold,
    furiganaPolicy: spec.furiganaPolicy,
    sessions: spec.sessions,
    passages,
    questions: selectedQuestions,
    poolSize: fullPool.length
  };
}

/**
 * Evaluates a completed JLPT mock exam using the official 180-point scaled score
 * and strict 19-point (or 38/120 for N4/N5) sectional cutoff safeguard.
 * Canonical lookup: answers[q.id] FIRST, numeric fallback answers[qNum] ?? answers[String(qNum)] for legacy callers.
 * Grading compares canonical option body text (never positional index prefix on shuffled options).
 */
export function evaluateJLPTSubmissionLocally(
  pkg: JLPTFullExamPackage,
  answers: Record<string | number, string>,
  timeSpentSeconds: number
): JLPTDetailedScoreResult {
  const levelUpper = pkg.tier.toUpperCase() as 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  const isLowerTier = levelUpper === 'N5' || levelUpper === 'N4';

  let lkRaw = 0, lkTotal = 0;
  let rdRaw = 0, rdTotal = 0;
  let lsRaw = 0, lsTotal = 0;
  let kvRaw = 0, kvTotal = 0;
  let grRaw = 0, grTotal = 0;

  const evaluations = pkg.questions.map(q => {
    const userAns = String(answers[q.id] ?? answers[q.questionNumber] ?? answers[String(q.questionNumber)] ?? '');
    const strippedUser = stripFurigana(userAns).trim();
    const canonicalSource = q.canonicalAnswer || String(q.correctAnswer);
    const strippedCorrect = stripFurigana(canonicalSource).trim();
    const normUser = stripOptionPrefix(strippedUser).trim();
    const normCorrect = stripOptionPrefix(strippedCorrect).trim();
    const isCorrect =
      Boolean(userAns) &&
      (strippedUser === strippedCorrect || (normUser.length > 0 && normUser === normCorrect));

    if (q.sectionCategory === 'language_knowledge') {
      lkTotal++;
      if (isCorrect) lkRaw++;
      if (q.itemType === 'star_sentence' || q.mondaiTitleId.toLowerCase().includes('tata bahasa')) {
        grTotal++;
        if (isCorrect) grRaw++;
      } else {
        kvTotal++;
        if (isCorrect) kvRaw++;
      }
    } else if (q.sectionCategory === 'reading') {
      rdTotal++;
      if (isCorrect) rdRaw++;
    } else if (q.sectionCategory === 'listening') {
      lsTotal++;
      if (isCorrect) lsRaw++;
    }

    return {
      questionId: q.id,
      questionNumber: q.questionNumber,
      sessionNumber: q.sessionNumber,
      sectionCategory: q.sectionCategory,
      itemType: q.itemType,
      prompt: q.prompt,
      userAnswer: userAns,
      correctAnswer: String(q.correctAnswer),
      isCorrect,
      explanation: q.explanation,
      explanationId: q.explanationId,
      trapNoteId: q.trapNoteId,
      trapNoteEn: q.trapNoteEn,
      scrambledChunks: q.scrambledChunks,
      starPosition: q.starPosition
    };
  });

  const rawScore = lkRaw + rdRaw + lsRaw;
  const totalQuestions = pkg.questions.length;
  const accuracyPct = totalQuestions > 0 ? Math.round((rawScore / totalQuestions) * 100) : 0;

  let lkScaled = 0;
  let rdScaled = 0;
  let lsScaled = lsTotal > 0 ? Math.round((lsRaw / lsTotal) * 60) : 0;
  let scaledScore = 0;
  let sectionalCutoffFailed = false;
  let cutoffAlertId: string | undefined;
  let cutoffAlertEn: string | undefined;

  if (isLowerTier) {
    const combinedRaw = lkRaw + rdRaw;
    const combinedTotal = lkTotal + rdTotal;
    const combinedScaled = combinedTotal > 0 ? Math.round((combinedRaw / combinedTotal) * 120) : 0;
    lkScaled = lkTotal > 0 ? Math.round((lkRaw / lkTotal) * 60) : 0;
    rdScaled = rdTotal > 0 ? Math.round((rdRaw / rdTotal) * 60) : 0;
    scaledScore = combinedScaled + lsScaled;

    const combinedPassed = combinedScaled >= 38;
    const lsPassed = lsScaled >= 19;
    sectionalCutoffFailed = !combinedPassed || !lsPassed;

    if (sectionalCutoffFailed) {
      cutoffAlertId = 'Nilai di bawah ambang batas minimum seksi (19/60 Listening atau 38/120 Pengetahuan & Membaca) — Gagal memenuhi batas minimum seksi sehingga ujian dinyatakan Tidak Lulus meskipun skor total mencukupi.';
      cutoffAlertEn = 'Sectional score fell below the strict minimum cutoff (38/120 Combined Lang/Reading or 19/60 Listening) — Automatic Fail regardless of total score.';
    }

    const overallPassed = scaledScore >= pkg.passThresholdScore && !sectionalCutoffFailed;

    return {
      attemptId: `jlpt_att_${Date.now()}`,
      packageId: pkg.id,
      level: levelUpper,
      packNumber: pkg.packNumber,
      rawScore,
      totalQuestions,
      accuracyPct,
      scaledScore,
      passThreshold: pkg.passThresholdScore,
      overallPassed,
      sectionalCutoffFailed,
      verdictJp: overallPassed ? '{合格|ごうかく}' : '{不合格|ふごうかく}',
      verdictId: overallPassed ? 'LULUS' : 'TIDAK LULUS',
      verdictEn: overallPassed ? 'PASSED' : 'FAILED',
      cutoffAlertId,
      cutoffAlertEn,
      isLowerTier: true,
      sectionalScores: {
        languageKnowledge: { raw: lkRaw, total: lkTotal, scaled: lkScaled, maxScaled: 60, cutoff: 19, cutoffPassed: lkScaled >= 19 },
        reading: { raw: rdRaw, total: rdTotal, scaled: rdScaled, maxScaled: 60, cutoff: 19, cutoffPassed: rdScaled >= 19 },
        listening: { raw: lsRaw, total: lsTotal, scaled: lsScaled, maxScaled: 60, cutoff: 19, cutoffPassed: lsPassed },
        combinedLangRead: { raw: combinedRaw, total: combinedTotal, scaled: combinedScaled, maxScaled: 120, cutoff: 38, cutoffPassed: combinedPassed }
      },
      radarCriteria: {
        kanjiVocabPct: kvTotal > 0 ? Math.round((kvRaw / kvTotal) * 100) : 0,
        grammarPct: grTotal > 0 ? Math.round((grRaw / grTotal) * 100) : 0,
        readingPct: rdTotal > 0 ? Math.round((rdRaw / rdTotal) * 100) : 0,
        listeningPct: lsTotal > 0 ? Math.round((lsRaw / lsTotal) * 100) : 0
      },
      questionEvaluations: evaluations,
      timeSpentSeconds,
      completedAt: new Date().toISOString()
    };
  } else {
    lkScaled = lkTotal > 0 ? Math.round((lkRaw / lkTotal) * 60) : 0;
    rdScaled = rdTotal > 0 ? Math.round((rdRaw / rdTotal) * 60) : 0;
    scaledScore = lkScaled + rdScaled + lsScaled;

    const lkPassed = lkScaled >= 19;
    const rdPassed = rdScaled >= 19;
    const lsPassed = lsScaled >= 19;
    sectionalCutoffFailed = !lkPassed || !rdPassed || !lsPassed;

    if (sectionalCutoffFailed) {
      cutoffAlertId = 'Nilai di bawah ambang batas minimum seksi (19/60) — Gagal memenuhi batas minimum seksi sehingga ujian dinyatakan Tidak Lulus meskipun skor total mencukupi.';
      cutoffAlertEn = 'Sectional score below minimum cutoff (19/60) — Automatic Fail regardless of composite total score.';
    }

    const overallPassed = scaledScore >= pkg.passThresholdScore && !sectionalCutoffFailed;

    return {
      attemptId: `jlpt_att_${Date.now()}`,
      packageId: pkg.id,
      level: levelUpper,
      packNumber: pkg.packNumber,
      rawScore,
      totalQuestions,
      accuracyPct,
      scaledScore,
      passThreshold: pkg.passThresholdScore,
      overallPassed,
      sectionalCutoffFailed,
      verdictJp: overallPassed ? '{合格|ごうかく}' : '{不合格|ふごうかく}',
      verdictId: overallPassed ? 'LULUS' : 'TIDAK LULUS',
      verdictEn: overallPassed ? 'PASSED' : 'FAILED',
      cutoffAlertId,
      cutoffAlertEn,
      isLowerTier: false,
      sectionalScores: {
        languageKnowledge: { raw: lkRaw, total: lkTotal, scaled: lkScaled, maxScaled: 60, cutoff: 19, cutoffPassed: lkPassed },
        reading: { raw: rdRaw, total: rdTotal, scaled: rdScaled, maxScaled: 60, cutoff: 19, cutoffPassed: rdPassed },
        listening: { raw: lsRaw, total: lsTotal, scaled: lsScaled, maxScaled: 60, cutoff: 19, cutoffPassed: lsPassed }
      },
      radarCriteria: {
        kanjiVocabPct: kvTotal > 0 ? Math.round((kvRaw / kvTotal) * 100) : 0,
        grammarPct: grTotal > 0 ? Math.round((grRaw / grTotal) * 100) : 0,
        readingPct: rdTotal > 0 ? Math.round((rdRaw / rdTotal) * 100) : 0,
        listeningPct: lsTotal > 0 ? Math.round((lsRaw / lsTotal) * 100) : 0
      },
      questionEvaluations: evaluations,
      timeSpentSeconds,
      completedAt: new Date().toISOString()
    };
  }
}
