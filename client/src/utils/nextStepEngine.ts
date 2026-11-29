import { LevelCode } from '../../../shared/types';

export interface UserLearningGoal {
  track: 'jlpt' | 'ielts';
  level: LevelCode;
  dailyPace: 'casual' | 'standard' | 'intensive';
  targetBand?: string;
  completedAhaChallenge: boolean;
}

export type NextStepState =
  | 'DAY_ONE_NEWCOMER'
  | 'SRS_DUE_BACKLOG'
  | 'CURRICULUM_NEXT_LESSON'
  | 'MILESTONE_CHECKPOINT';

export interface NextStepTargetParams {
  category?: 'HIRAGANA' | 'KATAKANA' | 'KANJI';
  level?: string;
  char?: string;
  lessonId?: string;
  mode?: string;
}

export interface NextStepRecommendation {
  state: NextStepState;
  badgeLabelId: string;
  badgeLabelEn: string;
  titleId: string;
  titleEn: string;
  rationaleId: string;
  rationaleEn: string;
  estimatedMinutes: number;
  ctaTextId: string;
  ctaTextEn: string;
  targetView: string;
  targetParams?: NextStepTargetParams;
  accentColor: 'vermilion' | 'indigo' | 'amber' | 'emerald';
}

export interface NextStepContext {
  onboardingCompleted: boolean;
  activeTrack: LevelCode;
  srsDueCount: number;
  completedLessonCount: number;
  totalLessonCount: number;
  hasActivity?: boolean;
  masteredCharsCount?: number;
  nextUncompletedLesson?: {
    id: string;
    title: string;
    estimatedMinutes?: number;
    orderIndex?: number;
    lessonType?: string;
  };
  recentMockExamCount: number;
  dailyPace?: 'casual' | 'standard' | 'intensive';
  targetBand?: string;
}

function localizeFallbackLessonTitle(title: string): string {
  return title
    .replace(/Grammar Drill:\s*Case Particles & Sentence Formation/i, 'Latihan Tata Bahasa: Partikel Kasus & Pembentukan Kalimat')
    .replace(/Reading Drill:\s*Campus Tea Party Notice/i, 'Latihan Membaca: Pengumuman Acara Minum Teh Kampus')
    .replace(/Listening Drill:\s*Movie Meetup Dialogue/i, 'Latihan Menyimak: Dialog Janji Nonton Film')
    .replace(/Academic Reading Task 1:\s*Climate Science Abstract/i, 'Membaca Akademik Tugas 1: Abstrak Sains Iklim')
    .replace(/Academic Writing Task 1:\s*Global Renewable Energy Trends/i, 'Menulis Akademik Tugas 1: Tren Energi Terbarukan Global')
    .replace(/Academic Writing Task 2:\s*Universal Basic Income Debate/i, 'Menulis Akademik Tugas 2: Debat Pendapatan Dasar Universal')
    .replace(/General Reading Task 1:\s*Workplace Safety Guidelines/i, 'Membaca Umum Tugas 1: Pedoman Keselamatan Tempat Kerja')
    .replace(/General Writing Task 1:\s*Formal Complaint to City Council/i, 'Menulis Umum Tugas 1: Surat Pengaduan Resmi ke Dewan Kota');
}

/**
 * Pure deterministic Hick's Law Next-Step Recommendation Engine.
 * Collapses dashboard choice overload (n=12) into a single authoritative next action (n=1).
 */
