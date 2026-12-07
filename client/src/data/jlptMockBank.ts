// Authentic 5-Tier JLPT Official Mock Exam Bank & Scoring Utilities (N5 to N1)
// Conforms to docs/SPEC.md §1-6 and docs/USER_FLOWS.md Scenarios 69-75

import { stripFurigana } from '../../../shared/furigana';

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
    sessions: [
      { sessionNumber: 1, titleJp: '{言語|げんご}{知識|ちしき}（{文字|もじ}・{語彙|ごい}・{文法|ぶんぽう}）・{読解|どっかい}', titleEn: 'Integrated Language Knowledge & Reading', titleId: 'Sesi 1: Pengetahuan Bahasa & Membaca', durationMinutes: 110, categories: ['language_knowledge', 'reading'] },
      { sessionNumber: 2, titleJp: '{聴解|ちょうかい}', titleEn: 'Listening Comprehension (Chokai)', titleId: 'Sesi 2: Menyimak (Chokai)', durationMinutes: 60, categories: ['listening'] }
    ]
  }
};

// Authentic level-calibrated question banks covering all canonical Mondai types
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
  }
];

function buildTierQuestions(tier: JLPTLevelTier, packNumber: number): JLPTQuestionItem[] {
  const isTwoSession = tier === 'n1' || tier === 'n2';
  const sessRead = isTwoSession ? 1 : 2;
  const sessListen = isTwoSession ? 2 : 3;

  if (tier === 'n5') {
    return [
      {
        id: `jlpt_n5_p${packNumber}_q1`, questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'あしたは 【{学校|がっこう}】 へ いきますか。',
        stimulusText: '{学校|がっこう}',
        options: ['1: がっこう', '2: がくこう', '3: かっこう', '4: がっこ'],
        correctAnswer: '1: がっこう',
        explanation: '「{学校|がっこう}」は「がっこう（gakkou）」と{読|よ}みます。',
        explanationId: 'Kanji 【{学校|がっこう}】 dibaca "gakkou" (sekolah).',
        trapNoteId: 'Hati-hati pada pelafalan geminasi (っ) dan vokal panjang (う).', trapNoteEn: 'Watch out for small tsu and long vowel.'
      },
      {
        id: `jlpt_n5_p${packNumber}_q2`, questionNumber: 2, sessionNumber: 1, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'まいにち 【{時間|じかん}】 が ありません。',
        stimulusText: '{時間|じかん}',
        options: ['1: じかん', '2: しがん', '3: しかん', '4: じがん'],
        correctAnswer: '1: じかん',
        explanation: '「{時間|じかん}」の{正|ただ}しい{読|よ}み{方|かた}は「じかん」です。',
        explanationId: 'Kanji 【{時間|じかん}】 dibaca "jikan" (waktu).'
      },
      {
        id: `jlpt_n5_p${packNumber}_q3`, questionNumber: 3, sessionNumber: 1, mondaiNumber: 2,
        mondaiTitleJp: '{問題|もんだい}2：{表記|ひょうき}（ひらがな→{漢字|かんじ}）', mondaiTitleId: 'Mondai 2: Penulisan Kanji', mondaiTitleEn: 'Mondai 2: Orthography',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'きのうは あめが ふって 【さむかった】 です。',
        stimulusText: 'さむかった',
        options: ['1: {寒|さむ}かった', '2: {安|やす}かった', '3: {高|たか}かった', '4: {暑|あつ}かった'],
        correctAnswer: '1: {寒|さむ}かった',
        explanation: '「さむい」の{漢字|かんじ}は「{寒|さむ}い」です。',
        explanationId: 'Kata sifat "samui" (dingin) ditulis dengan kanji 【{寒|さむ}い】 -> {寒|さむ}かった.'
      },
      {
        id: `jlpt_n5_p${packNumber}_q4`, questionNumber: 4, sessionNumber: 1, mondaiNumber: 3,
        mondaiTitleJp: '{問題|もんだい}3：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 3: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 3: Context Vocabulary',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'へやが くらいですから、でんきを （　　） ください。',
        options: ['1: つけて', '2: けして', '3: あけて', '4: しめて'],
        correctAnswer: '1: つけて',
        explanation: '{暗|くら}いので「{電気|でんき}をつける（menyalakan lampu）」が{自然|しぜん}です。',
        explanationId: 'Karena ruangan gelap (kurai), tindakan yang tepat adalah menyalakan lampu: 【つけて】 (tsukete).'
      },
      {
        id: `jlpt_n5_p${packNumber}_q5`, questionNumber: 5, sessionNumber: 2, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 1: Tata Bahasa & Partikel', mondaiTitleEn: 'Mondai 1: Grammar Form',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'わたしは まいあさ バス（　　） {大学|だいがく}へ いきます。',
        options: ['1: で', '2: を', '3: に', '4: へ'],
        correctAnswer: '1: で',
        explanation: '{交通|こうつう}{手段|しゅだん}を{表|あらわ}すときは{助詞|じょし}「で」を{使|つか}います。',
        explanationId: 'Partikel 【で】 (de) digunakan untuk menunjukkan sarana transportasi.'
      },
      {
        id: `jlpt_n5_p${packNumber}_q6`, questionNumber: 6, sessionNumber: 2, mondaiNumber: 2,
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
        id: `jlpt_n5_p${packNumber}_q7`, questionNumber: 7, sessionNumber: 2, mondaiNumber: 2,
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
        id: `jlpt_n5_p${packNumber}_q8`, questionNumber: 8, sessionNumber: 2, mondaiNumber: 3,
        mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{内容|ないよう}{理解|りかい}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_1',
        prompt: '{土曜日|どようび}に{図書館|としょかん}は{何|なん}{時|じ}から{何|なん}{時|じ}まであいていますか。',
        options: ['1: {午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{五|ご}{時|じ}まで', '2: {午前|ごぜん}{九|きゅう}{時|じ}から{午後|ごご}{八|はち}{時|じ}まで', '3: {午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{八|はち}{時|じ}まで', '4: {毎月|まいつき}{第|だい}{一|いち}{水曜日|すいようび}だけ'],
        correctAnswer: '1: {午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{五|ご}{時|じ}まで',
        explanation: '{本文|ほんぶん}に「{土曜日|どようび}と{日曜日|にちようび}は{午前|ごぜん}{十|じゅう}{時|じ}から{午後|ごご}{五|ご}{時|じ}までです」とあります。',
        explanationId: 'Dalam pengumuman paragraf [1], pada hari Sabtu dan Minggu perpustakaan buka pukul 10:00 pagi hingga 17:00 sore.'
      },
      {
        id: `jlpt_n5_p${packNumber}_q9`, questionNumber: 9, sessionNumber: 2, mondaiNumber: 3,
        mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{内容|ないよう}{理解|りかい}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_1',
        prompt: 'この{図書館|としょかん}で{一|いち}{度|ど}に{何|なに}さつまで{本|ほん}をかりられますか。また、どのくらいかりられますか。',
        options: ['1: {五|ご}さつまで、{二|に}{週間|しゅうかん}', '2: {二|に}さつまで、{五|ご}{週間|しゅうかん}', '3: {五|ご}さつまで、{一|いち}{週間|しゅうかん}', '4: {十|じゅう}さつまで、{二|に}{週間|しゅうかん}'],
        correctAnswer: '1: {五|ご}さつまで、{二|に}{週間|しゅうかん}',
        explanation: '「{本|ほん}は{一人|ひとり}{五|ご}さつまで、{二|に}{週間|しゅうかん}かりることができます」と{書|か}かれています。',
        explanationId: 'Teks paragraf [2] menjelaskan batas peminjaman adalah maksimal 5 buku per orang selama 2 minggu.'
      },
      {
        id: `jlpt_n5_p${packNumber}_q10`, questionNumber: 10, sessionNumber: 2, mondaiNumber: 4,
        mondaiTitleJp: '{問題|もんだい}4：{情報|じょうほう}{検索|けんさく}', mondaiTitleId: 'Mondai 4: Pencarian Informasi (Selebaran)', mondaiTitleEn: 'Mondai 4: Information Retrieval',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n5_pas_2',
        prompt: 'スピーチ{大会|たいかい}で{発表|はっぴょう}したい{人|ひと}は、いつまでに{申|もう}し{込|こ}みますか。',
        options: ['1: 10{月|がつ}31{日|にち}まで', '2: 11{月|がつ}15{日|にち}まで', '3: 13{時|じ}まで', '4: 16{時|じ}まで'],
        correctAnswer: '1: 10{月|がつ}31{日|にち}まで',
        explanation: '{案内|あんない}{文|ぶん}の※{印|しるし}に「10{月|がつ}31{日|にち}までに{受付|うけつけ}で{申|もう}し{込|こ}んでください」と{記載|きさい}されています。',
        explanationId: 'Pada catatan selebaran tertulis pendaftaran peserta pidato paling lambat tanggal 31 Oktober.'
      },
      {
        id: `jlpt_n5_p${packNumber}_q11`, questionNumber: 11, sessionNumber: 3, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{課題|かだい}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Tugas', mondaiTitleEn: 'Mondai 1: Task-Based Listening',
        sectionCategory: 'listening', itemType: 'chokai_audio',
        audioSpeakers: '{先生|せんせい}と{留学生|りゅうがくせい}', audioDurationSec: 22,
        audioScriptJp: '{先生|せんせい}：{来週|らいしゅう}のテストに、えんぴつと{消|け}しゴムを{持|も}ってきてください。{辞書|じしょ}は{使|つか}ってはいけません。ノートもだめです。{質問|しつもん}：{学生|がくせい}はテストの{時|とき}、{何|なに}を{持|も}ってきますか。',
        prompt: '{学生|がくせい}は{来週|らいしゅう}のテストに{何|なに}を{持|も}ってきますか。',
        options: ['1: えんぴつと {消|け}しゴム', '2: えんぴつと {辞書|じしょ}', '3: {消|け}しゴムと ノート', '4: {辞書|じしょ}と ノート'],
        correctAnswer: '1: えんぴつと {消|け}しゴム',
        explanation: '{先生|せんせい}は「{辞書|じしょ}は{使|つか}ってはいけません。ノートもだめです」と{言|い}い、{鉛筆|えんぴつ}と{消|け}しゴムだけ{持|も}ってくるよう{指示|しじ}しました。',
        explanationId: 'Guru berpesan membawa pensil (enpitsu) dan penghapus (keshigomu). Kamus dan buku catatan dilarang keras.'
      },
      {
        id: `jlpt_n5_p${packNumber}_q12`, questionNumber: 12, sessionNumber: 3, mondaiNumber: 2,
        mondaiTitleJp: '{問題|もんだい}2：{即時|そくじ}{応答|おうとう}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 2: Chokai Respon Cepat', mondaiTitleEn: 'Mondai 2: Quick Response',
        sectionCategory: 'listening', itemType: 'chokai_audio',
        audioSpeakers: '{同僚|どうりょう}の{会話|かいわ}', audioDurationSec: 15,
        audioScriptJp: '{女|おんな}の{人|ひと}：あ、{雨|あめ}がふってきましたよ。{傘|かさ}を{持|も}っていますか。{男|おとこ}の{人|ひと}：……。',
        prompt: '{女|おんな}の{人|ひと}の{質問|しつもん}に{対|たい}する{最|もっと}も{適切|てきせつ}な{返事|へんじ}を{選|えら}びなさい。',
        options: ['1: いいえ、{持|も}っていません。どうしましょう。', '2: はい、{昨日|きのう}は{晴|は}れでした。', '3: ええ、{傘|かさ}はあちらに{買|か}いました。', '4: いいえ、{雨|あめ}は{好|す}きじゃありません。'],
        correctAnswer: '1: いいえ、{持|も}っていません。どうしましょう。',
        explanation: '「{傘|かさ}を{持|も}っていますか」に{対|たい}して「いいえ、{持|も}っていません」が{最|もっと}も{自然|しぜん}な{応答|おうとう}です。',
        explanationId: 'Pertanyaan "Apakah kamu membawa payung?" paling tepat dijawab "Tidak, saya tidak membawanya. Bagaimana ya."'
      }
    ];
  }

  if (tier === 'n4') {
    return [
      {
        id: `jlpt_n4_p${packNumber}_q1`, questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'このきかいは 【{特別|とくべつ}】 な {使|つか}い{方|かた}をします。',
        options: ['1: とくべつ', '2: どくべつ', '3: とくぺつ', '4: とっべつ'],
        correctAnswer: '1: とくべつ',
        explanation: '「{特別|とくべつ}」は「とくべつ（khusus/spesial）」と{読|よ}みます。',
        explanationId: 'Kanji 【{特別|とくべつ}】 dibaca "tokubetsu" (khusus / spesial).'
      },
      {
        id: `jlpt_n4_p${packNumber}_q2`, questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
        mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Kontekstual', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'えきの まえで {友|とも}だちに （　　） と、ちょうど でんしゃが {来|き}ました。',
        options: ['1: {別|わか}れた', '2: {出|で}かけた', '3: {始|はじ}まった', '4: {間|ま}に{合|あ}った'],
        correctAnswer: '1: {別|わか}れた',
        explanation: '「{友|とも}だちに{別|わか}れる（berpisah dengan teman）」が{文脈|ぶんみゃく}に{合|あ}います。',
        explanationId: 'Kata kerja yang tepat setelah partikel に adalah 【{別|わか}れた】 (berpisah dengan teman tepat saat kereta tiba).'
      },
      {
        id: `jlpt_n4_p${packNumber}_q3`, questionNumber: 3, sessionNumber: 2, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}（{授受|じゅじゅ}{表現|ひょうげん}・{敬語|けいご}）', mondaiTitleId: 'Mondai 1: Tata Bahasa N4', mondaiTitleEn: 'Mondai 1: N4 Grammar',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: '{先生|せんせい}が わたしの さくぶんを なおして （　　）。',
        options: ['1: くださいました', '2: あげました', '3: いただきました', '4: {差|さ}し{上|あ}げました'],
        correctAnswer: '1: くださいました',
        explanation: '{先生|せんせい}が{主語|しゅご}（〜が）なので、{尊敬|そんけい}{語|ご}の「くださる→くださいました」が{正解|せいかい}です。',
        explanationId: 'Karena subjeknya adalah Sensei (guru yang lebih tinggi statusnya) melakukan aksi untuk pembelajar, wajib memakai 【くださいました】.'
      },
      {
        id: `jlpt_n4_p${packNumber}_q4`, questionNumber: 4, sessionNumber: 2, mondaiNumber: 2,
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
        id: `jlpt_n4_p${packNumber}_q5`, questionNumber: 5, sessionNumber: 2, mondaiNumber: 2,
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
        id: `jlpt_n4_p${packNumber}_q6`, questionNumber: 6, sessionNumber: 2, mondaiNumber: 3,
        mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{生活|せいかつ}{案内|あんない}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_1',
        prompt: 'なぜ{夜|よる}のうちにゴミを{出|だ}してはいけませんか。',
        options: ['1: カラスがゴミを{散|ち}らかしてしまうから', '2: {火曜日|かようび}と{金曜日|きんようび}だけ{回収|かいしゅう}するから', '3: ペットボトルを{洗|あら}わないといけないから', '4: {朝|あさ}{八|はち}{時|じ}{前|まえ}に{車|くるま}が{通|とお}るから'],
        correctAnswer: '1: カラスがゴミを{散|ち}らかしてしまうから',
        explanation: '{本文|ほんぶん}に「{夜|よる}のうちに{出|だ}すと、カラスがゴミを{散|ち}らかしてしまいます」と{明記|めいき}されています。',
        explanationId: 'Dalam paragraf [1], membuang sampah malam hari dilarang karena burung gagak (karasu) akan mengacak-acak sampah.'
      },
      {
        id: `jlpt_n4_p${packNumber}_q7`, questionNumber: 7, sessionNumber: 2, mondaiNumber: 3,
        mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{生活|せいかつ}{案内|あんない}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n4_pas_1',
        prompt: 'ペットボトルを{出|だ}すとき、{何|なに}をしなければなりませんか。',
        options: ['1: キャップとラベルをとって、{中|なか}を{水|みず}で{洗|あら}う', '2: {火曜日|かようび}の{朝|あさ}{八|はち}{時|じ}までに{出|だ}す', '3: もえるゴミと{一緒|いっしょ}の{袋|ふくろ}に{入|い}れる', '4: {水|みず}で{洗|あら}わずにそのまま{出|だ}す'],
        correctAnswer: '1: キャップとラベルをとって、{中|なか}を{水|みず}で{洗|あら}う',
        explanation: '「キャップとラベルをとって、{中|なか}を{水|みず}で{洗|あら}ってから{水曜日|すいようび}に{出|だ}してください」と{書|か}いてあります。',
        explanationId: 'Paragraf [2] mewajibkan melepas tutup dan label botol plastik lalu mencuci bagian dalamnya dengan air sebelum dibuang pada hari Rabu.'
      },
      {
        id: `jlpt_n4_p${packNumber}_q8`, questionNumber: 8, sessionNumber: 3, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：ポイント{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Poin Utama', mondaiTitleEn: 'Mondai 1: Key Point Listening',
        sectionCategory: 'listening', itemType: 'chokai_audio',
        audioSpeakers: 'アルバイトの{店長|てんちょう}と{店員|てんいん}', audioDurationSec: 25,
        audioScriptJp: '{店長|てんちょう}：すみません、{明日|あした}のシフトですが、{佐藤|さとう}さんが{風邪|かぜ}で{休|やす}むことになりました。{山田|やまだ}さん、{午前中|ごぜんちゅう}から{入|い}れますか。{山田|やまだ}：すみません、{午前|ごぜん}は{大学|だいがく}の{授業|じゅぎょう}があって…。{午後|ごご}{二|に}{時|じ}からなら{大丈夫|だいじょうぶ}です。{店長|てんちょう}：わかりました。じゃあ、それでお{願|ねが}いします。',
        prompt: '{山田|やまだ}さんは{明日|あした}、{何|なん}{時|じ}からアルバイトに{入|はい}りますか。',
        options: ['1: {午後|ごご}{二|に}{時|じ}から', '2: {午前中|ごぜんちゅう}から', '3: {風邪|かぜ}のため{休|やす}み', '4: {大学|だいがく}の{授業|じゅぎょう}の{前|まえ}'],
        correctAnswer: '1: {午後|ごご}{二|に}{時|じ}から',
        explanation: '{山田|やまだ}さんは{午前中|ごぜんちゅう}{授業|じゅぎょう}があるため「{午後|ごご}{二|に}{時|じ}からなら{大丈夫|だいじょうぶ}です」と{答|こた}え、{店長|てんちょう}が{了承|りょうしょう}しました。',
        explanationId: 'Yamada memiliki kelas pagi sehingga baru bisa masuk kerja paruh waktu mulai pukul 2 siang ({午後|ごご}{二|に}{時|じ}).'
      }
    ];
  }

  if (tier === 'n3') {
    return [
      {
        id: `jlpt_n3_p${packNumber}_q1`, questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji', mondaiTitleEn: 'Mondai 1: Kanji Reading',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: '{新|あたら}しいシステムへの 【{切|き}り{替|か}え】 が{無事|ぶじ}に{完了|かんりょう}した。',
        options: ['1: きりかえ', '2: せつりかえ', '3: きりかわり', '4: せつかえ'],
        correctAnswer: '1: きりかえ',
        explanation: '「{切|き}り{替|か}える」の{名詞|めいし}{形|がた}「{切|き}り{替|か}え」は「きりかえ」と{読|よ}みます。',
        explanationId: 'Nomina 【{切|き}り{替|か}え】 dibaca "kirikae" (peralihan / pergantian sistem).'
      },
      {
        id: `jlpt_n3_p${packNumber}_q2`, questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
        mondaiTitleJp: '{問題|もんだい}2：{言|い}い{換|か}え{類義|るいぎ}', mondaiTitleId: 'Mondai 2: Sinonim & Parafrase', mondaiTitleEn: 'Mondai 2: Paraphrase',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: '{会議|かいぎ}の{時間|じかん}が 【{変更|へんこう}】 になったので、{連絡|れんらく}してください。',
        options: ['1: {変|か}わった', '2: {決|き}まった', '3: {中止|ちゅうし}になった', '4: {延|の}びた'],
        correctAnswer: '1: {変|か}わった',
        explanation: '「{変更|へんこう}になる」は「{変|か}わる（berubah）」とほぼ{同|おな}じ{意味|いみ}です。',
        explanationId: 'Kata 【{変更|へんこう}】 (henkou - perubahan) bersinonim erat dengan 【{変|か}わった】 (berubah).'
      },
      {
        id: `jlpt_n3_p${packNumber}_q3`, questionNumber: 3, sessionNumber: 2, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{文法|ぶんぽう}{判断|はんだん}（{対比|たいひ}・{逆接|ぎゃくせつ}）', mondaiTitleId: 'Mondai 1: Tata Bahasa N3', mondaiTitleEn: 'Mondai 1: N3 Grammar',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: '{兄|あに}はいつも{計画|けいかく}{的|てき}に{貯金|ちょきん}している（　　）、{弟|おとうと}はすぐにお{金|かね}を{使|つか}ってしまう。',
        options: ['1: のに{対|たい}して', '2: にしたがって', '3: にくらべて', '4: ばかりか'],
        correctAnswer: '1: のに{対|たい}して',
        explanation: '{二|に}{者|しゃ}{間|かん}の{対照|たいしょう}{的|てき}な{性格|せいかく}や{行動|こうどう}を{述|の}べるため「〜のに{対|たい}して（sedangkan/berbeda dengan）」を{使|つか}います。',
        explanationId: 'Pola 【〜のに{対|たい}して】 (no ni taishite) digunakan untuk mengontraskan dua hal yang bertolak belakang.'
      },
      {
        id: `jlpt_n3_p${packNumber}_q4`, questionNumber: 4, sessionNumber: 2, mondaiNumber: 2,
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
        id: `jlpt_n3_p${packNumber}_q5`, questionNumber: 5, sessionNumber: 2, mondaiNumber: 3,
        mondaiTitleJp: '{問題|もんだい}3：{読解|どっかい}（{評論|ひょうろん}{文|ぶん}）', mondaiTitleId: 'Mondai 3: Pemahaman Bacaan (Dokkai)', mondaiTitleEn: 'Mondai 3: Reading Comprehension',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n3_pas_1',
        prompt: '{午後|ごご}{八|はち}{時|じ}{以降|いこう}の{業務|ぎょうむ}{連絡|れんらく}を{禁止|きんし}した{結果|けっか}、どのような{効果|こうか}があったと{報告|ほうこく}されているか。',
        options: ['1: {勤務|きんむ}{時間|じかん}{内|ない}の{集中|しゅうちゅう}{力|りょく}が{高|たか}まり、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}した', '2: {社員|しゃいん}の{残業|ざんぎょう}{手当|てあて}が{大幅|おおはば}に{増加|ぞうか}した', '3: {急|いそ}ぎの{案件|あんけん}に{全|まった}く{対応|たいおう}できなくなった', '4: スマートフォンの{支給|しきゅう}{台数|だいすう}が{減少|げんしょう}した'],
        correctAnswer: '1: {勤務|きんむ}{時間|じかん}{内|ない}の{集中|しゅうちゅう}{力|りょく}が{高|たか}まり、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}した',
        explanation: '{第|だい}2{段落|だんらく}の{最後|さいご}に「{勤務|きんむ}{時間|じかん}{内|ない}の{集中|しゅうちゅう}{力|りょく}が{高|たか}まり、{業務|ぎょうむ}{効率|こうりつ}が{向上|こうじょう}したという{報告|ほうこく}が{多|おお}い」とあります。',
        explanationId: 'Paragraf [2] melaporkan bahwa pelarangan pesan kerja setelah jam 8 malam justru meningkatkan konsentrasi di jam kerja dan efisiensi operasional.'
      },
      {
        id: `jlpt_n3_p${packNumber}_q6`, questionNumber: 6, sessionNumber: 3, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{概要|がいよう}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Pemahaman Garis Besar', mondaiTitleEn: 'Mondai 1: Listening Gist',
        sectionCategory: 'listening', itemType: 'chokai_audio',
        audioSpeakers: 'ラジオ{番組|ばんぐみ}のキャスター', audioDurationSec: 28,
        audioScriptJp: 'キャスター：{最近|さいきん}、{若者|わかもの}の{間|ま}で「{昭和|しょうわ}レトロ」と{呼|よ}ばれる{昔|むかし}ながらの{喫茶店|きっさてん}や{雑貨|ざっか}が{人気|にんき}を{集|あつ}めています。デジタル{化|か}が{進|すす}む{一方|いっぽう}で、{手触|てざわ}りのある{温|あたた}かみや{落|お}ち{着|つ}いた{空間|くうかん}に{新鮮|しんせん}さを{感|かん}じる{人|ひと}が{増|ふ}えているようです。{質問|しつもん}：この{話|はなし}のテーマは{何|なに}ですか。',
        prompt: 'この{話|はなし}の{最|もっと}も{中心|ちゅうしん}{的|てき}なテーマは{何|なに}ですか。',
        options: ['1: {若者|わかもの}の{間|ま}で{昔|むかし}の{文化|ぶんか}が{再|さい}{評価|ひょうか}されている{理由|りゆう}', '2: {若者|わかもの}がスマートフォンを{使|つか}わなくなった{原因|げんいん}', '3: {喫茶店|きっさてん}の{経営|けいえい}が{難|むずか}しくなっている{現状|げんじょう}', '4: {最新|さいしん}のデジタル{機器|きき}の{販売|はんばい}{動向|どうこう}'],
        correctAnswer: '1: {若者|わかもの}の{間|ま}で{昔|むかし}の{文化|ぶんか}が{再|さい}{評価|ひょうか}されている{理由|りゆう}',
        explanation: '「{昭和|しょうわ}レトロが{人気|にんき}の{理由|りゆう}＝{手触|てざわ}りの{温|あたた}かみや{落|お}ち{着|つ}いた{空間|くうかん}に{新鮮|しんせん}さを{感|かん}じるから」を{説明|せつめい}しています。',
        explanationId: 'Siaran tersebut membahas alasan mengapa budaya retro era Showa kembali diminati kalangan anak muda.'
      }
    ];
  }

  if (tier === 'n2') {
    return [
      {
        id: `jlpt_n2_p${packNumber}_q1`, questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Cara Baca Kanji Bisnis', mondaiTitleEn: 'Mondai 1: Kanji Reading',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: 'プロジェクトの{現状|げんじょう}を{正確|せいかく}に 【{把握|はあく}】 する{必要|ひつよう}がある。',
        options: ['1: はあく', '2: はかく', '3: ばあく', '4: はけん'],
        correctAnswer: '1: はあく',
        explanation: '「{把握|はあく}」の{正|ただ}しい{読|よ}み{方|かた}は「はあく」です。',
        explanationId: 'Kanji 【{把握|はあく}】 dibaca "haaku" (memahami secara menyeluruh).'
      },
      {
        id: `jlpt_n2_p${packNumber}_q2`, questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
        mondaiTitleJp: '{問題|もんだい}2：{文脈|ぶんみゃく}{規定|きてい}', mondaiTitleId: 'Mondai 2: Kosakata Konteks Formal', mondaiTitleEn: 'Mondai 2: Contextual Vocab',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: '{不公平|ふこうへい}な{待遇|たいぐう}を （　　） するために、{新|あら}たな{給与|きゅうよ}{規定|きてい}が{制定|せいてい}された。',
        options: ['1: {是正|ぜせい}', '2: {是認|ぜにん}', '3: {妥協|だきょう}', '4: {凌駕|りょうが}'],
        correctAnswer: '1: {是正|ぜせい}',
        explanation: '{不都合|ふつごう}や{誤|あやま}りを{正|ただ}しく{改|あらた}めることは「{是正|ぜせい}」です。',
        explanationId: 'Kata yang tepat untuk mengoreksi ketidakadilan adalah 【{是正|ぜせい}】 (zesei - meremediasi/memperbaiki).'
      },
      {
        id: `jlpt_n2_p${packNumber}_q3`, questionNumber: 3, sessionNumber: 1, mondaiNumber: 3,
        mondaiTitleJp: '{問題|もんだい}3：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 3: Tata Bahasa Lanjut N2', mondaiTitleEn: 'Mondai 3: N2 Grammar',
        sectionCategory: 'language_knowledge', itemType: 'mcq',
        prompt: '{彼|かれ}が{成功|せいこう}したのは、{長年|ながねん}の{地道|じみち}な{努力|どりょく}の{賜物|たまもの} （　　）。',
        options: ['1: にほかならない', '2: に{過|す}ぎない', '3: に{限|かぎ}らない', '4: を{余儀|よぎ}なくされる'],
        correctAnswer: '1: にほかならない',
        explanation: '「〜にほかならない」は「まさに〜である（tidak lain adalah）」と{強|つよ}く{断定|だんてい}する{表現|ひょうげん}です。',
        explanationId: 'Pola N2 【〜にほかならない】 bermakna penegasan mutlak "tidak lain adalah buah usaha".'
      },
      {
        id: `jlpt_n2_p${packNumber}_q4`, questionNumber: 4, sessionNumber: 1, mondaiNumber: 4,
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
        id: `jlpt_n2_p${packNumber}_q5`, questionNumber: 5, sessionNumber: 1, mondaiNumber: 5,
        mondaiTitleJp: '{問題|もんだい}5：{読解|どっかい}（{論説|ろんせつ}{文|ぶん}）', mondaiTitleId: 'Mondai 5: Pemahaman Bacaan Editorial', mondaiTitleEn: 'Mondai 5: Editorial Reading',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n2_pas_1',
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
        id: `jlpt_n2_p${packNumber}_q6`, questionNumber: 6, sessionNumber: 1, mondaiNumber: 6,
        mondaiTitleJp: '{問題|もんだい}6：{統合|とうごう}{理解|りかい}（A・B{比較|ひかく}{読解|どっかい}）', mondaiTitleId: 'Mondai 6: Membaca Komparatif (Teks A & B)', mondaiTitleEn: 'Mondai 6: Comparative Dual-Text',
        sectionCategory: 'reading', itemType: 'mcq', passageId: 'n2_pas_2',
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
        id: `jlpt_n2_p${packNumber}_q7`, questionNumber: 7, sessionNumber: 2, mondaiNumber: 1,
        mondaiTitleJp: '{問題|もんだい}1：{発話|はつわ}{表現|ひょうげん}・{総合|そうごう}{理解|りかい}（{聴解|ちょうかい}）', mondaiTitleId: 'Mondai 1: Chokai Negosiasi Bisnis', mondaiTitleEn: 'Mondai 1: Business Listening',
        sectionCategory: 'listening', itemType: 'chokai_audio',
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
      }
    ];
  }

  // JLPT N1
  return [
    {
      id: `jlpt_n1_p${packNumber}_q1`, questionNumber: 1, sessionNumber: 1, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{漢字|かんじ}{読|よ}み', mondaiTitleId: 'Mondai 1: Kanji Tingkat Lanjut N1', mondaiTitleEn: 'Mondai 1: N1 Kanji Reading',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{両者|りょうしゃ}の{見解|けんかい}には{埋|う}めがたい 【{乖離|かいり}】 が{見|み}られる。',
      options: ['1: かいり', '2: きり', '3: じょうり', '4: ひり'],
      correctAnswer: '1: かいり',
      explanation: '「{乖離|かいり}」は「かいり」と{読|よ}み、{食|く}い{違|ちが}うこと・かけ{離|はな}れることを{意味|いみ}します。',
      explanationId: 'Kanji N1 【{乖離|かいり}】 dibaca "kairi" (divergensi / kesenjangan pandangan yang lebar).'
    },
    {
      id: `jlpt_n1_p${packNumber}_q2`, questionNumber: 2, sessionNumber: 1, mondaiNumber: 2,
      mondaiTitleJp: '{問題|もんだい}2：{文法|ぶんぽう}{形式|けいしき}の{判断|はんだん}', mondaiTitleId: 'Mondai 2: Tata Bahasa Sastra & Akademik N1', mondaiTitleEn: 'Mondai 2: N1 Grammar',
      sectionCategory: 'language_knowledge', itemType: 'mcq',
      prompt: '{長年|ながねん}の{研究|けんきゅう}の{成果|せいか}がこの{一|いち}{冊|さつ}に{集約|しゅうやく}されていると{言|い}っても （　　）。',
      options: ['1: {過言|かごん}ではない', '2: {禁|きん}じ{得|え}ない', '3: やむを{得|え}ない', '4: {余儀|よぎ}なくされる'],
      correctAnswer: '1: {過言|かごん}ではない',
      explanation: '「〜と{言|い}っても{過言|かごん}ではない」は「〜と{言|い}っても{言|い}い{過|す}ぎではない（tidak berlebihan jika dikatakan...）」を{表|あらわ}すN1{重要|じゅうよう}{表現|ひょうげん}です。',
      explanationId: 'Ungkapan idiomatik N1 【{過言|かごん}ではない】 (kagon de wa nai) berarti "tidak berlebihan untuk dikatakan".'
    },
    {
      id: `jlpt_n1_p${packNumber}_q3`, questionNumber: 3, sessionNumber: 1, mondaiNumber: 3,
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
      id: `jlpt_n1_p${packNumber}_q4`, questionNumber: 4, sessionNumber: 1, mondaiNumber: 4,
      mondaiTitleJp: '{問題|もんだい}4：{読解|どっかい}（{主張|しゅちょう}{理解|りかい}）', mondaiTitleId: 'Mondai 4: Membaca Kritis Filosofis', mondaiTitleEn: 'Mondai 4: Critical Essay Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n1_pas_1',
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
      id: `jlpt_n1_p${packNumber}_q5`, questionNumber: 5, sessionNumber: 1, mondaiNumber: 5,
      mondaiTitleJp: '{問題|もんだい}5：{統合|とうごう}{理解|りかい}（A・B{比較|ひかく}{読解|どっかい}）', mondaiTitleId: 'Mondai 5: Membaca Komparatif N1 (A & B)', mondaiTitleEn: 'Mondai 5: Comparative Reading',
      sectionCategory: 'reading', itemType: 'mcq', passageId: 'n1_pas_2',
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
      id: `jlpt_n1_p${packNumber}_q6`, questionNumber: 6, sessionNumber: 2, mondaiNumber: 1,
      mondaiTitleJp: '{問題|もんだい}1：{統合|とうごう}{理解|りかい}（{聴解|ちょうかい}・{複数|ふくすう}{話者|わしゃ}）', mondaiTitleId: 'Mondai 1: Chokai Diskusi Kritis', mondaiTitleEn: 'Mondai 1: Multi-Speaker Listening',
      sectionCategory: 'listening', itemType: 'chokai_audio',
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
    }
  ];
}

