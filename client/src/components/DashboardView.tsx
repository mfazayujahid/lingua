import React, { useState } from 'react';
import { LevelCode } from '../../../shared/types';
import { useFurigana } from '../context/FuriganaContext';
import { useLanguage } from '../context/LanguageContext';
import {
  computeNextRecommendedStep,
  UserLearningGoal,
} from '../utils/nextStepEngine';
import { readLocalPatternCourseProgress } from '../api';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Feather,
  Flame,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  PenTool,
  SlidersHorizontal,
} from 'lucide-react';

interface DashboardViewProps {
  data: any;
  activeTrack?: LevelCode;
  onNavigate: (
    view: string,
    options?: {
      category?: 'HIRAGANA' | 'KATAKANA' | 'KANJI';
      level?: string;
      char?: string;
      lessonId?: string;
      mode?: string;
    }
  ) => void;
  onTrackChange?: (track: LevelCode) => void;
  onOpenOnboarding: () => void;
  userGoal?: UserLearningGoal | null;
  onboardingCompleted?: boolean;
}

function localizeLessonTitle(title: string, lang: string): string {
  if (lang !== 'id' || !title) return title;
  return title
    .replace(
      /Grammar Drill:\s*Case Particles & Sentence Formation/i,
      'Latihan Tata Bahasa: Partikel Kasus & Pembentukan Kalimat'
    )
    .replace(
      /Reading Drill:\s*Campus Tea Party Notice/i,
      'Latihan Membaca: Pengumuman Acara Minum Teh Kampus'
    )
    .replace(
      /Listening Drill:\s*Movie Meetup Dialogue/i,
      'Latihan Menyimak: Dialog Janji Nonton Film'
    )
    .replace(
      /Academic Reading Task 1:\s*Climate Science Abstract/i,
      'Membaca Akademik Tugas 1: Abstrak Sains Iklim'
    )
    .replace(
      /Academic Writing Task 1:\s*Global Renewable Energy Trends/i,
      'Menulis Akademik Tugas 1: Tren Energi Terbarukan Global'
    )
    .replace(
      /Academic Writing Task 2:\s*Universal Basic Income Debate/i,
      'Menulis Akademik Tugas 2: Debat Pendapatan Dasar Universal'
    )
    .replace(
      /General Reading Task 1:\s*Workplace Safety Guidelines/i,
      'Membaca Umum Tugas 1: Pedoman Keselamatan Tempat Kerja'
    )
    .replace(
      /General Writing Task 1:\s*Formal Complaint to City Council/i,
      'Menulis Umum Tugas 1: Surat Pengaduan Resmi ke Dewan Kota'
    );
}

const PACE_LABELS: Record<
  'casual' | 'standard' | 'intensive',
  { id: string; en: string }
