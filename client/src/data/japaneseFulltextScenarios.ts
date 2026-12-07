// Curated Real-World Japanese Full-Text Writing Scenarios (JLPT N5-N1, 2 per level)
// Authoritative seed dataset aligned with docs/DOMAIN_BLUEPRINT.md Section 7.6
// Every modelText character resolves cleanly via KANA_SEEDS + NFD + SMALL_KANA_MAP + joyoVectors.json + AUTO_FILL_SET.

import { JapaneseWritingScenario } from '../../../shared/types';

export const JAPANESE_FULLTEXT_SCENARIOS: JapaneseWritingScenario[] = [
  // =========================================================================
  // JLPT N5 (2 Scenarios)
  // =========================================================================
  {
    id: 'jp_w_n5_chat_casual',
    jlptLevel: 'N5',
    format: 'chat_casual',
    targetRegister: 'CASUAL',
    titleJp: '{友|とも}だちからのラーメンの{誘|さそ}いに{返信|へんしん}する',
    titleId: 'Membalas Ajakan Makan Ramen dari Teman',
    titleEn: 'Replying to a Friend’s Ramen Invitation',
    contextSender: {
      nameJp: 'けんじ',
      roleId: 'Teman Sekelas',
      roleEn: 'Classmate',
      avatarChar: '健'
    },
    incomingMessages: [
      {
        sender: 'partner',
        textJp: '{土曜日|どようび}の{午後|ごご}、{渋谷|しぶや}でラーメン{食|た}べない？ひま？',
        meaningId: 'Sabtu siang mau makan ramen di Shibuya? Lagi luang?',
        meaningEn: 'Want to grab ramen in Shibuya Saturday afternoon? Are you free?',
        timestamp: '14:18'
      }
    ],
    promptId:
      'Balas pesan Kenji dalam ragam kasual akrab ({普通体|ふつうたい}). Tolak ajakan Sabtu siang karena ada kerja paruh waktu, lalu usulkan bertemu pada Minggu pagi jam 11 di Stasiun Shibuya.',
    promptEn:
      'Reply to Kenji in casual register ({普通体|ふつうたい}). Decline Saturday afternoon due to your part-time job, and suggest meeting Sunday at 11:00 AM at Shibuya Station.',
    minChars: 25,
    maxChars: 90,
    requiresEpistolaryStructure: false,
    keyPoints: [
      {
        id: 'kp_n5_chat_decline_work',
        labelId: 'Menolak akrab dan menyebut kerja paruh waktu',
        labelEn: 'Politely/casually decline and mention part-time job',
        patterns: ['アルバイト', 'バイト', '仕事', 'しごと', 'ごめん']
      },
      {
        id: 'kp_n5_chat_weekend_time',
        labelId: 'Menyebut waktu akhir pekan (Sabtu / Minggu)',
        labelEn: 'Mention weekend timing (Saturday / Sunday)',
        patterns: ['土曜', 'どよう', '日曜', 'にちよう', '十一時', '11時', '１１時']
      },
      {
        id: 'kp_n5_chat_counter_invite',
        labelId: 'Mengusulkan waktu atau tempat bertemu pengganti',
        labelEn: 'Propose an alternative meetup time or place',
        patterns: ['会おう', 'あおう', '行こう', 'いこう', 'どう', '渋谷', 'しぶや']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n5c_1',
        japanese: 'けんじくん、ごめん！',
        reading: 'けんじくん、ごめん！',
        romaji: 'Kenji-kun, gomen!',
        meaningId: 'Kenji, maaf!',
        meaningEn: 'Sorry, Kenji!',
        category: 'opening'
      },
      {
        id: 'pb_n5c_2',
        japanese: '土曜日の午後はアルバイトがあるんだ。',
        reading: 'どようびのごごはアルバイトがあるんだ。',
        romaji: 'Doyoubi no gogo wa arubaito ga aru nda.',
        meaningId: 'Sabtu siang ada kerja paruh waktu nih.',
        meaningEn: 'I have a part-time shift Saturday afternoon.',
        category: 'core'
      },
      {
        id: 'pb_n5c_3',
        japanese: '日曜日の朝はどう？',
        reading: 'にちようびのあさはどう？',
        romaji: 'Nichiyoubi no asa wa dou?',
        meaningId: 'Bagaimana kalau Minggu pagi?',
        meaningEn: 'How about Sunday morning?',
        category: 'connector'
      },
      {
        id: 'pb_n5c_4',
        japanese: '渋谷駅で',
        reading: 'しぶやえきで',
        romaji: 'Shibuya-eki de',
        meaningId: 'Di Stasiun Shibuya',
        meaningEn: 'At Shibuya Station',
        category: 'core'
      },
      {
        id: 'pb_n5c_5',
        japanese: '十一時に会おう！',
        reading: 'じゅういちじにあおう！',
        romaji: 'Juuichiji ni aou!',
        meaningId: 'Ayo ketemu jam 11!',
        meaningEn: 'Let’s meet at 11 o’clock!',
        category: 'closing'
      }
    ],
    modelText: 'けんじくん、ごめん！土曜日の午後はアルバイトがあるんだ。日曜日の朝はどう？渋谷駅で十一時に会おう！',
    modelMeaningId:
      'Kenji, maaf! Sabtu siang aku ada kerja paruh waktu. Bagaimana kalau Minggu pagi? Ayo ketemu jam 11 di Stasiun Shibuya!',
    modelMeaningEn:
      'Sorry, Kenji! I have a part-time job Saturday afternoon. How about Sunday morning? Let’s meet at Shibuya Station at 11!',
    modelRationaleId:
      'Menggunakan ragam kasual alami (ごめん, あるんだ, どう？, {会|あ}おう) tanpa kata ganti kaku {私|わたし}/あなた, sesuai jarak sosial antar teman sekelas.',
    modelRationaleEn:
      'Uses natural casual forms (ごめん, あるんだ, どう？, {会|あ}おう) without stiff pronouns {私|わたし}/あなた, matching close classmate rapport.',
    wordGloss: [
      { surface: 'ごめん', reading: 'ごめん', meaningId: 'maaf (akrab)', meaningEn: 'sorry (casual)' },
      { surface: '土曜日', reading: 'どようび', meaningId: 'hari Sabtu', meaningEn: 'Saturday' },
      { surface: '午後', reading: 'ごご', meaningId: 'siang / sore (PM)', meaningEn: 'afternoon' },
      { surface: 'アルバイト', reading: 'アルバイト', meaningId: 'kerja paruh waktu', meaningEn: 'part-time job' },
      { surface: '日曜日', reading: 'にちようび', meaningId: 'hari Minggu', meaningEn: 'Sunday' },
      { surface: '朝', reading: 'あさ', meaningId: 'pagi', meaningEn: 'morning' },
      { surface: '渋谷駅', reading: 'しぶやえき', meaningId: 'Stasiun Shibuya', meaningEn: 'Shibuya Station' },
      { surface: '十一時', reading: 'じゅういちじ', meaningId: 'pukul 11', meaningEn: '11 o’clock' },
      { surface: '会おう', reading: 'あおう', meaningId: 'ayo bertemu (bentuk ajakan)', meaningEn: 'let’s meet (volitional)' }
    ]
  },

  {
    id: 'jp_w_n5_diary_nikki',
    jlptLevel: 'N5',
    format: 'diary_nikki',
    targetRegister: 'POLITE',
    titleJp: '{今日|きょう}の{日記|にっき}を{書|か}く',
    titleId: 'Menulis Catatan Harian Singkat (Nikki)',
    titleEn: 'Writing a Short Daily Diary (Nikki)',
    contextSender: {
      nameJp: '{日記|にっき}ノート',
      roleId: 'Buku Harian Malam (です・ます体)',
      roleEn: 'Evening Journal (Desu/Masu)',
      avatarChar: '日'
    },
    promptId:
      'Tulis catatan harian singkat (nikki) tentang cuaca hari ini, kegiatan belajar bahasa Jepang di kafe bersama teman, dan makan malam di rumah menggunakan ragam sopan (です・ます体).',
    promptEn:
      'Write a short daily diary entry (nikki) about today’s weather, studying Japanese at a cafe with a friend, and having dinner at home in polite style (です・ます体).',
    minChars: 35,
    maxChars: 100,
    requiresEpistolaryStructure: false,
    keyPoints: [
      {
        id: 'kp_n5_diary_weather',
        labelId: 'Menceritakan cuaca hari ini',
        labelEn: 'Mention today’s weather',
        patterns: ['天気', 'てんき', '晴れ', 'はれ', '雨', 'あめ']
      },
      {
        id: 'kp_n5_diary_study',
        labelId: 'Menyebut aktivitas belajar bersama teman',
        labelEn: 'Describe studying Japanese with a friend',
        patterns: ['勉強', 'べんきょう', 'カフェ', '友だち', '友達', 'ともだち']
      },
      {
        id: 'kp_n5_diary_dinner',
        labelId: 'Menyebut makan malam dan kesannya',
        labelEn: 'Mention dinner and your impression',
        patterns: ['食べました', 'たべました', 'カレー', 'おいしかった', '美味しかった']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n5d_1',
        japanese: '今日はとてもいい天気でした。',
        reading: 'きょうはとてもいいてんきでした。',
        romaji: 'Kyou wa totemo ii tenki deshita.',
        meaningId: 'Hari ini cuacanya sangat cerah.',
        meaningEn: 'The weather was very nice today.',
        category: 'opening'
      },
      {
        id: 'pb_n5d_2',
        japanese: '朝、友だちとカフェで',
        reading: 'あさ、ともだちとカフェで',
        romaji: 'Asa, tomodachi to kafe de',
        meaningId: 'Pagi harinya, di kafe bersama teman',
        meaningEn: 'In the morning, at a cafe with a friend',
        category: 'core'
      },
      {
        id: 'pb_n5d_3',
        japanese: '日本語を勉強しました。',
        reading: 'にほんごをべんきょうしました。',
        romaji: 'Nihongo wo benkyou shimashita.',
        meaningId: 'Belajar bahasa Jepang.',
        meaningEn: 'Studied Japanese.',
        category: 'core'
      },
      {
        id: 'pb_n5d_4',
        japanese: '夜、家でカレーを食べました。',
        reading: 'よる、いえでカレーをたべました。',
        romaji: 'Yoru, ie de karee wo tabemashita.',
        meaningId: 'Malamnya, makan kari di rumah.',
        meaningEn: 'At night, ate curry at home.',
        category: 'connector'
      },
      {
        id: 'pb_n5d_5',
        japanese: 'おいしかったです。',
        reading: 'おいしかったです。',
        romaji: 'Oishikatta desu.',
        meaningId: 'Rasanya enak.',
        meaningEn: 'It was delicious.',
        category: 'closing'
      }
    ],
    modelText: '今日はとてもいい天気でした。朝、友だちとカフェで日本語を勉強しました。夜、家でカレーを食べました。おいしかったです。',
    modelMeaningId:
      'Hari ini cuacanya sangat cerah. Pagi hari saya belajar bahasa Jepang bersama teman di kafe. Malam hari saya makan kari di rumah. Rasanya enak.',
    modelMeaningEn:
      'Today had very nice weather. In the morning, I studied Japanese with a friend at a cafe. At night, I ate curry at home. It was delicious.',
    modelRationaleId:
      'Semua kalimat konsisten memakai bentuk lampau sopan (でした・しました・かったです) dengan penanda waktu kronologis yang rapi ({朝|あさ} → {夜|よる}) dan partikel lokasi aktivitas で.',
    modelRationaleEn:
      'Every sentence maintains consistent polite past tense (でした・しました・かったです) with chronological time markers ({朝|あさ} → {夜|よる}) and the action-location particle で.',
    wordGloss: [
      { surface: '今日', reading: 'きょう', meaningId: 'hari ini', meaningEn: 'today' },
      { surface: '天気', reading: 'てんき', meaningId: 'cuaca', meaningEn: 'weather' },
      { surface: '友だち', reading: 'ともだち', meaningId: 'teman', meaningEn: 'friend' },
      { surface: 'カフェ', reading: 'カフェ', meaningId: 'kafe', meaningEn: 'cafe' },
      { surface: '日本語', reading: 'にほんご', meaningId: 'bahasa Jepang', meaningEn: 'Japanese language' },
      { surface: '勉強しました', reading: 'べんきょうしました', meaningId: 'telah belajar', meaningEn: 'studied' },
      { surface: '夜', reading: 'よる', meaningId: 'malam', meaningEn: 'night' },
      { surface: '家', reading: 'いえ', meaningId: 'rumah', meaningEn: 'home' },
      { surface: 'カレー', reading: 'カレー', meaningId: 'kari', meaningEn: 'curry' },
      { surface: 'おいしかったです', reading: 'おいしかったです', meaningId: 'enak (lampau)', meaningEn: 'was delicious' }
    ]
  },

  // =========================================================================
  // JLPT N4 (2 Scenarios)
  // =========================================================================
  {
    id: 'jp_w_n4_chat_polite',
    jlptLevel: 'N4',
    format: 'chat_polite',
    targetRegister: 'POLITE',
    titleJp: 'アルバイトの{先輩|せんぱい}に{遅刻|ちこく}の{連絡|れんらく}をする',
    titleId: 'Memberi Kabar Keterlambatan ke Senior Kerja',
    titleEn: 'Notifying a Workplace Senior About Arriving Late',
    contextSender: {
      nameJp: '{高橋先輩|たかはしせんぱい}',
      roleId: 'Senior Kerja Paruh Waktu',
      roleEn: 'Part-Time Shift Senior',
      avatarChar: '高'
    },
    incomingMessages: [
      {
        sender: 'partner',
        textJp: '{今日|きょう}の{夕方|ゆうがた}、{五時|ごじ}からシフトに{入|はい}れる？{人|ひと}が{足|た}りなくて{困|こま}っているんだ。',
        meaningId: 'Sore ini bisa masuk shift jam 5? Kami lagi kekurangan orang nih.',
        meaningEn: 'Can you cover the 5 PM shift this evening? We are short-staffed.',
        timestamp: '13:40'
      }
    ],
    promptId:
      'Balas pesan Takahashi-senpai dalam ragam sopan (です・ます体). Sampaikan sapaan/maaf, jelaskan bahwa kuliah Jumat berlangsung agak lama sehingga terlambat 15 menit, dan pastikan Anda bisa tinggal sampai shift selesai.',
    promptEn:
      'Reply to Takahashi-senpai in polite register (です・ます体). Open with a courteous greeting/apology, explain that Friday class runs long causing a 15-minute delay, and confirm you can stay until closing.',
    minChars: 45,
    maxChars: 120,
    requiresEpistolaryStructure: false,
    keyPoints: [
      {
        id: 'kp_n4_chat_greeting',
        labelId: 'Sapaan kerja atau permintaan maaf sopan',
        labelEn: 'Courteous greeting or polite apology',
        patterns: ['お疲れ様', 'おつかれさま', 'すみません', '申し訳', 'もうしわけ']
      },
      {
        id: 'kp_n4_chat_class_reason',
        labelId: 'Alasan kelas / kuliah berlangsung lama',
        labelEn: 'Reason that class runs long',
        patterns: ['授業', 'じゅぎょう', 'クラス', '長引', 'ながび']
      },
      {
        id: 'kp_n4_chat_lateness',
        labelId: 'Keterangan terlambat (15 menit)',
        labelEn: 'State the 15-minute delay',
        patterns: ['遅れ', 'おくれ', '十五分', '15分', '１５分']
      },
      {
        id: 'kp_n4_chat_stay_closing',
        labelId: 'Konfirmasi bisa tinggal sampai akhir shift',
        labelEn: 'Confirm staying until closing',
        patterns: ['終わり', 'おわり', '残る', 'のこる', '残れ', '最後まで', 'さいごまで']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n4c_1',
        japanese: '高橋先輩、お疲れ様です。',
        reading: 'たかはしせんぱい、おつかれさまです。',
        romaji: 'Takahashi-senpai, otsukaresama desu.',
        meaningId: 'Senior Takahashi, terima kasih atas kerja kerasnya.',
        meaningEn: 'Takahashi-senpai, thank you for your hard work.',
        category: 'opening'
      },
      {
        id: 'pb_n4c_2',
        japanese: 'すみませんが、',
        reading: 'すみませんが、',
        romaji: 'Sumimasen ga,',
        meaningId: 'Mohon maaf, namun...',
        meaningEn: 'I’m sorry, but...',
        category: 'connector'
      },
      {
        id: 'pb_n4c_3',
        japanese: '金曜日の授業が長引くので、',
        reading: 'きんようびのじゅぎょうがながびくので、',
        romaji: 'Kinyoubi no jugyou ga nagabiku node,',
        meaningId: 'Karena kuliah hari Jumat berlangsung lama,',
        meaningEn: 'Because Friday’s class runs long,',
        category: 'core'
      },
      {
        id: 'pb_n4c_4',
        japanese: '十五分遅れてしまいます。',
        reading: 'じゅうごふんおくれてしまいます。',
        romaji: 'Juugofun okurete shimaimasu.',
        meaningId: 'Saya jadi terlambat lima belas menit.',
        meaningEn: 'I will end up arriving 15 minutes late.',
        category: 'core'
      },
      {
        id: 'pb_n4c_5',
        japanese: '終わりまで残ることができますから、',
        reading: 'おわりまでのこることができますから、',
        romaji: 'Owari made nokoru koto ga dekimasu kara,',
        meaningId: 'Karena saya bisa tinggal sampai selesai,',
        meaningEn: 'Since I can stay until closing,',
        category: 'core'
      },
      {
        id: 'pb_n4c_6',
        japanese: 'よろしくお願いします。',
        reading: 'よろしくおねがいします。',
        romaji: 'Yoroshiku onegai shimasu.',
        meaningId: 'Mohon pengertian dan bantuannya.',
        meaningEn: 'Thank you in advance.',
        category: 'closing'
      }
    ],
    modelText: '高橋先輩、お疲れ様です。すみませんが、金曜日の授業が長引くので、十五分遅れてしまいます。終わりまで残ることができますから、よろしくお願いします。',
    modelMeaningId:
      'Senior Takahashi, terima kasih atas kerja kerasnya. Mohon maaf, karena kuliah hari Jumat berlangsung lama, saya akan terlambat lima belas menit. Saya bisa tinggal sampai selesai, jadi mohon pengertiannya.',
    modelMeaningEn:
      'Takahashi-senpai, thank you for your hard work. I’m sorry, but Friday’s class runs long so I will be fifteen minutes late. I can stay until closing, so thank you for understanding.',
    modelRationaleId:
      'Memadukan sapaan kerja お{疲|つか}れ{様|さま}です, peredam すみませんが, bentuk penyesalan 〜てしまいます, dan potensi sopan {残|のこ}ることができます dengan konsistensi penuh です・ます{体|たい}.',
    modelRationaleEn:
      'Combines the workplace greeting お{疲|つか}れ{様|さま}です, cushion すみませんが, regrettable 〜てしまいます, and polite potential {残|のこ}ることができます consistently in です・ます{体|たい}.',
    wordGloss: [
      { surface: '先輩', reading: 'せんぱい', meaningId: 'senior', meaningEn: 'senior colleague' },
      { surface: 'お疲れ様です', reading: 'おつかれさまです', meaningId: 'salam kerja / terima kasih atas kerja kerasnya', meaningEn: 'workplace greeting' },
      { surface: '授業', reading: 'じゅぎょう', meaningId: 'kuliah / pelajaran', meaningEn: 'class / lecture' },
      { surface: '長引く', reading: 'ながびく', meaningId: 'berlangsung lama / molor', meaningEn: 'to drag on / run long' },
      { surface: '遅れてしまいます', reading: 'おくれてしまいます', meaningId: 'jadi terlambat (nuansa menyesal)', meaningEn: 'regrettably arrive late' },
      { surface: '残る', reading: 'のこる', meaningId: 'tinggal / tetap di tempat', meaningEn: 'to stay / remain' },
      { surface: 'よろしくお願いします', reading: 'よろしくおねがいします', meaningId: 'mohon bantuannya', meaningEn: 'thank you / please treat me kindly' }
    ]
  },

  {
    id: 'jp_w_n4_email_semiformal',
    jlptLevel: 'N4',
    format: 'email_semiformal',
    targetRegister: 'POLITE',
    titleJp: '{先生|せんせい}に{欠席|けっせき}{連絡|れんらく}のメールを{送|おく}る',
    titleId: 'Surel Izin Tidak Masuk Kelas ke Guru',
    titleEn: 'Semi-Formal Absence Email to Your Teacher',
    contextSender: {
      nameJp: '{佐藤先生|さとうせんせい}',
      roleId: 'Dosen Bahasa Jepang',
      roleEn: 'Japanese Language Instructor',
      avatarChar: '佐'
    },
    promptId:
      'Tulis surel kepada Satō-sensei ({佐藤先生|さとうせんせい}) dengan struktur pembuka, isi, dan penutup. Jelaskan Anda demam sejak kemarin, mohon izin tidak masuk kelas hari ini, dan sampaikan bahwa tugas akan dikirim besok lewat surel.',
    promptEn:
      'Write a structured email (opening, body, closing) to Satō-sensei ({佐藤先生|さとうせんせい}). Explain you have had a fever since yesterday, ask permission to miss today’s class, and promise to email the assignment by tomorrow.',
    minChars: 55,
    maxChars: 140,
    requiresEpistolaryStructure: true,
    keyPoints: [
      {
        id: 'kp_n4_email_salutation',
        labelId: 'Sapaan hormat kepada guru (佐藤先生 / お世話)',
        labelEn: 'Respectful salutation to the teacher',
        patterns: ['先生', 'せんせい', 'お世話', 'おせわ']
      },
      {
        id: 'kp_n4_email_fever',
        labelId: 'Alasan kesehatan (demam sejak kemarin)',
        labelEn: 'Health reason (fever since yesterday)',
        patterns: ['熱', 'ねつ', '病気', '体調', 'たいちょう', 'かぜ', '風邪']
      },
      {
        id: 'kp_n4_email_absence',
        labelId: 'Permohonan izin tidak masuk kelas',
        labelEn: 'Request permission to be absent from class',
        patterns: ['休ませて', 'やすませて', '休み', 'やすみ', '欠席', 'けっせき']
      },
      {
        id: 'kp_n4_email_homework',
        labelId: 'Janji pengiriman tugas lewat surel besok',
        labelEn: 'Promise to send homework via email by tomorrow',
        patterns: ['課題', 'かだい', '宿題', 'しゅくだい', 'メール', '送り', 'おくり']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n4e_1',
        japanese: '佐藤先生、いつもお世話になっております。',
        reading: 'さとうせんせい、いつもおせわになっております。',
        romaji: 'Satou-sensei, itsumo osewa ni natte orimasu.',
        meaningId: 'Guru Sato, terima kasih atas bimbingannya selalu.',
        meaningEn: 'Prof. Sato, thank you always for your guidance.',
        category: 'opening'
      },
      {
        id: 'pb_n4e_2',
        japanese: 'すみませんが、昨日から熱があって、',
        reading: 'すみませんが、きのうからねつがあって、',
        romaji: 'Sumimasen ga, kinou kara netsu ga atte,',
        meaningId: 'Mohon maaf, sejak kemarin saya demam,',
        meaningEn: 'I apologize, I have had a fever since yesterday,',
        category: 'core'
      },
      {
        id: 'pb_n4e_3',
        japanese: '今日の授業を休ませていただけませんか。',
        reading: 'きょうのじゅぎょうをやすませていただけませんか。',
        romaji: 'Kyou no jugyou wo yasumasete itadakemasen ka.',
        meaningId: 'Bolehkah saya izin tidak masuk kelas hari ini?',
        meaningEn: 'May I please be excused from today’s class?',
        category: 'core'
      },
      {
        id: 'pb_n4e_4',
        japanese: '課題は明日までにメールで送ります。',
        reading: 'かだいはあしたまでにメールでおくります。',
        romaji: 'Kadai wa ashita made ni meeru de okurimasu.',
        meaningId: 'Tugas akan saya kirim lewat surel paling lambat besok.',
        meaningEn: 'I will submit the assignment by email by tomorrow.',
        category: 'connector'
      },
      {
        id: 'pb_n4e_5',
        japanese: 'よろしくお願いいたします。',
        reading: 'よろしくおねがいいたします。',
        romaji: 'Yoroshiku onegai itashimasu.',
        meaningId: 'Atas perhatiannya saya ucapkan terima kasih.',
        meaningEn: 'Thank you very much for your understanding.',
        category: 'closing'
      }
    ],
    modelText: '佐藤先生、いつもお世話になっております。すみませんが、昨日から熱があって、今日の授業を休ませていただけませんか。課題は明日までにメールで送ります。よろしくお願いいたします。',
    modelMeaningId:
      'Guru Sato, terima kasih atas bimbingannya selalu. Mohon maaf, sejak kemarin saya demam; bolehkah saya izin tidak masuk kelas hari ini? Tugas akan saya kirim lewat surel paling lambat besok. Terima kasih banyak.',
    modelMeaningEn:
      'Prof. Sato, thank you always for your guidance. I apologize, but I have had a fever since yesterday—may I be excused from today’s class? I will send the assignment by email by tomorrow. Thank you kindly.',
    modelRationaleId:
      'Struktur surel akademik Jepang lengkap: sapaan baku いつもお{世話|せわ}になっております, permohonan kausatif sopan {休|やす}ませていただけませんか, batas waktu jelas {明日|あした}までに, dan penutup よろしくお{願|ねが}いいたします.',
    modelRationaleEn:
      'Complete Japanese academic email frame: standard opening いつもお{世話|せわ}になっております, polite causative request {休|やす}ませていただけませんか, clear deadline {明日|あした}までに, and closing よろしくお{願|ねが}いいたします.',
    wordGloss: [
      { surface: 'お世話になっております', reading: 'おせわになっております', meaningId: 'terima kasih atas bantuannya selama ini', meaningEn: 'thank you for your continued support' },
      { surface: '昨日', reading: 'きのう', meaningId: 'kemarin', meaningEn: 'yesterday' },
      { surface: '熱', reading: 'ねつ', meaningId: 'demam', meaningEn: 'fever' },
      { surface: '休ませていただけませんか', reading: 'やすませていただけませんか', meaningId: 'bolehkah saya izin libur/absen', meaningEn: 'could you let me take a leave' },
      { surface: '課題', reading: 'かだい', meaningId: 'tugas kuliah', meaningEn: 'assignment' },
      { surface: '明日までに', reading: 'あしたまでに', meaningId: 'paling lambat besok', meaningEn: 'by tomorrow' },
      { surface: '送ります', reading: 'おくります', meaningId: 'mengirim', meaningEn: 'will send' }
    ]
  },

  // =========================================================================
  // JLPT N3 (2 Scenarios)
  // =========================================================================
  {
    id: 'jp_w_n3_chat_casual',
    jlptLevel: 'N3',
    format: 'chat_casual',
    targetRegister: 'CASUAL',
    titleJp: 'インターンで{悩|なや}む{友|とも}だちに{助言|じょげん}する',
    titleId: 'Memberi Saran ke Sahabat Soal Tawaran Magang',
    titleEn: 'Advising a Close Friend on an Internship Offer',
    contextSender: {
      nameJp: 'みか',
      roleId: 'Sahabat Kampus',
      roleEn: 'University Close Friend',
      avatarChar: '美'
    },
    incomingMessages: [
      {
        sender: 'partner',
        textJp: '{実|じつ}は{東京|とうきょう}の{会社|かいしゃ}からインターンの{内定|ないてい}をもらったんだけど、{家|いえ}から{遠|とお}くて{卒論|そつろん}と{両立|りょうりつ}できるか{不安|ふあん}なんだよね…。どう{思|おも}う？',
        meaningId: 'Sebenarnya aku dapat tawaran magang di Tokyo, tapi jauh dari rumah dan takut tidak seimbang sama skripsi... Menurutmu gimana?',
        meaningEn: 'I actually got an internship offer from a Tokyo company, but it’s far from home and I’m worried about balancing it with my thesis... What do you think?',
        timestamp: '20:05'
      }
    ],
    promptId:
      'Balas pesan Mika dalam ragam kasual hangat ({普通体|ふつうたい}). Ucapkan selamat atas penerimaannya, dorong dia untuk mencoba jika itu pekerjaan impiannya, dan sarankan berkonsultasi untuk mulai beberapa hari seminggu tanpa memaksakan diri.',
    promptEn:
      'Reply to Mika in warm casual register ({普通体|ふつうたい}). Congratulate her on the offer, encourage trying it if it’s her desired field, and suggest asking whether she can start part-time a few days a week.',
    minChars: 50,
    maxChars: 130,
    requiresEpistolaryStructure: false,
    keyPoints: [
      {
        id: 'kp_n3_chat_congrats',
        labelId: 'Ucapan selamat atau empati atas kondisinya',
        labelEn: 'Congratulate or empathize with her situation',
        patterns: ['おめでとう', '大変そう', 'たいへんそう', 'すごい', '内定']
      },
      {
        id: 'kp_n3_chat_encourage',
        labelId: 'Dorongan mencoba jika sesuai bidang yang diinginkan',
        labelEn: 'Encourage trying it if it fits her dream work',
        patterns: ['挑戦', 'ちょうせん', 'やってみた', 'ほうがいい', '方がいい', '仕事']
      },
      {
        id: 'kp_n3_chat_compromise',
        labelId: 'Saran kompromi atau konsultasi jadwal',
        labelEn: 'Suggest compromising or consulting on schedule',
        patterns: ['相談', 'そうだん', '無理せず', 'むりせず', '週', 'しゅう', '数日']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n3c_1',
        japanese: 'みか、内定おめでとう！',
        reading: 'みか、ないていおめでとう！',
        romaji: 'Mika, naitei omedetou!',
        meaningId: 'Mika, selamat atas penerimaannya!',
        meaningEn: 'Mika, congrats on the offer!',
        category: 'opening'
      },
      {
        id: 'pb_n3c_2',
        japanese: '通うのが大変そうだけど、',
        reading: 'かようのがたいへんそうだけど、',
        romaji: 'Kayou no ga taihen sou dakedo,',
        meaningId: 'Komuternya kelihatan berat, tapi',
        meaningEn: 'The commute sounds tough, though',
        category: 'connector'
      },
      {
        id: 'pb_n3c_3',
        japanese: '自分のやりたい仕事なら挑戦してみたほうがいいよ。',
        reading: 'じぶんのやりたいしごとならちょうせんしてみたほうがいいよ。',
        romaji: 'Jibun no yaritai shigoto nara chousen shite mita hou ga ii yo.',
        meaningId: 'Kalau itu pekerjaan yang ingin kamu lakukan, sebaiknya coba saja.',
        meaningEn: 'If it’s work you truly want to do, you should give it a shot.',
        category: 'core'
      },
      {
        id: 'pb_n3c_4',
        japanese: '最初は無理せず、',
        reading: 'さいしょはむりせず、',
        romaji: 'Saisho wa muri sezu,',
        meaningId: 'Di awal tanpa memaksakan diri,',
        meaningEn: 'Without overdoing it at first,',
        category: 'connector'
      },
      {
        id: 'pb_n3c_5',
        japanese: '週に数日から始められるか相談してみたら？',
        reading: 'しゅうにすうじつからはじめられるかそうだんしてみたら？',
        romaji: 'Shuu ni suujitsu kara hajimerareru ka soudan shite mitara?',
        meaningId: 'Bagaimana kalau coba konsultasi apa bisa mulai beberapa hari seminggu?',
        meaningEn: 'Why not ask if you can start a few days a week?',
        category: 'closing'
      }
    ],
    modelText: 'みか、内定おめでとう！通うのが大変そうだけど、自分のやりたい仕事なら挑戦してみたほうがいいよ。最初は無理せず、週に数日から始められるか相談してみたら？',
    modelMeaningId:
      'Mika, selamat atas penerimaannya! Pulang-perginya kelihatan berat, tapi kalau itu pekerjaan yang benar-benar ingin kamu lakukan, sebaiknya coba saja. Di awal jangan memaksakan diri, bagaimana kalau coba tanyakan apakah bisa mulai beberapa hari seminggu?',
    modelMeaningEn:
      'Mika, congrats on the offer! The commute looks tough, but if it’s work you want to do, you should definitely try it. Without overdoing it at first, why not ask if you can start a few days a week?',
    modelRationaleId:
      'Memakai pola N3 secara alami dalam ragam kasual: 〜そうだけど (kesan + kontras), 〜なら〜たほうがいいよ (saran kondisional), 〜せず (tanpa melakukan), dan 〜てみたら？ (usulan lembut).',
    modelRationaleEn:
      'Deploys N3 patterns naturally in casual speech: 〜そうだけど (appearance + contrast), 〜なら〜たほうがいいよ (conditional advice), 〜せず (without doing), and 〜てみたら？ (gentle suggestion).',
    wordGloss: [
      { surface: '内定', reading: 'ないてい', meaningId: 'tawaran penerimaan resmi', meaningEn: 'informal job/internship offer' },
      { surface: '通う', reading: 'かよう', meaningId: 'pulang-pergi (komuter)', meaningEn: 'to commute' },
      { surface: '大変そう', reading: 'たいへんそう', meaningId: 'tampak berat', meaningEn: 'seems tough' },
      { surface: '挑戦してみたほうがいい', reading: 'ちょうせんしてみたほうがいい', meaningId: 'sebaiknya mencoba tantangan', meaningEn: 'better to try taking on the challenge' },
      { surface: '無理せず', reading: 'むりせず', meaningId: 'tanpa memaksakan diri', meaningEn: 'without overexerting yourself' },
      { surface: '数日', reading: 'すうじつ', meaningId: 'beberapa hari', meaningEn: 'a few days' },
      { surface: '相談してみたら', reading: 'そうだんしてみたら', meaningId: 'bagaimana kalau coba konsultasi', meaningEn: 'why not try consulting' }
    ]
  },

  {
    id: 'jp_w_n3_diary_nikki',
    jlptLevel: 'N3',
    format: 'diary_nikki',
    targetRegister: 'CASUAL',
    titleJp: '{自転車通勤|じてんしゃつうきん}についての{振|ふ}り{返|かえ}り{日記|にっき}',
    titleId: 'Catatan Refleksi Bersepeda ke Kampus/Kantor',
    titleEn: 'Reflective Journal on Commuting by Bicycle',
    contextSender: {
      nameJp: '{振|ふ}り{返|かえ}り{日記|にっき}',
      roleId: 'Jurnal Pribadi (だ・である{体|たい})',
      roleEn: 'Personal Journal (Plain Style)',
      avatarChar: '記'
    },
    promptId:
      'Tulis catatan refleksi (nikki) dalam ragam biasa ({普通体|ふつうたい} / だ・である{体|たい}) tentang keputusan berhenti naik kereta dan beralih ke sepeda, sisi berat saat hari hujan, serta hal menyenangkan kecil yang Anda temukan di sepanjang jalan.',
    promptEn:
      'Write a reflective diary entry (nikki) in plain style ({普通体|ふつうたい}) about deciding to commute by bicycle instead of train, the challenge on rainy days, and a pleasant discovery along the route.',
    minChars: 45,
    maxChars: 120,
    requiresEpistolaryStructure: false,
    keyPoints: [
      {
        id: 'kp_n3_diary_decision',
        labelId: 'Keputusan mengganti kereta ke sepeda (〜ことにした)',
        labelEn: 'Decision to switch from train to bicycle',
        patterns: ['ことにした', 'やめて', '自転車', 'じてんしゃ', '電車', 'でんしゃ']
      },
      {
        id: 'kp_n3_diary_challenge',
        labelId: 'Tantangan cuaca / hari hujan',
        labelEn: 'Challenge of weather / rainy days',
        patterns: ['雨', 'あめ', '大変', 'たいへん', 'つらい']
      },
      {
        id: 'kp_n3_diary_positive',
        labelId: 'Hal positif yang ditemukan (〜おかげで / 楽しみ)',
        labelEn: 'Positive discovery (〜おかげで / enjoyment)',
        patterns: ['おかげで', '楽しみ', 'たのしみ', '見つけた', 'みつけた', '増えた', 'ふえた']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n3d_1',
        japanese: '今月から電車をやめて',
        reading: 'こんげつからでんしゃをやめて',
        romaji: 'Kongetsu kara densha wo yamete',
        meaningId: 'Mulai bulan ini berhenti naik kereta dan',
        meaningEn: 'Starting this month, stopping the train and',
        category: 'opening'
      },
      {
        id: 'pb_n3d_2',
        japanese: '自転車で通うことにした。',
        reading: 'じてんしゃでかようことにした。',
        romaji: 'Jitensha de kayou koto ni shita.',
        meaningId: 'Memutuskan pulang-pergi naik sepeda.',
        meaningEn: 'Decided to commute by bicycle.',
        category: 'core'
      },
      {
        id: 'pb_n3d_3',
        japanese: '雨の日は少し大変だが、',
        reading: 'あめのひはすこしたいへんだが、',
        romaji: 'Ame no hi wa sukoshi taihen da ga,',
        meaningId: 'Hari hujan memang agak berat, namun',
        meaningEn: 'Rainy days are a bit tough, yet',
        category: 'connector'
      },
      {
        id: 'pb_n3d_4',
        japanese: '川沿いに静かなパン屋を見つけたおかげで、',
        reading: 'かわぞいにしずかなパンやをみつけたおかげで、',
        romaji: 'Kawazoi ni shizuka na panya wo mitsuketa okage de,',
        meaningId: 'Berkat menemukan toko roti tenang di tepi sungai,',
        meaningEn: 'Thanks to finding a quiet bakery along the river,',
        category: 'core'
      },
      {
        id: 'pb_n3d_5',
        japanese: '毎朝の楽しみが増えた。',
        reading: 'まいあさのたのしみがふえた。',
        romaji: 'Maiasa no tanoshimi ga fueta.',
        meaningId: 'Kesenangan setiap pagi pun bertambah.',
        meaningEn: 'My joy every morning has grown.',
        category: 'closing'
      }
    ],
    modelText: '今月から電車をやめて自転車で通うことにした。雨の日は少し大変だが、川沿いに静かなパン屋を見つけたおかげで、毎朝の楽しみが増えた。',
    modelMeaningId:
      'Mulai bulan ini saya berhenti naik kereta dan memutuskan pulang-pergi naik sepeda. Hari hujan memang agak berat, tetapi berkat menemukan toko roti yang tenang di tepi sungai, kesenangan setiap pagi pun bertambah.',
    modelMeaningEn:
      'Starting this month, I stopped taking the train and decided to commute by bicycle. Rainy days are a bit tough, but thanks to finding a quiet bakery along the river, I have more to look forward to each morning.',
    modelRationaleId:
      'Gaya jurnal reflektif autentik Jepang ({普通体|ふつうたい}) dengan tata bahasa N3 〜ことにした (keputusan pribadi), kontras singkat 〜だが, dan sebab bernuansa syukur 〜おかげで.',
    modelRationaleEn:
      'Authentic Japanese reflective journal register ({普通体|ふつうたい}) featuring N3 〜ことにした (personal decision), crisp contrast 〜だが, and grateful causation 〜おかげで.',
    wordGloss: [
      { surface: '今月から', reading: 'こんげつから', meaningId: 'mulai bulan ini', meaningEn: 'from this month' },
      { surface: '自転車', reading: 'じてんしゃ', meaningId: 'sepeda', meaningEn: 'bicycle' },
      { surface: '通うことにした', reading: 'かようことにした', meaningId: 'memutuskan untuk berkomuter', meaningEn: 'decided to commute' },
      { surface: '川沿い', reading: 'かわぞい', meaningId: 'sepanjang tepi sungai', meaningEn: 'along the river' },
      { surface: '静かな', reading: 'しずかな', meaningId: 'tenang', meaningEn: 'quiet' },
      { surface: 'パン屋', reading: 'パンや', meaningId: 'toko roti', meaningEn: 'bakery' },
      { surface: 'おかげで', reading: 'おかげで', meaningId: 'berkat...', meaningEn: 'thanks to...' },
      { surface: '増えた', reading: 'ふえた', meaningId: 'bertambah', meaningEn: 'increased' }
    ]
  },

  // =========================================================================
  // JLPT N2 (2 Scenarios)
  // =========================================================================
  {
    id: 'jp_w_n2_email_semiformal',
    jlptLevel: 'N2',
    format: 'email_semiformal',
    targetRegister: 'FORMAL_KEIGO',
    titleJp: '{上司|じょうし}に{会議|かいぎ}{日程|にってい}の{変更|へんこう}をお{願|ねが}いするメール',
    titleId: 'Surel Perubahan Jadwal Rapat kepada Atasan',
    titleEn: 'Workplace Email Requesting a Meeting Reschedule',
    contextSender: {
      nameJp: '{田中部長|たなかぶちょう}',
      roleId: 'Kepala Bagian (Atasan Langsung)',
      roleEn: 'Department Manager',
      avatarChar: '田'
    },
    promptId:
      'Tulis surel kerja berstruktur (Pembuka, Isi, Penutup) kepada Tanaka-buchō ({田中部長|たなかぶちょう}) dalam bahasa Keigo. Minta penjadwalan ulang rapat besok ke Kamis siang karena revisi dokumen masih memakan waktu, dan tutup dengan permintaan maaf resmi.',
    promptEn:
      'Write a structured workplace email (Opening, Body, Closing) to Tanaka-buchō ({田中部長|たなかぶちょう}) in Keigo. Request rescheduling tomorrow’s meeting to Thursday afternoon as document revisions are taking time, and close with a formal apology.',
    minChars: 60,
    maxChars: 150,
    requiresEpistolaryStructure: true,
    keyPoints: [
      {
        id: 'kp_n2_email_boss',
        labelId: 'Sapaan atasan internal (田中部長 / お疲れ様です)',
        labelEn: 'Internal greeting to manager',
        patterns: ['部長', 'ぶちょう', 'お疲れ様', 'おつかれさま', 'お世話']
      },
      {
        id: 'kp_n2_email_reason',
        labelId: 'Alasan revisi dokumen memerlukan waktu',
        labelEn: 'Reason that document revisions take time',
        patterns: ['資料', 'しりょう', '修正', 'しゅうせい', '時間', 'じかん']
      },
      {
        id: 'kp_n2_email_reschedule',
        labelId: 'Usulan jadwal baru (Kamis) + permohonan Keigo',
        labelEn: 'Propose Thursday reschedule with Keigo request',
        patterns: ['木曜', 'もくよう', '変更', 'へんこう', 'いただけないでしょうか', 'いただけますでしょうか']
      },
      {
        id: 'kp_n2_email_apology',
        labelId: 'Permintaan maaf bisnis resmi (申し訳ございません)',
        labelEn: 'Formal business apology (申し訳ございません)',
        patterns: ['申し訳ございません', 'もうしわけございません', 'お詫び', 'おわび', 'ご迷惑']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n2e_1',
        japanese: '田中部長、お疲れ様です。',
        reading: 'たなかぶちょう、おつかれさまです。',
        romaji: 'Tanaka-buchou, otsukaresama desu.',
        meaningId: 'Kepala Bagian Tanaka, terima kasih atas kerja kerasnya.',
        meaningEn: 'Manager Tanaka, thank you for your hard work.',
        category: 'opening'
      },
      {
        id: 'pb_n2e_2',
        japanese: '明日予定していた会議ですが、',
        reading: 'あしたよていしていたかいぎですが、',
        romaji: 'Ashita yotei shite ita kaigi desu ga,',
        meaningId: 'Mengenai rapat yang dijadwalkan besok,',
        meaningEn: 'Regarding the meeting scheduled for tomorrow,',
        category: 'connector'
      },
      {
        id: 'pb_n2e_3',
        japanese: '資料の修正に時間がかかっており、',
        reading: 'しりょうのしゅうせいにじかんがかかっており、',
        romaji: 'Shiryou no shuusei ni jikan ga kakatte ori,',
        meaningId: 'Revisi dokumen sedang memerlukan waktu, dan',
        meaningEn: 'Document revisions are taking time, and',
        category: 'core'
      },
      {
        id: 'pb_n2e_4',
        japanese: '木曜日の午後に変更していただけないでしょうか。',
        reading: 'もくようびのごごにへんこうしていただけないでしょうか。',
        romaji: 'Mokuyoubi no gogo ni henkou shite itadakenai deshou ka.',
        meaningId: 'Apakah jadwalnya berkenan diubah ke Kamis siang?',
        meaningEn: 'Would it be possible to move it to Thursday afternoon?',
        category: 'core'
      },
      {
        id: 'pb_n2e_5',
        japanese: 'ご迷惑をおかけし申し訳ございません。',
        reading: 'ごめいわくをおかけしもうしわけございません。',
        romaji: 'Gomeiwaku wo okake shi moushiwake gozaimasen.',
        meaningId: 'Mohon maaf sebesar-besarnya atas ketidaknyamanan yang ditimbulkan.',
        meaningEn: 'I sincerely apologize for the inconvenience caused.',
        category: 'closing'
      }
    ],
    modelText: '田中部長、お疲れ様です。明日予定していた会議ですが、資料の修正に時間がかかっており、木曜日の午後に変更していただけないでしょうか。ご迷惑をおかけし申し訳ございません。',
    modelMeaningId:
      'Kepala Bagian Tanaka, terima kasih atas kerja kerasnya. Mengenai rapat yang direncanakan besok, revisi dokumen masih memerlukan waktu; apakah berkenan dipindahkan ke Kamis siang? Mohon maaf atas ketidaknyamanan ini.',
    modelMeaningEn:
      'Manager Tanaka, thank you for your hard work. Regarding tomorrow’s scheduled meeting, document revisions are taking longer than expected; would it be possible to reschedule to Thursday afternoon? I sincerely apologize for the inconvenience.',
    modelRationaleId:
      'Menggunakan Keigo bisnis internal yang presisi: sambungan halus かかっており (kenjōgo おり), permohonan bertingkat 〜していただけないでしょうか, dan permintaan maaf baku ご{迷惑|めいわく}をおかけし{申|もう}し{訳|わけ}ございません.',
    modelRationaleEn:
      'Applies precise internal business Keigo: formal continuative かかっており, elevated request 〜していただけないでしょうか, and standard apology ご{迷惑|めいわく}をおかけし{申|もう}し{訳|わけ}ございません.',
    wordGloss: [
      { surface: '部長', reading: 'ぶちょう', meaningId: 'kepala bagian / manajer departemen', meaningEn: 'department manager' },
      { surface: '予定していた', reading: 'よていしていた', meaningId: 'yang telah dijadwalkan', meaningEn: 'scheduled' },
      { surface: '会議', reading: 'かいぎ', meaningId: 'rapat', meaningEn: 'meeting' },
      { surface: '資料', reading: 'しりょう', meaningId: 'dokumen / bahan presentasi', meaningEn: 'materials / documents' },
      { surface: '修正', reading: 'しゅうせい', meaningId: 'revisi / perbaikan', meaningEn: 'revision' },
      { surface: '変更していただけないでしょうか', reading: 'へんこうしていただけないでしょうか', meaningId: 'berkenankah mengubahnya (Keigo)', meaningEn: 'would you kindly reschedule it' },
      { surface: 'ご迷惑をおかけし', reading: 'ごめいわくをおかけし', meaningId: 'menimbulkan ketidaknyamanan', meaningEn: 'causing inconvenience' },
      { surface: '申し訳ございません', reading: 'もうしわけございません', meaningId: 'mohon maaf yang sebesar-besarnya', meaningEn: 'sincerest apologies' }
    ]
  },

  {
    id: 'jp_w_n2_letter_formal',
    jlptLevel: 'N2',
    format: 'letter_formal',
    targetRegister: 'FORMAL_KEIGO',
    titleJp: 'お{世話|せわ}になった{方|かた}へのお{礼状|れいじょう}',
    titleId: 'Surat Terima Kasih Resmi (Oreijō)',
    titleEn: 'Formal Thank-You Letter (Oreijō)',
    contextSender: {
      nameJp: '{山田様|やまださま}',
      roleId: 'Mentor / Keluarga Angkat',
      roleEn: 'Host Family / Mentor',
      avatarChar: '山'
    },
    promptId:
      'Tulis surat terima kasih resmi (oreijō) kepada Yamada-sama ({山田様|やまださま}) menggunakan format tradisional Jepang: pembuka {拝啓|はいけい} + salam musim ({新緑|しんりょく}の{候|こう}), doa kesehatan, ungkapan terima kasih atas jamuan hangat, doa agar selalu sehat, dan penutup {敬具|けいぐ}.',
    promptEn:
      'Write a formal Japanese thank-you letter (oreijō) to Yamada-sama ({山田様|やまださま}) with traditional epistolary structure: {拝啓|はいけい} + seasonal greeting ({新緑|しんりょく}の{候|こう}), health inquiry, gratitude for warm hospitality, well-being wish, and {敬具|けいぐ}.',
    minChars: 65,
    maxChars: 160,
    requiresEpistolaryStructure: true,
    keyPoints: [
      {
        id: 'kp_n2_letter_haikei',
        labelId: 'Pembuka surat resmi (拝啓)',
        labelEn: 'Formal letter opening (拝啓)',
        patterns: ['拝啓', 'はいけい']
      },
      {
        id: 'kp_n2_letter_seasonal',
        labelId: 'Salam musim & doa kesehatan (候 / ご健勝 / お慶び)',
        labelEn: 'Seasonal greeting & well-being inquiry',
        patterns: ['新緑', '候', '健勝', 'けんしょう', 'お慶び', 'およろこび']
      },
      {
        id: 'kp_n2_letter_thanks',
        labelId: 'Ungkapan terima kasih atas jamuan hangat',
        labelEn: 'Gratitude for warm hospitality',
        patterns: ['感謝', 'かんしゃ', 'おもてなし', 'ありがとう', '御礼', 'お礼']
      },
      {
        id: 'kp_n2_letter_keigu',
        labelId: 'Penutup surat resmi (敬具)',
        labelEn: 'Formal letter sign-off (敬具)',
        patterns: ['敬具', 'けいぐ']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n2l_1',
        japanese: '拝啓　新緑の候、',
        reading: 'はいけい　しんりょくのこう、',
        romaji: 'Haikei, shinryoku no kou,',
        meaningId: 'Dengan hormat, di musim dedaunan hijau segar ini,',
        meaningEn: 'Dear Sir/Madam, in this season of fresh greenery,',
        category: 'opening'
      },
      {
        id: 'pb_n2l_2',
        japanese: '山田様におかれましてはますますご健勝のこととお慶び申し上げます。',
        reading: 'やまださまにおかれましてはますますごけんしょうのこととおよろこびもうしあげます。',
        romaji: 'Yamada-sama ni okaremashite wa masumasu gokenshou no koto to oyorokobi moushiagemasu.',
        meaningId: 'Saya turut berbahagia atas kesehatan Bapak/Ibu Yamada yang senantiasa terjaga.',
        meaningEn: 'I am delighted to hear you remain in the finest of health, Mr./Ms. Yamada.',
        category: 'opening'
      },
      {
        id: 'pb_n2l_3',
        japanese: '先日は温かいおもてなしをいただき、',
        reading: 'せんじつはあたたかいおもてなしをいただき、',
        romaji: 'Senjitsu wa atatakai omotenashi wo itadaki,',
        meaningId: 'Atas jamuan hangat yang diberikan tempo hari,',
        meaningEn: 'For the warm hospitality you extended the other day,',
        category: 'core'
      },
      {
        id: 'pb_n2l_4',
        japanese: '心より感謝しております。',
        reading: 'こころよりかんしゃしております。',
        romaji: 'Kokoro yori kansha shite orimasu.',
        meaningId: 'Saya berterima kasih dari lubuk hati.',
        meaningEn: 'I am grateful from the bottom of my heart.',
        category: 'core'
      },
      {
        id: 'pb_n2l_5',
        japanese: 'お体に気をつけてお過ごしください。敬具',
        reading: 'おからだにきをつけておすごしください。けいぐ',
        romaji: 'Okarada ni ki wo tsukete osugoshi kudasai. Keigu',
        meaningId: 'Kiranya Anda senantiasa menjaga kesehatan. Hormat saya.',
        meaningEn: 'Please take good care of your health. Sincerely,',
        category: 'closing'
      }
    ],
    modelText: '拝啓　新緑の候、山田様におかれましてはますますご健勝のこととお慶び申し上げます。先日は温かいおもてなしをいただき、心より感謝しております。お体に気をつけてお過ごしください。敬具',
    modelMeaningId:
      'Dengan hormat, di musim dedaunan hijau segar ini, saya turut berbahagia atas kesehatan Bapak/Ibu Yamada yang senantiasa terjaga. Atas jamuan hangat tempo hari, saya ucapkan terima kasih dari lubuk hati. Kiranya Anda selalu menjaga kesehatan. Hormat saya.',
    modelMeaningEn:
      'Dear Mr./Ms. Yamada, in this season of fresh greenery, I rejoice that you remain in excellent health. I am deeply grateful for your warm hospitality the other day. Please take good care of yourself. Sincerely,',
    modelRationaleId:
      'Memenuhi kaidah surat resmi Jepang ({頭語|とうご} {拝啓|はいけい} ↔ {結語|けつご} {敬具|けいぐ}), salam musim {新緑|しんりょく}の{候|こう}, pola hormat におかれましては, serta penutup perhatian kesehatan お{体|からだ}に{気|き}をつけてお{過|す}ごしください.',
    modelRationaleEn:
      'Follows orthodox Japanese epistolary etiquette: paired opener/closer ({拝啓|はいけい} ↔ {敬具|けいぐ}), seasonal greeting {新緑|しんりょく}の{候|こう}, honorific framing におかれましては, and health closing お{体|からだ}に{気|き}をつけてお{過|す}ごしください.',
    wordGloss: [
      { surface: '拝啓', reading: 'はいけい', meaningId: 'dengan hormat (pembuka surat)', meaningEn: 'Dear... (formal opener)' },
      { surface: '新緑の候', reading: 'しんりょくのこう', meaningId: 'di musim dedaunan hijau segar (Mei)', meaningEn: 'in this season of fresh green leaves' },
      { surface: 'ご健勝', reading: 'ごけんしょう', meaningId: 'kesehatan yang prima (hormat)', meaningEn: 'good health (honorific)' },
      { surface: 'お慶び申し上げます', reading: 'およろこびもうしあげます', meaningId: 'saya turut berbahagia (rendah hati)', meaningEn: 'I humbly rejoice' },
      { surface: '先日', reading: 'せんじつ', meaningId: 'tempo hari', meaningEn: 'the other day' },
      { surface: 'おもてなし', reading: 'おもてなし', meaningId: 'jamuan / keramahtamahan', meaningEn: 'hospitality' },
      { surface: '心より感謝', reading: 'こころよりかんしゃ', meaningId: 'terima kasih dari lubuk hati', meaningEn: 'heartfelt gratitude' },
      { surface: '敬具', reading: 'けいぐ', meaningId: 'hormat saya (penutup 拝啓)', meaningEn: 'Sincerely yours (pairs with 拝啓)' }
    ]
  },

  // =========================================================================
  // JLPT N1 (2 Scenarios)
  // =========================================================================
  {
    id: 'jp_w_n1_email_semiformal',
    jlptLevel: 'N1',
    format: 'email_semiformal',
    targetRegister: 'FORMAL_KEIGO',
    titleJp: '{提携|ていけい}{提案|ていあん}を{丁重|ていちょう}に{辞退|じたい}するビジネスメール',
    titleId: 'Surel Eksekutif Penolakan Diplomatis Kemitraan',
    titleEn: 'Executive Email Politely Declining a Partnership',
    contextSender: {
      nameJp: '{取引先|とりひきさき}ご{担当者様|たんとうしゃさま}',
      roleId: 'Mitra Bisnis Eksternal',
      roleEn: 'External Corporate Partner',
      avatarChar: '社'
    },
    promptId:
      'Tulis surel bisnis tingkat eksekutif (tanpa {拝啓|はいけい}/{敬具|けいぐ}) untuk menolak proposal kemitraan secara diplomatis setelah peninjauan internal yang cermat, sambil memelihara hubungan jangka panjang dengan Keigo tingkat N1.',
    promptEn:
      'Write an executive business email (without {拝啓|はいけい}/{敬具|けいぐ}) diplomatically declining a partnership proposal after careful internal review while preserving long-term goodwill using N1-level Keigo.',
    minChars: 75,
    maxChars: 180,
    requiresEpistolaryStructure: true,
    keyPoints: [
      {
        id: 'kp_n1_email_opening',
        labelId: 'Salam pembuka bisnis tingkat tinggi (平素 / 御礼)',
        labelEn: 'High-register business opening salutation',
        patterns: ['平素', 'へいそ', '格別', 'かくべつ', '御礼', 'おれい', 'お世話']
      },
      {
        id: 'kp_n1_email_review',
        labelId: 'Konfirmasi peninjauan internal atas proposal',
        labelEn: 'Acknowledge careful internal review of the proposal',
        patterns: ['検討', 'けんとう', '提案', 'ていあん', '提携', 'ていけい']
      },
      {
        id: 'kp_n1_email_decline',
        labelId: 'Penolakan diplomatis (ご期待に添いかねる / 見送り)',
        labelEn: 'Diplomatic decline expression (添いかねる / 見送り)',
        patterns: ['添いかねる', 'そいかねる', '見送り', 'みおくり', '難しい', '辞退', 'じたい']
      },
      {
        id: 'kp_n1_email_goodwill',
        labelId: 'Harapan pengertian dan penutup hormat (ご理解 / お願い申し上げます)',
        labelEn: 'Request for understanding and formal closing',
        patterns: ['ご理解', 'ごりかい', 'お願い申し上げます', 'おねがいもうしあげます', '賜りますよう']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n1e_1',
        japanese: '平素は格別のご高配を賜り、厚く御礼申し上げます。',
        reading: 'へいそはかくべつのごこうはいをたまわり、あつくおれいもうしあげます。',
        romaji: 'Heiso wa kakubetsu no gokouhai wo tamawari, atsuku orei moushiagemasu.',
        meaningId: 'Terima kasih mendalam atas dukungan istimewa Anda selama ini.',
        meaningEn: 'We express our deepest gratitude for your exceptional support.',
        category: 'opening'
      },
      {
        id: 'pb_n1e_2',
        japanese: '先般ご提案いただいた提携の件につきまして、',
        reading: 'せんぱんごていあんいただいたていけいのけんにつきまして、',
        romaji: 'Senpan goteian itadaita teikei no ken ni tsukimashite,',
        meaningId: 'Terkait proposal kemitraan yang Anda ajukan tempo hari,',
        meaningEn: 'Regarding the partnership proposal you kindly submitted recently,',
        category: 'connector'
      },
      {
        id: 'pb_n1e_3',
        japanese: '社内で慎重に検討いたしましたが、',
        reading: 'しゃないでしんちょうにけんとういたしましたが、',
        romaji: 'Shanai de shinchou ni kentou itashimashita ga,',
        meaningId: 'Kami telah menimbangnya secara saksama di internal, namun',
        meaningEn: 'Although we deliberated carefully internally,',
        category: 'core'
      },
      {
        id: 'pb_n1e_4',
        japanese: '今回はご期待に添いかねる次第です。',
        reading: 'こんかいはごきたいにそいかねるしだいです。',
        romaji: 'Konkai wa gokitai ni soikaneru shidai desu.',
        meaningId: 'Untuk kali ini dengan berat hati kami belum dapat memenuhi harapan Anda.',
        meaningEn: 'Regrettably we are unable to meet your expectations this time.',
        category: 'core'
      },
      {
        id: 'pb_n1e_5',
        japanese: '何卒ご理解賜りますようお願い申し上げます。',
        reading: 'なにとぞごりかいたまわりますようおねがいもうしあげます。',
        romaji: 'Nanitozo gorikai tamawarimasu you onegai moushiagemasu.',
        meaningId: 'Mohon kiranya Bapak/Ibu berkenan memaklumi.',
        meaningEn: 'We humbly ask for your kind understanding.',
        category: 'closing'
      }
    ],
    modelText: '平素は格別のご高配を賜り、厚く御礼申し上げます。先般ご提案いただいた提携の件につきまして、社内で慎重に検討いたしましたが、今回はご期待に添いかねる次第です。何卒ご理解賜りますようお願い申し上げます。',
    modelMeaningId:
      'Kami sampaikan terima kasih mendalam atas dukungan istimewa Anda selama ini. Terkait proposal kemitraan yang Anda ajukan tempo hari, kami telah menimbangnya secara saksama di internal, namun untuk kali ini kami belum dapat memenuhi harapan Anda. Mohon kiranya Bapak/Ibu berkenan memaklumi.',
    modelMeaningEn:
      'We extend our sincere gratitude for your continued exceptional support. Regarding the partnership proposal you recently submitted, we gave it careful internal consideration, but regrettably we are unable to meet your expectations on this occasion. We humbly ask for your kind understanding.',
    modelRationaleId:
      'Menampilkan tata bahasa dan leksikon eksekutif N1: 〜を{賜|たまわ}り, ご{期待|きたい}に{添|そ}いかねる (pola 〜かねる untuk penolakan halus tanpa menyudutkan), {次第|しだい}です, dan {何卒|なにとぞ}ご{理解|りかい}{賜|たまわ}りますようお{願|ねが}い{申|もう}し{上|あ}げます.',
    modelRationaleEn:
      'Showcases executive N1 grammar and lexis: 〜を{賜|たまわ}り, diplomatic refusal 〜かねる (ご{期待|きたい}に{添|そ}いかねる), formal nominalizer {次第|しだい}です, and closing formula {何卒|なにとぞ}ご{理解|りかい}{賜|たまわ}りますようお{願|ねが}い{申|もう}し{上|あ}げます.',
    wordGloss: [
      { surface: '平素は格別の', reading: 'へいそはかくべつの', meaningId: 'selama ini sangat istimewa', meaningEn: 'continued exceptional' },
      { surface: 'ご高配を賜り', reading: 'ごこうはいをたまわり', meaningId: 'menerima perhatian/dukungan luhur', meaningEn: 'receiving gracious favor' },
      { surface: '先般', reading: 'せんぱん', meaningId: 'belum lama ini / tempo hari', meaningEn: 'recently / the other day' },
      { surface: '提携', reading: 'ていけい', meaningId: 'kemitraan / aliansi', meaningEn: 'partnership / alliance' },
      { surface: '慎重に検討', reading: 'しんちょうにけんとう', meaningId: 'menimbang dengan saksama', meaningEn: 'careful deliberation' },
      { surface: 'ご期待に添いかねる', reading: 'ごきたいにそいかねる', meaningId: 'belum dapat memenuhi harapan (diplomatis)', meaningEn: 'unable to meet expectations (diplomatic)' },
      { surface: '次第です', reading: 'しだいです', meaningId: 'demikianlah keadaannya (formal)', meaningEn: 'such are the circumstances' },
      { surface: '何卒', reading: 'なにとぞ', meaningId: 'mohon kiranya', meaningEn: 'humbly / kindly' }
    ]
  },

  {
    id: 'jp_w_n1_letter_formal',
    jlptLevel: 'N1',
    format: 'letter_formal',
    targetRegister: 'FORMAL_KEIGO',
    titleJp: '{恩師|おんし}への{季節|きせつ}の{挨拶|あいさつ}と{近況報告|きんきょうほうこく}の{手紙|てがみ}',
    titleId: 'Surat Resmi Musiman & Laporan Publikasi ke Profesor',
    titleEn: 'Formal Seasonal Letter to a Retired Professor',
    contextSender: {
      nameJp: '{山本教授|やまもときょうじゅ}',
      roleId: 'Profesor Pembimbing (Purnabakti)',
      roleEn: 'Professor Emeritus / Advisor',
      avatarChar: '山'
    },
    promptId:
      'Tulis surat resmi (tegami) kepada Yamamoto-kyōju ({山本教授|やまもときょうじゅ}) di akhir musim gugur: buka dengan {拝啓|はいけい} dan salam musim ({深秋|しんしゅう}の{候|こう}), doakan kesejahteraan beliau, laporkan terbitnya makalah Anda bulan lalu berkat bimbingan beliau, mohon izin berkunjung untuk bersilaturahmi, dan tutup dengan {敬具|けいぐ}.',
    promptEn:
      'Write a formal letter (tegami) to Prof. Yamamoto ({山本教授|やまもときょうじゅ}) in late autumn: open with {拝啓|はいけい} and seasonal greeting ({深秋|しんしゅう}の{候|こう}), wish for his prosperity, report your paper’s publication last month thanks to his guidance, request to visit in person, and close with {敬具|けいぐ}.',
    minChars: 70,
    maxChars: 170,
    requiresEpistolaryStructure: true,
    keyPoints: [
      {
        id: 'kp_n1_letter_frame',
        labelId: 'Pasangan pembuka dan penutup surat resmi (拝啓 & 敬具)',
        labelEn: 'Formal opener and closer pair (拝啓 & 敬具)',
        patterns: ['拝啓', '敬具']
      },
      {
        id: 'kp_n1_letter_autumn',
        labelId: 'Salam akhir musim gugur & doa kesejahteraan (深秋 / ご清栄)',
        labelEn: 'Late-autumn seasonal greeting & prosperity wish',
        patterns: ['深秋', 'しんしゅう', 'ご清栄', 'ごせいえい', 'ご健勝', 'お慶び']
      },
      {
        id: 'kp_n1_letter_paper',
        labelId: 'Laporan terbitnya makalah ilmiah bulan lalu',
        labelEn: 'Report academic paper publication last month',
        patterns: ['論文', 'ろんぶん', '掲載', 'けいさい', '先月']
      },
      {
        id: 'kp_n1_letter_visit',
        labelId: 'Permohonan rendah hati untuk berkunjung (伺えればと存じます)',
        labelEn: 'Humble request to visit and pay respects',
        patterns: ['伺えれば', 'うかがえれば', '存じます', 'ぞんじます', 'ご挨拶', 'お目にかかり']
      }
    ],
    phraseBank: [
      {
        id: 'pb_n1l_1',
        japanese: '拝啓　深秋の候、',
        reading: 'はいけい　しんしゅうのこう、',
        romaji: 'Haikei, shinshuu no kou,',
        meaningId: 'Dengan hormat, di penghujung musim gugur ini,',
        meaningEn: 'Dear Professor, in this season of deep autumn,',
        category: 'opening'
      },
      {
        id: 'pb_n1l_2',
        japanese: '山本教授におかれましては、ますますご清栄のこととお慶び申し上げます。',
        reading: 'やまもときょうじゅにおかれましては、ますますごせいえいのこととおよろこびもうしあげます。',
        romaji: 'Yamamoto-kyouju ni okaremashite wa, masumasu goseiei no koto to oyorokobi moushiagemasu.',
        meaningId: 'Saya turut berbahagia atas kemakmuran dan kesehatan Profesor Yamamoto.',
        meaningEn: 'I rejoice that you continue to prosper in good health, Professor Yamamoto.',
        category: 'opening'
      },
      {
        id: 'pb_n1l_3',
        japanese: 'おかげさまで、先月論文が無事に掲載されました。',
        reading: 'おかげさまで、せんげつろんぶんがぶじにけいさいされました。',
        romaji: 'Okagesama de, sengetsu ronbun ga buji ni keisai saremashita.',
        meaningId: 'Berkat bimbingan Profesor, bulan lalu makalah saya telah terbit dengan lancar.',
        meaningEn: 'Thanks to your guidance, my paper was safely published last month.',
        category: 'core'
      },
      {
        id: 'pb_n1l_4',
        japanese: '近日中にご挨拶に伺えればと存じます。',
        reading: 'きんじつちゅうにごあいさつにうかがえればとぞんじます。',
        romaji: 'Kinjitsuchuu ni goaisatsu ni ukagaereba to zonjimasu.',
        meaningId: 'Dalam waktu dekat kiranya saya diperkenankan berkunjung untuk bersilaturahmi.',
        meaningEn: 'I hope I may call on you to pay my respects in the near future.',
        category: 'closing'
      },
      {
        id: 'pb_n1l_5',
        japanese: '敬具',
        reading: 'けいぐ',
        romaji: 'Keigu',
        meaningId: 'Hormat saya',
        meaningEn: 'Respectfully yours',
        category: 'closing'
      }
    ],
    modelText: '拝啓　深秋の候、山本教授におかれましては、ますますご清栄のこととお慶び申し上げます。おかげさまで、先月論文が無事に掲載されました。近日中にご挨拶に伺えればと存じます。敬具',
    modelMeaningId:
      'Dengan hormat, di penghujung musim gugur ini, saya turut berbahagia atas kemakmuran dan kesehatan Profesor Yamamoto. Berkat bimbingan Profesor, bulan lalu makalah saya telah terbit dengan lancar. Dalam waktu dekat kiranya saya diperkenankan berkunjung untuk bersilaturahmi. Hormat saya.',
    modelMeaningEn:
      'Dear Professor Yamamoto, in this late autumn season, I am delighted that you continue in prosperity and health. Thanks to your guidance, my paper was safely published last month. I hope I may call on you to pay my respects soon. Respectfully yours,',
    modelRationaleId:
      'Surat kehormatan akademis tingkat N1: salam musim gugur mendalam {深秋|しんしゅう}の{候|こう}, kata hormat ご{清栄|せいえい}, pengakuan jasa guru おかげさまで, dan penutup kenjōgo ganda {伺|うかが}えればと{存|ぞん}じます.',
    modelRationaleEn:
      'N1 academic honorific letter: late-autumn seasonal greeting {深秋|しんしゅう}の{候|こう}, honorific prosperity ご{清栄|せいえい}, credit to mentor おかげさまで, and double humble closing {伺|うかが}えればと{存|ぞん}じます.',
    wordGloss: [
      { surface: '深秋の候', reading: 'しんしゅうのこう', meaningId: 'di penghujung musim gugur (November)', meaningEn: 'season of late autumn' },
      { surface: '教授', reading: 'きょうじゅ', meaningId: 'profesor', meaningEn: 'professor' },
      { surface: 'ご清栄', reading: 'ごせいえい', meaningId: 'kemakmuran & kesehatan (hormat)', meaningEn: 'prosperity and well-being' },
      { surface: 'おかげさまで', reading: 'おかげさまで', meaningId: 'berkat bantuan/bimbingan Anda', meaningEn: 'thanks to your kind support' },
      { surface: '論文', reading: 'ろんぶん', meaningId: 'makalah ilmiah / tesis', meaningEn: 'academic paper' },
      { surface: '掲載されました', reading: 'けいさいされました', meaningId: 'telah dimuat / diterbitkan', meaningEn: 'was published' },
      { surface: '近日中', reading: 'きんじつちゅう', meaningId: 'dalam waktu dekat', meaningEn: 'in the near future' },
      { surface: '伺えればと存じます', reading: 'うかがえればとぞんじます', meaningId: 'kiranya saya boleh berkunjung (rendah hati)', meaningEn: 'I humbly hope to call on you' }
    ]
  }
];

export function getScenariosForTrack(activeTrack: string): JapaneseWritingScenario[] {
  const levelMap: Record<string, JapaneseWritingScenario['jlptLevel']> = {
    jlpt_n5: 'N5',
    jlpt_n4: 'N4',
    jlpt_n3: 'N3',
    jlpt_n2: 'N2',
    jlpt_n1: 'N1',
    N5: 'N5',
    N4: 'N4',
    N3: 'N3',
    N2: 'N2',
    N1: 'N1'
  };
  const level = levelMap[activeTrack] || 'N5';
  return JAPANESE_FULLTEXT_SCENARIOS.filter(s => s.jlptLevel === level);
}

export function getScenarioById(id: string): JapaneseWritingScenario | undefined {
  return JAPANESE_FULLTEXT_SCENARIOS.find(s => s.id === id);
}