export function getJLPTMockPackage(levelCode: string, packNumber: number = 1): JLPTFullExamPackage {
  const norm = levelCode.toLowerCase();
  let tier: JLPTLevelTier = 'n5';
  if (norm.includes('n1')) tier = 'n1';
  else if (norm.includes('n2')) tier = 'n2';
  else if (norm.includes('n3')) tier = 'n3';
  else if (norm.includes('n4')) tier = 'n4';

  const spec = JLPT_LEVEL_SPECS[tier];
  const passagesMap: Record<JLPTLevelTier, JLPTPassageItem[]> = {
    n5: N5_PASSAGES,
    n4: N4_PASSAGES,
    n3: N3_PASSAGES,
    n2: N2_PASSAGES,
    n1: N1_PASSAGES
  };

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
    passages: passagesMap[tier],
    questions: buildTierQuestions(tier, packNumber)
  };
}

/**
 * Evaluates a completed JLPT mock exam using the official 180-point scaled score
 * and strict 19-point (or 38/120 for N4/N5) sectional cutoff safeguard.
 */
export function evaluateJLPTSubmissionLocally(
  pkg: JLPTFullExamPackage,
  answers: Record<number, string>,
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
    const userAns = answers[q.questionNumber] || '';
    const strippedUser = stripFurigana(userAns);
    const strippedCorrect = stripFurigana(String(q.correctAnswer));
    const normUser = strippedUser.replace(/^[0-9]+[\:\.\s]+/, '').trim();
    const normCorrect = strippedCorrect.replace(/^[0-9]+[\:\.\s]+/, '').trim();
    const isCorrect = Boolean(userAns) && (strippedUser === strippedCorrect || normUser === normCorrect);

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
    // N4 & N5: Combined Language Knowledge & Reading (0-120, cutoff 38), Listening (0-60, cutoff 19)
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
    // N1, N2, N3: 3 sections x 60 pts, strict 19/60 cutoff each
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
