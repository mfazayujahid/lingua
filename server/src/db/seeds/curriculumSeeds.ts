// Comprehensive Standard-Aligned International Curriculum Seeds
// Strictly adheres to:
// - JLPT N5 to N1 official test specifications (Japan Foundation / JEES)
// - IELTS Academic & General Training specifications (Cambridge / British Council)

export interface SeedPillar {
  id: string;
  levelId: string;
  code: string;
  title: string;
  maxScore: number;
}

export interface SeedUnit {
  id: string;
  skillPillarId: string;
  title: string;
  description: string;
  orderIndex: number;
}

export interface SeedLesson {
  id: string;
  unitId: string;
  title: string;
  lessonType: string;
  estimatedMinutes: number;
  orderIndex: number;
}

export interface SeedExerciseItem {
  id: string;
  lessonId: string;
  itemType: string;
  prompt: string;
  passageText?: string;
  audioUrl?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const CURRICULUM_PILLARS: SeedPillar[] = [
  {
    "id": "sp_ia_read",
    "levelId": "lvl_ielts_acad",
    "code": "reading",
    "title": "Academic Reading Comprehension",
    "maxScore": 9
  },
  {
    "id": "sp_ia_write",
    "levelId": "lvl_ielts_acad",
    "code": "writing",
    "title": "Academic Writing Studio",
    "maxScore": 9
  },
  {
    "id": "sp_ia_listen",
    "levelId": "lvl_ielts_acad",
    "code": "listening",
    "title": "Academic Listening Comprehension",
    "maxScore": 9
  },
  {
    "id": "sp_ig_read",
    "levelId": "lvl_ielts_gen",
    "code": "reading",
    "title": "General Training Reading Comprehension",
    "maxScore": 9
  },
  {
    "id": "sp_ig_write",
    "levelId": "lvl_ielts_gen",
    "code": "writing",
    "title": "General Practical Correspondence",
    "maxScore": 9
  },
  {
    "id": "sp_ig_listen",
    "levelId": "lvl_ielts_gen",
    "code": "listening",
    "title": "General Workplace & Social Listening",
    "maxScore": 9
  },
  {
    "id": "sp_n5_vocab",
    "levelId": "lvl_jlpt_n5",
    "code": "kanji_vocab",
    "title": "Language Knowledge: Kanji & Vocabulary",
    "maxScore": 120
  },
  {
    "id": "sp_n5_gram",
    "levelId": "lvl_jlpt_n5",
    "code": "grammar",
    "title": "Language Knowledge: Grammar & Reading",
    "maxScore": 120
  },
  {
    "id": "sp_n5_listen",
    "levelId": "lvl_jlpt_n5",
    "code": "listening",
    "title": "Listening Comprehension",
    "maxScore": 60
  },
  {
    "id": "sp_n4_vocab",
    "levelId": "lvl_jlpt_n4",
    "code": "kanji_vocab",
    "title": "Language Knowledge: Kanji & Vocabulary",
    "maxScore": 120
  },
  {
    "id": "sp_n4_gram",
    "levelId": "lvl_jlpt_n4",
    "code": "grammar",
    "title": "Language Knowledge: Grammar & Reading",
    "maxScore": 120
  },
  {
    "id": "sp_n4_listen",
    "levelId": "lvl_jlpt_n4",
    "code": "listening",
    "title": "Listening Comprehension",
    "maxScore": 60
  },
  {
    "id": "sp_n3_vocab",
    "levelId": "lvl_jlpt_n3",
    "code": "kanji_vocab",
    "title": "Language Knowledge: Kanji & Vocabulary",
    "maxScore": 60
  },
  {
    "id": "sp_n3_gram",
    "levelId": "lvl_jlpt_n3",
    "code": "grammar",
    "title": "Language Knowledge: Grammar & Reading",
    "maxScore": 60
  },
  {
    "id": "sp_n3_listen",
    "levelId": "lvl_jlpt_n3",
    "code": "listening",
    "title": "Listening Comprehension",
    "maxScore": 60
  },
  {
    "id": "sp_n2_vocab",
    "levelId": "lvl_jlpt_n2",
    "code": "kanji_vocab",
    "title": "Language Knowledge: Kanji & Vocabulary",
    "maxScore": 60
  },
  {
    "id": "sp_n2_gram",
    "levelId": "lvl_jlpt_n2",
    "code": "grammar",
    "title": "Language Knowledge: Grammar & Reading",
    "maxScore": 60
  },
  {
    "id": "sp_n2_listen",
    "levelId": "lvl_jlpt_n2",
    "code": "listening",
    "title": "Listening Comprehension",
    "maxScore": 60
  },
  {
    "id": "sp_n1_vocab",
    "levelId": "lvl_jlpt_n1",
    "code": "kanji_vocab",
    "title": "Language Knowledge: Kanji & Vocabulary",
    "maxScore": 60
  },
  {
    "id": "sp_n1_gram",
    "levelId": "lvl_jlpt_n1",
    "code": "grammar",
    "title": "Language Knowledge: Grammar & Reading",
    "maxScore": 60
  },
  {
    "id": "sp_n1_listen",
    "levelId": "lvl_jlpt_n1",
    "code": "listening",
    "title": "Listening Comprehension",
    "maxScore": 60
  }
];

export const CURRICULUM_UNITS: SeedUnit[] = [
  {
    "id": "u_ia_read_1",
    "skillPillarId": "sp_ia_read",
    "title": "Unit 1: Section 1 - Cognitive Neuroscience & Language Architecture",
    "description": "Academic prose analysis focusing on executive function, inhibitory control, and neurological adaptability.",
    "orderIndex": 1
  },
  {
    "id": "u_ia_read_2",
    "skillPillarId": "sp_ia_read",
    "title": "Unit 2: Section 2 - Climate Architecture & Urban Heat Islands",
    "description": "Technical reading on passive cooling strategies, urban microclimate engineering, and albedo coefficients.",
    "orderIndex": 2
  },
  {
    "id": "u_ia_read_3",
    "skillPillarId": "sp_ia_read",
    "title": "Unit 3: Section 3 - Epistemology & Historical Archaeology",
    "description": "Complex discursive prose on Saussurean structuralism, linguistic determinism, and archaeological evidence.",
    "orderIndex": 3
  },
  {
    "id": "u_ia_write_1",
    "skillPillarId": "sp_ia_write",
    "title": "Unit 1: Task 1 - Academic Data Synthesis",
    "description": "Comparative report writing for renewable energy matrix, process flowcharts, and multi-variable data charts.",
    "orderIndex": 1
  },
  {
    "id": "u_ia_write_2",
    "skillPillarId": "sp_ia_write",
    "title": "Unit 2: Task 2 - Discursive Argumentative Essay",
    "description": "Rigorous 250-word argumentation on artificial intelligence autonomy, ethics, and university pedagogy.",
    "orderIndex": 2
  },
  {
    "id": "u_ia_listen_1",
    "skillPillarId": "sp_ia_listen",
    "title": "Unit 1: Section 1 - Campus Research Facility Registration",
    "description": "Accurate form completion, schedule reservation, and safety certification dialogues.",
    "orderIndex": 1
  },
  {
    "id": "u_ia_listen_2",
    "skillPillarId": "sp_ia_listen",
    "title": "Unit 2: Section 4 - Marine Engineering Biomimicry Lecture",
    "description": "Academic lecture comprehension tracking hydrodynamic structures and biomimetic hull design.",
    "orderIndex": 2
  },
  {
    "id": "u_ig_read_1",
    "skillPillarId": "sp_ig_read",
    "title": "Unit 1: Section 1 - Workplace Ergonomics & Safety Protocols",
    "description": "Practical information retrieval from occupational health standards and tenancy agreements.",
    "orderIndex": 1
  },
  {
    "id": "u_ig_read_2",
    "skillPillarId": "sp_ig_read",
    "title": "Unit 2: Section 2 - HR Grievance Procedures & Parental Leave",
    "description": "Workplace survival reading on formal employment dispute escalation and statutory leave entitlements.",
    "orderIndex": 2
  },
  {
    "id": "u_ig_read_3",
    "skillPillarId": "sp_ig_read",
    "title": "Unit 3: Section 3 - The Industrial Restoration of Navigable Canals",
    "description": "Extended general prose tracing the historical infrastructure, decline, and recreational revival of inland waterways.",
    "orderIndex": 3
  },
  {
    "id": "u_ig_write_1",
    "skillPillarId": "sp_ig_write",
    "title": "Unit 1: Task 1 - Formal & Semi-Formal Correspondence",
    "description": "Tone calibration, formal redress requests, and structural requirements for customer advocacy letters.",
    "orderIndex": 1
  },
  {
    "id": "u_ig_write_2",
    "skillPillarId": "sp_ig_write",
    "title": "Unit 2: Task 2 - General Social Issues Essay",
    "description": "Structured persuasive essay on urban public transit subsidies versus congestion charging schemes.",
    "orderIndex": 2
  },
  {
    "id": "u_ig_listen_1",
    "skillPillarId": "sp_ig_listen",
    "title": "Unit 1: Section 1 - Community Sports Center Membership",
    "description": "Practical everyday dialogue: membership tier rates, locker fees, and class schedules.",
    "orderIndex": 1
  },
  {
    "id": "u_n5_vocab_1",
    "skillPillarId": "sp_n5_vocab",
    "title": "Unit 1: Foundation Kana & Radical Strokes ({仮名|かめい}と{部首|ぶしゅ})",
    "description": "Hitsujun stroke order, kana calligraphy vectors, and foundational radicals for {日|にち}, {本|ほん}, {人|じん}.",
    "orderIndex": 1
  },
  {
    "id": "u_n5_gram_1",
    "skillPillarId": "sp_n5_gram",
    "title": "Unit 1: Copula & Demonstrative Expressions (これ・それ・あれ・です)",
    "description": "Polite assertions (です/ではありません), demonstratives (これ/それ/あれ), and topic particle は.",
    "orderIndex": 1
  },
  {
    "id": "u_n5_gram_2",
    "skillPillarId": "sp_n5_gram",
    "title": "Unit 2: Case Particles & Verb Predicates ({格|かく}{助詞|じょし}と{動詞|どうし}{述語|じゅつご})",
    "description": "Transitive actions with を, destinations with へ/に, action locations with で, and temporal limits から/まで.",
    "orderIndex": 2
  },
  {
    "id": "u_n5_gram_3",
    "skillPillarId": "sp_n5_gram",
    "title": "Unit 3: Adjectives & Requests ({形容詞|けいようし}と〜てください)",
    "description": "Past & negative conjugations of い/な adjectives and polite requests with 〜てください.",
    "orderIndex": 3
  },
  {
    "id": "u_n5_read_1",
    "skillPillarId": "sp_n5_gram",
    "title": "Unit 4: Authentic Life Notices & Bulletins ({生活|せいかつ}{通知|つうち}・{掲示|けいじ})",
    "description": "Short notices for campus tea parties, library hours, and community Japanese language classes.",
    "orderIndex": 4
  },
  {
    "id": "u_n5_listen_1",
    "skillPillarId": "sp_n5_listen",
    "title": "Unit 1: Task-Based Daily Dialogues ({課題|かだい}{理解|りかい}・{生活|せいかつ}{会話|かいわ})",
    "description": "Extracting essential times, locations, and actions in conversational Japanese.",
    "orderIndex": 1
  },
  {
    "id": "u_n5_exam_1",
    "skillPillarId": "sp_n5_gram",
    "title": "Unit 5: Official Star Reordering & Syntax Verification ({語順|ごじゅん}スター{総合|そうごう}{実戦|じっせん}{演習|えんしゅう})",
    "description": "JLPT N5 syntax validation puzzles isolating critical grammar connectors at the star position.",
    "orderIndex": 5
  },
  {
    "id": "u_n4_gram_1",
    "skillPillarId": "sp_n4_gram",
    "title": "Unit 1: Potential Verbs ({可能|かのう}{動詞|どうし}: {書|か}ける・{話|はな}せる)",
    "description": "Morphological transformation from dictionary verbs into potential form and particle shift (を → が).",
    "orderIndex": 1
  },
  {
    "id": "u_n4_gram_2",
    "skillPillarId": "sp_n4_gram",
    "title": "Unit 2: Benefactives of Giving & Receiving ({授受|じゅじゅ}{動詞|どうし}: てあげる・てもらう・てくれる)",
    "description": "Direction of social favors and relational deference in everyday interactions.",
    "orderIndex": 2
  },
  {
    "id": "u_n4_vocab_1",
    "skillPillarId": "sp_n4_vocab",
    "title": "Unit 1: Essential Society Kanji ({会社|かいしゃ}・{言葉|ことば}・{食事|しょくじ})",
    "description": "Stroke order and daily compound collocations for {会社|かいしゃ}, {計画|けいかく}, {言葉|ことば}, {飲食|いんしょく}.",
    "orderIndex": 1
  },
  {
    "id": "u_n4_read_1",
    "skillPillarId": "sp_n4_gram",
    "title": "Unit 3: Daily Life Information Retrieval ({生活|せいかつ}{情報|じょうほう}{読解|どっかい})",
    "description": "Extracting rules from residential garbage sorting schedules and dental clinic holiday notices.",
    "orderIndex": 3
  },
  {
    "id": "u_n4_listen_1",
    "skillPillarId": "sp_n4_listen",
    "title": "Unit 1: Workplace Action Instructions ({職場|しょくば}の{指示|しじ}と{準備|じゅんび})",
    "description": "Sequential task comprehension, meeting room preparation, and priority sequencing.",
    "orderIndex": 1
  },
  {
    "id": "u_n4_exam_1",
    "skillPillarId": "sp_n4_gram",
    "title": "Unit 4: Official N4 Syntax & Star Practice Exam (N4{総合|そうごう}{実戦|じっせん}{演習|えんしゅう})",
    "description": "Comprehensive compound sentence ordering and condition clause verification.",
    "orderIndex": 4
  },
  {
    "id": "u_n3_gram_1",
    "skillPillarId": "sp_n3_gram",
    "title": "Unit 1: Contrast Patterns ({対比|たいひ}{表現|ひょうげん}: に{対|たい}して vs {反面|はんめん} vs に{比|くら}べて)",
    "description": "Nuanced distinctions between objective comparison (に{対|たい}して) and dual-sided traits ({反面|はんめん}).",
    "orderIndex": 1
  },
  {
    "id": "u_n3_gram_2",
    "skillPillarId": "sp_n3_gram",
    "title": "Unit 2: Conjectural Modality & Causal Relations (わけがない・に{違|ちが}いない・せいで)",
    "description": "Logical certainty, impossibility, and subjective causation.",
    "orderIndex": 2
  },
  {
    "id": "u_n3_vocab_1",
    "skillPillarId": "sp_n3_vocab",
    "title": "Unit 1: Intermediate Kanji Compounds ({政策|せいさく}・{契約|けいやく}・{改善|かいぜん})",
    "description": "Stroke structure and abstract societal vocabulary for {政策|せいさく}, {契約|けいやく}, {改善|かいぜん}, {傾向|けいこう}.",
    "orderIndex": 1
  },
  {
    "id": "u_n3_read_1",
    "skillPillarId": "sp_n3_gram",
    "title": "Unit 3: Work Reform Editorial & Autonomy ({論説|ろんせつ}・ワークライフバランス)",
    "description": "Expository text examining flextime systems, telework boundaries, and employee self-regulation.",
    "orderIndex": 3
  },
  {
    "id": "u_n3_listen_1",
    "skillPillarId": "sp_n3_listen",
    "title": "Unit 1: Multi-Speaker Campaign Dialogue ({会議|かいぎ}と{合意|ごうい}{形成|けいせい})",
    "description": "Tracking conflicting viewpoints, compromise solutions, and final promotional deadlines.",
    "orderIndex": 1
  },
  {
    "id": "u_n3_exam_1",
    "skillPillarId": "sp_n3_gram",
    "title": "Unit 4: Official N3 Intermediate Syntax Exam (N3{語順|ごじゅん}・{文法|ぶんぽう}{検証|けんしょう}{演習|えんしゅう})",
    "description": "Authentic N3 star drills evaluating discourse transitions and evaluative particles.",
    "orderIndex": 4
  },
  {
    "id": "u_n2_gram_1",
    "skillPillarId": "sp_n2_gram",
    "title": "Unit 1: High Modality (にほかならない・{余儀|よぎ}なくされる)",
    "description": "Definitive assertion (にほかならない) and forced passive actions ({余儀|よぎ}なくされる).",
    "orderIndex": 1
  },
  {
    "id": "u_n2_gram_2",
    "skillPillarId": "sp_n2_gram",
    "title": "Unit 2: Discourse Prepositions (を{契機|けいき}に・に{基|もと}づいて・をめぐって)",
    "description": "Connecting organizational catalysts, statutory bases, and widespread public debates.",
    "orderIndex": 2
  },
  {
    "id": "u_n2_vocab_1",
    "skillPillarId": "sp_n2_vocab",
    "title": "Unit 1: Business & Analytical Kanji ({把握|はあく}・{契約|けいやく}・{概況|がいきょう})",
    "description": "Complex analytical stroke paths and professional idioms for {把握|はあく}, {概況|がいきょう}, {遵守|じゅんしゅ}.",
    "orderIndex": 1
  },
  {
    "id": "u_n2_read_1",
    "skillPillarId": "sp_n2_gram",
    "title": "Unit 3: Tacit Knowledge & Remote Management ({暗黙|あんもく}{知|ち}と{組織|そしき}{論説|ろんせつ})",
    "description": "High-level business editorial analyzing Polanyi's tacit knowledge transfer during remote work.",
    "orderIndex": 3
  },
  {
    "id": "u_n2_listen_1",
    "skillPillarId": "sp_n2_listen",
    "title": "Unit 1: Enterprise System Modernization Strategy ({基幹|きかん}システム{刷新|さっしん}{会議|かいぎ})",
    "description": "Executive dialogue tracking legacy infrastructure deprecation risks and cloud migration milestones.",
    "orderIndex": 1
  },
  {
    "id": "u_n2_exam_1",
    "skillPillarId": "sp_n2_gram",
    "title": "Unit 4: Official N2 Business & Academic Syntax Exam (N2{総合|そうごう}{実戦|じっせん}{演習|えんしゅう})",
    "description": "Advanced sentence construction assessing complex subordinate clause embeddings.",
    "orderIndex": 4
  },
  {
    "id": "u_n1_gram_1",
    "skillPillarId": "sp_n1_gram",
    "title": "Unit 1: Extreme Registers ({極|きわ}まりない・{皮切|かわき}りに・んばかりに)",
    "description": "Classical and high-literary nuances expressing insurmountable extremes and dramatic inaugurations.",
    "orderIndex": 1
  },
  {
    "id": "u_n1_gram_2",
    "skillPillarId": "sp_n1_gram",
    "title": "Unit 2: Normative Restraint & Philosophical Modality (を{禁|きん}じ{得|え}ない・であれ・と{相|あい}まって)",
    "description": "Uncontrollable emotional overflow (を{禁|きん}じ{得|え}ない) and universal conditionality (であれ).",
    "orderIndex": 2
  },
  {
    "id": "u_n1_vocab_1",
    "skillPillarId": "sp_n1_vocab",
    "title": "Unit 1: Advanced Nuance Kanji ({示唆|しさ}・{緻密|ちみつ}・{脆弱|ぜいじゃく})",
    "description": "Stroke dynamics for sophisticated scholarly kanji: {示唆|しさ}, {緻密|ちみつ}, {脆弱|ぜいじゃく}, {俯瞰|ふかん}.",
    "orderIndex": 1
  },
  {
    "id": "u_n1_read_1",
    "skillPillarId": "sp_n1_gram",
    "title": "Unit 3: Philosophy of Language & Epistemology ({言語|げんご}{決定|けってい}{論|ろん}と{記号|きごう}{論|ろん})",
    "description": "Rigorous scholarly critique evaluating the Sapir-Whorf hypothesis against contemporary cognitive science.",
    "orderIndex": 3
  },
  {
    "id": "u_n1_listen_1",
    "skillPillarId": "sp_n1_listen",
    "title": "Unit 1: AI Ethics & Epistemic Agency Symposium ({自律|じりつ}{的|てき}{意思|いし}{決定|けってい}と{認識|にんしき}{的|てき}{主体性|しゅたいせい})",
    "description": "Unscripted keynote debate analyzing moral responsibility in autonomous agent networks.",
    "orderIndex": 1
  },
  {
    "id": "u_n1_exam_1",
    "skillPillarId": "sp_n1_gram",
    "title": "Unit 4: Official N1 Mastery Syntax Exam (N1{最高峰|さいこうほう}{語順|ごじゅん}{総合|そうごう}{演習|えんしゅう})",
    "description": "Supreme-level sentence structuring demanding mastery of historical and formal Japanese syntax.",
    "orderIndex": 4
  }
];

export const CURRICULUM_LESSONS: SeedLesson[] = [
  {
    "id": "les_ia_read_1",
    "unitId": "u_ia_read_1",
    "title": "Passage 1: Cognitive Architecture & Executive Function",
    "lessonType": "reading_drill",
    "estimatedMinutes": 25,
    "orderIndex": 1
  },
  {
    "id": "les_ia_read_2",
    "unitId": "u_ia_read_2",
    "title": "Passage 2: Passive Cooling & Urban Microclimates",
    "lessonType": "reading_drill",
    "estimatedMinutes": 25,
    "orderIndex": 2
  },
  {
    "id": "les_ia_read_3",
    "unitId": "u_ia_read_3",
    "title": "Passage 3: Epistemology & Archaeological Typology",
    "lessonType": "reading_drill",
    "estimatedMinutes": 30,
    "orderIndex": 3
  },
  {
    "id": "les_ia_write_1",
    "unitId": "u_ia_write_1",
    "title": "Task 1: Renewable Energy Matrix Report",
    "lessonType": "writing_task",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_ia_write_2",
    "unitId": "u_ia_write_2",
    "title": "Task 2: AI Autonomy in Higher Education Essay",
    "lessonType": "writing_task",
    "estimatedMinutes": 40,
    "orderIndex": 2
  },
  {
    "id": "les_ia_listen_1",
    "unitId": "u_ia_listen_1",
    "title": "Section 1: Laboratory Equipment Booking Dialogue",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 15,
    "orderIndex": 1
  },
  {
    "id": "les_ia_listen_2",
    "unitId": "u_ia_listen_2",
    "title": "Section 4: Marine Engineering Biomimicry Lecture",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 20,
    "orderIndex": 2
  },
  {
    "id": "les_ig_read_1",
    "unitId": "u_ig_read_1",
    "title": "Section 1: Ergonomics Protocol & HVAC Emergency Notice",
    "lessonType": "reading_drill",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_ig_read_2",
    "unitId": "u_ig_read_2",
    "title": "Section 2: Employee Grievance Procedure & Parental Leave",
    "lessonType": "reading_drill",
    "estimatedMinutes": 20,
    "orderIndex": 2
  },
  {
    "id": "les_ig_read_3",
    "unitId": "u_ig_read_3",
    "title": "Section 3: The Industrial History of Navigable Canals",
    "lessonType": "reading_drill",
    "estimatedMinutes": 25,
    "orderIndex": 3
  },
  {
    "id": "les_ig_write_1",
    "unitId": "u_ig_write_1",
    "title": "Task 1: Formal Appliance Complaint & Redress Letter",
    "lessonType": "writing_task",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_ig_write_2",
    "unitId": "u_ig_write_2",
    "title": "Task 2: Public Transit Subsidies Discursive Essay",
    "lessonType": "writing_task",
    "estimatedMinutes": 40,
    "orderIndex": 2
  },
  {
    "id": "les_ig_listen_1",
    "unitId": "u_ig_listen_1",
    "title": "Section 1: Sports Center Membership & Timetable Dialogue",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 15,
    "orderIndex": 1
  },
  {
    "id": "kana_a_h",
    "unitId": "u_n5_vocab_1",
    "title": "Kana Literacy: Hiragana & Katakana (92 Characters)",
    "lessonType": "kanji_writing",
    "estimatedMinutes": 15,
    "orderIndex": 0
  },
  {
    "id": "les_n5_vocab_1",
    "unitId": "u_n5_vocab_1",
    "title": "Kana & Kanji Foundation: {日|にち}・{本|ほん}・{人|じん} (Vector Stroke Practice)",
    "lessonType": "kanji_writing",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "kanji_n5_01_nichi",
    "unitId": "u_n5_vocab_1",
    "title": "Foundational Daily Kanji ({日|にち}, {本|ほん}, {人|じん}, etc.)",
    "lessonType": "kanji_writing",
    "estimatedMinutes": 15,
    "orderIndex": 2
  },
  {
    "id": "les_n5_gram_1",
    "unitId": "u_n5_gram_1",
    "title": "Grammar Drill 1: Copula & Demonstratives (これ・それ・あれ・です)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 15,
    "orderIndex": 1
  },
  {
    "id": "les_n5_gram_2",
    "unitId": "u_n5_gram_2",
    "title": "Grammar Drill 2: Case Particles & Verb Predicates (を・に・で・へ・から)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 20,
    "orderIndex": 2
  },
  {
    "id": "les_n5_gram_3",
    "unitId": "u_n5_gram_3",
    "title": "Grammar Drill 3: Adjectives & Polite Requests (〜てください・〜てもいい)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 20,
    "orderIndex": 3
  },
  {
    "id": "les_n5_read_1",
    "unitId": "u_n5_read_1",
    "title": "Reading Drill: Campus Tea Party & Library Schedule Notices",
    "lessonType": "reading_drill",
    "estimatedMinutes": 15,
    "orderIndex": 1
  },
  {
    "id": "les_n5_listen_1",
    "unitId": "u_n5_listen_1",
    "title": "Listening Drill: Movie Meetup & Station Appointment Dialogue",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 15,
    "orderIndex": 1
  },
  {
    "id": "les_n5_exam_star",
    "unitId": "u_n5_exam_1",
    "title": "N5 Star Exam: Syntax Reordering & Case Particle Master",
    "lessonType": "practice_exam",
    "estimatedMinutes": 25,
    "orderIndex": 1
  },
  {
    "id": "les_n4_gram_1",
    "unitId": "u_n4_gram_1",
    "title": "Grammar Drill 1: Potential Verbs ({書|か}ける・{話|はな}せる・{泳|およ}げる)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_n4_gram_2",
    "unitId": "u_n4_gram_2",
    "title": "Grammar Drill 2: Benefactives (〜てあげる・〜てもらう・〜てくれる)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 20,
    "orderIndex": 2
  },
  {
    "id": "les_n4_vocab_1",
    "unitId": "u_n4_vocab_1",
    "title": "Kanji Writing: {会|かい}・{社|しゃ}・{言|げん} (Stroke Practice)",
    "lessonType": "kanji_writing",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_n4_read_1",
    "unitId": "u_n4_read_1",
    "title": "Reading Drill: Residential Garbage Rules & Clinic Hours",
    "lessonType": "reading_drill",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_n4_listen_1",
    "unitId": "u_n4_listen_1",
    "title": "Listening Drill: Office Presentation Preparation Tasks",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_n4_exam_star",
    "unitId": "u_n4_exam_1",
    "title": "N4 Star Exam: Complex Sentences & Conditional Connectors",
    "lessonType": "practice_exam",
    "estimatedMinutes": 30,
    "orderIndex": 1
  },
  {
    "id": "les_n3_gram_1",
    "unitId": "u_n3_gram_1",
    "title": "Grammar Drill 1: Contrast Markers (に{対|たい}して vs {反面|はんめん} vs に{比|くら}べて)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 25,
    "orderIndex": 1
  },
  {
    "id": "les_n3_gram_2",
    "unitId": "u_n3_gram_2",
    "title": "Grammar Drill 2: Conjectural Modality (わけがない・に{違|ちが}いない・せいで)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 25,
    "orderIndex": 2
  },
  {
    "id": "les_n3_vocab_1",
    "unitId": "u_n3_vocab_1",
    "title": "Kanji Writing: {対|たい}・{面|めん}・{政|せい} (Stroke Practice)",
    "lessonType": "kanji_writing",
    "estimatedMinutes": 25,
    "orderIndex": 1
  },
  {
    "id": "les_n3_read_1",
    "unitId": "u_n3_read_1",
    "title": "Reading Drill: Flextime Reform & Worker Autonomy Editorial",
    "lessonType": "reading_drill",
    "estimatedMinutes": 25,
    "orderIndex": 1
  },
  {
    "id": "les_n3_listen_1",
    "unitId": "u_n3_listen_1",
    "title": "Listening Drill: Marketing Campaign Deadline Negotiation",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 20,
    "orderIndex": 1
  },
  {
    "id": "les_n3_exam_star",
    "unitId": "u_n3_exam_1",
    "title": "N3 Star Exam: Intermediate Discourse & Sentence Synthesis",
    "lessonType": "practice_exam",
    "estimatedMinutes": 30,
    "orderIndex": 1
  },
  {
    "id": "les_n2_gram_1",
    "unitId": "u_n2_gram_1",
    "title": "Grammar Drill 1: High Modality (にほかならない・{余儀|よぎ}なくされる)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 30,
    "orderIndex": 1
  },
  {
    "id": "les_n2_gram_2",
    "unitId": "u_n2_gram_2",
    "title": "Grammar Drill 2: Discourse Prepositions (を{契機|けいき}に・に{基|もと}づいて・をめぐって)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 30,
    "orderIndex": 2
  },
  {
    "id": "les_n2_vocab_1",
    "unitId": "u_n2_vocab_1",
    "title": "Kanji Writing: {把|は}・{握|あく}・{契|けい} (Stroke Practice)",
    "lessonType": "kanji_writing",
    "estimatedMinutes": 25,
    "orderIndex": 1
  },
  {
    "id": "les_n2_read_1",
    "unitId": "u_n2_read_1",
    "title": "Reading Drill: Tacit Knowledge Transfer in Remote Organizations",
    "lessonType": "reading_drill",
    "estimatedMinutes": 30,
    "orderIndex": 1
  },
  {
    "id": "les_n2_listen_1",
    "unitId": "u_n2_listen_1",
    "title": "Listening Drill: Enterprise Cloud Modernization Strategy",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 25,
    "orderIndex": 1
  },
  {
    "id": "les_n2_exam_star",
    "unitId": "u_n2_exam_1",
    "title": "N2 Star Exam: Business Sentence Composition & Clause Embedding",
    "lessonType": "practice_exam",
    "estimatedMinutes": 35,
    "orderIndex": 1
  },
  {
    "id": "les_n1_gram_1",
    "unitId": "u_n1_gram_1",
    "title": "Grammar Drill 1: Extreme Registers ({極|きわ}まりない・{皮切|かわき}りに・んばかりに)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 35,
    "orderIndex": 1
  },
  {
    "id": "les_n1_gram_2",
    "unitId": "u_n1_gram_2",
    "title": "Grammar Drill 2: Normative Restraint (を{禁|きん}じ{得|え}ない・であれ・と{相|あい}まって)",
    "lessonType": "grammar_lesson",
    "estimatedMinutes": 35,
    "orderIndex": 2
  },
  {
    "id": "les_n1_vocab_1",
    "unitId": "u_n1_vocab_1",
    "title": "Kanji Writing: {示|し}・{唆|さ}・{緻|ち} (Stroke Practice)",
    "lessonType": "kanji_writing",
    "estimatedMinutes": 30,
    "orderIndex": 1
  },
  {
    "id": "les_n1_read_1",
    "unitId": "u_n1_read_1",
    "title": "Reading Drill: Linguistic Determinism & Structural Semiotics",
    "lessonType": "reading_drill",
    "estimatedMinutes": 35,
    "orderIndex": 1
  },
  {
    "id": "les_n1_listen_1",
    "unitId": "u_n1_listen_1",
    "title": "Listening Drill: AI Ethics & Epistemic Agency Symposium",
    "lessonType": "listening_comprehension",
    "estimatedMinutes": 30,
    "orderIndex": 1
  },
  {
    "id": "les_n1_exam_star",
    "unitId": "u_n1_exam_1",
    "title": "N1 Star Exam: Supreme Literary & Syntactic Reordering",
    "lessonType": "practice_exam",
    "estimatedMinutes": 40,
    "orderIndex": 1
  }
];

export const CURRICULUM_EXERCISE_ITEMS: SeedExerciseItem[] = [
  {
    "id": "item_ia_listen_4",
    "lessonId": "les_ia_listen_2",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO TRANSCRIPT: Academic Lecture - Biomimetics in Naval Engineering]\nProfessor: Today we examine how the dermal denticles of fast-swimming pelagic sharks inspired drag-reduction riblets on commercial ship hulls. Microscopic grooving channels turbulent vortices, preventing flow separation along the hydrodynamic boundary layer and reducing frictional resistance by up to eight percent.",
    "prompt": "According to the lecture, by what maximum percentage can biomimetic riblet surface textures reduce frictional drag?",
    "options": [
      "Up to eight percent (8%)",
      "Approximately fifteen percent (15%)",
      "Exactly two percent (2%)",
      "Over twenty-five percent (25%)"
    ],
    "correctAnswer": "Up to eight percent (8%)",
    "explanation": "The professor specifies: \"...reducing frictional resistance by up to eight percent.\""
  },
  {
    "id": "item_ia_listen_5",
    "lessonId": "les_ia_listen_2",
    "itemType": "sentence_completion",
    "passageText": "[AUDIO TRANSCRIPT: Academic Lecture - Biomimetics in Naval Engineering]\nProfessor: Today we examine how the dermal denticles of fast-swimming pelagic sharks inspired drag-reduction riblets on commercial ship hulls. Microscopic grooving channels turbulent vortices, preventing flow separation along the hydrodynamic boundary layer and reducing frictional resistance by up to eight percent.",
    "prompt": "What biological feature inspired the drag-reduction riblet micro-grooves?",
    "options": [
      "Dermal denticles of pelagic sharks",
      "Pectoral fins of humpback whales",
      "Nacre architecture of molluscs",
      "Hydrophobic lotus leaves"
    ],
    "correctAnswer": "Dermal denticles of pelagic sharks",
    "explanation": "The lecture begins: \"dermal denticles of fast-swimming pelagic sharks inspired drag-reduction riblets\"."
  },
  {
    "id": "item_ig_read_5",
    "lessonId": "les_ig_read_3",
    "itemType": "multiple_choice",
    "passageText": "The Renaissance of the Inland Waterways Network\n\nConstructed during the dawn of the Industrial Revolution to transport coal, pottery, and iron between manufacturing hubs, Britain's narrow canal networks fell into steep obsolescence following the expansion of national railway lines in the mid-nineteenth century. Abandoned lock systems deteriorated rapidly until volunteer preservation trusts mobilized in the 1960s. Today, over two thousand miles of navigable inland waterways have been fully restored, functioning as thriving linear ecological reserves and popular recreational cruising destinations.",
    "prompt": "What technological development initially precipitated the obsolescence of narrow commercial canals in the mid-19th century?",
    "options": [
      "The expansion of national railway networks",
      "The introduction of motorized diesel barges",
      "Severe nationwide coal shortages",
      "The privatization of inland toll locks"
    ],
    "correctAnswer": "The expansion of national railway networks",
    "explanation": "The text notes: \"...narrow canal networks fell into steep obsolescence following the expansion of national railway lines in the mid-nineteenth century.\""
  },
  {
    "id": "item_ig_read_6",
    "lessonId": "les_ig_read_3",
    "itemType": "true_false_not_given",
    "passageText": "The Renaissance of the Inland Waterways Network\n\nConstructed during the dawn of the Industrial Revolution to transport coal, pottery, and iron between manufacturing hubs, Britain's narrow canal networks fell into steep obsolescence following the expansion of national railway lines in the mid-nineteenth century. Abandoned lock systems deteriorated rapidly until volunteer preservation trusts mobilized in the 1960s. Today, over two thousand miles of navigable inland waterways have been fully restored, functioning as thriving linear ecological reserves and popular recreational cruising destinations.",
    "prompt": "Do the following statement agree with the text?\n\n\"Today, more than two thousand miles of restored canals serve as recreational waterways and ecological corridors.\"",
    "options": [
      "TRUE",
      "FALSE",
      "NOT GIVEN"
    ],
    "correctAnswer": "TRUE",
    "explanation": "The passage explicitly concludes: \"Today, over two thousand miles of navigable inland waterways have been fully restored, functioning as thriving linear ecological reserves and popular recreational cruising destinations.\""
  },
  {
    "id": "item_n3_g2_1",
    "lessonId": "les_n3_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to fill in the blank:\n\n「{彼|かれ}のように{真面目|まじめ}な{学生|がくせい}が{無断|むだん}でテストを{休|やす}む（　）。{絶対|ぜったい}に{何|なに}か{事故|じこ}があったはずだ。」\n(\"There is no way that an earnest student like him would skip a test without permission. There must have been an accident.\")",
    "options": [
      "わけがない",
      "はずがないとは{言|い}えない",
      "に{決|き}まっている",
      "どころではない"
    ],
    "correctAnswer": "わけがない",
    "explanation": "〜わけがない (wake ga nai) indicates absolute logical impossibility based on strong reasoning (\"there is no reason/way that...\")."
  },
  {
    "id": "item_n3_g2_2",
    "lessonId": "les_n3_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to indicate strong conviction:\n\n「{窓|まど}の{外|そと}が{急|きゅう}に{暗|くら}くなってきた。{午後|ごご}は{大雨|おおあめ}になる（　）。」\n(\"The sky outside has suddenly grown dark. It is bound to rain heavily this afternoon.\")",
    "options": [
      "に{違|ちが}いない",
      "にすぎない",
      "わけではない",
      "どころではない"
    ],
    "correctAnswer": "に{違|ちが}いない",
    "explanation": "〜に{違|ちが}いない (ni chigainai) expresses strong, unmistakable subjective conviction (\"it must definitely be...\")."
  },
  {
    "id": "item_n3_l1_1",
    "lessonId": "les_n3_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO SCRIPT: マーケティング{会議|かいぎ} - Campaign Schedule Negotiations]\n{部長|ぶちょう}：{来月|らいげつ}の{新|しん}{商品|しょうひん}プロモーションだけど、デザインチームからのポスター{納品|のうひん}が{2日|ふつか}{遅|おく}れるそうだ。\n{担当|たんとう}{者|しゃ}：そうしますと、{印刷|いんさつ}{会社|かいしゃ}へのデータ{入|にゅう}{稿|こう}が{金曜日|きんようび}にずれ{込|こ}みますね。Webサイトの{公開|こうかい}{日|び}も{延期|えんき}しますか。\n{部長|ぶちょう}：いや、Webサイトの{告知|こくち}は{予定|よてい}{通|どお}り{来週|らいしゅう}{月曜日|げつようび}の{午前|ごぜん}10{時|じ}にスタートする。ポスターの{店頭|てんとう}{配布|はいふ}だけを{3日|みっか}{遅|おく}らせよう。\n{担当|たんとう}{者|しゃ}：{承知|しょうち}しました。{直|ただ}ちにWeb{制作|せいさく}チームと{各|かく}{店舗|てんぽ}に{連絡|れんらく}します。",
    "prompt": "What will be delayed according to the manager? ({部長|ぶちょう}は{何|なに}を{遅|おく}らせると{言|い}っていますか。)",
    "options": [
      "The in-store distribution of promotional posters (ポスターの{店頭|てんとう}{配布|はいふ})",
      "The launch of the promotional website (Webサイトの{公開|こうかい})",
      "The new product release date ({新|しん}{商品|しょうひん}の{発売|はつばい}{日|び})",
      "The internal design meeting (デザインチームの{会議|かいぎ})"
    ],
    "correctAnswer": "The in-store distribution of promotional posters (ポスターの{店頭|てんとう}{配布|はいふ})",
    "explanation": "The department manager explicitly states: 「Webサイトの{告知|こくち}は{予定|よてい}{通|どお}り...スタートする。ポスターの{店頭|てんとう}{配布|はいふ}だけを{3日|みっか}{遅|おく}らせよう。」"
  },
  {
    "id": "item_n2_g2_1",
    "lessonId": "les_n2_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to fill in the blank:\n\n「{昨年|さくねん}{発生|はっせい}した{大|だい}{規模|きぼ}{停電|ていでん}（　）、{電力|でんりょく}{網|もう}の{耐震|たいしん}{補強|ほきょう}と{分散|ぶんさん}{型|がた}{蓄電池|ちくでんち}の{導入|どうにゅう}が{進|すす}められている。」\n(\"Taking last year's major blackout as a catalyst/turning point, earthquake reinforcement of the power grid and adoption of distributed batteries are progressing.\")",
    "options": [
      "を{契機|けいき}に",
      "をよそに",
      "を{皮切|かわき}りに",
      "を{経|へ}て"
    ],
    "correctAnswer": "を{契機|けいき}に",
    "explanation": "〜を{契機|けいき}に（して） (o keiki ni) indicates that a major past incident serves as an opportunity or catalyst for significant policy changes or new actions."
  },
  {
    "id": "item_n2_g2_2",
    "lessonId": "les_n2_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to indicate adherence to principles or criteria:\n\n「{最新|さいしん}の{気象|きしょう}{予測|よそく}データ（　）、{避難|ひなん}{指示|しじ}の{発令|はつれい}{基準|きじゅん}が{見直|みなお}された。」\n(\"Based on the latest meteorological forecast data, evacuation order issuance criteria were revised.\")",
    "options": [
      "に{基|もと}づいて",
      "に{反|はん}して",
      "を{通|つう}じて",
      "をめぐって"
    ],
    "correctAnswer": "に{基|もと}づいて",
    "explanation": "〜に{基|もと}づいて (ni motozuite) means \"based upon / in accordance with\", using data, laws, or principles as a foundation."
  },
  {
    "id": "item_n2_l1_1",
    "lessonId": "les_n2_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO SCRIPT: {基幹|きかん}システム{刷新|さっしん}{役員|やくいん}{会|かい} - Cloud Migration Strategy]\n{役員|やくいん}A：オンプレミスで{運用|うんよう}してきた{現行|げんこう}のERPシステムですが、{保守|ほしゅ}{期限|きげん}が{来年|らいねん}{末|まつ}に{迫|せま}っています。{全面|ぜんめん}{的|てき}なクラウド{移行|いこう}を{進|すす}めるにあたり、{最大|さいだい}のボトルネックは{何|なに}でしょうか。\n{技術|ぎじゅつ}{担当|たんとう}{役員|やくいん}：{現行|げんこう}データベースの{独自|どくじ}カスタマイズが{多岐|たき}にわたる{点|てん}です。{移行|いこう}{時|じ}のデータ{不|ふ}{整合|せいごう}リスクを{最小|さいしょう}{化|か}するため、{一括|いっかつ}カットオーバーではなく、{顧客|こきゃく}{管理|かんり}とサプライチェーン{管理|かんり}の2フェーズに{分割|ぶんかつ}して{段階|だんかい}{移行|いこう}することを{推奨|すいしょう}します。\n{役員|やくいん}A：なるほど。{業務|ぎょうむ}{停止|ていし}リスクを{避|さ}けるためにも、その{段階|だんかい}{的|てき}{移行|いこう}{案|あん}で{進|すす}めましょう。",
    "prompt": "What strategy did the technical director recommend to minimize transition risks?",
    "options": [
      "A two-phase phased migration dividing CRM and SCM ({顧客|こきゃく}{管理|かんり}とサプライチェーンの2フェーズ{段階|だんかい}{移行|いこう})",
      "A total single-day complete cutover during the year-end holidays ({年末|ねんまつ}の{一括|いっかつ}{全面|ぜんめん}カットオーバー)",
      "Extending the on-premises legacy hardware maintenance contract (オンプレミス{保守|ほしゅ}{期限|きげん}の{再|さい}{延長|えんちょう})",
      "Completely abandoning relational database customization (リレーショナルDBカスタマイズの{完全|かんぜん}{破棄|はき})"
    ],
    "correctAnswer": "A two-phase phased migration dividing CRM and SCM ({顧客|こきゃく}{管理|かんり}とサプライチェーンの2フェーズ{段階|だんかい}{移行|いこう})",
    "explanation": "The technical executive states: 「{一括|いっかつ}カットオーバーではなく、{顧客|こきゃく}{管理|かんり}とサプライチェーン{管理|かんり}の2フェーズに{分割|ぶんかつ}して{段階|だんかい}{移行|いこう}することを{推奨|すいしょう}します」."
  },
  {
    "id": "item_n1_g2_1",
    "lessonId": "les_n1_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to fill in the blank:\n\n「{長年|ながねん}{愛|あい}された{歴史|れきし}{的|てき}{建造|けんぞう}{物|ぶつ}が{取|と}り{壊|こわ}されるニュースを{聞|き}き、{深|ふか}い{悲哀|ひあい}と{喪失|そうしつ}{感|かん}（　）。」\n(\"Hearing the news that the historically cherished architecture was to be demolished, I could not help but feel profound sorrow and loss.\")",
    "options": [
      "を{禁|きん}じ{得|え}ない",
      "にたえない",
      "{極|きわ}まりない",
      "にほかならない"
    ],
    "correctAnswer": "を{禁|きん}じ{得|え}ない",
    "explanation": "〜を{禁|きん}じ{得|え}ない (o kinji enai) expresses uncontrollable emotional reaction (\"cannot suppress/forbid the feeling of...\"), typically pairing with nouns like {怒|いか}り, {悲哀|ひあい}, {同情|どうじょう}."
  },
  {
    "id": "item_n1_g2_2",
    "lessonId": "les_n1_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate formal condition marker:\n\n「いかに{過酷|かこく}な{条件|じょうけん}（　）、{引|ひ}き{受|う}けた{任務|にんむ}は{全|まっと}うしなければならない。」\n(\"However severe the conditions may be, the accepted mission must be accomplished completely.\")",
    "options": [
      "であれ",
      "にあれ",
      "ともあれ",
      "とはいえ"
    ],
    "correctAnswer": "であれ",
    "explanation": "〜であれ (de are) is a high formal literary expression signifying \"regardless of whether / no matter how... it is\"."
  },
  {
    "id": "item_n1_l1_1",
    "lessonId": "les_n1_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO SCRIPT: AI{倫理|りんり}シンポジウム{基調|きちょう}{討論|とうろん} - Algorithmic Agency Debate]\n{司会|しかい}{者|しゃ}：{自律|じりつ}{型|がた}AIエージェントが{金融|きんゆう}{取引|とりひき}や{自動|じどう}{運転|うんてん}において{不可逆|ふきゃがく}{的|てき}な{損害|そんがい}を{生|しょう}じさせた{場合|ばあい}、その{認識|にんしき}{論|ろん}{的|てき}{責任|せきにん}はどこに{帰属|きぞく}するのでしょうか。\n{登壇|とうだん}{者|しゃ}：{問題|もんだい}の{本質|ほんしつ}は「{説明|せつめい}{可能|かのう}{性|せい}のブラックボックス{化|か}」にあります。どれほど{高度|こうど}なディープラーニングモデルであっても、{判断|はんだん}プロセスの{因果|いんが}{的|てき}{系譜|けいふ}を{人間|にんげん}が{遡及|そきゅう}{検証|けんしょう}できない{限|かぎ}り、{法的|ほうてき}{主体|しゅたい}としての{免責|めんせき}は{認|みと}められず、{配備|はいび}した{開発|かいはつ}{者|しゃ}および{運用|うんよう}{組織|そしき}が{厳格|げんかく}な{無過失責任|むかしつせきにん}を{負|お}うべきです。",
    "prompt": "What conclusion did the speaker express regarding liability when an autonomous AI causes irreversible damage?",
    "options": [
      "The developer and operating organization must bear strict liability unless causal accountability is verifiable ({因果|いんが}{関係|かんけい}の{遡及|そきゅう}{検証|けんしょう}が{不能|ふのう}な{限|かぎ}り{組織|そしき}が{無過失責任|むかしつせきにん}を{負|お}うべき)",
      "The algorithm itself should be recognized as an independent legal person (AIアルゴリズム{自身|じしん}を{独立|どくりつ}した{法的|ほうてき}{主体|しゅたい}として{認定|にんてい}すべき)",
      "All algorithmic financial trading must be banned by international treaty (すべてのアルゴリズム{金融|きんゆう}{取引|とりひき}を{国際|こくさい}{条約|じょうやく}で{禁止|きんし}すべき)",
      "Users who deployed the software assume all contractual risk (ソフトウェアを{購入|こうにゅう}したエンドユーザーが{全|ぜん}{責任|せきにん}を{負|お}うべき)"
    ],
    "correctAnswer": "The developer and operating organization must bear strict liability unless causal accountability is verifiable ({因果|いんが}{関係|かんけい}の{遡及|そきゅう}{検証|けんしょう}が{不能|ふのう}な{限|かぎ}り{組織|そしき}が{無過失責任|むかしつせきにん}を{負|お}うべき)",
    "explanation": "The speaker concludes: 「{判断|はんだん}プロセスの{因果|いんが}{的|てき}{系譜|けいふ}を{人間|にんげん}が{遡及|そきゅう}{検証|けんしょう}できない{限|かぎ}り...{配備|はいび}した{開発|かいはつ}{者|しゃ}および{運用|うんよう}{組織|そしき}が{厳格|げんかく}な{無過失責任|むかしつせきにん}を{負|お}うべきです」."
  },
  {
    "id": "item_ia_read_1",
    "lessonId": "les_ia_read_1",
    "itemType": "matching_headings",
    "passageText": "The Cognitive Architecture of Bilingualism: Executive Function, Inhibitory Control, and Late-Age Neuroplasticity\n\nParagraph A: Over the past four decades, cognitive psycholinguistics has undergone a profound paradigm shift regarding the neural consequences of multi-language acquisition. Early twentieth-century pedagogical literature routinely warned that bilingualism in young children induced \"mental fatigue\" and \"linguistic confusion.\" Modern neuroimaging has thoroughly dismantled this deficit model. Current fMRI and event-related potential investigations demonstrate that navigating multiple lexical and syntactic inventories actively fortifies the brain's dorsal anterior cingulate cortex and bilateral frontoparietal control networks.\n\nParagraph B: The operational core of this cognitive fortification lies in inhibitory control—the conscious suppression of prepotent mental representations. When a bilingual individual communicates, both language systems remain perpetually activated. Even during monolingual interaction, the non-target vocabulary competes for phonological and semantic selection. Consequently, the brain must continuously deploy executive attentional filters to attenuate interference from competing lemmas. This perpetual cognitive mediation functions akin to resistance training for neural circuitry.\n\nParagraph C: The longitudinal consequences of this sustained neuro-computational exertion become strikingly apparent in geriatric populations. Epidemiological cohorts followed across European and North American clinics indicate that bilingual older adults manifest clinical symptoms of neurodegenerative dementias—including Alzheimer's pathology—approximately 4.5 years later than demographically matched monolingual peers, despite displaying comparable or greater neuropathological plaque burden on post-mortem histological examination. Bilingualism provides a cognitive buffer, delaying cognitive decline through structural resilience.",
    "prompt": "Choose the correct heading for Paragraph A from the list of headings below.",
    "options": [
      "i. The operational mechanics of lexical suppression",
      "ii. Epidemiological delays in degenerative onset",
      "iii. A historical reversal: From deficit theory to structural advantage",
      "iv. Neural degeneration and post-mortem histological anomalies"
    ],
    "correctAnswer": "iii. A historical reversal: From deficit theory to structural advantage",
    "explanation": "Paragraph A outlines the paradigm shift from early 20th-century \"mental fatigue/deficit models\" to modern neuroimaging evidence showing cognitive fortification."
  },
  {
    "id": "item_ia_read_2",
    "lessonId": "les_ia_read_1",
    "itemType": "true_false_not_given",
    "passageText": "The Cognitive Architecture of Bilingualism: Executive Function, Inhibitory Control, and Late-Age Neuroplasticity\n\nParagraph A: Over the past four decades, cognitive psycholinguistics has undergone a profound paradigm shift regarding the neural consequences of multi-language acquisition. Early twentieth-century pedagogical literature routinely warned that bilingualism in young children induced \"mental fatigue\" and \"linguistic confusion.\" Modern neuroimaging has thoroughly dismantled this deficit model. Current fMRI and event-related potential investigations demonstrate that navigating multiple lexical and syntactic inventories actively fortifies the brain's dorsal anterior cingulate cortex and bilateral frontoparietal control networks.\n\nParagraph B: The operational core of this cognitive fortification lies in inhibitory control—the conscious suppression of prepotent mental representations. When a bilingual individual communicates, both language systems remain perpetually activated. Even during monolingual interaction, the non-target vocabulary competes for phonological and semantic selection. Consequently, the brain must continuously deploy executive attentional filters to attenuate interference from competing lemmas. This perpetual cognitive mediation functions akin to resistance training for neural circuitry.\n\nParagraph C: The longitudinal consequences of this sustained neuro-computational exertion become strikingly apparent in geriatric populations. Epidemiological cohorts followed across European and North American clinics indicate that bilingual older adults manifest clinical symptoms of neurodegenerative dementias—including Alzheimer's pathology—approximately 4.5 years later than demographically matched monolingual peers, despite displaying comparable or greater neuropathological plaque burden on post-mortem histological examination. Bilingualism provides a cognitive buffer, delaying cognitive decline through structural resilience.",
    "prompt": "Do the following statement agree with the information given in the text?\n\n\"When a bilingual speaker communicates in one language, lexical items from their secondary language are completely deactivated by the auditory cortex.\"",
    "options": [
      "TRUE",
      "FALSE",
      "NOT GIVEN"
    ],
    "correctAnswer": "FALSE",
    "explanation": "Paragraph B explicitly states: \"When a bilingual individual communicates, both language systems remain perpetually activated... the non-target vocabulary competes for phonological and semantic selection.\""
  },
  {
    "id": "item_ia_read_3",
    "lessonId": "les_ia_read_1",
    "itemType": "sentence_completion",
    "passageText": "The Cognitive Architecture of Bilingualism: Executive Function, Inhibitory Control, and Late-Age Neuroplasticity\n\nParagraph A: Over the past four decades, cognitive psycholinguistics has undergone a profound paradigm shift regarding the neural consequences of multi-language acquisition. Early twentieth-century pedagogical literature routinely warned that bilingualism in young children induced \"mental fatigue\" and \"linguistic confusion.\" Modern neuroimaging has thoroughly dismantled this deficit model. Current fMRI and event-related potential investigations demonstrate that navigating multiple lexical and syntactic inventories actively fortifies the brain's dorsal anterior cingulate cortex and bilateral frontoparietal control networks.\n\nParagraph B: The operational core of this cognitive fortification lies in inhibitory control—the conscious suppression of prepotent mental representations. When a bilingual individual communicates, both language systems remain perpetually activated. Even during monolingual interaction, the non-target vocabulary competes for phonological and semantic selection. Consequently, the brain must continuously deploy executive attentional filters to attenuate interference from competing lemmas. This perpetual cognitive mediation functions akin to resistance training for neural circuitry.\n\nParagraph C: The longitudinal consequences of this sustained neuro-computational exertion become strikingly apparent in geriatric populations. Epidemiological cohorts followed across European and North American clinics indicate that bilingual older adults manifest clinical symptoms of neurodegenerative dementias—including Alzheimer's pathology—approximately 4.5 years later than demographically matched monolingual peers, despite displaying comparable or greater neuropathological plaque burden on post-mortem histological examination. Bilingualism provides a cognitive buffer, delaying cognitive decline through structural resilience.",
    "prompt": "Complete the sentence with NO MORE THAN TWO WORDS from the text:\n\nBilingualism acts as a cognitive buffer that offers protection through ____________.",
    "options": [
      "structural resilience",
      "pedagogical literature",
      "phonological selection",
      "auditory cortex"
    ],
    "correctAnswer": "structural resilience",
    "explanation": "Paragraph C concludes that bilingualism offers protection against clinical symptoms through \"structural resilience\"."
  },
  {
    "id": "item_ia_read_4",
    "lessonId": "les_ia_read_2",
    "itemType": "multiple_choice",
    "passageText": "Passive Thermal Regulation and Urban Albedo Optimization in Dense Metropolises\n\nParagraph A: The urban heat island (UHI) effect represents one of the most pressing microclimatic challenges of twenty-first-century civil engineering. In high-density agglomerations characterized by dark asphalt surfaces, concrete canyons, and minimal evapotranspirative vegetation, ambient temperatures frequently exceed surrounding rural baselines by 4°C to 9°C. This thermal disparity exacerbates peak electrical grid demand, drives exponential increases in compressor-based refrigeration, and amplifies respiratory mortality during heatwaves.\n\nParagraph B: Mitigating UHI requires a systematic transition from active mechanical cooling toward passive thermodynamic design. Foremost among these interventions is the deployment of high-albedo cool roofs and retroreflective pavements. High-albedo coatings reflect up to 85% of incoming solar irradiance back into the atmosphere, preventing sensible heat absorption in structural building mass. When paired with aerodynamic ventilation corridors that channel prevailing sea breezes through street alignments, localized surface temperatures drop by up to 3.2°C within two seasons of municipal retrofitting.\n\nParagraph C: Nevertheless, urban planners must avoid simplistic monocultures of reflective surfaces. Excessively reflective vertical facades can inadvertently direct reflected solar radiation down to pedestrian eye levels, dramatically degrading Mean Radiant Temperature (MRT) for pedestrians on sidewalks. Hence, contemporary sustainable architecture demands multi-scale microclimate modelling, balancing high-albedo horizontal roofs with high-canopy deciduous foliage at the street tier.",
    "prompt": "According to Paragraph A, what is a primary consequence of the urban heat island effect in dense metropolitan areas?",
    "options": [
      "An exponential increase in compressor-based refrigeration and electrical grid demand",
      "A permanent decrease in rural agricultural yields surrounding cities",
      "The complete elimination of natural convective air currents",
      "A reduction in the durability of high-albedo roofing polymers"
    ],
    "correctAnswer": "An exponential increase in compressor-based refrigeration and electrical grid demand",
    "explanation": "Paragraph A explicitly states that the thermal disparity \"exacerbates peak electrical grid demand, drives exponential increases in compressor-based refrigeration, and amplifies respiratory mortality during heatwaves.\""
  },
  {
    "id": "item_ia_read_5",
    "lessonId": "les_ia_read_2",
    "itemType": "true_false_not_given",
    "passageText": "Passive Thermal Regulation and Urban Albedo Optimization in Dense Metropolises\n\nParagraph A: The urban heat island (UHI) effect represents one of the most pressing microclimatic challenges of twenty-first-century civil engineering. In high-density agglomerations characterized by dark asphalt surfaces, concrete canyons, and minimal evapotranspirative vegetation, ambient temperatures frequently exceed surrounding rural baselines by 4°C to 9°C. This thermal disparity exacerbates peak electrical grid demand, drives exponential increases in compressor-based refrigeration, and amplifies respiratory mortality during heatwaves.\n\nParagraph B: Mitigating UHI requires a systematic transition from active mechanical cooling toward passive thermodynamic design. Foremost among these interventions is the deployment of high-albedo cool roofs and retroreflective pavements. High-albedo coatings reflect up to 85% of incoming solar irradiance back into the atmosphere, preventing sensible heat absorption in structural building mass. When paired with aerodynamic ventilation corridors that channel prevailing sea breezes through street alignments, localized surface temperatures drop by up to 3.2°C within two seasons of municipal retrofitting.\n\nParagraph C: Nevertheless, urban planners must avoid simplistic monocultures of reflective surfaces. Excessively reflective vertical facades can inadvertently direct reflected solar radiation down to pedestrian eye levels, dramatically degrading Mean Radiant Temperature (MRT) for pedestrians on sidewalks. Hence, contemporary sustainable architecture demands multi-scale microclimate modelling, balancing high-albedo horizontal roofs with high-canopy deciduous foliage at the street tier.",
    "prompt": "Do the following statement agree with the information in Paragraph B?\n\n\"High-albedo coatings prevent building materials from storing sensible solar heat by reflecting the vast majority of incoming solar radiation.\"",
    "options": [
      "TRUE",
      "FALSE",
      "NOT GIVEN"
    ],
    "correctAnswer": "TRUE",
    "explanation": "Paragraph B explains that coatings reflect up to 85% of incoming solar irradiance, \"preventing sensible heat absorption in structural building mass.\""
  },
  {
    "id": "item_ia_read_6",
    "lessonId": "les_ia_read_2",
    "itemType": "multiple_choice",
    "passageText": "Passive Thermal Regulation and Urban Albedo Optimization in Dense Metropolises\n\nParagraph A: The urban heat island (UHI) effect represents one of the most pressing microclimatic challenges of twenty-first-century civil engineering. In high-density agglomerations characterized by dark asphalt surfaces, concrete canyons, and minimal evapotranspirative vegetation, ambient temperatures frequently exceed surrounding rural baselines by 4°C to 9°C. This thermal disparity exacerbates peak electrical grid demand, drives exponential increases in compressor-based refrigeration, and amplifies respiratory mortality during heatwaves.\n\nParagraph B: Mitigating UHI requires a systematic transition from active mechanical cooling toward passive thermodynamic design. Foremost among these interventions is the deployment of high-albedo cool roofs and retroreflective pavements. High-albedo coatings reflect up to 85% of incoming solar irradiance back into the atmosphere, preventing sensible heat absorption in structural building mass. When paired with aerodynamic ventilation corridors that channel prevailing sea breezes through street alignments, localized surface temperatures drop by up to 3.2°C within two seasons of municipal retrofitting.\n\nParagraph C: Nevertheless, urban planners must avoid simplistic monocultures of reflective surfaces. Excessively reflective vertical facades can inadvertently direct reflected solar radiation down to pedestrian eye levels, dramatically degrading Mean Radiant Temperature (MRT) for pedestrians on sidewalks. Hence, contemporary sustainable architecture demands multi-scale microclimate modelling, balancing high-albedo horizontal roofs with high-canopy deciduous foliage at the street tier.",
    "prompt": "According to Paragraph C, why must urban planners avoid installing excessively reflective materials on vertical building facades?",
    "options": [
      "They can reflect radiation downward and deteriorate pedestrian Mean Radiant Temperature",
      "They cause structural degradation of deciduous tree root systems",
      "They impede the aerodynamic circulation of sea breeze ventilation corridors",
      "They require daily chemical washing to maintain reflective efficacy"
    ],
    "correctAnswer": "They can reflect radiation downward and deteriorate pedestrian Mean Radiant Temperature",
    "explanation": "Paragraph C explicitly states: \"Excessively reflective vertical facades can inadvertently direct reflected solar radiation down to pedestrian eye levels, dramatically degrading Mean Radiant Temperature (MRT) for pedestrians.\""
  },
  {
    "id": "item_ia_read_7",
    "lessonId": "les_ia_read_3",
    "itemType": "multiple_choice",
    "passageText": "Epistemological Typology in Archaeological Stratigraphy\n\nArchaeological interpretation has historically oscillated between culture-historical taxonomies and processual quantitative models. The foundational challenge of stratigraphic excavation lies in the \"Harris Matrix\" paradigm: distinguishing depositional events from post-depositional taphonomic disturbances. When burrowing fauna (bioturbation) or cryoturbation displaces lithic artifacts across geological strata, strict vertical depth ceases to correlate linearly with chronological age. Epistemologically, the archaeologist must synthesize radiometric dating, micro-wear residue analysis, and spatial clustering to reconstruct human intentionality rather than geological coincidence.",
    "prompt": "What constitutes the primary hazard to linear chronological dating in stratigraphic excavation according to the text?",
    "options": [
      "Post-depositional taphonomic disturbances such as bioturbation and cryoturbation",
      "The inability of the Harris Matrix to model three-dimensional spatial coordinates",
      "Calibration inaccuracies inherent in all radiometric radiocarbon decay equations",
      "Human intentionality confounding lithic micro-wear wear patterns"
    ],
    "correctAnswer": "Post-depositional taphonomic disturbances such as bioturbation and cryoturbation",
    "explanation": "The text states: \"When burrowing fauna (bioturbation) or cryoturbation displaces lithic artifacts across geological strata, strict vertical depth ceases to correlate linearly with chronological age.\""
  },
  {
    "id": "item_ia_read_8",
    "lessonId": "les_ia_read_3",
    "itemType": "true_false_not_given",
    "passageText": "Epistemological Typology in Archaeological Stratigraphy\n\nArchaeological interpretation has historically oscillated between culture-historical taxonomies and processual quantitative models. The foundational challenge of stratigraphic excavation lies in the \"Harris Matrix\" paradigm: distinguishing depositional events from post-depositional taphonomic disturbances. When burrowing fauna (bioturbation) or cryoturbation displaces lithic artifacts across geological strata, strict vertical depth ceases to correlate linearly with chronological age. Epistemologically, the archaeologist must synthesize radiometric dating, micro-wear residue analysis, and spatial clustering to reconstruct human intentionality rather than geological coincidence.",
    "prompt": "Do the following statement agree with the text?\n\n\"Vertical depth alone is sufficient to establish the exact sequence of human occupation without requiring radiometric or residue verification.\"",
    "options": [
      "TRUE",
      "FALSE",
      "NOT GIVEN"
    ],
    "correctAnswer": "FALSE",
    "explanation": "The text clarifies that because taphonomic processes displace artifacts, vertical depth alone ceases to correlate linearly, requiring synthesis with radiometric dating and residue analysis."
  },
  {
    "id": "item_ia_read_9",
    "lessonId": "les_ia_read_3",
    "itemType": "sentence_completion",
    "passageText": "Epistemological Typology in Archaeological Stratigraphy\n\nArchaeological interpretation has historically oscillated between culture-historical taxonomies and processual quantitative models. The foundational challenge of stratigraphic excavation lies in the \"Harris Matrix\" paradigm: distinguishing depositional events from post-depositional taphonomic disturbances. When burrowing fauna (bioturbation) or cryoturbation displaces lithic artifacts across geological strata, strict vertical depth ceases to correlate linearly with chronological age. Epistemologically, the archaeologist must synthesize radiometric dating, micro-wear residue analysis, and spatial clustering to reconstruct human intentionality rather than geological coincidence.",
    "prompt": "Complete the sentence with NO MORE THAN TWO WORDS from the text:\n\nArchaeologists rely on micro-wear residue analysis and spatial clustering to reconstruct ____________.",
    "options": [
      "human intentionality",
      "cultural taxonomies",
      "Harris Matrix",
      "geological strata"
    ],
    "correctAnswer": "human intentionality",
    "explanation": "The concluding sentence explicitly affirms the goal is to \"reconstruct human intentionality rather than geological coincidence.\""
  },
  {
    "id": "item_ia_listen_1",
    "lessonId": "les_ia_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO TRANSCRIPT: University Central Laboratory Registration]\nReceptionist: Good morning, Advanced Research Facilities. How can I assist your team today?\nDr. Jensen: Hello, I am Dr. Jensen from the Nanomaterials Group. We need to book the Transmission Electron Microscope (TEM) on Level 3 for next Tuesday morning.\nReceptionist: Certainly, Dr. Jensen. Level 3 is restricted access. Have all researchers in your party completed the Bio-safety Level 2 induction?\nDr. Jensen: Yes, both myself and my research assistant, Mark Davies, finished the certification last Friday. Our group project code is NM-842.\nReceptionist: Perfect. The TEM is available from 09:00 to 13:00. Please note that high-resolution cryogenic cooling requires a 45-minute calibration buffer before observation begins.\nDr. Jensen: Understood. We will log in at 08:15 so the beam alignment and nitrogen stabilization are completed before our sample run at nine.",
    "prompt": "What prerequisite must Dr. Jensen's team fulfill before accessing the Level 3 Electron Microscope?",
    "options": [
      "Completion of the Bio-safety Level 2 safety induction",
      "Payment of the cryogenic cooling utility deposit",
      "Submission of an ethical peer review declaration",
      "Approval from the Department Dean by Monday noon"
    ],
    "correctAnswer": "Completion of the Bio-safety Level 2 safety induction",
    "explanation": "The receptionist explicitly inquires: \"Have all researchers in your party completed the Bio-safety Level 2 induction?\" and Dr. Jensen confirms both completed it last Friday."
  },
  {
    "id": "item_ia_listen_2",
    "lessonId": "les_ia_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO TRANSCRIPT: University Central Laboratory Registration]\nReceptionist: Good morning, Advanced Research Facilities. How can I assist your team today?\nDr. Jensen: Hello, I am Dr. Jensen from the Nanomaterials Group. We need to book the Transmission Electron Microscope (TEM) on Level 3 for next Tuesday morning.\nReceptionist: Certainly, Dr. Jensen. Level 3 is restricted access. Have all researchers in your party completed the Bio-safety Level 2 induction?\nDr. Jensen: Yes, both myself and my research assistant, Mark Davies, finished the certification last Friday. Our group project code is NM-842.\nReceptionist: Perfect. The TEM is available from 09:00 to 13:00. Please note that high-resolution cryogenic cooling requires a 45-minute calibration buffer before observation begins.\nDr. Jensen: Understood. We will log in at 08:15 so the beam alignment and nitrogen stabilization are completed before our sample run at nine.",
    "prompt": "At what time does Dr. Jensen plan to log in to ensure nitrogen stabilization is ready for the 09:00 observation?",
    "options": [
      "08:15",
      "08:45",
      "09:00",
      "09:45"
    ],
    "correctAnswer": "08:15",
    "explanation": "Dr. Jensen states: \"We will log in at 08:15 so the beam alignment and nitrogen stabilization are completed before our sample run at nine.\""
  },
  {
    "id": "item_ia_listen_3",
    "lessonId": "les_ia_listen_1",
    "itemType": "sentence_completion",
    "passageText": "[AUDIO TRANSCRIPT: University Central Laboratory Registration]\nReceptionist: Good morning, Advanced Research Facilities. How can I assist your team today?\nDr. Jensen: Hello, I am Dr. Jensen from the Nanomaterials Group. We need to book the Transmission Electron Microscope (TEM) on Level 3 for next Tuesday morning.\nReceptionist: Certainly, Dr. Jensen. Level 3 is restricted access. Have all researchers in your party completed the Bio-safety Level 2 induction?\nDr. Jensen: Yes, both myself and my research assistant, Mark Davies, finished the certification last Friday. Our group project code is NM-842.\nReceptionist: Perfect. The TEM is available from 09:00 to 13:00. Please note that high-resolution cryogenic cooling requires a 45-minute calibration buffer before observation begins.\nDr. Jensen: Understood. We will log in at 08:15 so the beam alignment and nitrogen stabilization are completed before our sample run at nine.",
    "prompt": "What is the group project code provided by Dr. Jensen?",
    "options": [
      "NM-842",
      "TEM-03",
      "BIO-45",
      "RES-2026"
    ],
    "correctAnswer": "NM-842",
    "explanation": "Dr. Jensen explicitly states: \"Our group project code is NM-842.\""
  },
  {
    "id": "item_ig_read_1",
    "lessonId": "les_ig_read_1",
    "itemType": "multiple_choice",
    "passageText": "SECTION 1: WORKPLACE ERGONOMIC ASSESSMENT PROTOCOL (Health & Safety Directive 402)\nAll employees utilizing Display Screen Equipment (DSE) for continuous periods exceeding two hours daily are entitled to a workstation ergonomic evaluation. Initial assessments must be submitted via the Internal Portal within fourteen calendar days of onboarding. If persistent musculoskeletal discomfort arises, employees must notify the departmental safety representative and request a formal re-audit within 48 hours.\n\nSECTION 2: RESIDENTIAL HVAC EMERGENCY PROTOCOLS (Apex Towers Tenancy Notice)\nIn the event of total central heating failure between October 15 and April 30, tenants must contact the 24/7 Facility Hotline on extension 4 immediately. Portable ceramic space heaters will be dispatched within four hours. Do not attempt manual tampering with district heating valves located inside service risers.",
    "prompt": "According to Section 1, under what condition must an employee request a formal workstation re-audit within 48 hours?",
    "options": [
      "Upon experiencing persistent musculoskeletal discomfort",
      "Every fourteen calendar days following onboarding",
      "When changing computer monitors or peripheral equipment",
      "Only after receiving formal medical certification from a physician"
    ],
    "correctAnswer": "Upon experiencing persistent musculoskeletal discomfort",
    "explanation": "Section 1 mandates: \"If persistent musculoskeletal discomfort arises, employees must notify the departmental safety representative and request a formal re-audit within 48 hours.\""
  },
  {
    "id": "item_ig_read_2",
    "lessonId": "les_ig_read_1",
    "itemType": "multiple_choice",
    "passageText": "SECTION 1: WORKPLACE ERGONOMIC ASSESSMENT PROTOCOL (Health & Safety Directive 402)\nAll employees utilizing Display Screen Equipment (DSE) for continuous periods exceeding two hours daily are entitled to a workstation ergonomic evaluation. Initial assessments must be submitted via the Internal Portal within fourteen calendar days of onboarding. If persistent musculoskeletal discomfort arises, employees must notify the departmental safety representative and request a formal re-audit within 48 hours.\n\nSECTION 2: RESIDENTIAL HVAC EMERGENCY PROTOCOLS (Apex Towers Tenancy Notice)\nIn the event of total central heating failure between October 15 and April 30, tenants must contact the 24/7 Facility Hotline on extension 4 immediately. Portable ceramic space heaters will be dispatched within four hours. Do not attempt manual tampering with district heating valves located inside service risers.",
    "prompt": "According to Section 2, what action is strictly prohibited for tenants during a central heating failure?",
    "options": [
      "Manual tampering with district heating valves in service risers",
      "Accepting ceramic space heaters dispatched by management",
      "Calling the Facility Hotline outside regular business hours",
      "Notifying building management within four hours"
    ],
    "correctAnswer": "Manual tampering with district heating valves in service risers",
    "explanation": "Section 2 explicitly warns: \"Do not attempt manual tampering with district heating valves located inside service risers.\""
  },
  {
    "id": "item_ig_read_3",
    "lessonId": "les_ig_read_2",
    "itemType": "multiple_choice",
    "passageText": "COMPANY HANDBOOK: SECTION 4.2 - STATUTORY PARENTAL LEAVE & FORMAL DISPUTES\n\nSub-clause A: Eligible employees who have completed at least twenty-six weeks of continuous service by the end of the qualifying week are entitled to up to eighteen weeks of unpaid parental leave per child. A maximum of four weeks may be taken in any single calendar year, unless an alternative scheduling agreement has been ratified in writing by the departmental director. Employees must submit written notification at least 21 days prior to the proposed leave commencement date.\n\nSub-clause B: If an employee believes a statutory leave request has been unreasonably obstructed, they may initiate Stage 1 of the Formal Grievance Procedure by lodging an incident memorandum with Human Resources within ten working days. Human Resources is required to convene an evidentiary consultation within five business days of receipt.",
    "prompt": "What is the advance notification notice required when applying for parental leave under Sub-clause A?",
    "options": [
      "At least 21 days prior to the commencement date",
      "Within ten working days of the qualifying week",
      "Exactly four weeks prior to the child's birthday",
      "No advance notice is required for employees with over one year of service"
    ],
    "correctAnswer": "At least 21 days prior to the commencement date",
    "explanation": "Sub-clause A states: \"Employees must submit written notification at least 21 days prior to the proposed leave commencement date.\""
  },
  {
    "id": "item_ig_read_4",
    "lessonId": "les_ig_read_2",
    "itemType": "true_false_not_given",
    "passageText": "COMPANY HANDBOOK: SECTION 4.2 - STATUTORY PARENTAL LEAVE & FORMAL DISPUTES\n\nSub-clause A: Eligible employees who have completed at least twenty-six weeks of continuous service by the end of the qualifying week are entitled to up to eighteen weeks of unpaid parental leave per child. A maximum of four weeks may be taken in any single calendar year, unless an alternative scheduling agreement has been ratified in writing by the departmental director. Employees must submit written notification at least 21 days prior to the proposed leave commencement date.\n\nSub-clause B: If an employee believes a statutory leave request has been unreasonably obstructed, they may initiate Stage 1 of the Formal Grievance Procedure by lodging an incident memorandum with Human Resources within ten working days. Human Resources is required to convene an evidentiary consultation within five business days of receipt.",
    "prompt": "Do the following statement agree with Sub-clause B?\n\n\"Human Resources must convene an evidentiary consultation within five business days after a grievance memorandum is submitted.\"",
    "options": [
      "TRUE",
      "FALSE",
      "NOT GIVEN"
    ],
    "correctAnswer": "TRUE",
    "explanation": "Sub-clause B states: \"Human Resources is required to convene an evidentiary consultation within five business days of receipt.\""
  },
  {
    "id": "item_ig_listen_1",
    "lessonId": "les_ig_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO TRANSCRIPT: Riverside Community Leisure Centre]\nStaff: Hello, welcome to Riverside Community Centre. Are you looking to join our fitness suites?\nApplicant: Yes, I just moved to the neighbourhood. I am interested in the swimming pool and evening badminton courts.\nStaff: Excellent. We have three tiers: Bronze for gym only, Silver which includes the Olympic pool, and Gold which grants unlimited court reservations and sauna access.\nApplicant: How much is the Silver tier per month?\nStaff: The Silver membership is £38 monthly with no annual lock-in contract. Locker hire is included free, though there is a one-off £15 smart fob registration fee.\nApplicant: That sounds reasonable. Can I use the pool before 7:00 AM on weekdays?\nStaff: Yes, early bird lane swimming starts at 06:00 AM every Monday through Friday.",
    "prompt": "What is the monthly fee for the Silver membership tier at Riverside Community Centre?",
    "options": [
      "£38 monthly",
      "£15 monthly",
      "£50 monthly",
      "Free for local residents"
    ],
    "correctAnswer": "£38 monthly",
    "explanation": "The staff member states: \"The Silver membership is £38 monthly with no annual lock-in contract.\""
  },
  {
    "id": "item_ig_listen_2",
    "lessonId": "les_ig_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO TRANSCRIPT: Riverside Community Leisure Centre]\nStaff: Hello, welcome to Riverside Community Centre. Are you looking to join our fitness suites?\nApplicant: Yes, I just moved to the neighbourhood. I am interested in the swimming pool and evening badminton courts.\nStaff: Excellent. We have three tiers: Bronze for gym only, Silver which includes the Olympic pool, and Gold which grants unlimited court reservations and sauna access.\nApplicant: How much is the Silver tier per month?\nStaff: The Silver membership is £38 monthly with no annual lock-in contract. Locker hire is included free, though there is a one-off £15 smart fob registration fee.\nApplicant: That sounds reasonable. Can I use the pool before 7:00 AM on weekdays?\nStaff: Yes, early bird lane swimming starts at 06:00 AM every Monday through Friday.",
    "prompt": "At what time does weekday early bird lane swimming open?",
    "options": [
      "06:00 AM",
      "07:00 AM",
      "08:00 AM",
      "09:00 AM"
    ],
    "correctAnswer": "06:00 AM",
    "explanation": "The staff member confirms: \"early bird lane swimming starts at 06:00 AM every Monday through Friday.\""
  },
  {
    "id": "item_n5_g1_1",
    "lessonId": "les_n5_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate word to fill in the blank (　):\n\n「これは（　）の{本|ほん}ですか。」「{田中|たなか}さんの{本|ほん}です。」\n(\"Whose book is this?\" \"It is Mr. Tanaka's book.\")",
    "options": [
      "だれ",
      "どれ",
      "どこ",
      "いつ"
    ],
    "correctAnswer": "だれ",
    "explanation": "When asking who owns an item, use the interrogative pronoun だれ (dare - who) followed by the genitive particle の (whose). Therefore, 「だれの{本|ほん}」 means \"whose book\"."
  },
  {
    "id": "item_n5_g1_2",
    "lessonId": "les_n5_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate demonstrative to fill in the blank (　):\n\n（{話者|わしゃ}から{離|はな}れていて、{聞|き}き{手|て}に{近|ちか}い{場所|ばしょ}を{指|さ}して）\n「（　）は{辞書|じしょ}です。」\n(Pointing to an object near the listener: \"[  ] is a dictionary.\")",
    "options": [
      "それ",
      "これ",
      "あれ",
      "どれ"
    ],
    "correctAnswer": "それ",
    "explanation": "In Japanese ko-so-a-do demonstratives: これ refers to things close to the speaker, それ refers to things close to the listener, and あれ refers to things distant from both."
  },
  {
    "id": "item_n5_g1_3",
    "lessonId": "les_n5_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the correct negative polite form to complete the sentence:\n\n「{鈴木|すずき}さんは{会社|かいしゃ}{員|いん}（　）。{学生|がくせい}です。」\n(\"Mr. Suzuki is not a company employee. He is a student.\")",
    "options": [
      "ではありません",
      "でした",
      "あります",
      "ありませんでした"
    ],
    "correctAnswer": "ではありません",
    "explanation": "The present polite negative form of the copula です is ではありません (or じゃありません)."
  },
  {
    "id": "item_n5_g2_1",
    "lessonId": "les_n5_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate particle to fill in the blank (　):\n\n「わたし（　）アメリカからの{留学生|りゅうがくせい}です。」\n(\"I [  ] an international student from America.\")",
    "options": [
      "は",
      "が",
      "を",
      "に"
    ],
    "correctAnswer": "は",
    "explanation": "When introducing oneself and establishing the sentence topic, use the topic-marking particle は (wa)."
  },
  {
    "id": "item_n5_g2_2",
    "lessonId": "les_n5_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate particle to fill in the blank (　):\n\n「{毎朝|まいあさ}７{時|じ}（　）{起|お}きます。」\n(\"I wake up [  ] 7:00 every morning.\")",
    "options": [
      "に",
      "で",
      "を",
      "へ"
    ],
    "correctAnswer": "に",
    "explanation": "After a specific point in time containing a number (7{時|じ} - 7:00), use the specific time-marking particle に (ni)."
  },
  {
    "id": "item_n5_g2_3",
    "lessonId": "les_n5_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate particle to fill in the blank (　):\n\n「{図書館|としょかん}（　）{日本語|にほんご}を{勉強|べんきょう}します。」\n(\"I study Japanese [  ] the library.\")",
    "options": [
      "で",
      "に",
      "へ",
      "を"
    ],
    "correctAnswer": "で",
    "explanation": "The particle で marks the location where an active event or action ({勉強|べんきょう}します) takes place."
  },
  {
    "id": "item_n5_g3_1",
    "lessonId": "les_n5_gram_3",
    "itemType": "multiple_choice",
    "prompt": "Choose the correct past form of the i-adjective:\n\n「{昨日|きのう}のテストはとても（　）。」\n(\"Yesterday's test was very difficult.\")",
    "options": [
      "むずかしかったです",
      "むずかしいでした",
      "むずかしくないでした",
      "むずかしいかった"
    ],
    "correctAnswer": "むずかしかったです",
    "explanation": "For i-adjectives, the polite past affirmative form is formed by removing 〜い and adding 〜かったです."
  },
  {
    "id": "item_n5_g3_2",
    "lessonId": "les_n5_gram_3",
    "itemType": "multiple_choice",
    "prompt": "Choose the correct form to make a polite request:\n\n「ここに{名前|なまえ}を（　）ください。」\n(\"Please write your name here.\")",
    "options": [
      "{書|か}いて",
      "{書|か}かないで",
      "{書|か}きて",
      "{書|か}くで"
    ],
    "correctAnswer": "{書|か}いて",
    "explanation": "For polite requests with 〜てください, use the te-form of the verb. For {書|か}く (kaku), the te-form is {書|か}いて (kaite)."
  },
  {
    "id": "item_n5_r1_1",
    "lessonId": "les_n5_read_1",
    "itemType": "multiple_choice",
    "passageText": "{留学生|りゅうがくせい}センターからのお{茶|ちゃ}{会|かい}のお{知|し}らせ (Notice: Campus Tea Party)\n\n{日時|にちじ}：11{月|がつ}28{日|にち}（{土曜日|どようび}）{午後|ごご}2{時|じ}〜{午後|ごご}4{時|じ} (Date: Sat, Nov 28, 2:00 PM - 4:00 PM)\n{場所|ばしょ}：{学生|がくせい}{会館|かいかん} 2{階|かい} {日本|にほん}{間|かん} (Location: Student Hall, 2F Japanese Room)\n{参加|さんか}{費|ひ}：{無料|むりょう}（お{菓子|かし}とお{茶|ちゃ}があります） (Fee: Free - Tea and snacks provided)\n{持|も}ち{物|もの}：{特|とく}にありません。 (What to bring: Nothing required)\n{申|もう}し{込|こ}み：11{月|がつ}25{日|にち}（{水|すい}）までに、{留学生|りゅうがくせい}センターの{窓口|まどぐち}で{名前|なまえ}を{書|か}いてください。\n(Registration: Please write your name at the International Student Center desk by Wed, Nov 25)\n※ {定員|ていいん}は20{名|めい}です。{定員|ていいん}になり{次第|しだい}、{締|し}め{切|き}ります。 (Capacity: 20 participants)",
    "prompt": "What must an international student do if they want to participate in the tea party?",
    "options": [
      "Register at the International Student Center desk by Nov 25 (11{月|がつ}25{日|にち}までに{窓口|まどぐち}で{申|もう}し{込|こ}む)",
      "Pay a fee for the tea and snacks ({参加|さんか}{費|ひ}を{支払|しはら}う)",
      "Bring their own snacks on the day (お{菓子|かし}を{持参|じさん}する)",
      "Arrive directly at 4:00 PM on Saturday ({午後|ごご}4{時|じ}に{行|い}く)"
    ],
    "correctAnswer": "Register at the International Student Center desk by Nov 25 (11{月|がつ}25{日|にち}までに{窓口|まどぐち}で{申|もう}し{込|こ}む)",
    "explanation": "The notice explicitly states: 「11{月|がつ}25{日|にち}（{水|すい}）までに、{留学生|りゅうがくせい}センターの{窓口|まどぐち}で{名前|なまえ}を{書|か}いてください」 (Write your name at the International Student Center desk by Nov 25)."
  },
  {
    "id": "item_n5_r1_2",
    "lessonId": "les_n5_read_1",
    "itemType": "multiple_choice",
    "passageText": "{留学生|りゅうがくせい}センターからのお{茶|ちゃ}{会|かい}のお{知|し}らせ (Notice: Campus Tea Party)\n\n{日時|にちじ}：11{月|がつ}28{日|にち}（{土曜日|どようび}）{午後|ごご}2{時|じ}〜{午後|ごご}4{時|じ} (Date: Sat, Nov 28, 2:00 PM - 4:00 PM)\n{場所|ばしょ}：{学生|がくせい}{会館|かいかん} 2{階|かい} {日本|にほん}{間|かん} (Location: Student Hall, 2F Japanese Room)\n{参加|さんか}{費|ひ}：{無料|むりょう}（お{菓子|かし}とお{茶|ちゃ}があります） (Fee: Free - Tea and snacks provided)\n{持|も}ち{物|もの}：{特|とく}にありません。 (What to bring: Nothing required)\n{申|もう}し{込|こ}み：11{月|がつ}25{日|にち}（{水|すい}）までに、{留学生|りゅうがくせい}センターの{窓口|まどぐち}で{名前|なまえ}を{書|か}いてください。\n(Registration: Please write your name at the International Student Center desk by Wed, Nov 25)\n※ {定員|ていいん}は20{名|めい}です。{定員|ていいん}になり{次第|しだい}、{締|し}め{切|き}ります。 (Capacity: 20 participants)",
    "prompt": "Which statement is true according to the notice?",
    "options": [
      "The tea party is free of charge and limited to 20 people ({参加|さんか}{費|ひ}は{無料|むりょう}で{定員|ていいん}は20{名|めい})",
      "Participants must bring their own traditional tea bowl ({茶碗|ちゃわん}を{持参|じさん}しなければならない)",
      "The event is held in the library on the third floor ({図書館|としょかん}の3{階|がい}で{開催|かいさい}される)",
      "Registration is accepted until the day of the event ({当日|とうじつ}まで{申|もう}し{込|こ}みを{受|う}け{付|つ}ける)"
    ],
    "correctAnswer": "The tea party is free of charge and limited to 20 people ({参加|さんか}{費|ひ}は{無料|むりょう}で{定員|ていいん}は20{名|めい})",
    "explanation": "The notice states 「{参加|さんか}{費|ひ}：{無料|むりょう}」 and 「{定員|ていいん}は20{名|めい}です」."
  },
  {
    "id": "item_n5_l1_1",
    "lessonId": "les_n5_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO SCRIPT: {映画|えいが}の{待|ま}ち{合|あ}わせ - Movie Meetup Dialogue]\n{男|おとこ}の{人|ひと}：もしもし、{田中|たなか}さん？{今|いま}どこにいますか。\n{女|おんな}の{人|ひと}：ごめんなさい！{電車|でんしゃ}が{少|すこ}し{遅|おく}れて、{今|いま}{駅|えき}に{着|つ}きました。{南口|みなみぐち}の{改札|かいさつ}にいます。\n{男|おとこ}の{人|ひと}：わかりました。{映画|えいが}は{午後|ごご}3{時|じ}からですね。{今|いま}は2{時|じ}40{分|ぷん}ですから、まだ{間|ま}に{合|あ}いますよ。\n{女|おんな}の{人|ひと}：よかったです。どこで{会|あ}いましょうか。\n{男|おとこ}の{人|ひと}：{映画|えいが}{館|かん}の{前|まえ}の{本屋|ほんや}さんにいます。チケットはもう{買|か}いましたから、ゆっくり{来|き}てください。\n{女|おんな}の{人|ひと}：ありがとうございます。すぐ{行|い}きます！",
    "prompt": "Where will the woman and man meet? ({女|おんな}の{人|ひと}はどこで{男|おとこ}の{人|ひと}と{会|あ}いますか。)",
    "options": [
      "In front of the bookstore near the cinema ({映画|えいが}{館|かん}の{前|まえ}の{本屋|ほんや})",
      "At the South Exit ticket gate ({駅|えき}の{南口|みなみぐち}の{改札|かいさつ})",
      "Inside the train ({電車|でんしゃ}の{中|なか})",
      "Inside the cinema theater ({映画|えいが}{館|かん}の{中|なか}の{座席|ざせき})"
    ],
    "correctAnswer": "In front of the bookstore near the cinema ({映画|えいが}{館|かん}の{前|まえ}の{本屋|ほんや})",
    "explanation": "The man explicitly tells the woman: 「{映画|えいが}{館|かん}の{前|まえ}の{本屋|ほんや}さんにいます...ゆっくり{来|き}てください」 (I am at the bookstore in front of the cinema)."
  },
  {
    "id": "item_n5_l1_2",
    "lessonId": "les_n5_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO SCRIPT: {映画|えいが}の{待|ま}ち{合|あ}わせ - Movie Meetup Dialogue]\n{男|おとこ}の{人|ひと}：もしもし、{田中|たなか}さん？{今|いま}どこにいますか。\n{女|おんな}の{人|ひと}：ごめんなさい！{電車|でんしゃ}が{少|すこ}し{遅|おく}れて、{今|いま}{駅|えき}に{着|つ}きました。{南口|みなみぐち}の{改札|かいさつ}にいます。\n{男|おとこ}の{人|ひと}：わかりました。{映画|えいが}は{午後|ごご}3{時|じ}からですね。{今|いま}は2{時|じ}40{分|ぷん}ですから、まだ{間|ま}に{合|あ}いますよ。\n{女|おんな}の{人|ひと}：よかったです。どこで{会|あ}いましょうか。\n{男|おとこ}の{人|ひと}：{映画|えいが}{館|かん}の{前|まえ}の{本屋|ほんや}さんにいます。チケットはもう{買|か}いましたから、ゆっくり{来|き}てください。\n{女|おんな}の{人|ひと}：ありがとうございます。すぐ{行|い}きます！",
    "prompt": "What time does the movie start? ({映画|えいが}は{何|なん}{時|じ}に{始|はじ}まりますか。)",
    "options": [
      "3:00 PM ({午後|ごご}3{時|じ})",
      "2:40 PM ({午後|ごご}2{時|じ}40{分|ぷん})",
      "2:00 PM ({午後|ごご}2{時|じ})",
      "3:40 PM ({午後|ごご}3{時|じ}40{分|ぷん})"
    ],
    "correctAnswer": "3:00 PM ({午後|ごご}3{時|じ})",
    "explanation": "The man states: 「{映画|えいが}は{午後|ごご}3{時|じ}からですね。{今|いま}は2{時|じ}40{分|ぷん}ですから、まだ{間|ま}に{合|あ}いますよ。」"
  },
  {
    "id": "item_n5_star_1",
    "lessonId": "les_n5_exam_star",
    "itemType": "star_drill",
    "prompt": "Rearrange the numbered words to form a correct sentence, then choose the word that goes into the ★ position:\n\nわたしは　＿＿　＿＿　★　＿＿　{食|た}べました。\n(I ate a delicious meal with my friend at a restaurant.)",
    "options": [
      "1: レストランで",
      "2: {友達|ともだち}と",
      "3: おいしい",
      "4: ご{飯|はん}を"
    ],
    "correctAnswer": "3: おいしい",
    "explanation": "The natural grammatical word order is: 「わたしは {友達|ともだち}と(2) レストランで(1) おいしい(3)★ ご{飯|はん}を(4) {食|た}べました。」 Therefore, option 3 (おいしい) is in the ★ position."
  },
  {
    "id": "item_n5_star_2",
    "lessonId": "les_n5_exam_star",
    "itemType": "star_drill",
    "prompt": "Rearrange the numbered words to form a correct sentence, then choose the word that goes into the ★ position:\n\n{駅|えき}まで　＿＿　＿＿　★　＿＿　{行|い}きます。\n(I go to the station on foot in about 15 minutes.)",
    "options": [
      "1: {歩|ある}いて",
      "2: 15{分|ふん}",
      "3: ぐらいで",
      "4: ここから"
    ],
    "correctAnswer": "2: 15{分|ふん}",
    "explanation": "The natural grammatical order is: 「{駅|えき}まで ここから(4) {歩|ある}いて(1) 15{分|ふん}(2)★ ぐらいで(3) {行|い}きます。」 Therefore, option 2 (15{分|ふん}) is in the ★ position."
  },
  {
    "id": "item_n4_g1_1",
    "lessonId": "les_n4_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the correct potential verb form:\n\n「{日本語|にほんご}の{漢字|かんじ}が{少|すこ}し（　）。」\n(\"I can read a little Japanese kanji.\")",
    "options": [
      "{読|よ}めます",
      "{読|よ}まれます",
      "{読|よ}ませます",
      "{読|よ}みたいです"
    ],
    "correctAnswer": "{読|よ}めます",
    "explanation": "The potential form of the Group 1 verb {読|よ}む (yomu) is {読|よ}める (yomeru) -> {読|よ}めます (yomemasu). Also notice the direct object particle shifts from を to が with potential verbs."
  },
  {
    "id": "item_n4_g1_2",
    "lessonId": "les_n4_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the correct potential form of the irregular verb {来|く}る (kuru):\n\n「{明日|あした}のパーティーに（　）か。」\n(\"Can you come to tomorrow's party?\")",
    "options": [
      "{来|きた}られます",
      "{来|こ}れます",
      "{来|きた}させます",
      "{来|き}ます"
    ],
    "correctAnswer": "{来|きた}られます",
    "explanation": "The standard potential form of the irregular verb {来|く}る (kuru) is {来|こ}られる (korareru) -> {来|こ}られます."
  },
  {
    "id": "item_n4_g1_3",
    "lessonId": "les_n4_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most natural particle with the potential verb:\n\n「わたしは{刺身|さしみ}（　）{食|た}べられません。」\n(\"I cannot eat sashimi.\")",
    "options": [
      "が",
      "で",
      "に",
      "へ"
    ],
    "correctAnswer": "が",
    "explanation": "In standard Japanese, the ability target of a potential verb takes the subject-marking particle が (or は for contrast/negation)."
  },
  {
    "id": "item_n4_g2_1",
    "lessonId": "les_n4_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the correct benefactive expression:\n\n「{誕生|たんじょう}{日|び}に{友達|ともだち}がプレゼントを（　）。」\n(\"A friend gave me a present on my birthday.\")",
    "options": [
      "くれました",
      "あげました",
      "もらいました",
      "やりました"
    ],
    "correctAnswer": "くれました",
    "explanation": "When someone else gives something or performs an action for the speaker, use くれる (kureta/kuremashita)."
  },
  {
    "id": "item_n4_g2_2",
    "lessonId": "les_n4_gram_2",
    "itemType": "multiple_choice",
    "prompt": "Choose the correct benefactive auxiliary verb:\n\n「{先生|せんせい}に{作文|さくぶん}を{直|なお}して（　）。」\n(\"I had my essay corrected by my teacher.\")",
    "options": [
      "いただきました",
      "さしあげました",
      "くれました",
      "あげました"
    ],
    "correctAnswer": "いただきました",
    "explanation": "When receiving a favor from a person of higher status ({先生|せんせい}), use the humble benefactive form いただく (itadakimashita)."
  },
  {
    "id": "item_n4_r1_1",
    "lessonId": "les_n4_read_1",
    "itemType": "multiple_choice",
    "passageText": "アパートのゴミ{出|だ}しのルール (Apartment Garbage Disposal Guidelines)\n\n1. {燃|も}えるゴミ（{生|なま}ゴミ・{紙|かみ}くずなど） (Combustible: Food waste, paper)\n   ・{毎週|まいしゅう} {火曜日|かようび}・{金曜日|きんようび}の{朝|あさ}8{時|じ}までに{出|だ}してください。\n2. {資源|しげん}ゴミ（カン・ビン・ペットボトル） (Recyclable: Cans, glass bottles, PET bottles)\n   ・{毎週|まいしゅう} {水曜日|すいようび}の{朝|あさ}8{時|じ}までに{出|だ}してください。\n   ・{中|なか}を{水|みず}で{洗|あら}ってから、{透明|とうめい}な{袋|ふくろ}に{入|い}れてください。\n3. {粗大|そだい}ゴミ（{家具|かぐ}・{自転車|じてんしゃ}など） (Bulky waste: Furniture, bicycles)\n   ・{捨|す}てる{前|まえ}に{必|かなら}ず「{粗大|そだい}ゴミ{受付|うけつけ}センター」に{電話|でんわ}して{予約|よやく}してください。{有料|ゆうりょう}です。\n※ {前|まえ}の{日|ひ}の{夜|よる}にゴミを{出|だ}すと、カラスや{猫|ねこ}が{荒|あ}らしますので、{必|かなら}ず{当日|とうじつ}の{朝|あさ}に{出|だ}してください。",
    "prompt": "When and how should recyclable PET bottles and glass bottles be disposed of?",
    "options": [
      "Washed with water and placed in transparent bags by 8:00 AM on Wednesday ({水曜|すいよう}{朝|あさ}8{時|じ}までに{水|みず}で{洗|あら}って{透明|とうめい}な{袋|ふくろ}で{出|だ}す)",
      "Placed outside on Tuesday evening in blue bags ({火曜日|かようび}の{夜|よる}に{青|あお}い{袋|ふくろ}で{出|だ}す)",
      "Taken to the bulky waste center on Saturday ({土曜日|どようび}に{受付|うけつけ}センターへ{持参|じさん}する)",
      "Mixed with combustible food waste on Friday ({金曜日|きんようび}に{燃|も}えるゴミと{一緒|いっしょ}に{出|だ}す)"
    ],
    "correctAnswer": "Washed with water and placed in transparent bags by 8:00 AM on Wednesday ({水曜|すいよう}{朝|あさ}8{時|じ}までに{水|みず}で{洗|あら}って{透明|とうめい}な{袋|ふくろ}で{出|だ}す)",
    "explanation": "Section 2 explicitly specifies: 「{毎週|まいしゅう} {水曜日|すいようび}の{朝|あさ}8{時|じ}までに{出|だ}してください。{中|なか}を{水|みず}で{洗|あら}ってから、{透明|とうめい}な{袋|ふくろ}に{入|い}れてください」."
  },
  {
    "id": "item_n4_r1_2",
    "lessonId": "les_n4_read_1",
    "itemType": "multiple_choice",
    "passageText": "アパートのゴミ{出|だ}しのルール (Apartment Garbage Disposal Guidelines)\n\n1. {燃|も}えるゴミ（{生|なま}ゴミ・{紙|かみ}くずなど） (Combustible: Food waste, paper)\n   ・{毎週|まいしゅう} {火曜日|かようび}・{金曜日|きんようび}の{朝|あさ}8{時|じ}までに{出|だ}してください。\n2. {資源|しげん}ゴミ（カン・ビン・ペットボトル） (Recyclable: Cans, glass bottles, PET bottles)\n   ・{毎週|まいしゅう} {水曜日|すいようび}の{朝|あさ}8{時|じ}までに{出|だ}してください。\n   ・{中|なか}を{水|みず}で{洗|あら}ってから、{透明|とうめい}な{袋|ふくろ}に{入|い}れてください。\n3. {粗大|そだい}ゴミ（{家具|かぐ}・{自転車|じてんしゃ}など） (Bulky waste: Furniture, bicycles)\n   ・{捨|す}てる{前|まえ}に{必|かなら}ず「{粗大|そだい}ゴミ{受付|うけつけ}センター」に{電話|でんわ}して{予約|よやく}してください。{有料|ゆうりょう}です。\n※ {前|まえ}の{日|ひ}の{夜|よる}にゴミを{出|だ}すと、カラスや{猫|ねこ}が{荒|あ}らしますので、{必|かなら}ず{当日|とうじつ}の{朝|あさ}に{出|だ}してください。",
    "prompt": "Why is putting out garbage the night before prohibited? (なぜ{前日|ぜんじつ}の{夜|よる}に{出|だ}してはいけませんか。)",
    "options": [
      "Crows and cats will scatter the garbage (カラスや{猫|ねこ}が{荒|あ}らすため)",
      "The garbage collection truck arrives at midnight ({回収|かいしゅう}{車|しゃ}が{深夜|しんや}に{来|く}るため)",
      "Tenants must pay an overnight penalty fee ({夜間|やかん}{罰金|ばっきん}がかかるため)",
      "Combustible waste catches fire in darkness ({夜間|やかん}に{燃|も}えやすいため)"
    ],
    "correctAnswer": "Crows and cats will scatter the garbage (カラスや{猫|ねこ}が{荒|あ}らすため)",
    "explanation": "The note states: 「{前|まえ}の{日|ひ}の{夜|よる}にゴミを{出|だ}すと、カラスや{猫|ねこ}が{荒|あ}らしますので、{必|かなら}ず{当日|とうじつ}の{朝|あさ}に{出|だ}してください」."
  },
  {
    "id": "item_n4_l1_1",
    "lessonId": "les_n4_listen_1",
    "itemType": "multiple_choice",
    "passageText": "[AUDIO SCRIPT: {会議|かいぎ}の{準備|じゅんび} - Meeting Preparation Tasks]\n{課長|かちょう}：{佐藤|さとう}さん、{明日|あした}の{午前|ごぜん}10{時|じ}からの{企画|きかく}{会議|かいぎ}の{準備|じゅんび}は{進|すす}んでいますか。\n{佐藤|さとう}：はい。{参加|さんか}{者|しゃ}8{名|めい}{分|ぶん}の{資料|しりょう}はコピーが{終|お}わりました。\n{課長|かちょう}：ありがとう。{会議|かいぎ}{室|しつ}はどこでしたっけ？\n{佐藤|さとう}：{第|だい}2{会議|かいぎ}{室|しつ}です。ただ、プロジェクターの{調子|ちょうし}が{悪|わる}いみたいなので、{後|あと}で{確認|かくにん}してきます。\n{課長|かちょう}：じゃあ、プロジェクターを{確認|かくにん}する{前|まえ}に、{先|さき}に{総務|そうむ}{課|か}に{行|い}ってホワイトボード{用|よう}の{新|あたら}しいペンをもらってきてくれる？{前回|ぜんかい}の{会議|かいぎ}でインクが{出|で}なかったから。\n{佐藤|さとう}：{承知|しょうち}しました。{先|さき}に{総務|そうむ}{課|か}に{行|い}ってきます。",
    "prompt": "What will Sato do first? ({佐藤|さとう}さんはまず{何|なに}をしますか。)",
    "options": [
      "Go to General Affairs to get whiteboard pens ({総務|そうむ}{課|か}へペンをもらいに{行|い}く)",
      "Check the projector in Meeting Room 2 ({第|だい}2{会議|かいぎ}{室|しつ}のプロジェクターを{確認|かくにん}する)",
      "Copy documents for 8 participants (8{名|めい}{分|ぶん}の{資料|しりょう}をコピーする)",
      "Attend the planning meeting ({企画|きかく}{会議|かいぎ}に{出席|しゅっせき}する)"
    ],
    "correctAnswer": "Go to General Affairs to get whiteboard pens ({総務|そうむ}{課|か}へペンをもらいに{行|い}く)",
    "explanation": "The manager commands: 「プロジェクターを{確認|かくにん}する{前|まえ}に、{先|さき}に{総務|そうむ}{課|か}に{行|い}ってホワイトボード{用|よう}の{新|あたら}しいペンをもらってきてくれる？」 and Sato replies: 「{先|さき}に{総務|そうむ}{課|か}に{行|い}ってきます」."
  },
  {
    "id": "item_n4_star_1",
    "lessonId": "les_n4_exam_star",
    "itemType": "star_drill",
    "prompt": "Rearrange the numbered words to form a correct sentence, then choose the word that goes into the ★ position:\n\nいくら　＿＿　＿＿　★　＿＿　{覚|おぼ}えられません。\n(No matter how much I study, I cannot memorize kanji easily.)",
    "options": [
      "1: {勉強|べんきょう}しても",
      "2: {漢字|かんじ}が",
      "3: なかなか",
      "4: {一生懸命|いっしょうけんめい}"
    ],
    "correctAnswer": "2: {漢字|かんじ}が",
    "explanation": "The natural grammatical word order is: 「いくら {一生懸命|いっしょうけんめい}(4) {勉強|べんきょう}しても(1) {漢字|かんじ}が(2)★ なかなか(3) {覚|おぼ}えられません。」 Therefore, option 2 ({漢字|かんじ}が) is in the ★ position."
  },
  {
    "id": "item_n3_g1_1",
    "lessonId": "les_n3_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to fill in the blank:\n\n「{兄|あに}が{社交|しゃこう}{的|てき}で{活動|かつどう}{的|てき}なの（　）、{弟|おとうと}は{物静|ものしず}かで{読書|どくしょ}を{好|この}む。」\n(\"In contrast to the older brother who is sociable and active, the younger brother is quiet and prefers reading.\")",
    "options": [
      "に{対|たい}して",
      "{反面|はんめん}",
      "にとって",
      "として"
    ],
    "correctAnswer": "に{対|たい}して",
    "explanation": "〜に{対|たい}して (ni taishite) directly compares two contrasting entities, subjects, or attitudes."
  },
  {
    "id": "item_n3_g1_2",
    "lessonId": "les_n3_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate grammar pattern to express two contrasting sides of the SAME object:\n\n「このマンションは{駅|えき}から{近|ちか}くて{便利|べんり}な（　）、{家賃|やちん}が{非常|ひじょう}に{高|たか}い。」\n(\"While this apartment is convenient and close to the station, on the other hand, the rent is extremely high.\")",
    "options": [
      "{反面|はんめん}",
      "に{対|たい}して",
      "によって",
      "を{通|つう}じて"
    ],
    "correctAnswer": "{反面|はんめん}",
    "explanation": "〜{反面|はんめん} (hanmen - on the other hand) expresses two contradictory aspects of the same single topic (this apartment)."
  },
  {
    "id": "item_n3_r1_1",
    "lessonId": "les_n3_read_1",
    "itemType": "multiple_choice",
    "passageText": "フレックスタイム{制|せい}の{光|ひかり}と{影|かげ} (The Dual Sides of Flextime Systems)\n\n{近年|きんねん}、{多|おお}くの{企業|きぎょう}で{労働|ろうどう}{者|しゃ}が{始業|しぎょう}・{終業|しゅうぎょう}{時刻|じこく}を{自主|じしゅ}{的|てき}に{決定|けってい}できる「フレックスタイム{制|せい}」の{導入|どうにゅう}が{進|すす}んでいる。{通勤|つうきん}ラッシュを{回避|かいひ}でき、{育児|いくじ}や{介護|かいご}と{仕事|しごと}の{両立|りょうりつ}が{容易|ようい}になるなど、{生活|せいかつ}の{質|しつ}の{向上|こうじょう}に{対|たい}する{効果|こうか}は{疑|うたが}いようがない。\nしかし{一方|いっぽう}で、{自己|じこ}{管理|かんり}{能力|のうりょく}が{不十分|ふじゅうぶん}な{社員|しゃいん}の{場合|ばあい}、{業務|ぎょうむ}の{進捗|しんちょく}が{遅延|ちえん}したり、コアタイム{外|がい}の{連絡|れんらく}が{滞|とどこお}ることでチーム{全体|ぜんたい}の{生産|せいさん}{性|せい}が{低下|ていか}する{懸念|けねん}も{指摘|してき}されている。{制度|せいど}が{形骸|けいがい}{化|か}しないためには、{個人|こじん}の{裁量|さいりょう}を{尊重|そんちょう}しつつも、{客観|きゃっかん}{的|てき}な{成果|せいか}{指標|しひょう}に{基|もと}づく{評価|ひょうか}{体系|たいけい}の{整備|せいび}が{不可欠|ふかけつ}である。",
    "prompt": "What condition does the author state is indispensable for the flextime system to succeed?",
    "options": [
      "Establishing an evaluation system based on objective performance metrics ({客観|きゃっかん}{的|てき}な{成果|せいか}{指標|しひょう}に{基|もと}づく{評価|ひょうか}{体系|たいけい}の{整備|せいび})",
      "Abolishing core hours and allowing 100% remote work (コアタイムの{完全|かんぜん}{廃止|はいし})",
      "Forcing all employees to arrive before peak commuting rush ({全員|ぜんいん}に{時差|じさ}{通勤|つうきん}を{義務付|ぎむづ}けること)",
      "Restricting flextime only to employees with child or elder care needs ({育児|いくじ}・{介護|かいご}{従事|じゅうじ}{者|しゃ}のみに{限定|げんてい}すること)"
    ],
    "correctAnswer": "Establishing an evaluation system based on objective performance metrics ({客観|きゃっかん}{的|てき}な{成果|せいか}{指標|しひょう}に{基|もと}づく{評価|ひょうか}{体系|たいけい}の{整備|せいび})",
    "explanation": "The conclusion explicitly states: 「{個人|こじん}の{裁量|さいりょう}を{尊重|そんちょう}しつつも、{客観|きゃっかん}{的|てき}な{成果|せいか}{指標|しひょう}に{基|もと}づく{評価|ひょうか}{体系|たいけい}の{整備|せいび}が{不可欠|ふかけつ}である」."
  },
  {
    "id": "item_n3_star_1",
    "lessonId": "les_n3_exam_star",
    "itemType": "star_drill",
    "prompt": "Rearrange the numbered words to form a correct sentence, then choose the word that goes into the ★ position:\n\n{健康|けんこう}のために　＿＿　＿＿　★　＿＿　ようにしている。\n(For my health, I try to walk instead of taking the bus whenever possible.)",
    "options": [
      "1: バスに",
      "2: {歩|ある}く",
      "3: {乗|の}らずに",
      "4: できるだけ"
    ],
    "correctAnswer": "2: {歩|ある}く",
    "explanation": "The natural grammatical word order is: 「{健康|けんこう}のために できるだけ(4) バスに(1) {乗|の}らずに(3) {歩|ある}く(2)★ ようにしている。」 Therefore, option 2 ({歩|ある}く) is in the ★ position."
  },
  {
    "id": "item_n2_g1_1",
    "lessonId": "les_n2_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to fill in the blank:\n\n「{彼|かれ}が{今回|こんかい}の{難関|なんかん}プロジェクトを{成功|せいこう}に{導|みちび}くことができたのは、{長年|ながねん}の{地道|じみち}な{努力|どりょく}の{賜物|たまもの}に（　）。」\n(\"That he was able to lead this challenging project to success is nothing other than the fruit of years of steady effort.\")",
    "options": [
      "ほかならない",
      "{限|かぎ}らない",
      "{相違|そうい}ない",
      "すぎない"
    ],
    "correctAnswer": "ほかならない",
    "explanation": "〜にほかならない (ni hoka naranai) means \"is nothing other than / is precisely because of\", indicating an emphatic, definitive reason."
  },
  {
    "id": "item_n2_g1_2",
    "lessonId": "les_n2_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to complete the sentence:\n\n「{台風|たいふう}による{記録|きろく}{的|てき}な{大雨|おおあめ}のため、{主催|しゅさい}{者|しゃ}は{野外|やがい}フェスティバルの{中止|ちゅうし}を（　）。」\n(\"Due to the record heavy rain from the typhoon, the organizers were forced to cancel the outdoor festival.\")",
    "options": [
      "{余儀|よぎ}なくされた",
      "{余儀|よぎ}なくさせた",
      "{免|まぬか}れなかった",
      "やむを{得|え}なかった"
    ],
    "correctAnswer": "{余儀|よぎ}なくされた",
    "explanation": "〜を{余儀|よぎ}なくされる (o yoginaku sareru) means being compelled or forced against one's will to do an undesirable action due to external circumstances."
  },
  {
    "id": "item_n2_r1_1",
    "lessonId": "les_n2_read_1",
    "itemType": "multiple_choice",
    "passageText": "リモートワーク{環境|かんきょう}における「{暗黙|あんもく}{知|ち}」の{継承|けいしょう}{課題|かだい}\n\nマイケル・ポランニーが{提唱|ていしょう}した「{暗黙|あんもく}{知|ち}（tacit knowledge）」—すなわち{言語|げんご}や{数値|すうち}として{明文化|めいぶんか}できない{職人|しょくにん}{技|わざ}や{直感|ちょっかん}{的|てき}な{判断|はんだん}{基準|きじゅん}は、{従来|じゅうらい}の{対面|たいめん}{型|がた}オフィス{環境|かんきょう}において、{同僚|どうりょう}{同士|どうし}の{偶発|ぐうはつ}{的|てき}な{雑談|ざつだん}や{先輩|せんぱい}の{身振|みぶ}りの{観察|かんさつ}を{通|つう}じて{自然|しぜん}と{継承|けいしょう}されてきた。\nしかし、{完全|かんぜん}リモートワークへの{移行|いこう}に{伴|ともな}い、{業務|ぎょうむ}コミュニケーションはアジェンダに{基|もと}づいた{定例|ていれい}オンライン{会議|かいぎ}に{限定|げんてい}されがちである。{言語|げんご}{化|か}された「{形式|けいしき}{知|ち}（explicit knowledge）」の{共有|きょうゆう}はデジタルツールで{効率|こうりつ}{化|か}されたものの、{文脈|ぶんみゃく}{依存|いぞん}{的|てき}なニュアンスや{不|ふ}{確実|かくじつ}な{局面|きょくめん}における{勘|かん}どころの{伝達|でんたつ}は{著|いちじる}しく{阻害|そがい}されている。{組織|そしき}がイノベーション{創出|そうしゅつ}{力|りょく}を{維持|いじ}するためには、{偶発|ぐうはつ}{的|てき}なインフォーマル・コミュニケーションを{意図|いと}{的|てき}に{誘発|ゆうはつ}する{仕組|しく}みの{再|さい}{設計|せっけい}が{急務|きゅうむ}である。",
    "prompt": "According to the passage, what specific aspect of organizational knowledge is impeded by complete telework?",
    "options": [
      "The transmission of non-verbal, intuitive tacit knowledge dependent on casual observation ({偶発|ぐうはつ}{的|てき}{観察|かんさつ}に{依存|いぞん}する{直感|ちょっかん}{的|てき}な{暗黙|あんもく}{知|ち}の{伝達|でんたつ})",
      "The storage and indexing of explicit digital procedural documentation ({明文化|めいぶんか}された{形式|けいしき}{知|ち}のデジタル{保管|ほかん})",
      "The punctual attendance of scheduled online agenda conferences ({定例|ていれい}オンライン{会議|かいぎ}への{出席|しゅっせき}{率|りつ})",
      "The calculation of annual employee payroll and leave records ({年次|ねんじ}{有給|ゆうきゅう}{休暇|きゅうか}や{給与|きゅうよ}{計算|けいさん}の{正確|せいかく}{性|せい})"
    ],
    "correctAnswer": "The transmission of non-verbal, intuitive tacit knowledge dependent on casual observation ({偶発|ぐうはつ}{的|てき}{観察|かんさつ}に{依存|いぞん}する{直感|ちょっかん}{的|てき}な{暗黙|あんもく}{知|ち}の{伝達|でんたつ})",
    "explanation": "The text explains that while explicit knowledge sharing became efficient, \"{言語|げんご}や{数値|すうち}として{明文化|めいぶんか}できない...{文脈|ぶんみゃく}{依存|いぞん}{的|てき}なニュアンスや{不|ふ}{確実|かくじつ}な{局面|きょくめん}における{勘|かん}どころの{伝達|でんたつ}は{著|いちじる}しく{阻害|そがい}されている\"."
  },
  {
    "id": "item_n2_star_1",
    "lessonId": "les_n2_exam_star",
    "itemType": "star_drill",
    "prompt": "Rearrange the numbered words to form a correct sentence, then choose the word that goes into the ★ position:\n\n{市民|しみん}の{安全|あんぜん}を　＿＿　＿＿　★　＿＿　{方針|ほうしん}を{打|う}ち{出|だ}した。\n(The municipal government unveiled a policy of conducting thorough inspections prioritizing citizen safety above all else.)",
    "options": [
      "1: {最|さい}{優先|ゆうせん}に",
      "2: {考|かんが}えた",
      "3: {徹底的|てっていてき}な{点検|てんけん}を{行|おこな}う",
      "4: {上|うえ}で"
    ],
    "correctAnswer": "4: {上|うえ}で",
    "explanation": "The natural grammatical word order is: 「{市民|しみん}の{安全|あんぜん}を {最|さい}{優先|ゆうせん}に(1) {考|かんが}えた(2) {上|うえ}で(4)★ {徹底的|てっていてき}な{点検|てんけん}を{行|おこな}う(3) {方針|ほうしん}を{打|う}ち{出|だ}した。」 Therefore, option 4 ({上|じょう}で) is in the ★ position."
  },
  {
    "id": "item_n1_g1_1",
    "lessonId": "les_n1_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to fill in the blank:\n\n「{公的|こうてき}な{立場|たちば}にある{者|もの}がこのような{不正|ふせい}{行為|こうい}に{関与|かんよ}するとは、{言語道断|ごんごどうだん}であり、{遺憾|いかん}（　）。」\n(\"For a person in a public position to be involved in such misconduct is outrageous and regrettable to the utmost extreme.\")",
    "options": [
      "{極|きわ}まりない",
      "{極|きわ}まり",
      "を{禁|きん}じ{得|え}ない",
      "まみれである"
    ],
    "correctAnswer": "{極|きわ}まりない",
    "explanation": "〜{極|きわ}まりない (kiwamarinai) attaches directly to na-adjectives or nouns ({遺憾|いかん}{極|きわ}まりない, {失礼|しつれい}{極|きわ}まりない) to express an insurmountable, ultimate extreme without any limitation."
  },
  {
    "id": "item_n1_g1_2",
    "lessonId": "les_n1_gram_1",
    "itemType": "multiple_choice",
    "prompt": "Choose the most appropriate expression to complete the sentence:\n\n「{世界|せかい}{的|てき}なピアニストの{来日|らいにち}{公演|こうえん}は、{東京|とうきょう}サントリーホールでの{演奏|えんそう}を（　）、{全国|ぜんこく}{主要|しゅよう}5{都市|とし}で{順次|じゅんじ}{開催|かいさい}された。」\n(\"The world-renowned pianist's Japan tour, starting with the performance at Tokyo Suntory Hall, was held sequentially across five major cities.\")",
    "options": [
      "{皮切|かわき}りに",
      "{限|かぎ}りに",
      "よそに",
      "{先立|さきだ}って"
    ],
    "correctAnswer": "{皮切|かわき}りに",
    "explanation": "〜を{皮切|かわき}りに(して) (o kawakiri ni) expresses that one dynamic event serves as the prominent kickoff leading sequentially to a cascade of subsequent similar actions."
  },
  {
    "id": "item_n1_r1_1",
    "lessonId": "les_n1_read_1",
    "itemType": "multiple_choice",
    "passageText": "{言語|げんご}{決定|けってい}{論|ろん}の{再考|さいこう}とソシュール{的|てき}{記号|きごう}{論|ろん}の{現代|げんだい}{的|てき}{射程|しゃてい}\n\nソシュールが{喝破|かっぱ}した{言語|げんご}{記号|きごう}の{恣意|しい}{性|せい}（arbitrariness）は、{外界|がいかい}の{事物|じぶつ}が{先在|せんざい}し、それに{後天的|こうてんてき}にラベルが{付与|ふよ}されるという{素朴|そぼく}{実在|じつざい}{論|ろん}{的|てき}{言語|げんご}{観|かん}を{根底|こんてい}から{覆|くつがえ}した。{我々|われわれ}は{言語|げんご}という{分節|ぶんせつ}{体系|たいけい}（articulation）を{通|つう}じて{初|はじ}めて、{連続|れんぞく}{的|てき}な{混沌|こんとん}たる{世界|せかい}を{有意|ゆうい}{味|み}な{分節|ぶんせつ}{化|か}された{現実|げんじつ}として{知覚|ちかく}する。サピア＝ウォーフの{仮説|かせつ}が{極端|きょくたん}な{言語|げんご}{決定|けってい}{論|ろん}として{一時期|いちじき}{批判|ひはん}を{浴|あ}びたものの、{近年|きんねん}の{認知|にんち}{言語|げんご}{学|がく}{的|てき}{実証|じっしょう}{研究|けんきゅう}は、{文法|ぶんぽう}{範疇|はんちゅう}が{空間|くうかん}{認識|にんしき}や{事象|じしょう}{生起|せいき}の{因果|いんが}{帰属|きぞく}に{及|およ}ぼす{微細|びさい}な{無意識|むいしき}{的|てき}バイアスを{再|さい}{評価|ひょうか}しつつある。{我々|われわれ}の{認識|にんしき}{論|ろん}{的|てき}{主体性|しゅたいせい}は、{言語|げんご}という{媒介|ばいかい}{項|こう}から{完全|かんぜん}に{純化|じゅんか}された{客観|きゃっかん}{的|てき}{視座|しざ}を{獲得|かくとく}し{得|え}るのか。この{問|と}いは、{単|たん}なる{形而上学|けいじじょうがく}{的|てき}{好奇|こうき}{心|しん}にとどまらず、{多|た}{文化|ぶんか}{共生|きょうせい}{社会|しゃかい}における{相互|そうご}{主観|しゅかん}{的|てき}{合意|ごうい}の{限界|げんかい}{線|せん}を{規定|きてい}する{極|きわ}めて{実践|じっせん}{的|てき}なアポリアである。",
    "prompt": "According to the author, how does Saussure's concept of arbitrariness overturn the naive realist view of language?",
    "options": [
      "By demonstrating that language is an articulation system through which perceived reality is meaningfully structured, rather than labels affixed to pre-existing objects ({外界|がいかい}の{事物|じぶつ}が{先|せん}{在|ざい}するのではなく{言語|げんご}の{分節|ぶんせつ}{体系|たいけい}を{通|つう}じて{初|はじ}めて{現実|げんじつ}が{知覚|ちかく}されることを{示|しめ}した{点|てん})",
      "By proving that grammatical categories completely imprison the human mind into irreversible solipsism ({文法|ぶんぽう}{範疇|はんちゅう}が{人間|にんげん}を{不可逆|ふきゃがく}{的|てき}な{独|どく}{我|わが}{論|ろん}に{幽閉|ゆうへい}することを{証明|しょうめい}した{点|てん})",
      "By rejecting any practical necessity for intersubjective consensus in multicultural democracies ({多|た}{文化|ぶんか}{共生|きょうせい}{社会|しゃかい}における{合意|ごうい}{形成|けいせい}の{必要|ひつよう}{性|せい}を{完全|かんぜん}に{否定|ひてい}した{点|てん})",
      "By demonstrating that continuous physical chaos can be measured without cognitive bias ({物理|ぶつり}{的|てき}{混沌|こんとん}が{認知|にんち}バイアスなしに{測定|そくてい}{可能|かのう}であることを{示|しめ}した{点|てん})"
    ],
    "correctAnswer": "By demonstrating that language is an articulation system through which perceived reality is meaningfully structured, rather than labels affixed to pre-existing objects ({外界|がいかい}の{事物|じぶつ}が{先|せん}{在|ざい}するのではなく{言語|げんご}の{分節|ぶんせつ}{体系|たいけい}を{通|つう}じて{初|はじ}めて{現実|げんじつ}が{知覚|ちかく}されることを{示|しめ}した{点|てん})",
    "explanation": "The passage explicitly clarifies: 「{外界|がいかい}の{事物|じぶつ}が{先在|せんざい}し、それに{後天的|こうてんてき}にラベルが{付与|ふよ}されるという{素朴|そぼく}{実在|じつざい}{論|ろん}{的|てき}{言語|げんご}{観|かん}を{根底|こんてい}から{覆|くつがえ}した。{我々|われわれ}は{言語|げんご}という{分節|ぶんせつ}{体系|たいけい}（articulation）を{通|つう}じて{初|はじ}めて、{連続|れんぞく}{的|てき}な{混沌|こんとん}たる{世界|せかい}を{有意|ゆうい}{味|み}な{分節|ぶんせつ}{化|か}された{現実|げんじつ}として{知覚|ちかく}する」。"
  },
  {
    "id": "item_n1_star_1",
    "lessonId": "les_n1_exam_star",
    "itemType": "star_drill",
    "prompt": "Rearrange the numbered words to form a correct sentence, then choose the word that goes into the ★ position:\n\nいかなる　＿＿　＿＿　★　＿＿　{許|ゆる}されるものではない。\n(Whatever the justification may be, violent acts suppressing human rights cannot be condoned under any circumstances.)",
    "options": [
      "1: {名目|めいもく}の{下|もと}で",
      "2: {人権|じんけん}を",
      "3: {侵害|しんがい}する{行為|こうい}は",
      "4: あれ"
    ],
    "correctAnswer": "3: {侵害|しんがい}する{行為|こうい}は",
    "explanation": "The natural grammatical word order is: 「いかなる {名目|めいもく}の{下|もと}で(1) あれ(4) {人権|じんけん}を(2) {侵害|しんがい}する{行為|こうい}は(3)★ {許|ゆる}されるものではない。」 (Pattern: いかなる〜であれ = no matter what... it may be). Therefore, option 3 ({侵害|しんがい}する{行為|こうい}は) is in the ★ position."
  }
];