> = {
  casual: { id: '5–10 mnt/hari', en: '5–10 mins/day' },
  standard: { id: '15–20 mnt/hari', en: '15–20 mins/day' },
  intensive: { id: '30–45 mnt/hari', en: '30–45 mins/day' },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  activeTrack: propActiveTrack,
  onNavigate,
  onOpenOnboarding,
  userGoal,
  onboardingCompleted = true,
}) => {
  const { renderFurigana, stripFurigana } = useFurigana();
  const { language } = useLanguage();
  const isId = language === 'id';

  const [modulesExpanded, setModulesExpanded] = useState(false);

  const user = data?.user || {
    username: 'Learner',
    activeTrack: propActiveTrack || 'jlpt_n5',
    baselineScore: 0,
    targetScore: 80,
    dailyGoalMinutes: 15,
    streakDays: 0,
  };

  const activeTrack = (propActiveTrack || user.activeTrack || 'jlpt_n5') as LevelCode;
  const isJLPT = activeTrack.startsWith('jlpt_') || activeTrack.startsWith('ja_');
  const levelUpper = activeTrack.replace('jlpt_', '').toUpperCase();

  const srsDue: number = data?.srsDueCount || 0;
  const completedLessonsCount: number = data?.completedLessonsCount || 0;
  const totalLevelLessons: number = data?.totalLevelLessons || 0;
  const progressPct: number = data?.progressPct || 0;
  const hasActivity: boolean = Boolean(data?.hasActivity);
  const streakDays: number = hasActivity ? user.streakDays || 0 : 0;
  const recommendedLessons: any[] = data?.recommendedLessons || [];
  const recentMockExamCount: number = Array.isArray(data?.recentSessions)
    ? data.recentSessions.filter((s: any) => s.session_type === 'mock_exam').length
    : 0;

  const nextLessonRaw = recommendedLessons[0];
  const localCompletedLessonIds: string[] = (() => {
    const fromData = Array.isArray(data?.completedLessonIds) ? data.completedLessonIds : [];
    try {
      const raw = localStorage.getItem('lingua_completed_lessons');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.from(new Set([...fromData, ...(Array.isArray(parsed) ? parsed : [])]));
    } catch {
      return fromData;
    }
  })();
  const localPatternProgress = data?.patternProgress || readLocalPatternCourseProgress();

  const effectiveCompletedLessonsCount = Math.max(
    completedLessonsCount,
    localCompletedLessonIds.length
  );
  const effectiveHasActivity =
    hasActivity ||
    localCompletedLessonIds.length > 0 ||
    localPatternProgress.patternKanjiMastered.length > 0 ||
    localPatternProgress.completedPhaseIds.length > 0;

  const recommendation = computeNextRecommendedStep({
    onboardingCompleted,
    activeTrack,
    srsDueCount: srsDue,
    completedLessonCount: effectiveCompletedLessonsCount,
    totalLessonCount: totalLevelLessons,
    hasActivity: effectiveHasActivity,
    nextUncompletedLesson: nextLessonRaw
      ? {
          id: nextLessonRaw.id,
          title: nextLessonRaw.title,
          estimatedMinutes: nextLessonRaw.estimated_minutes || nextLessonRaw.estimatedMinutes || 10,
          orderIndex: nextLessonRaw.orderIndex || completedLessonsCount + 1,
          lessonType: nextLessonRaw.lesson_type || nextLessonRaw.lessonType,
        }
      : undefined,
    recentMockExamCount,
    dailyPace: userGoal?.dailyPace,
    targetBand: userGoal?.targetBand,
    completedLessonIds: localCompletedLessonIds,
    patternCompletedPhaseIds: localPatternProgress.completedPhaseIds,
    patternKanjiMasteredCount: localPatternProgress.patternKanjiMastered.length,
  });

  const paceBadgeText = userGoal?.dailyPace
    ? isId
      ? PACE_LABELS[userGoal.dailyPace].id
      : PACE_LABELS[userGoal.dailyPace].en
    : `${user.dailyGoalMinutes || 15} ${isId ? 'mnt/hari' : 'mins/day'}`;

  const trackLabel = isJLPT
    ? `JLPT ${levelUpper}`
    : activeTrack === 'ielts_general'
    ? `IELTS General${userGoal?.targetBand ? ` • Band ${userGoal.targetBand}` : ''}`
    : `IELTS Academic${userGoal?.targetBand ? ` • Band ${userGoal.targetBand}` : ''}`;

  // Hero accent styling keyed deterministically to recommendation.accentColor
  const heroAccentMap = {
    vermilion: {
      border: 'border-vermilion-500/40',
      badge: 'bg-vermilion-500/12 text-vermilion-700 dark:text-vermilion-300',
      cta: 'bg-vermilion-500 hover:bg-vermilion-600 focus-visible:ring-vermilion-500',
      bar: 'bg-vermilion-500',
      seal: 'text-vermilion-500 border-vermilion-500/30',
    },
    indigo: {
      border: 'border-indigo-500/40',
      badge: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
      cta: 'bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-500',
      bar: 'bg-indigo-600',
      seal: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    },
    amber: {
      border: 'border-amber-500/45',
      badge: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
      cta: 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500',
      bar: 'bg-amber-500',
      seal: 'text-amber-600 dark:text-amber-400 border-amber-500/30',
    },
    emerald: {
      border: 'border-emerald-500/45',
      badge: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
      cta: 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500',
      bar: 'bg-emerald-600',
      seal: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    },
  }[recommendation.accentColor];

  const studyLoopStages = [
    {
      stepNum: '1',
      title: isId ? '1. Paham (Teori)' : '1. Understand (Theory)',
      desc: isId
        ? 'Pusat belajar, pola tata bahasa & strategi inti'
        : 'Learning hub, grammar rules & core strategy',
      icon: GraduationCap,
      view: 'lecture',
      badge: null as number | null,
    },
    {
      stepNum: '2',
      title: isId ? '2. Latih (Studio)' : '2. Practice (Studio)',
      desc: isJLPT
        ? isId
          ? 'Studio tulis Kana & Kanji dengan urutan goresan'
          : 'Kana & Kanji vector stroke-order studio'
        : isId
        ? 'Studio menulis esai, berbicara & menyimak'
        : 'Academic writing, speaking & listening studio',
      icon: isJLPT ? Feather : PenTool,
      view: isJLPT ? 'kanji' : 'studio',
      options: isJLPT ? { category: 'HIRAGANA' as const, level: levelUpper } : undefined,
      badge: null as number | null,
    },
    {
      stepNum: '3',
      title: isId ? '3. Kunci (Review SRS)' : '3. Lock In (SRS Review)',
      desc: isId
        ? 'Pengulangan berjarak agar kosakata melekat'
        : 'Daily spaced repetition to prevent decay',
      icon: CheckCircle2,
      view: 'srs',
      badge: srsDue > 0 ? srsDue : null,
    },
    {
      stepNum: '4',
      title: isId ? '4. Uji (Simulasi)' : '4. Test (Simulation)',
      desc: isId
        ? 'Latihan berwaktu & paket simulasi ujian resmi'
        : 'Timed sectional drills & official mock exams',
      icon: Clock,
      view: 'exam',
      badge: null as number | null,
    },
  ];

  const secondaryModules = isJLPT
    ? [
        {
          id: 'curriculum',
          title: isId ? 'Peta Kurikulum JLPT' : 'JLPT Curriculum Map',
          desc: isId
            ? `Daftar unit & materi lengkap tingkat ${levelUpper}`
            : `Complete unit syllabus for level ${levelUpper}`,
          icon: Layers,
          onClick: () => onNavigate('curriculum'),
        },
        {
          id: 'kanji_hiragana',
          title: isId ? 'Studio Hiragana & Katakana' : 'Hiragana & Katakana Studio',
          desc: isId
            ? 'Latih 92 huruf dasar dengan panduan goresan'
            : 'Practice all 92 kana characters with stroke guidance',
          icon: Feather,
          onClick: () => onNavigate('kanji', { category: 'HIRAGANA', level: levelUpper }),
        },
        {
          id: 'kanji_joyo',
          title: isId ? 'Studio Kanji Jōyō' : 'Joyo Kanji Studio',
          desc: isId
            ? 'Bedah radikal, mnemonik, dan kanvas menulis Kanji'
            : 'Radical breakdown, mnemonics & handwriting canvas',
          icon: BookOpen,
          onClick: () => onNavigate('kanji', { category: 'KANJI', level: levelUpper }),
        },
        {
          id: 'studio',
          title: isId ? 'Studio Menulis Komposisi' : 'Japanese Writing Studio',
          desc: isId
            ? 'Latihan menyusun kalimat & karangan terstruktur'
            : 'Structured sentence & essay composition practice',
          icon: PenTool,
          onClick: () => onNavigate('studio'),
        },
        {
          id: 'analytics',
          title: isId ? 'Analitik Kesiapan' : 'Readiness Analytics',
          desc: isId
            ? 'Pantau penguasaan per bagian ujian (180 poin)'
            : 'Inspect sectional mastery against the 180-point scale',
          icon: BarChart3,
          onClick: () => onNavigate('analytics'),
        },
      ]
    : [
        {
          id: 'curriculum',
          title: isId ? 'Peta Kurikulum IELTS' : 'IELTS Curriculum Map',
          desc: isId
            ? 'Modul lengkap 4 pilar Listening, Reading, Writing, Speaking'
            : 'Full 4-pillar Listening, Reading, Writing & Speaking syllabus',
          icon: Layers,
          onClick: () => onNavigate('curriculum'),
        },
        {
          id: 'listening',
          title: isId ? 'Studio Menyimak CD-IELTS' : 'IELTS Listening Studio',
          desc: isId
            ? 'Simulasi audio sekali putar & multi-aksen resmi'
            : 'Single-play audio simulation with multi-accent tracks',
          icon: Headphones,
          onClick: () => onNavigate('listening'),
        },
        {
          id: 'speaking',
          title: isId ? 'Studio Berbicara (Part 1–3)' : 'IELTS Speaking Studio',
          desc: isId
            ? 'Wawancara lisan dengan pengatur waktu & rubrik 9-Band'
            : 'Timed oral interview simulation with 9-Band evaluation',
          icon: Mic,
          onClick: () => onNavigate('speaking'),
        },
        {
          id: 'studio',
          title: isId ? 'Studio Esai Task 1 & 2' : 'Academic Writing Studio',
          desc: isId
            ? 'Evaluasi diagnostik 4 kriteria resmi Cambridge'
            : '4-criteria diagnostic evaluation with sentence notes',
          icon: PenTool,
          onClick: () => onNavigate('studio'),
        },
        {
          id: 'analytics',
          title: isId ? 'Analitik Skor Band' : 'Band Score Analytics',
          desc: isId
            ? 'Lacak progresi skor Band & titik lemah per keterampilan'
            : 'Track Band progression and skill-level diagnostics',
          icon: BarChart3,
          onClick: () => onNavigate('analytics'),
        },
      ];

  const heroTitleText = isId ? recommendation.titleId : recommendation.titleEn;

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto pb-10">
      {/* Calm Active Target Ribbon (Zero Competing Multi-Track Grid) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span
            className={`font-jp text-xs font-bold px-2.5 py-1 rounded-lg border ${heroAccentMap.seal}`}
            translate="no"
          >
            {isJLPT ? '日本語' : 'IELTS'}
          </span>
          <span className="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
            {trackLabel}
          </span>
          <span className="text-stone-400" aria-hidden="true">
            •
          </span>
          <span className="text-xs text-stone-600 dark:text-stone-400 font-medium">
            {paceBadgeText}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenOnboarding}
          className="min-h-[44px] px-3.5 py-2 rounded-lg border border-washi-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-850 hover:bg-washi-200 dark:hover:bg-sumi-800 text-xs font-semibold text-stone-800 dark:text-stone-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isId ? 'Ubah Target / Jalur' : 'Change Goal'}</span>
        </button>
      </div>

      {/* AUTHORITATIVE SINGLE HERO CARD (Hick's Law: n = 1) */}
      <section
        aria-labelledby="next-step-heading"
        className={`bg-washi-50 dark:bg-sumi-900 border-2 ${heroAccentMap.border} rounded-2xl p-5 sm:p-8 shadow-sm transition-colors`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Single Primary Recommendation */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${heroAccentMap.badge}`}
              >
                {isId ? recommendation.badgeLabelId : recommendation.badgeLabelEn}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-stone-600 dark:text-stone-400">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  ~{recommendation.estimatedMinutes} {isId ? 'Menit' : 'Mins'}
                </span>
              </span>
            </div>

            <h1
              id="next-step-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100 text-balance leading-snug"
            >
              {isJLPT ? renderFurigana(heroTitleText) : stripFurigana(heroTitleText)}
            </h1>

            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-2xl">
              {isId ? recommendation.rationaleId : recommendation.rationaleEn}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onNavigate(recommendation.targetView, recommendation.targetParams)
                }
                className={`min-h-[48px] px-6 py-3 rounded-xl text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${heroAccentMap.cta}`}
              >
                <span>{isId ? recommendation.ctaTextId : recommendation.ctaTextEn}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right: Honest True 0% Empty State & Live Habit Gauge */}
          <div className="lg:col-span-4 bg-washi-100/80 dark:bg-sumi-850/80 border border-washi-300 dark:border-sumi-800 rounded-xl p-5 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isJLPT
                  ? isId
                    ? `Kesiapan ${levelUpper}`
                    : `${levelUpper} Readiness`
                  : isId
                  ? 'Kesiapan IELTS'
                  : 'IELTS Readiness'}
              </span>
              <span className="text-3xl font-extrabold font-mono tabular-nums text-stone-900 dark:text-stone-100">
                {hasActivity ? `${progressPct}%` : '0%'}
              </span>
            </div>

            <div
              className="w-full bg-washi-200 dark:bg-sumi-700 h-2 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={hasActivity ? progressPct : 0}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={isId ? 'Persentase kesiapan belajar' : 'Study readiness percentage'}
            >
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${heroAccentMap.bar}`}
                style={{ width: `${hasActivity ? progressPct : 0}%` }}
              />
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-400">
              {hasActivity
                ? isId
                  ? `${completedLessonsCount} dari ${totalLevelLessons} pelajaran selesai.`
                  : `${completedLessonsCount} of ${totalLevelLessons} lessons completed.`
                : isId
                ? '0% progres tercatat. Selesaikan langkah pertamamu di samping.'
                : '0% progress recorded yet. Complete your first step to begin.'}
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-washi-200 dark:border-sumi-800 text-xs">
              <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300 font-semibold tabular-nums">
                <Flame className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                <span>
                  {streakDays} {isId ? 'Hari' : 'Days'}
                </span>
              </div>
              <div className="flex items-center justify-end gap-1.5 text-stone-700 dark:text-stone-300 font-semibold tabular-nums">
                <CheckCircle2 className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                <span>
                  {srsDue} {isId ? 'Jatuh Tempo' : 'Due'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-STAGE SEQUENTIAL STUDY LOOP RAIL */}
      <section aria-labelledby="study-loop-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="study-loop-heading"
            className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400"
          >
            {isId ? 'Siklus Belajar 4 Tahap' : '4-Stage Study Loop'}
          </h2>
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {isId ? 'Ikuti alur dari kiri ke kanan' : 'Follow left to right'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {studyLoopStages.map((stage) => {
            const Icon = stage.icon;
            return (
              <button
                key={stage.stepNum}
                type="button"
                onClick={() => onNavigate(stage.view, stage.options)}
                className="min-h-[84px] text-left bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 hover:border-stone-400 dark:hover:border-stone-600 rounded-xl p-4 flex flex-col justify-between gap-2 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isJLPT ? 'text-vermilion-500' : 'text-indigo-600 dark:text-indigo-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-bold text-xs sm:text-sm text-stone-900 dark:text-stone-100 truncate">
                      {stage.title}
                    </span>
                  </div>
                  {stage.badge !== null && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold text-white tabular-nums shrink-0 ${
                        isJLPT ? 'bg-vermilion-500' : 'bg-indigo-600'
                      }`}
                    >
                      {stage.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-end justify-between gap-2 w-full">
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-snug">
                    {stage.desc}
                  </p>
                  <ChevronRight
                    className="w-4 h-4 text-stone-400 group-hover:translate-x-0.5 transition-transform shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* PROGRESSIVE DISCLOSURE: COLLAPSIBLE EXPLORE ALL MODULES */}
      <section className="border border-washi-300 dark:border-sumi-800 rounded-xl bg-washi-50 dark:bg-sumi-900 overflow-hidden">
        <button
          type="button"
          onClick={() => setModulesExpanded((prev) => !prev)}
          aria-expanded={modulesExpanded}
          className="w-full min-h-[48px] px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-washi-100 dark:hover:bg-sumi-850 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500"
        >
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 text-stone-500" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">
              {isId ? 'Jelajahi Semua Modul' : 'Explore All Modules'}
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400 hidden sm:inline">
              {isId
                ? '(Studio praktik & daftar unit mandiri)'
                : '(Self-paced practice studios & upcoming lessons)'}
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-stone-500 transition-transform ${
              modulesExpanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {modulesExpanded && (
          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-washi-200 dark:border-sumi-800 space-y-5">
            {/* Secondary Track-Isolated Studios */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {secondaryModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={mod.onClick}
                    className="min-h-[72px] text-left p-4 rounded-xl border border-washi-300 dark:border-sumi-750 bg-washi-100/60 dark:bg-sumi-850 hover:border-stone-400 dark:hover:border-stone-600 transition-colors flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500"
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isJLPT ? 'text-vermilion-500' : 'text-indigo-600 dark:text-indigo-400'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                        {mod.title}
                      </div>
                      <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                        {mod.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Upcoming Curriculum Lessons (when available) */}
            {recommendedLessons.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-washi-200 dark:border-sumi-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    {isId ? 'Daftar Pelajaran Mendatang' : 'Upcoming Syllabus Lessons'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('curriculum')}
                    className={`min-h-[36px] text-xs font-semibold hover:underline inline-flex items-center gap-1 ${
                      isJLPT
                        ? 'text-vermilion-600 dark:text-vermilion-400'
                        : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    <span>{isId ? 'Buka Kurikulum' : 'Open Curriculum'}</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {recommendedLessons.map((lesson: any) => {
                    const titleText = localizeLessonTitle(lesson.title, language);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onNavigate('curriculum', { lessonId: lesson.id })}
                        className="min-h-[72px] text-left p-3.5 rounded-xl border border-washi-300 dark:border-sumi-750 bg-washi-100/50 dark:bg-sumi-850/70 hover:border-stone-400 transition-colors flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                          <span className="font-semibold">
                            {isId ? 'Pelajaran' : 'Lesson'} {lesson.orderIndex}
                          </span>
                          <span className="font-mono">
                            {lesson.estimated_minutes || lesson.estimatedMinutes || 10}{' '}
                            {isId ? 'mnt' : 'min'}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                          {isJLPT ? renderFurigana(titleText) : stripFurigana(titleText)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
