import React, { useState, useEffect } from 'react';
import { LevelCode } from '../../../shared/types';
import { useLanguage } from '../context/LanguageContext';
import { useFurigana } from '../context/FuriganaContext';
import {
  GraduationCap,
  BookOpen,
  Sparkles,
  Layers,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  FileText,
  AlignLeft,
  ListChecks,
  Languages,
  PenTool,
  Clock,
  PlayCircle,
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';

interface LectureModule {
  id: string;
  lessonId: string;
  trackType: 'ielts' | 'japanese';
  level: string;
  skill: 'reading' | 'grammar' | 'writing' | 'listening';
  title: string;
  titleId: string;
  subtitle: string;
  subtitleEn: string;
  estimatedMinutes: number;
  cefrLevel: string;
  strategyOverview: {
    coreObjective: string;
    coreObjectiveEn: string;
    keyTechniques: { title: string; titleEn: string; desc: string; descEn: string; tip: string; tipEn: string }[];
    commonPitfalls: string[];
    commonPitfallsEn: string[];
  };
  grammarSpotlight: {
    topic: string;
    topicEn: string;
    pattern: string;
    patternEn: string;
    explanationId: string;
    explanationEn: string;
    examples: { englishOrJp: string; indonesian: string; english?: string; breakdown: string; breakdownEn: string }[];
    pitfallNote: string;
    pitfallNoteEn: string;
  }[];
  vocabularyBank: {
    term: string;
    phonetic: string;
    partOfSpeech: string;
    definitionId: string;
    definitionEn: string;
    collocation: string;
    collocationEn?: string;
    exampleSentence: string;
    translationId: string;
    translationEn?: string;
  }[];
  annotatedText?: {
    title: string;
    paragraphs: {
      label: string;
      labelEn: string;
      text: string;
      translationId: string;
      mainIdeaId: string;
      mainIdeaEn: string;
      keywords: string[];
      questionMappingId: string;
      questionMappingEn: string;
    }[];
  };
}

const LECTURE_MODULES: LectureModule[] = [
  // --- IELTS ACADEMIC MODULE 1: Reading & Cognitive Architecture ---
  {
    id: 'lec_ia_read_1',
    lessonId: 'les_ia_read_1',
    trackType: 'ielts',
    level: 'ielts_academic',
    skill: 'reading',
    title: 'IELTS Academic Reading: Cognitive Architecture & Executive Control',
    titleId: 'Membaca Akademik IELTS: Arsitektur Kognitif & Kontrol Eksekutif',
    subtitle: 'Strategi Skimming Cepat, Bedah Heading Matching, & Validasi Fakta True/False/Not Given',
    subtitleEn: 'Rapid Skimming Strategy, Heading Matching Heuristics & True/False/Not Given Verification',
    estimatedMinutes: 20,
    cefrLevel: 'C1 / Band 7.5–9.0',
    strategyOverview: {
      coreObjective: 'Menguasai kemampuan membaca analitis teks ilmiah kedokteran/psikolinguistik, membedakan klaim penulis dari fakta penelitian, dan menghindari jebakan parafrase.',
      coreObjectiveEn: 'Master analytical reading of psycholinguistic and medical research texts, distinguish author claims from empirical findings, and avoid paraphrase traps.',
      keyTechniques: [
        {
          title: 'Arsitektur Skimming 60 Detik',
          titleEn: '60-Second Skimming Architecture',
          desc: 'Baca judul, kalimat pertama (topic sentence), dan kalimat penutup tiap paragraf untuk memetakan alur argumen tanpa tersangkut kosakata teknis.',
          descEn: 'Read the title, opening topic sentence, and closing sentence of each paragraph to map the argument flow without getting stalled by technical jargon.',
          tip: 'Abaikan istilah teknis seperti "dorsal anterior cingulate cortex" pada pembacaan pertama; fokus pada hubungan sebab-akibat argumen.',
          tipEn: 'Skip dense anatomical terms like "dorsal anterior cingulate cortex" on the first pass; focus on cause-and-effect relationships.'
        },
        {
          title: 'Heuristik Matching Headings',
          titleEn: 'Matching Headings Heuristics',
          desc: 'Cocokkan ide pokok (main idea) paragraf secara utuh, bukan sekadar mencocokkan kata yang sama (detail trap).',
          descEn: 'Match the overarching main idea of the entire paragraph rather than matching isolated repeated words (the detail trap).',
          tip: 'Jika sebuah heading hanya menyebut contoh pendukung dari kalimat ke-3, heading tersebut salah karena terlalu spesifik.',
          tipEn: 'If a heading only refers to one supporting example from sentence 3, reject it—it is too narrow to summarize the paragraph.'
        },
        {
          title: 'Logika Ketat True / False / Not Given',
          titleEn: 'Strict True / False / Not Given Logic',
          desc: 'TRUE: Makna teks dan pernyataan identik (100% cocok). FALSE: Teks secara eksplisit membantah pernyataan. NOT GIVEN: Informasi tidak disebutkan atau tidak dapat diverifikasi secara pasti.',
          descEn: 'TRUE: The statement agrees completely with the passage. FALSE: The passage explicitly contradicts the statement. NOT GIVEN: Information is absent or cannot be verified.',
          tip: 'Jangan berasumsi dengan pengetahuan umummu. Hanya simpulkan apa yang tertulis hitam di atas putih.',
          tipEn: 'Never rely on outside background knowledge. Deduce strictly from what is explicitly stated in the text.'
        }
      ],
      commonPitfalls: [
        'Membaca kata demi kata secara lambat seperti membaca novel sehingga kehabisan waktu.',
        'Memilih FALSE padahal teks sama sekali tidak membahas topik tersebut (seharusnya NOT GIVEN).',
        'Terkecoh kata-kata ekstrem seperti "always", "never", "exclusively" yang sering mengubah status kalimat menjadi FALSE.'
      ],
      commonPitfallsEn: [
        'Reading slowly word by word like a novel and running out of time before Passage 3.',
        'Selecting FALSE when the passage simply does not mention the claim (should be NOT GIVEN).',
        'Overlooking extreme qualifiers such as "always", "never", or "exclusively" that turn statements FALSE.'
      ]
    },
    grammarSpotlight: [
      {
        topic: '1. Nominalisasi Akademik (Nominalisation)',
        topicEn: '1. Academic Nominalisation',
        pattern: 'Kata Kerja / Sifat ➔ Kata Benda Abstrak (Noun Phrase)',
        patternEn: 'Verb / Adjective ➔ Abstract Noun Phrase',
        explanationId: 'Dalam teks akademik IELTS, kalimat tidak ditulis secara personal ("Orang bilingual bisa mengendalikan otak lebih baik"), melainkan diubah menjadi konsep abstrak terstruktur untuk menunjukkan bobot ilmiah tinggi.',
        explanationEn: 'Academic IELTS texts avoid personal phrasing ("Bilinguals control their brains better") and instead package processes into abstract noun phrases for objective scholarly register.',
        examples: [
          {
            englishOrJp: 'Bilingual individuals navigate multiple lexicons -> The navigation of multiple lexicons fortifies neural control networks.',
            indonesian: 'Navigasi berbagai leksikon memperkuat jaringan kendali saraf.',
            english: 'Converting the verb "navigate" into the abstract subject "The navigation of multiple lexicons" elevates register.',
            breakdown: 'Verba "navigate" dinominalisasi menjadi subjek formal "The navigation of multiple lexicons".',
            breakdownEn: 'Verb "navigate" is nominalized into the formal noun phrase subject "The navigation of multiple lexicons".'
          },
          {
            englishOrJp: 'Bilingual older adults manifest symptoms 4.5 years later.',
            indonesian: 'Lansia bilingual menunjukkan gejala klinis 4,5 tahun lebih lambat.',
            english: 'Formal academic verb "manifest" replaces informal "show" or "have".',
            breakdown: 'Penggunaan kata kerja formal "manifest" daripada kata percakapan "show" atau "have".',
            breakdownEn: 'Uses the formal academic verb "manifest" instead of conversational "show" or "have".'
          }
        ],
        pitfallNote: 'Dalam menulis Writing Task 2, gunakan nominalisasi untuk menaikkan nilai Grammatical Range & Accuracy ke Band 8+.',
        pitfallNoteEn: 'In Writing Task 2, deploying natural nominalisation lifts Grammatical Range & Accuracy toward Band 8+.'
      },
      {
        topic: '2. Inversi Negatif & Adverbial Penekan (Subject-Auxiliary Inversion)',
        topicEn: '2. Negative & Restrictive Adverbial Inversion',
        pattern: 'Negative Adverbial + Auxiliary Verb + Subject + Main Verb',
        patternEn: 'Negative Adverbial + Auxiliary Verb + Subject + Main Verb',
        explanationId: 'Pola pembalikan posisi subjek dan kata kerja bantu setelah kata keterangan negatif/pembatas untuk memberikan penekanan retoris formal.',
        explanationEn: 'Inverting the auxiliary verb and subject after a fronted negative or restrictive adverbial creates formal rhetorical emphasis.',
        examples: [
          {
            englishOrJp: 'Not only does bilingualism attenuate cognitive interference, but it also fortifies frontoparietal networks.',
            indonesian: 'Bilingualisme tidak hanya meredam interferensi kognitif, tetapi juga memperkuat jaringan frontoparietal.',
            english: 'Emphatic correlative structure using "Not only + does + subject + base verb".',
            breakdown: 'Not only + does (auxiliary) + bilingualism (subject) + attenuate (verb).',
            breakdownEn: 'Not only + does (auxiliary) + bilingualism (subject) + attenuate (base verb).'
          },
          {
            englishOrJp: 'Rarely have epidemiological cohorts demonstrated such pronounced neuroplastic resilience.',
            indonesian: 'Jarang sekali kohort epidemiologis menunjukkan ketahanan neuroplastik yang begitu nyata.',
            english: 'Fronted restrictive adverb "Rarely" triggers auxiliary-subject inversion.',
            breakdown: 'Rarely + have (auxiliary) + cohorts (subject) + demonstrated (main verb).',
            breakdownEn: 'Rarely + have (auxiliary) + cohorts (subject) + demonstrated (main verb).'
          }
        ],
        pitfallNote: 'Jangan lupa menyertakan kata kerja bantu (do/does/did/have/is). Menulis "Not only bilingualism attenuates..." adalah kesalahan tata bahasa fatal.',
        pitfallNoteEn: 'Never omit the auxiliary verb (do/does/did/have/is). Writing "Not only bilingualism attenuates..." is a major grammatical error.'
      },
      {
        topic: '3. Pasif Impersonal & Sikap Penulis (Impersonal Passive Register)',
        topicEn: '3. Impersonal Passive & Author Stance',
        pattern: 'It is + Past Participle + that-clause (atau Subject + is believed/observed to + Verb)',
        patternEn: 'It is + Past Participle + that-clause (or Subject + is believed/observed to + Verb)',
        explanationId: 'Digunakan oleh akademisi untuk melaporkan temuan tanpa bersikap subjektif atau memakai kata "I" atau "We".',
        explanationEn: 'Used by scholars to report consensus or empirical observations objectively without first-person pronouns ("I" or "We").',
        examples: [
          {
            englishOrJp: 'It has been observed that non-target vocabulary competes perpetually for lemma selection.',
            indonesian: 'Telah diamati bahwa kosakata non-target bersaing secara terus-menerus dalam seleksi lema.',
            english: 'Objective reporting clause distancing the writer from personal opinion.',
            breakdown: 'Struktur objektif menghindari klaim sepihak peneliti.',
            breakdownEn: 'Objective reporting frame avoids personal bias while citing empirical observation.'
          }
        ],
        pitfallNote: 'Kuasai konstruksi ini untuk membedakan antara "klaim umum" (It is believed) dengan "fakta terbukti" (Data indicates).',
        pitfallNoteEn: 'Master this structure to distinguish general assumptions ("It is believed") from verified findings ("Data indicates").'
      }
    ],
    vocabularyBank: [
      {
        term: 'Inhibitory Control',
        phonetic: '/ɪnˈhɪb.ɪ.tər.i kənˈtrəʊl/',
        partOfSpeech: 'Noun Phrase',
        definitionId: 'Kemampuan kognitif untuk menekan atau menahan dorongan mental otomatis dan fokus pada target yang relevan.',
        definitionEn: 'The cognitive capacity to suppress automatic mental impulses and maintain focus on relevant targets.',
        collocation: 'exercise inhibitory control, deploy inhibitory mechanisms',
        exampleSentence: 'Bilingual speakers continuously exercise inhibitory control to suppress the unintended language.',
        translationId: 'Penutur bilingual terus-menerus melatih kontrol inhibisi untuk menekan bahasa yang tidak sedang digunakan.'
      },
      {
        term: 'Neuroplasticity',
        phonetic: '/ˌnjʊə.rəʊ.plæsˈtɪs.ə.ti/',
        partOfSpeech: 'Noun (Uncountable)',
        definitionId: 'Kemampuan jaringan saraf otak untuk berkembang, beradaptasi, dan menyusun ulang struktur sinapsis sepanjang hayat.',
        definitionEn: 'The lifelong capacity of neural networks in the brain to adapt and reorganize synaptic pathways.',
        collocation: 'late-age neuroplasticity, enhance neuroplasticity, structural plasticity',
        exampleSentence: 'Late-age neuroplasticity allows geriatric patients to compensate for neuropathological lesions.',
        translationId: 'Neuroplastisitas di usia lanjut memungkinkan pasien geriatri mengimbangi lesi neuropatologis.'
      },
      {
        term: 'Attenuate',
        phonetic: '/əˈten.ju.eɪt/',
        partOfSpeech: 'Transitive Verb',
        definitionId: 'Mengurangi intensitas, dampak, kekuatan, atau efek dari sesuatu yang mengganggu.',
        definitionEn: 'To reduce the force, intensity, or effect of an interference or risk.',
        collocation: 'attenuate interference, attenuate cognitive decline, attenuate risks',
        exampleSentence: 'Executive attention filters operate dynamically to attenuate linguistic competition.',
        translationId: 'Filter atensi eksekutif bekerja secara dinamis untuk meredam kompetisi linguistik.'
      },
      {
        term: 'Epidemiological Cohort',
        phonetic: '/ˌep.ɪ.diː.mi.əˈlɒdʒ.ɪ.kəl ˈkəʊ.hɔːt/',
        partOfSpeech: 'Noun Phrase',
        definitionId: 'Kelompok partisipan penelitian yang diikuti dalam jangka waktu panjang untuk mengamati pola kesehatan dan penyakit.',
        definitionEn: 'A defined group of study participants tracked over an extended period to observe health outcomes.',
        collocation: 'longitudinal cohort, recruit cohorts, prospective cohort study',
        exampleSentence: 'Epidemiological cohorts followed across European clinics confirmed a delayed onset of dementia.',
        translationId: 'Kohort epidemiologis yang dipantau di berbagai klinik Eropa mengonfirmasi penundaan timbulnya demensia.'
      },
      {
        term: 'Structural Resilience',
        phonetic: '/ˈstrʌk.tʃər.əl rɪˈzɪl.jəns/',
        partOfSpeech: 'Noun Phrase',
        definitionId: 'Ketahanan arsitektur fisik jaringan biologis terhadap kerusakan atau penuaan.',
        definitionEn: 'The physical durability of biological tissue architecture against damage or age-related decay.',
        collocation: 'foster structural resilience, neural resilience, provide resilience against',
        exampleSentence: 'Bilingualism acts as a buffer that provides cognitive protection through structural resilience.',
        translationId: 'Bilingualisme berfungsi sebagai penyangga yang memberikan perlindungan kognitif melalui ketahanan struktural.'
      }
    ],
    annotatedText: {
      title: 'The Cognitive Architecture of Bilingualism: Executive Function & Neuroplasticity',
      paragraphs: [
        {
          label: 'Paragraf A',
          labelEn: 'Paragraph A',
          text: 'Over the past four decades, cognitive psycholinguistics has undergone a profound paradigm shift regarding the neural consequences of multi-language acquisition. Early twentieth-century pedagogical literature routinely warned that bilingualism in young children induced "mental fatigue" and "linguistic confusion." Modern neuroimaging has thoroughly dismantled this deficit model. Current fMRI and event-related potential investigations demonstrate that navigating multiple lexical and syntactic inventories actively fortifies the brain\'s dorsal anterior cingulate cortex and bilateral frontoparietal control networks.',
          translationId: 'Selama empat dekade terakhir, psikolinguistik kognitif mengalami pergeseran paradigma mendalam mengenai konsekuensi neural dari pemerolehan multibahasa. Literatur pedagogis awal abad ke-20 secara rutin memperingatkan bahwa bilingualisme pada anak memicu "kelelahan mental" dan "kebingungan bahasa." Pencitraan saraf modern telah meruntuhkan model defisit ini sepenuhnya. Penelitian fMRI membuktikan bahwa mengelola banyak kosakata dan tata bahasa justru memperkuat jaringan kendali otak.',
          mainIdeaId: 'Pergeseran pandangan ilmiah dari teori kuno (bilingualisme menimbulkan kebingungan) ke bukti modern (bilingualisme memperkuat otak).',
          mainIdeaEn: 'Historical scientific reversal: from early deficit theories ("linguistic confusion") to modern neuroimaging proof of cognitive fortification.',
          keywords: ['paradigm shift', 'deficit model', 'fortifies neural networks'],
          questionMappingId: 'Menjawab Soal 1 (Matching Headings: "iii. A historical reversal: From deficit theory to structural advantage").',
          questionMappingEn: 'Answers Q1 (Matching Headings: "iii. A historical reversal: From deficit theory to structural advantage").'
        },
        {
          label: 'Paragraf B',
          labelEn: 'Paragraph B',
          text: 'The operational core of this cognitive fortification lies in inhibitory control—the conscious suppression of prepotent mental representations. When a bilingual individual communicates, both language systems remain perpetually activated. Even during monolingual interaction, the non-target vocabulary competes for phonological and semantic selection. Consequently, the brain must continuously deploy executive attentional filters to attenuate interference from competing lemmas. This perpetual cognitive mediation functions akin to resistance training for neural circuitry.',
          translationId: 'Inti operasional penguatan kognitif ini terletak pada kontrol inhibisi—yaitu penekanan sadar terhadap representasi mental bawaan. Saat seorang penutur bilingual berkomunikasi, kedua sistem bahasa tetap aktif bersamaan. Bahkan dalam percakapan satu bahasa, kosakata bahasa lain tetap bersaing memperebutkan seleksi fonologis. Akibatnya, otak harus selalu mengerahkan filter atensi untuk meredam interferensi.',
          mainIdeaId: 'Mekanisme biologis kontrol inhibisi: kedua bahasa selalu aktif bersamaan sehingga otak terlatih seperti latihan beban terus-menerus.',
          mainIdeaEn: 'Biological mechanism of inhibitory control: both languages remain active simultaneously, training executive attention like neural resistance training.',
          keywords: ['inhibitory control', 'perpetually activated', 'competing lemmas', 'resistance training'],
          questionMappingId: 'Menjawab Soal 2 (True/False/Not Given: Pernyataan bahwa bahasa kedua dinonaktifkan sepenuhnya adalah FALSE).',
          questionMappingEn: 'Answers Q2 (True/False/Not Given: The claim that the non-target language shuts down completely is FALSE).'
        },
        {
          label: 'Paragraf C',
          labelEn: 'Paragraph C',
          text: 'The longitudinal consequences of this sustained neuro-computational exertion become strikingly apparent in geriatric populations. Epidemiological cohorts followed across European and North American clinics indicate that bilingual older adults manifest clinical symptoms of neurodegenerative dementias—including Alzheimer\'s pathology—approximately 4.5 years later than demographically matched monolingual peers, despite displaying comparable or greater neuropathological plaque burden on post-mortem histological examination. Bilingualism provides a cognitive buffer, delaying cognitive decline through structural resilience.',
          translationId: 'Dampak jangka panjang dari latihan saraf berkelanjutan ini terlihat sangat nyata pada populasi lansia. Kohort epidemiologis di klinik-klinik Eropa menunjukkan bahwa lansia bilingual baru memperlihatkan gejala demensia klinis sekitar 4,5 tahun lebih lambat dibanding lansia monolingual, meskipun beban plak patologisnya setara. Bilingualisme memberi perlindungan melalui ketahanan struktural.',
          mainIdeaId: 'Dampak klinis jangka panjang: menunda timbulnya gejala demensia Alzheimer hingga 4,5 tahun melalui ketahanan struktural.',
          mainIdeaEn: 'Long-term clinical impact: delaying clinical dementia onset by ~4.5 years via structural resilience.',
          keywords: ['geriatric populations', 'delayed 4.5 years', 'cognitive buffer', 'structural resilience'],
          questionMappingId: 'Menjawab Soal 3 (Sentence Completion: Perlindungan kognitif didapatkan melalui "structural resilience").',
          questionMappingEn: 'Answers Q3 (Sentence Completion: Cognitive protection is achieved through "structural resilience").'
        }
      ]
    }
  },

  // --- IELTS ACADEMIC MODULE 2: Passive Cooling & Environmental Engineering ---
  {
    id: 'lec_ia_read_2',
    lessonId: 'les_ia_read_2',
    trackType: 'ielts',
    level: 'ielts_academic',
    skill: 'reading',
    title: 'IELTS Academic Reading: Passive Cooling & Urban Microclimates',
    titleId: 'Membaca Akademik IELTS: Pendinginan Pasif & Iklim Mikro Perkotaan',
    subtitle: 'Teknik Pemindaian Informasi (Scanning), Hubungan Sebab-Akibat, & Analisis Pilihan Ganda',
    subtitleEn: 'Targeted Scanning Techniques, Cause-Effect Tracking & Multiple-Choice Distractor Analysis',
    estimatedMinutes: 20,
    cefrLevel: 'C1 / Band 7.5–9.0',
    strategyOverview: {
      coreObjective: 'Menguasai pemahaman teks arsitektur dan fisika lingkungan, menganalisis data albedo surya, serta mengeliminasi opsi pengecoh pada soal pilihan ganda 4 opsi.',
      coreObjectiveEn: 'Master architectural and environmental physics prose, interpret solar albedo data, and systematically eliminate distractors in 4-option multiple choice.',
      keyTechniques: [
        {
          title: 'Pemindaian Kata Kunci Spesifik (Scanning)',
          titleEn: 'Targeted Keyword Scanning',
          desc: 'Gunakan mata Anda untuk mendeteksi angka, persen, istilah teknis (albedo, emissivity, diurnal cycle) tanpa membaca kalimat per kalimat.',
          descEn: 'Scan visually for numbers, percentages, and technical terms (albedo, emissivity, diurnal cycle) without rereading every sentence.',
          tip: 'Cari angka desimal atau satuan ilmiah terlebih dahulu karena bentuk fisiknya sangat mudah dikenali.',
          tipEn: 'Spot decimal figures and scientific units first—they stand out immediately on the page.'
        },
        {
          title: 'Eliminasi Pengecoh Pilihan Ganda (Distractor Elimination)',
          titleEn: 'Multiple-Choice Distractor Elimination',
          desc: 'Soal pilihan ganda IELTS sengaja memasukkan kata yang persis sama dengan teks namun memutarbalikkan maknanya.',
          descEn: 'IELTS multiple-choice items often recycle exact words from the passage while inverting their logical meaning.',
          tip: 'Pilihan yang menyalin kata persis sering kali merupakan perangkap; carilah sinonim atau parafrase dari ide teks.',
          tipEn: 'Options copying exact wording are frequently traps; look for accurate paraphrases and synonyms instead.'
        }
      ],
      commonPitfalls: [
        'Tertukar antara radiasi siang hari (solar absorption) dengan radiasi malam hari (nocturnal re-radiation).',
        'Mengasumsikan bahwa material dengan albedo tinggi selalu menyerap lebih banyak panas (kebalikannya: memantulkan panas).'
      ],
      commonPitfallsEn: [
        'Confusing daytime solar absorption with nocturnal thermal re-radiation.',
        'Assuming high-albedo materials absorb more heat (in reality, high albedo reflects solar radiation).'
      ]
    },
    grammarSpotlight: [
      {
        topic: '1. Klausa Sebab-Akibat Kompleks (Causality Markers)',
        topicEn: '1. Complex Causality Markers',
        pattern: 'Due to / Owing to / As a consequence of + Noun Phrase, Clause',
        patternEn: 'Due to / Owing to / As a consequence of + Noun Phrase, Clause',
        explanationId: 'Menghubungkan fenomena fisik perkotaan dengan dampak suhu udara secara formal.',
        explanationEn: 'Connects physical urban phenomena to thermal outcomes in formal academic prose.',
        examples: [
          {
            englishOrJp: 'Owing to the high thermal mass of concrete canyons, urban centres retain heat into the night.',
            indonesian: 'Karena massa termal yang tinggi dari koridor beton, pusat kota menahan panas hingga malam hari.',
            english: 'Prepositional causal phrase followed by an independent main clause.',
            breakdown: 'Owing to + Noun phrase (the high thermal mass...) + Main clause.',
            breakdownEn: 'Owing to + Noun phrase ("the high thermal mass...") + Main clause.'
          }
        ],
        pitfallNote: '"Due to" diikuti oleh kata benda, bukan klausa subjek-kata kerja utuh ("Due to concrete retains heat" adalah salah).',
        pitfallNoteEn: '"Due to" must be followed by a noun phrase, never a full subject-verb clause ("Due to concrete retains heat" is incorrect).'
      },
      {
        topic: '2. Partisipel Pasif sebagai Modifikasi Kata Benda (Reduced Relative Clauses)',
        topicEn: '2. Reduced Relative Clauses (Past Participle Modifiers)',
        pattern: 'Noun + Past Participle Phrase (menggantikan Noun + which is/was + Past Participle)',
        patternEn: 'Noun + Past Participle Phrase (replacing Noun + which is/was + Past Participle)',
        explanationId: 'Memadatkan kalimat agar padat informasi tanpa memperbanyak anak kalimat relatif (which/that).',
        explanationEn: 'Condenses academic prose for higher information density without repetitive relative pronouns (which/that).',
        examples: [
          {
            englishOrJp: 'Cool coatings engineered with titanium dioxide reflect up to 90% of solar irradiance.',
            indonesian: 'Lapisan sejuk yang dirancang dengan titanium dioksida memantulkan hingga 90% radiasi matahari.',
            english: 'Passive participle phrase modifying the subject "Cool coatings".',
            breakdown: '"engineered with..." adalah pemadatan dari "which are engineered with...".',
            breakdownEn: '"engineered with..." is a reduced form of "which are engineered with...".'
          }
        ],
        pitfallNote: 'Pastikan Anda mengenali apakah verba berakhiran -ed berfungsi sebagai kata kerja utama atau partisipel modifikasi kata benda.',
        pitfallNoteEn: 'Always check whether an -ed verb functions as the main predicate or as a passive participle modifying a noun.'
      }
    ],
    vocabularyBank: [
      {
        term: 'Albedo Coefficient',
        phonetic: '/ælˈbiː.dəʊ kəʊ.ɪˈfɪʃ.ənt/',
        partOfSpeech: 'Noun Phrase',
        definitionId: 'Ukuran fraksi daya pantul radiasi matahari oleh suatu permukaan (skala 0.0 sampai 1.0).',
        definitionEn: 'A measure of the fraction of incoming solar radiation reflected by a surface (scale 0.0 to 1.0).',
        collocation: 'high albedo, increase surface albedo, solar reflectance',
        exampleSentence: 'Surfaces with high albedo coefficients reflect incoming radiation back into the atmosphere.',
        translationId: 'Permukaan dengan koefisien albedo tinggi memantulkan kembali radiasi yang datang ke atmosfer.'
      },
      {
        term: 'Nocturnal Re-radiation',
        phonetic: '/nɒkˈtɜː.nəl riːˌreɪ.diˈeɪ.ʃən/',
        partOfSpeech: 'Noun Phrase',
        definitionId: 'Pelepasan kembali energi panas yang terserap pada siang hari ke atmosfer selama malam hari.',
        definitionEn: 'The nighttime release of daytime absorbed thermal energy back into the upper atmosphere.',
        collocation: 'trap nocturnal re-radiation, delay cooling',
        exampleSentence: 'Dense building geometries inhibit nocturnal re-radiation, creating the urban heat island effect.',
        translationId: 'Geometri bangunan yang rapat menghalangi pelepasan radiasi malam hari, menciptakan efek pulau panas perkotaan.'
      }
    ]
  },

  // --- IELTS ACADEMIC MODULE 3: Writing Masterclass ---
  {
    id: 'lec_ia_write_1',
    lessonId: 'les_ia_write_1',
    trackType: 'ielts',
    level: 'ielts_academic',
    skill: 'writing',
    title: 'IELTS Academic Writing: Band 8.0+ Task 1 & Task 2 Architecture',
    titleId: 'Studio Menulis IELTS: Arsitektur Laporan Visual & Esai Argumentatif',
    subtitle: 'Paragraf Overview Penentu Skor, Metode PEEL, & Ragam Tata Bahasa Kompleks',
    subtitleEn: 'Score-Determining Overview Paragraphs, PEEL Essay Structure & Complex Grammar Range',
    estimatedMinutes: 25,
    cefrLevel: 'C1 / Band 8.0–9.0',
    strategyOverview: {
      coreObjective: 'Menguasai 4 kriteria penilaian resmi IELTS Writing: Task Achievement (25%), Coherence & Cohesion (25%), Lexical Resource (25%), dan Grammatical Range & Accuracy (25%).',
      coreObjectiveEn: 'Master all 4 official IELTS Writing assessment criteria: Task Achievement/Response (25%), Coherence & Cohesion (25%), Lexical Resource (25%), and Grammatical Range & Accuracy (25%).',
      keyTechniques: [
        {
          title: 'Kunci Sukses Task 1: Overview Paragraf yang Jelas',
          titleEn: 'Task 1 Key: A Clear Overview Paragraph',
          desc: 'Tanpa paragraf Overview yang mengidentifikasi 2–3 tren utama secara global, nilai Task Achievement Anda otomatis dibatasi maksimal Band 5.0.',
          descEn: 'Without a clear Overview paragraph summarizing 2–3 global trends, Task Achievement is strictly capped at Band 5.0.',
          tip: 'Jangan pernah memasukkan angka data statistik di dalam paragraf Overview. Simpan angka hanya untuk Body Paragraphs!',
          tipEn: 'Never put raw numerical statistics inside the Overview paragraph—save specific data points for the Body Paragraphs.'
        },
        {
          title: 'Struktur Esai Task 2: Metode PEEL',
          titleEn: 'Task 2 Essay Architecture: The PEEL Method',
          desc: 'Setiap paragraf isi (Body Paragraph) harus mengikuti formula PEEL: Point (Kalimat Topik), Explanation (Penjelasan Logis), Evidence/Example (Bukti/Contoh Nyata), Link (Kaitan Kembali ke Pertanyaan).',
          descEn: 'Build each body paragraph with PEEL: Point (topic sentence), Explanation (logical reasoning), Evidence/Example (concrete illustration), and Link (back to the prompt).',
          tip: 'Cukup tulis 2 Body Paragraphs yang dibahas secara mendalam daripada 4 paragraf dangkal tanpa elaborasi.',
          tipEn: 'Two deeply developed body paragraphs score far higher than four shallow, underdeveloped paragraphs.'
        }
      ],
      commonPitfalls: [
        'Menghabiskan lebih dari 20 menit pada Task 1 (bobot nilai Task 2 adalah 2 KALI LIPAT lebih besar dari Task 1).',
        'Menghafal kalimat pembuka klise ("Since ancient times, this issue has been debatable...") yang langsung dipotong nilainya oleh penguji IDP/British Council.'
      ],
      commonPitfallsEn: [
        'Spending more than 20 minutes on Task 1 (Task 2 carries double the scoring weight of Task 1).',
        'Using memorized cliché openers ("Since ancient times, this issue has been debatable..."), which examiners penalize immediately.'
      ]
    },
    grammarSpotlight: [
      {
        topic: '1. Perbandingan Proporsi & Tren (Comparative Language for Task 1)',
        topicEn: '1. Comparative Proportion & Trend Language for Task 1',
        pattern: 'While / Whereas + Clause, Main Clause with Comparative Verb',
        patternEn: 'While / Whereas + Clause, Main Clause with Comparative Verb',
        explanationId: 'Menghubungkan dua data yang kontras dalam satu kalimat majemuk elegan.',
        explanationEn: 'Synthesizes two contrasting data trends inside a single cohesive complex sentence.',
        examples: [
          {
            englishOrJp: 'While solar energy generation surged threefold from 2010 to 2020, coal consumption experienced a precipitous decline.',
            indonesian: 'Sementara pembangkitan energi surya melonjak tiga kali lipat dari 2010 ke 2020, konsumsi batu bara mengalami penurunan tajam.',
            english: 'Subordinating conjunction "While" contrasts upward and downward trends cleanly.',
            breakdown: 'Struktur kontras menunjukkan penguasaan kohesi dan tata bahasa tingkat lanjut.',
            breakdownEn: 'Contrastive subordination demonstrates advanced cohesion and grammatical range.'
          }
        ],
        pitfallNote: 'Hindari repetisi kata "increase" dan "decrease"; gunakan "witnessed a steady upward trajectory" atau "plummeted".',
        pitfallNoteEn: 'Avoid repeating "increase" and "decrease"; vary with precise lexis such as "surged", "plateaued", or "plummeted".'
      }
    ],
    vocabularyBank: [
      {
        term: 'Precipitous',
        phonetic: '/prɪˈsɪp.ɪ.təs/',
        partOfSpeech: 'Adjective',
        definitionId: 'Sangat curam, cepat, atau drastis (biasanya penurunan).',
        definitionEn: 'Dangerously steep, sudden, or dramatic (commonly describing a sharp decline).',
        collocation: 'precipitous drop, precipitous decline',
        exampleSentence: 'The region witnessed a precipitous drop in carbon emissions following the carbon tax.',
        translationId: 'Wilayah tersebut menyaksikan penurunan drastis dalam emisi karbon menyusul diterapkannya pajak karbon.'
      },
      {
        term: 'Plateau',
        phonetic: '/ˈplæt.əʊ/',
        partOfSpeech: 'Intransitive Verb / Noun',
        definitionId: 'Mencapai titik datar setelah periode kenaikan yang cepat.',
        definitionEn: 'To reach a stable flat level after a period of rapid growth or change.',
        collocation: 'reach a plateau, plateau at around 40%',
        exampleSentence: 'After a decade of exponential growth, student enrolment numbers plateaued in 2022.',
        translationId: 'Setelah satu dekade pertumbuhan pesat, angka pendaftaran mahasiswa mendatar pada tahun 2022.'
      }
    ]
  },

  // --- JLPT N5 MODULE 1: Grammar & Particles Foundation ---
  {
    id: 'lec_n5_gram_1',
    lessonId: 'les_n5_gram_1',
    trackType: 'japanese',
    level: 'jlpt_n5',
    skill: 'grammar',
    title: 'JLPT N5: Grammar Foundations, Core Particles (は・が・を・に・で・へ) & Copula',
    titleId: 'Pusat Tata Bahasa N5: Master Partikel & Susunan Kalimat SOV',
    subtitle: 'Perbedaan Halus Antara は dan が, Penanda Aksi, Serta Perubahan Kata Sifat',
    subtitleEn: 'Subtle Differences Between は and が, Action Markers & Essential Polite Sentence Patterns',
    estimatedMinutes: 20,
    cefrLevel: 'A1 / JLPT N5',
    strategyOverview: {
      coreObjective: 'Memahami logika struktur kalimat bahasa Jepang (Subjek - Objek - Predikat di akhir kalimat) dan penggunaan partikel yang akurat tanpa kebingungan.',
      coreObjectiveEn: 'Master Japanese SOV sentence logic (Subject–Object–Verb with the predicate at the end) and accurate case particle selection.',
      keyTechniques: [
        {
          title: 'Perbedaan Partikel は (Topik) vs が (Subjek Spesifik)',
          titleEn: 'Topic Particle は vs Specific Subject Particle が',
          desc: 'Partikel は memperkenalkan topik umum pembicaraan ("Mengenai saya..."). Partikel が menegaskan pelaku spesifik yang melakukan aksi atau menjawab pertanyaan "siapa/apa".',
          descEn: 'Particle は frames the general topic ("As for me..."). Particle が pinpoints the specific actor performing an action or answering "who/what".',
          tip: 'Dalam kalimat tanya dengan kata tanya di awal (だれが{来|き}ますか), jawabannya selalu menggunakan が ({田中|たなか}さんが{来|き}ます).',
          tipEn: 'When a question word opens the clause (だれが{来|き}ますか), both question and answer take が ({田中|たなか}さんが{来|き}ます).'
        },
        {
          title: 'Lokasi: で (Tempat Melakukan Aksi) vs に (Tempat Keberadaan / Tujuan)',
          titleEn: 'Location: で (Action Site) vs に (Existence / Destination)',
          desc: 'Gunakan で saat ada aktivitas fisik yang dilakukan ({図書館|としょかん}で{勉強|べんきょう}する - belajar di perpustakaan). Gunakan に untuk keberadaan pasif ({部屋|へや}にいる - ada di kamar) atau titik waktu pasti.',
          descEn: 'Use で where an active event takes place ({図書館|としょかん}で{勉強|べんきょう}する — study at the library). Use に for static existence ({部屋|へや}にいる) or exact time points.',
          tip: 'Waktu yang tidak menggunakan angka (besok/hari ini/minggu depan) TIDAK memakai partikel に.',
          tipEn: 'Relative time words without numbers ({今日|きょう} today, あした tomorrow, {来週|らいしゅう} next week) do NOT take particle に.'
        }
      ],
      commonPitfalls: [
        'Menempatkan kata kerja di tengah kalimat seperti bahasa Indonesia atau Inggris (Bahasa Jepang WAJIB meletakkan kata kerja di paling akhir kalimat).',
        'Menambahkan partikel に setelah kata waktu relatif seperti {今日|きょう} (kyou - hari ini) atau あした (ashita - besok).'
      ],
      commonPitfallsEn: [
        'Placing verbs mid-sentence like English SVO order (Japanese predicates MUST come at the very end of the clause).',
        'Attaching particle に after relative time words such as {今日|きょう} (kyō — today) or あした (ashita — tomorrow).'
      ]
    },
    grammarSpotlight: [
      {
        topic: '1. Susunan Kalimat Dasar Jepang (SOV)',
        topicEn: '1. Core Japanese SOV Sentence Order',
        pattern: '[Subjek] は [Objek] を [Kata Kerja / Predikat]',
        patternEn: '[Subject] は [Object] を [Verb / Predicate]',
        explanationId: 'Predikat (kata kerja atau kata sifat) selalu berada di urutan terakhir dalam kalimat bahasa Jepang.',
        explanationEn: 'The predicate (verb, adjective, or copula) always closes a Japanese sentence.',
        examples: [
          {
            englishOrJp: 'わたしは {日本語|にほんご}を {勉強|べんきょう}します (Watashi wa nihongo o benkyou shimasu).',
            indonesian: 'Saya belajar bahasa Jepang.',
            english: 'I study Japanese.',
            breakdown: 'わたし (Saya) + は (Topik) + {日本語|にほんご} (Bahasa Jepang) + を (Penanda Objek) + {勉強|べんきょう}します (Belajar).',
            breakdownEn: 'わたし (I) + は (Topic) + {日本語|にほんご} (Japanese) + を (Direct Object) + {勉強|べんきょう}します (study).'
          }
        ],
        pitfallNote: 'Objek selalu ditandai dengan partikel を (dibaca "o").',
        pitfallNoteEn: 'The direct object is marked by particle を (pronounced "o").'
      },
      {
        topic: '2. Permintaan Sopan (〜てください)',
        topicEn: '2. Polite Requests (〜てください)',
        pattern: 'Kata Kerja Bentuk-Te (て{形|けい}) + ください',
        patternEn: 'Te-Form Verb (て{形|けい}) + ください',
        explanationId: 'Pola standar untuk meminta seseorang melakukan sesuatu secara sopan dalam situasi sehari-hari.',
        explanationEn: 'Standard polite formula for asking someone to perform an action in everyday life.',
        examples: [
          {
            englishOrJp: 'ここに {名前|なまえ}を {書|か}いてください (Koko ni namae o kaite kudasai).',
            indonesian: 'Tolong tulis nama di sini.',
            english: 'Please write your name here.',
            breakdown: '{書|か}いて (bentuk Te dari {書|か}く/kaku = menulis) + ください (tolong/silakan).',
            breakdownEn: '{書|か}いて (Te-form of {書|か}く/kaku = write) + ください (please).'
          }
        ],
        pitfallNote: 'Jangan gunakan pola ini kepada atasan atau dosen karena masih bernuansa instruksi halus; untuk atasan gunakan keigo.',
        pitfallNoteEn: 'Avoid using 〜てください with superiors or professors as it carries an instructional tone; use keigo instead.'
      }
    ],
    vocabularyBank: [
      {
        term: '{勉強|べんきょう}',
        phonetic: 'ben-kyou',
        partOfSpeech: 'Noun / Suru Verb',
        definitionId: 'Belajar, menuntut ilmu, studi.',
        definitionEn: 'Study, learning, academic practice.',
        collocation: '{勉強|べんきょう}する (belajar), {一生懸命|いっしょうけんめい}{勉強|べんきょう}する (belajar sungguh-sungguh)',
        collocationEn: '{勉強|べんきょう}する (to study), {一生懸命|いっしょうけんめい}{勉強|べんきょう}する (to study diligently)',
        exampleSentence: '{毎晩|まいばん}、{日本語|にほんご}を2{時間|じかん}{勉強|べんきょう}します。',
        translationId: 'Setiap malam, saya belajar bahasa Jepang selama 2 jam.',
        translationEn: 'Every evening, I study Japanese for 2 hours.'
      },
      {
        term: '{図書館|としょかん}',
        phonetic: 'to-sho-kan',
        partOfSpeech: 'Noun',
        definitionId: 'Perpustakaan tempat membaca dan meminjam buku.',
        definitionEn: 'Library where books are read and borrowed.',
        collocation: '{図書館|としょかん}で{本|ほん}を{借|か}りる (meminjam buku di perpustakaan)',
        collocationEn: '{図書館|としょかん}で{本|ほん}を{借|か}りる (to borrow a book at the library)',
        exampleSentence: '{放課後|ほうかご}、{大学|だいがく}の{図書館|としょかん}でレポートを{書|か}きます。',
        translationId: 'Setelah kelas selesai, saya menulis laporan di perpustakaan universitas.',
        translationEn: 'After class, I write my report at the university library.'
      }
    ]
  },

  // --- JLPT N4 MODULE 2: Potential & Benefactives ---
  {
    id: 'lec_n4_gram_1',
    lessonId: 'les_n4_gram_1',
    trackType: 'japanese',
    level: 'jlpt_n4',
    skill: 'grammar',
    title: 'JLPT N4: Potential Form ({可能形|かのうけい}) & Benefactives (〜てあげる・もらう・くれる)',
    titleId: 'Pusat Tata Bahasa N4: Bentuk Kemampuan & Ekspresi Kebaikan',
    subtitle: 'Perubahan Partikel を Menjadi が Pada Kata Kerja Potensial & Nuansa Psikologis Memberi/Menerima',
    subtitleEn: 'Object Particle Shift (を ➔ が) in Potential Verbs & Social Directionality of Giving/Receiving',
    estimatedMinutes: 20,
    cefrLevel: 'A2 / JLPT N4',
    strategyOverview: {
      coreObjective: 'Menguasai konjugasi kata kerja bentuk "bisa/dapat" dan mengekspresikan perbuatan baik antarsesama manusia dengan rasa hormat dan empati.',
      coreObjectiveEn: 'Master potential ("can / be able to") verb conjugations and express favors with accurate social directionality and gratitude.',
      keyTechniques: [
        {
          title: 'Aturan Partikel Bentuk Potensial',
          titleEn: 'Potential Form Particle Rule',
          desc: 'Saat kata kerja diubah ke bentuk potensial (bisa/dapat), partikel objek を biasanya berubah menjadi が.',
          descEn: 'When a transitive verb shifts to potential form, its direct object particle を typically changes to が.',
          tip: 'Contoh: {漢字|かんじ}を{書|か}く (menulis kanji) ➔ {漢字|かんじ}が{書|か}ける (bisa menulis kanji).',
          tipEn: 'Example: {漢字|かんじ}を{書|か}く (write kanji) ➔ {漢字|かんじ}が{書|か}ける (can write kanji).'
        },
        {
          title: 'Tiga Dimensi Kebaikan (Benefactives)',
          titleEn: 'Three Directions of Benefactive Favors',
          desc: 'あげる: Saya melakukan kebaikan untuk orang lain. くれる: Orang lain berinisiatif melakukan kebaikan untuk saya. もらう: Saya meminta/menerima bantuan orang lain atas permintaan saya.',
          descEn: 'あげる: I do a favor for someone else. くれる: Someone generously does a favor for me. もらう: I receive a favor from someone (often upon request).',
          tip: 'Gunakan くれる saat seseorang membantu Anda secara sukarela tanpa Anda minta.',
          tipEn: 'Use くれる to highlight someone\'s kindness when they voluntarily help you.'
        }
      ],
      commonPitfalls: [
        'Menggunakan あげる kepada atasan atau orang yang lebih tua (dianggap sombong; gunakan {差|さ}し{上|あ}げる).',
        'Lupa mengubah vokal akhir Golongan I ke baris -e saat membentuk potensial (Ik-u ➔ Ik-eru).'
      ],
      commonPitfallsEn: [
        'Using あげる toward a superior or elder (sounds patronizing; use polite equivalents instead).',
        'Forgetting to shift the final Group I vowel to the -e row when forming potential verbs (ik-u ➔ ik-eru).'
      ]
    },
    grammarSpotlight: [
      {
        topic: '1. Konjugasi Bentuk Potensial (Bisa/Mampu)',
        topicEn: '1. Potential Form Conjugation (Can / Able To)',
        pattern: 'Gol. I: -u ➔ -eru | Gol. II: -ru ➔ -rareru | Gol. III: する ➔ できる, {来|く}る ➔ こられる',
        patternEn: 'Group I: -u ➔ -eru | Group II: -ru ➔ -rareru | Group III: する ➔ できる, {来|く}る ➔ こられる',
        explanationId: 'Menyatakan kemampuan internal seseorang atau kemungkinan situasi eksternal.',
        explanationEn: 'Expresses either personal capability or circumstantial possibility.',
        examples: [
          {
            englishOrJp: '{日本語|にほんご}の{新聞|しんぶん}が{読|よ}めますか (Nihongo no shinbun ga yomemasu ka).',
            indonesian: 'Apakah Anda bisa membaca koran bahasa Jepang?',
            english: 'Can you read Japanese newspapers?',
            breakdown: '{読|よ}む (yomu) berubah menjadi {読|よ}める (yomeru) dengan partikel が.',
            breakdownEn: '{読|よ}む (yomu) conjugates to {読|よ}める (yomeru) and takes subject particle が.'
          }
        ],
        pitfallNote: 'Kata kerja できる sudah bermakna bisa, jangan ditambahkan bentuk potensial lagi.',
        pitfallNoteEn: 'できる already means "can do"—never conjugate it into another potential form.'
      }
    ],
    vocabularyBank: [
      {
        term: '{案内|あんない}する',
        phonetic: 'an-nai-su-ru',
        partOfSpeech: 'Suru Verb',
        definitionId: 'Memandu, mengantar, menunjukkan jalan atau informasi.',
        definitionEn: 'To guide, escort, or show someone around.',
        collocation: '{街|まち}を{案内|あんない}してくれる (memandu jalan di kota untuk saya)',
        collocationEn: '{街|まち}を{案内|あんない}してくれる (to show me around the city)',
        exampleSentence: '{友達|ともだち}が{東京|とうきょう}の{街|まち}を{案内|あんない}してくれました。',
        translationId: 'Teman saya berbaik hati memandu saya berkeliling kota Tokyo.',
        translationEn: 'My friend kindly showed me around Tokyo.'
      }
    ]
  }
];

interface LectureViewProps {
  activeTrack: LevelCode;
  initialLessonId?: string;
  onStartDrill: (lessonId: string) => void;
  onNavigateToWriting?: () => void;
  onNavigateToSRS?: () => void;
}

export const LectureView: React.FC<LectureViewProps> = ({
  activeTrack,
  initialLessonId,
  onStartDrill,
  onNavigateToWriting,
  onNavigateToSRS
}) => {
  const { language, t } = useLanguage();
  const { renderFurigana } = useFurigana();
  const isJapaneseTrack = activeTrack.startsWith('jlpt_') || activeTrack.startsWith('ja_');

  // Filter modules matching current track
  const availableModules = LECTURE_MODULES.filter(m =>
    isJapaneseTrack ? m.trackType === 'japanese' : m.trackType === 'ielts'
  );

  // Active module state
  const [selectedModuleId, setSelectedModuleId] = useState<string>(() => {
    if (initialLessonId) {
      const found = availableModules.find(m => m.lessonId === initialLessonId);
      if (found) return found.id;
    }
    return availableModules[0]?.id || '';
  });

  // Active tab state: 'overview' | 'grammar' | 'vocab' | 'text'
  const [activeTab, setActiveTab] = useState<'overview' | 'grammar' | 'vocab' | 'text'>('overview');

  // Expanded paragraph accordion in text analysis
  const [expandedParaIndex, setExpandedParaIndex] = useState<number>(0);

  // When activeTrack or initialLessonId changes
  useEffect(() => {
    if (initialLessonId) {
      const match = availableModules.find(m => m.lessonId === initialLessonId);
      if (match) {
        setSelectedModuleId(match.id);
        return;
      }
    }
    if (!availableModules.some(m => m.id === selectedModuleId)) {
      setSelectedModuleId(availableModules[0]?.id || '');
    }
  }, [activeTrack, initialLessonId, availableModules]);

  const activeModule = availableModules.find(m => m.id === selectedModuleId) || availableModules[0];
  const isId = language === 'id';

  if (!activeModule) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-stone-500">
        {isId
          ? 'Belum ada modul kuliah tersedia untuk tingkat ini.'
          : 'No lecture modules are available for this level yet.'}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
      
      {/* Top Breadcrumb & Title Hero */}
      <div className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-5 sm:p-7 shadow-sm transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
              isJapaneseTrack
                ? 'bg-vermilion-100 dark:bg-vermilion-950 text-vermilion-700 dark:text-vermilion-300 border border-vermilion-200 dark:border-vermilion-800'
                : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
            }`}>
              <GraduationCap className="w-3.5 h-3.5" />
              {isId
                ? isJapaneseTrack
                  ? 'Pusat Belajar JLPT'
                  : 'Pusat Belajar Akademik IELTS'
                : isJapaneseTrack
                ? 'JLPT Learning Center'
                : 'IELTS Academic Learning Center'}
            </span>
            <span className="text-xs text-stone-400 font-mono">
              {activeModule.cefrLevel}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {isId
                ? `Estimasi Belajar: ~${activeModule.estimatedMinutes} menit`
                : `Estimated Study: ~${activeModule.estimatedMinutes} mins`}
            </span>
          </div>
        </div>

        {/* Module Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
          {renderFurigana(isId ? activeModule.titleId : activeModule.title)}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {renderFurigana(isId ? activeModule.subtitle : activeModule.subtitleEn)}
        </p>

        {/* Module Switcher Pills */}
        <div className="mt-5 pt-4 border-t border-washi-200 dark:border-sumi-800 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400 shrink-0 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> {isId ? 'Modul Kuliah:' : 'Lecture Modules:'}
          </span>
          {availableModules.map((mod, idx) => (
            <button
              key={mod.id}
              onClick={() => setSelectedModuleId(mod.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                selectedModuleId === mod.id
                  ? isJapaneseTrack
                    ? 'bg-vermilion-500 text-white shadow-sm'
                    : 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-washi-200/60 dark:bg-sumi-800 text-stone-700 dark:text-stone-300 hover:bg-washi-200'
              }`}
            >
              <span>{idx + 1}.</span>
              <span className="max-w-[200px] truncate">
                {isId ? mod.titleId.split(':')[0] : mod.title.split(':')[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 4 Deep Study Tabs */}
      <div className="flex flex-wrap sm:flex-nowrap border-b border-washi-300 dark:border-sumi-800 gap-x-1 sm:gap-x-3 gap-y-1 sm:overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-2.5 sm:pb-3 px-2.5 sm:px-4 text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'overview'
              ? isJapaneseTrack
                ? 'border-vermilion-500 text-vermilion-600 dark:text-vermilion-400'
                : 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">{isId ? '1. Strategi' : '1. Strategy'}</span>
          <span className="hidden sm:inline">{isId ? '1. Materi & Strategi Utama' : '1. Core Material & Strategy'}</span>
        </button>

        <button
          onClick={() => setActiveTab('grammar')}
          className={`pb-2.5 sm:pb-3 px-2.5 sm:px-4 text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'grammar'
              ? isJapaneseTrack
                ? 'border-vermilion-500 text-vermilion-600 dark:text-vermilion-400'
                : 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <PenTool className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">
            {isId ? '2. Tata Bahasa' : '2. Grammar'}
          </span>
          <span className="hidden sm:inline">
            {isId
              ? `2. Fokus Tata Bahasa (${activeModule.grammarSpotlight.length})`
              : `2. Grammar Spotlight (${activeModule.grammarSpotlight.length})`}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('vocab')}
          className={`pb-2.5 sm:pb-3 px-2.5 sm:px-4 text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'vocab'
              ? isJapaneseTrack
                ? 'border-vermilion-500 text-vermilion-600 dark:text-vermilion-400'
                : 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">
            {isId ? '3. Kosakata' : '3. Vocab'}
          </span>
          <span className="hidden sm:inline">
            {isId
              ? `3. Bank Kosakata & Kolokasi (${activeModule.vocabularyBank.length})`
              : `3. Vocabulary & Collocations (${activeModule.vocabularyBank.length})`}
          </span>
        </button>

        {activeModule.annotatedText && (
          <button
            onClick={() => setActiveTab('text')}
            className={`pb-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'text'
                ? isJapaneseTrack
                  ? 'border-vermilion-500 text-vermilion-600 dark:text-vermilion-400'
                  : 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{isId ? '4. Bedah Teks & Analisis Soal' : '4. Annotated Text & Question Analysis'}</span>
          </button>
        )}
      </div>

      {/* TAB CONTENT 1: Overview & Strategy */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Core Objective Card */}
          <div className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-xl p-5 shadow-sm">
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {isId ? 'Tujuan Pembelajaran Modul' : 'Module Learning Outcomes'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              {renderFurigana(isId ? activeModule.strategyOverview.coreObjective : activeModule.strategyOverview.coreObjectiveEn)}
            </p>
          </div>

          {/* Key Heuristics & Techniques */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeModule.strategyOverview.keyTechniques.map((tech, idx) => (
              <div
                key={idx}
                className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-xl p-4 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-washi-200 dark:bg-sumi-800 text-stone-700 dark:text-stone-300 flex items-center justify-center text-xs font-bold font-mono">
                      {idx + 1}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100">
                      {renderFurigana(isId ? tech.title : tech.titleEn)}
                    </h3>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {renderFurigana(isId ? tech.desc : tech.descEn)}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-washi-200 dark:border-sumi-800 bg-amber-50/50 dark:bg-amber-950/20 -mx-4 -mb-4 p-3 rounded-b-xl">
                  <div className="text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>{isId ? 'Tips Penguji:' : 'Examiner Tip:'}</strong>{' '}
                      {renderFurigana(isId ? tech.tip : tech.tipEn)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Common Pitfalls to Avoid */}
          <div className="bg-red-50/60 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl p-5">
            <h3 className="text-xs sm:text-sm font-bold text-red-800 dark:text-red-300 flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-red-500 shrink-0" />
              {isId ? 'Jebakan Umum yang Harus Dihindari' : 'Common Traps & Distractors to Avoid'}
            </h3>
            <ul className="space-y-2">
              {(isId
                ? activeModule.strategyOverview.commonPitfalls
                : activeModule.strategyOverview.commonPitfallsEn
              ).map((pitfall, pIdx) => (
                <li key={pIdx} className="text-xs text-red-900 dark:text-red-200 flex items-start gap-2">
                  <span className="text-red-500 font-bold">•</span>
                  <span>{renderFurigana(pitfall)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: Grammar Spotlight */}
      {activeTab === 'grammar' && (
        <div className="space-y-6 animate-fadeIn">
          {activeModule.grammarSpotlight.map((gram, gIdx) => (
            <div
              key={gIdx}
              className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-xl p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-washi-200 dark:border-sumi-800 pb-3">
                <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
                  {renderFurigana(isId ? gram.topic : gram.topicEn)}
                </h3>
                <span className="px-2.5 py-1 rounded bg-stone-100 dark:bg-sumi-800 text-[11px] font-mono text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-sumi-700">
                  {isId ? 'Pola:' : 'Pattern:'} {renderFurigana(isId ? gram.pattern : gram.patternEn)}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {renderFurigana(isId ? gram.explanationId : gram.explanationEn)}
              </p>

              {/* Examples Breakdown */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  {isId ? 'Contoh Penggunaan & Bedah Kalimat:' : 'Usage Examples & Sentence Breakdown:'}
                </h4>
                {gram.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="p-3.5 rounded-lg bg-washi-100/70 dark:bg-sumi-850 border border-washi-300/80 dark:border-sumi-750 space-y-1.5"
                  >
                    <div className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 font-serif">
                      "{renderFurigana(ex.englishOrJp)}"
                    </div>
                    <div className="text-xs text-stone-600 dark:text-stone-400">
                      <strong>{isId ? 'Arti:' : 'Meaning:'}</strong> {isId ? ex.indonesian : (ex.english || ex.indonesian)}
                    </div>
                    <div className="text-[11px] text-indigo-700 dark:text-indigo-300 font-mono pt-1">
                      ➔ {renderFurigana(isId ? ex.breakdown : gram.examples[eIdx].breakdownEn)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pitfall Note */}
              <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 rounded-lg border border-amber-200 dark:border-amber-900/40 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                <span>
                  <strong>{isId ? 'Catatan Penting:' : 'Important Note:'}</strong>{' '}
                  {renderFurigana(isId ? gram.pitfallNote : gram.pitfallNoteEn)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB CONTENT 3: Vocabulary & Collocation Bank */}
      {activeTab === 'vocab' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              {isId
                ? 'Daftar kosakata resmi standar Academic Word List (AWL) & domain spesifik untuk modul ini.'
                : 'Curated Academic Word List (AWL) & domain-specific vocabulary bank for this module.'}
            </span>
            {onNavigateToSRS && (
              <button
                onClick={onNavigateToSRS}
                className="px-2.5 py-1 rounded bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors shrink-0"
              >
                {isId ? 'Latih di Kartu SRS ➔' : 'Practice in SRS Flashcards ➔'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeModule.vocabularyBank.map((voc, vIdx) => (
              <div
                key={vIdx}
                className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-xl p-4 shadow-sm flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
                      {renderFurigana(voc.term)}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-washi-200 dark:bg-sumi-800 text-stone-600 dark:text-stone-400">
                      {voc.partOfSpeech}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-stone-400 dark:text-stone-500 mt-0.5">
                    {voc.phonetic}
                  </div>
                  <p className="mt-2 text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-medium">
                    {isId ? voc.definitionId : voc.definitionEn}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-washi-200 dark:border-sumi-800 text-xs">
                  <div className="text-stone-600 dark:text-stone-400">
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {isId ? 'Kolokasi:' : 'Collocations:'}
                    </span>{' '}
                    <span className="font-mono text-indigo-600 dark:text-indigo-400">
                      {renderFurigana(isId ? voc.collocation : (voc.collocationEn || voc.collocation))}
                    </span>
                  </div>
                  <div className="bg-washi-100/60 dark:bg-sumi-850 p-2.5 rounded text-[11px] text-stone-700 dark:text-stone-300 italic">
                    "{renderFurigana(voc.exampleSentence)}"
                  </div>
                  {(isId || voc.translationEn) && (
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isId ? voc.translationId : voc.translationEn}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: Annotated Text & Question Breakdown */}
      {activeTab === 'text' && activeModule.annotatedText && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 mb-1 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {activeModule.annotatedText.title}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {isId
                ? 'Klik pada tiap paragraf untuk membaca teks asli, terjemahan lengkap bahasa Indonesia, ide pokok, dan pemetaan ke soal ujian.'
                : 'Click each paragraph to inspect the original stimulus text, main idea breakdown, key terms, and exam question mapping.'}
            </p>
          </div>

          <div className="space-y-4">
            {activeModule.annotatedText.paragraphs.map((para, pIdx) => {
              const isExpanded = expandedParaIndex === pIdx;
              return (
                <div
                  key={pIdx}
                  className={`border rounded-xl transition-all ${
                    isExpanded
                      ? 'border-indigo-400 dark:border-indigo-700 bg-washi-50 dark:bg-sumi-900 shadow-md'
                      : 'border-washi-300 dark:border-sumi-800 bg-washi-50/60 dark:bg-sumi-900/60 hover:border-washi-400'
                  }`}
                >
                  {/* Accordion Header */}
                  <button
                    onClick={() => setExpandedParaIndex(isExpanded ? -1 : pIdx)}
                    className="w-full text-left p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-1 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
                        {isId ? para.label : para.labelEn}
                      </span>
                      <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 line-clamp-1">
                        {isId ? para.mainIdeaId : para.mainIdeaEn}
                      </span>
                    </div>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 shrink-0 font-medium">
                      {isExpanded
                        ? isId
                          ? 'Tutup ▲'
                          : 'Collapse ▲'
                        : isId
                        ? 'Buka Bedah ▼'
                        : 'Expand Analysis ▼'}
                    </span>
                  </button>

                  {/* Accordion Body */}
                  {isExpanded && (
                    <div className="p-4 pt-0 border-t border-washi-200 dark:border-sumi-800 space-y-4 mt-2">
                      {/* Original Text */}
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                          {isId ? 'Teks Asli (Stimulus Bahasa Inggris):' : 'Original Text (English Stimulus):'}
                        </span>
                        <div className="p-3.5 rounded-lg bg-stone-100/70 dark:bg-sumi-950 font-serif text-xs sm:text-sm text-stone-900 dark:text-stone-100 leading-relaxed border border-stone-200 dark:border-sumi-800">
                          {renderFurigana(para.text)}
                        </div>
                      </div>

                      {/* Translation (ID mode) or Main Idea Summary (EN mode) */}
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                          {isId ? 'Terjemahan Akurat Bahasa Indonesia:' : 'Core Paragraph Synthesis:'}
                        </span>
                        <div className="p-3.5 rounded-lg bg-washi-100/50 dark:bg-sumi-850 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed border border-washi-300/60 dark:border-sumi-750">
                          {isId ? para.translationId : para.mainIdeaEn}
                        </div>
                      </div>

                      {/* Keywords & Question Mapping */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <div className="p-3 rounded-lg bg-washi-200/40 dark:bg-sumi-800 text-xs">
                          <span className="font-semibold text-stone-800 dark:text-stone-200 block mb-1">
                            {isId ? 'Kata Kunci Penting:' : 'Key Terms:'}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {para.keywords.map((kw, kIdx) => (
                              <span
                                key={kIdx}
                                className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-[11px] font-mono border border-indigo-200 dark:border-indigo-800"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-xs">
                          <span className="font-semibold text-emerald-800 dark:text-emerald-300 block mb-1">
                            {isId ? 'Korelasi Soal Ujian:' : 'Exam Question Correlation:'}
                          </span>
                          <span className="text-emerald-900 dark:text-emerald-200 text-[11px]">
                            {isId ? para.questionMappingId : para.questionMappingEn}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Footer: Ready to Test Your Understanding? */}
      <div className="bg-gradient-to-r from-stone-900 to-stone-800 dark:from-sumi-950 dark:to-sumi-900 text-white rounded-2xl p-6 sm:p-7 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-5 transition-all">
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base sm:text-lg font-bold tracking-tight">
              {isId
                ? 'Sudah Memahami Materi & Kosakata Modul Ini?'
                : 'Ready to Test Your Mastery of This Module?'}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-stone-300 max-w-xl">
            {isId
              ? 'Terapkan strategi skimming, analisis tata bahasa, dan kosakata yang telah Anda pelajari pada sesi latihan soal interaktif berwaktu.'
              : 'Apply the strategies, grammar patterns, and vocabulary from this module in a timed interactive drill.'}
          </p>
        </div>

        <button
          onClick={() => onStartDrill(activeModule.lessonId)}
          className={`px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center gap-2.5 transition-all transform active:scale-95 shrink-0 ${
            isJapaneseTrack
              ? 'bg-vermilion-500 hover:bg-vermilion-600 text-white'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          <PlayCircle className="w-4 h-4" />
          <span>{isId ? 'Mulai Latihan Mandiri (Uji Soal)' : 'Start Practice Drill'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