export function computeNextRecommendedStep(context: NextStepContext): NextStepRecommendation {
  const isJLPT = context.activeTrack.startsWith('jlpt_') || context.activeTrack.startsWith('ja_');
  const jlptLevelUpper = context.activeTrack.replace('jlpt_', '').toUpperCase();
  const jlptLevelLower = context.activeTrack.replace('jlpt_', '').toLowerCase();

  // Priority 1: Day-1 Newcomer (no completed lessons/mastered chars yet, or onboarding incomplete)
  const isBrandNewUser =
    !context.onboardingCompleted ||
    (context.completedLessonCount === 0 &&
      (context.masteredCharsCount ?? 0) === 0 &&
      !context.hasActivity);

  if (isBrandNewUser) {
    if (isJLPT) {
      return {
        state: 'DAY_ONE_NEWCOMER',
        badgeLabelId: 'Langkah Pertama • Fondasi Huruf',
        badgeLabelEn: 'First Step • Writing Foundation',
        titleId: 'Tulis Huruf Hiragana Pertamamu (あ)',
        titleEn: 'Trace Your First Hiragana Syllable (あ)',
        rationaleId:
          'Kuasai 3 goresan dasar dengan umpan balik urutan goresan (Hitsujun) kaligrafi secara langsung.',
        rationaleEn:
          'Master 3 foundational strokes with direct calligraphy stroke-order (Hitsujun) feedback.',
        estimatedMinutes: 2,
        ctaTextId: 'Mulai Latihan Huruf (2 Menit)',
        ctaTextEn: 'Start Writing Kana (2 Mins)',
        targetView: 'kanji',
        targetParams: { category: 'HIRAGANA', level: jlptLevelUpper || 'N5', char: 'あ' },
        accentColor: 'vermilion',
      };
    }

    return {
      state: 'DAY_ONE_NEWCOMER',
      badgeLabelId: 'Langkah Pertama • Modul Dasar',
      badgeLabelEn: 'First Step • Core Foundation',
      titleId: 'Mulai Modul Dasar IELTS',
      titleEn: 'Start Core IELTS Foundation Module',
      rationaleId:
        'Pahami struktur 4 pilar IELTS dan strategi membaca cepat sebelum masuk ke simulasi penuh.',
      rationaleEn:
        'Build familiarity with the 4 IELTS pillars and reading heuristics before timed mock exams.',
      estimatedMinutes: 5,
      ctaTextId: 'Mulai Modul Dasar (5 Menit)',
      ctaTextEn: 'Start Foundation Module (5 Mins)',
      targetView: 'lecture',
      targetParams: { mode: 'diagnostic_quick' },
      accentColor: 'indigo',
    };
  }

  // Priority 2: SRS Backlog Due (Ebbinghaus memory decay prevention)
  if (context.srsDueCount > 0) {
    const estMinutes = Math.max(2, Math.ceil(context.srsDueCount * 0.5));
    return {
      state: 'SRS_DUE_BACKLOG',
      badgeLabelId: 'Prioritas Utama • Kunci Ingatan',
      badgeLabelEn: 'Top Priority • Memory Lock',
      titleId: `Tinjau ${context.srsDueCount} Kartu Jatuh Tempo`,
      titleEn: `Review ${context.srsDueCount} Due Flashcards`,
      rationaleId:
        'Materi lama perlu dikunci hari ini sebelum pelajaran baru agar daya ingat tidak memudar.',
      rationaleEn:
        'Reinforce due memory cards before introducing new input to prevent Ebbinghaus decay.',
      estimatedMinutes: estMinutes,
      ctaTextId: `Kunci Ingatan (~${estMinutes} Menit)`,
      ctaTextEn: `Review Queue (~${estMinutes} Mins)`,
      targetView: 'srs',
      accentColor: 'amber',
    };
  }

  // Priority 4 Check: Milestone Checkpoint (every 5 completed lessons without a recent mock, or all lessons complete)
  const hitFiveLessonCheckpoint =
    context.completedLessonCount > 0 &&
    context.completedLessonCount % 5 === 0 &&
    context.recentMockExamCount === 0;
  const completedAllLessons =
    context.totalLessonCount > 0 && context.completedLessonCount >= context.totalLessonCount;

  if (hitFiveLessonCheckpoint || completedAllLessons) {
    return {
      state: 'MILESTONE_CHECKPOINT',
      badgeLabelId: 'Evaluasi Berkala • Uji Pemahaman',
      badgeLabelEn: 'Milestone Checkpoint • Timed Drill',
      titleId: isJLPT
        ? `Uji Kemampuan: Mini Simulasi ${jlptLevelUpper}`
        : 'Uji Kemampuan: Mini Simulasi IELTS',
      titleEn: isJLPT
        ? `Milestone Checkpoint: JLPT ${jlptLevelUpper} Mini Sim`
        : 'Milestone Checkpoint: IELTS Mini Simulation',
      rationaleId:
        'Ukur ketahanan dan akurasi belajarmu di bawah batasan waktu standar ujian resmi.',
      rationaleEn:
        'Verify retained mastery and pacing under official timed exam constraints.',
      estimatedMinutes: 15,
      ctaTextId: 'Mulai Mini Simulasi (15 Menit)',
      ctaTextEn: 'Start Mini Simulation (15 Mins)',
      targetView: 'exam',
      targetParams: { mode: 'mini_checkpoint' },
      accentColor: 'emerald',
    };
  }

  // Priority 3: Active Curriculum Next Lesson
  const lesson = context.nextUncompletedLesson || {
    id: isJLPT ? `les_${jlptLevelLower || 'n5'}_gram_1` : 'les_ia_read_1',
    title: isJLPT
      ? 'Grammar Drill: Case Particles & Sentence Formation'
      : 'Academic Reading Passage Heuristics',
    estimatedMinutes: 10,
    orderIndex: context.completedLessonCount + 1,
    lessonType: 'curriculum',
  };

  const estMin = lesson.estimatedMinutes || 10;
  const unitNumber = lesson.orderIndex || context.completedLessonCount + 1;

  return {
    state: 'CURRICULUM_NEXT_LESSON',
    badgeLabelId: `Pelajaran Berikutnya • Unit ${unitNumber}`,
    badgeLabelEn: `Next Lesson • Unit ${unitNumber}`,
    titleId: localizeFallbackLessonTitle(lesson.title),
    titleEn: lesson.title,
    rationaleId:
      'Lanjutkan unit berikutnya secara berurutan agar fondasi tata bahasa dan kosakata tetap terjaga.',
    rationaleEn:
      'Advance sequentially through the structured syllabus to build cumulative mastery.',
    estimatedMinutes: estMin,
    ctaTextId: `Lanjutkan Pelajaran (~${estMin} Menit)`,
    ctaTextEn: `Continue Lesson (~${estMin} Mins)`,
    targetView: lesson.lessonType === 'lecture' ? 'lecture' : 'curriculum',
    targetParams: { lessonId: lesson.id },
    accentColor: isJLPT ? 'vermilion' : 'indigo',
  };
}

export const determineNextRecommendedStep = computeNextRecommendedStep;
