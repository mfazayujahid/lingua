import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LevelCode, StrokePoint } from '../../../shared/types';
import { UserLearningGoal } from '../utils/nextStepEngine';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { KANA_SEEDS } from '../data/kanaSeeds';
import { validateDrawnStroke, ValidationOutcome } from '../lib/strokeValidator';
import { localizeStrokeGuidance } from '../lib/strokeLocalization';
import {
  playStrokeSuccessSound,
  playStrokeErrorSound,
  playCharacterCompleteSound,
} from '../lib/sound';
import { recordKanjiPractice } from '../api';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Feather,
  GraduationCap,
  RotateCcw,
  Sparkles,
  X,
  AlertCircle,
} from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  initialGoal?: UserLearningGoal | null;
  initialTrack?: LevelCode;
  onComplete: (goal: UserLearningGoal, navigateTo?: { view: string; options?: any }) => void;
  onSkip: (goal: UserLearningGoal) => void;
  onClose?: () => void;
}

const JLPT_LEVELS: Array<{
  code: LevelCode;
  tag: string;
  descId: string;
  descEn: string;
  noteId?: string;
  noteEn?: string;
}> = [
  {
    code: 'jlpt_n5',
    tag: 'N5',
    descId: 'Pemula & Fondasi (Hiragana, Katakana, ~100 Kanji)',
    descEn: 'Beginner Foundation (Hiragana, Katakana, ~100 Kanji)',
    noteId: 'Belum bisa membaca Hiragana? Pilih N5 — mulai dari nol.',
    noteEn: 'New to Hiragana or Katakana? Pick N5 — start from zero.',
  },
  {
    code: 'jlpt_n4',
    tag: 'N4',
    descId: 'Komunikasi Sehari-hari (~300 Kanji & Kalimat Dasar)',
    descEn: 'Everyday Communication (~300 Kanji & Core Grammar)',
  },
  {
    code: 'jlpt_n3',
    tag: 'N3',
    descId: 'Jembatan Menengah (~650 Kanji & Bacaan Artikel)',
    descEn: 'Intermediate Bridge (~650 Kanji & Natural Articles)',
  },
  {
    code: 'jlpt_n2',
    tag: 'N2',
    descId: 'Kefasihan Akademik & Kerja (~1.000 Kanji)',
    descEn: 'Academic & Workplace Fluency (~1,000 Kanji)',
  },
  {
    code: 'jlpt_n1',
    tag: 'N1',
    descId: 'Penguasaan Penuh & Nuansa Tingkat Tinggi (~2.136 Kanji)',
    descEn: 'Full Mastery & High-Nuance Discourse (~2,136 Kanji)',
  },
];

const PACE_OPTIONS: Array<{
  id: 'casual' | 'standard' | 'intensive';
  mins: string;
  labelId: string;
  labelEn: string;
  descId: string;
  descEn: string;
}> = [
  {
    id: 'casual',
    mins: '5–10',
    labelId: 'Santai',
    labelEn: 'Casual',
    descId: 'Cocok untuk menjaga ritme harian tanpa beban berat.',
    descEn: 'Ideal for keeping a light daily memory habit.',
  },
  {
    id: 'standard',
    mins: '15–20',
    labelId: 'Standar',
    labelEn: 'Standard',
    descId: 'Keseimbangan antara teori, latihan studio, dan ulasan SRS.',
    descEn: 'Balanced mix of theory, studio drills, and SRS recall.',
  },
  {
    id: 'intensive',
    mins: '30–45',
    labelId: 'Intensif',
    labelEn: 'Intensive',
    descId: 'Fokus percepatan menuju target tanggal ujian resmi.',
    descEn: 'Accelerated preparation for an upcoming exam date.',
  },
];

const IELTS_AWL_OPTIONS = [
  {
    id: 'A',
    word: 'mitigate',
    isCorrect: true,
    band: 'Band 7.5–9.0',
    feedbackId:
      'Tepat sekali! "Mitigate" adalah kosakata akademis (AWL Sublist 2) yang lazim berpasangan dengan "emissions" untuk mengurangi dampak negatif.',
    feedbackEn:
      'Spot on! "Mitigate" is a Band 7.5+ Academic Word List collocation with "emissions" and "impact" in formal policy writing.',
  },
  {
    id: 'B',
    word: 'shrink',
    isCorrect: false,
    band: 'Band 5.5–6.0',
    feedbackId:
      '"Shrink" umumnya dipakai untuk benda fisik (misalnya pakaian atau ukuran ruang), kurang tepat untuk emisi gas dalam tulisan akademis.',
    feedbackEn:
      '"Shrink" typically describes physical objects or garments rather than abstract gas emissions in formal IELTS Task 2 writing.',
  },
  {
    id: 'C',
    word: 'lessen',
    isCorrect: false,
    band: 'Band 6.0–6.5',
    feedbackId:
      '"Lessen" bermakna benar namun bernuansa percakapan umum; dalam laporan kebijakan akademis, "mitigate" memberi skor Lexical Resource lebih tinggi.',
    feedbackEn:
      '"Lessen" is grammatically plausible but conversational; academic policy prose favors "mitigate" for Band 7.5+ Lexical Resource.',
  },
  {
    id: 'D',
    word: 'drop down',
    isCorrect: false,
    band: 'Band 5.0–5.5',
    feedbackId:
      '"Drop down" adalah frasa verbal informal yang dihindari pada tulisan IELTS Akademik dan tidak tepat secara kolokasi.',
    feedbackEn:
      '"Drop down" is an informal phrasal verb that weakens academic register and lowers Lexical Resource scoring.',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialGoal,
  initialTrack,
  onComplete,
  onSkip,
  onClose,
}) => {
  const { language, toggleLanguage } = useLanguage();
  const { theme } = useTheme();
  const isId = language === 'id';

  const resolveInitialTrack = (): 'jlpt' | 'ielts' => {
    if (initialGoal?.track) return initialGoal.track;
    if (initialTrack?.startsWith('ielts_')) return 'ielts';
    return 'jlpt';
  };

  const resolveInitialLevel = (): LevelCode => {
    if (initialGoal?.level) return initialGoal.level;
    if (initialTrack) return initialTrack;
    return 'jlpt_n5';
  };

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [track, setTrack] = useState<'jlpt' | 'ielts'>(resolveInitialTrack);
  const [level, setLevel] = useState<LevelCode>(resolveInitialLevel);
  const [targetBand, setTargetBand] = useState<string>(initialGoal?.targetBand || '7.5+');
  const [dailyPace, setDailyPace] = useState<'casual' | 'standard' | 'intensive'>(
    initialGoal?.dailyPace || 'standard'
  );

  // Step 4 JLPT Aha! State (Hiragana あ 3-stroke vector canvas + accessible quick check)
  const kanaSeedA = KANA_SEEDS[0]; // 'あ', 3 strokes
  const [jlptChallengeMode, setJlptChallengeMode] = useState<'trace' | 'quiz'>('trace');
  const [currentStrokeIdx, setCurrentStrokeIdx] = useState<number>(1);
  const [acceptedStrokes, setAcceptedStrokes] = useState<number[]>([]);
  const [drawnStrokes, setDrawnStrokes] = useState<Record<number, StrokePoint[]>>({});
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [strokeFeedback, setStrokeFeedback] = useState<ValidationOutcome | null>(null);
  const [jlptQuizChoice, setJlptQuizChoice] = useState<string | null>(null);
  const [ahaCompleted, setAhaCompleted] = useState<boolean>(false);

  // Step 4 IELTS Aha! State
  const [selectedIeltsOpt, setSelectedIeltsOpt] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointsRef = useRef<StrokePoint[]>([]);

  // Reset modal state whenever opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setTrack(resolveInitialTrack());
      setLevel(resolveInitialLevel());
      setTargetBand(initialGoal?.targetBand || '7.5+');
      setDailyPace(initialGoal?.dailyPace || 'standard');
      setCurrentStrokeIdx(1);
      setAcceptedStrokes([]);
      setDrawnStrokes({});
      setStrokeFeedback(null);
      setJlptQuizChoice(null);
      setSelectedIeltsOpt(null);
      setAhaCompleted(false);
    }
  }, [isOpen]);

  const buildGoal = useCallback(
    (completedChallenge: boolean): UserLearningGoal => ({
      track,
      level,
      dailyPace,
      targetBand: track === 'ielts' ? targetBand : undefined,
      completedAhaChallenge: completedChallenge,
    }),
    [track, level, dailyPace, targetBand]
  );

  const persistGoal = useCallback((goal: UserLearningGoal) => {
    try {
      localStorage.setItem('lingua_onboarding_completed', 'true');
      localStorage.setItem('lingua_user_goal', JSON.stringify(goal));
      localStorage.setItem('lingua_active_track', goal.level);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleSkipOnboarding = useCallback(() => {
    const goal = buildGoal(ahaCompleted);
    persistGoal(goal);
    onSkip(goal);
    if (onClose) onClose();
  }, [buildGoal, ahaCompleted, persistGoal, onSkip, onClose]);

  const handleFinishOnboarding = useCallback(
    (navigateTo?: { view: string; options?: any }) => {
      const goal = buildGoal(ahaCompleted);
      persistGoal(goal);
      onComplete(goal, navigateTo);
      if (onClose) onClose();
    },
    [buildGoal, ahaCompleted, persistGoal, onComplete, onClose]
  );

  // Close/Skip on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkipOnboarding();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleSkipOnboarding]);

  // Trigger celebratory feedback safely (honoring prefers-reduced-motion)
  const triggerAhaSuccess = useCallback(
    (isJlptAction: boolean) => {
      setAhaCompleted(true);
      try {
        playCharacterCompleteSound();
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced) {
          confetti({
            particleCount: 45,
            spread: 60,
            origin: { y: 0.65 },
          });
        }
      } catch {
        // Ignore audio/confetti errors in headless browsers
      }
      if (isJlptAction) {
        recordKanjiPractice({
          character: 'あ',
          syllabary: 'HIRAGANA',
          kanjiId: 'kana_a_h',
          score: 100,
          timeSpentSec: 15,
          strokeCount: 3,
          strokeOrderCompliance: 100,
          geometrySimilarity: 95,
        }).catch(() => {});
      }
    },
    []
  );

  // Draw mini-canvas for Hiragana あ
  const redrawMiniCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !kanaSeedA) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const scale = size / 1000;
    ctx.clearRect(0, 0, size, size);

    // 1. Ghost canonical strokes
    ctx.save();
    ctx.scale(scale, scale);
    kanaSeedA.strokes.forEach((stroke) => {
      const path = new Path2D(stroke.svgPath);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 42;
      const isCurrent = stroke.strokeIndex === currentStrokeIdx && !ahaCompleted;
      ctx.strokeStyle = isCurrent
        ? theme === 'dark'
          ? 'rgba(200, 60, 35, 0.35)'
          : 'rgba(200, 60, 35, 0.25)'
        : theme === 'dark'
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(28, 25, 23, 0.12)';
      ctx.stroke(path);
    });

    // 2. Active stroke start marker + directional arrow dot
    const activeStroke = kanaSeedA.strokes.find((s) => s.strokeIndex === currentStrokeIdx);
    if (activeStroke && !ahaCompleted) {
      const [sx, sy] = activeStroke.startPoint;
      ctx.fillStyle = '#C83C23';
      ctx.beginPath();
      ctx.arc(sx, sy, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(activeStroke.strokeIndex), sx, sy + 2);
    }

    // 3. Accepted user strokes
    Object.values(drawnStrokes).forEach((pts) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = theme === 'dark' ? '#F6F5F0' : '#1C1917';
      ctx.lineWidth = 46;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    });

    // 4. Current live stroke
    if (activePointsRef.current.length > 1) {
      const pts = activePointsRef.current;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = '#C83C23';
      ctx.lineWidth = 46;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    ctx.restore();
  }, [kanaSeedA, currentStrokeIdx, drawnStrokes, ahaCompleted, theme]);

  useEffect(() => {
    if (isOpen && step === 4 && track === 'jlpt' && jlptChallengeMode === 'trace') {
      redrawMiniCanvas();
    }
  }, [isOpen, step, track, jlptChallengeMode, redrawMiniCanvas]);

  const toNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 1000;
    return { x, y, t: Date.now() };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (ahaCompleted) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setStrokeFeedback(null);
    activePointsRef.current = [toNormalizedPoint(e)];
    redrawMiniCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || ahaCompleted) return;
    activePointsRef.current.push(toNormalizedPoint(e));
    redrawMiniCanvas();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || ahaCompleted) return;
    setIsDrawing(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    const pts = activePointsRef.current;
    activePointsRef.current = [];
    if (pts.length < 3) {
      redrawMiniCanvas();
      return;
    }

    const outcome = validateDrawnStroke(
      pts,
      currentStrokeIdx,
      kanaSeedA.strokes,
      language
    );
    setStrokeFeedback(outcome);

    if (outcome.isValid) {
      playStrokeSuccessSound();
      const nextDrawn = { ...drawnStrokes, [currentStrokeIdx]: pts };
      const nextAccepted = [...acceptedStrokes, currentStrokeIdx];
      setDrawnStrokes(nextDrawn);
      setAcceptedStrokes(nextAccepted);

      if (currentStrokeIdx >= kanaSeedA.strokeCount) {
        triggerAhaSuccess(true);
      } else {
        setCurrentStrokeIdx(currentStrokeIdx + 1);
      }
    } else {
      playStrokeErrorSound();
    }
    redrawMiniCanvas();
  };

  const handleResetMiniCanvas = () => {
    setCurrentStrokeIdx(1);
    setAcceptedStrokes([]);
    setDrawnStrokes({});
    setStrokeFeedback(null);
    setAhaCompleted(false);
    activePointsRef.current = [];
  };

  if (!isOpen) return null;

  const isJLPT = track === 'jlpt';
  const activeStrokeInfo = kanaSeedA.strokes.find((s) => s.strokeIndex === currentStrokeIdx);
  const selectedIeltsData = IELTS_AWL_OPTIONS.find((o) => o.id === selectedIeltsOpt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-sumi-950/70 backdrop-blur-xs overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
    >
      <div className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Top Atelier Progress Header */}
        <div className="px-5 sm:px-7 pt-5 pb-4 border-b border-washi-200 dark:border-sumi-800 bg-washi-100/70 dark:bg-sumi-850/70 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isJLPT ? 'bg-vermilion-500' : 'bg-indigo-600'
                }`}
              />
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                {isId ? `Langkah ${step} dari 4` : `Step ${step} of 4`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLanguage}
                className="min-h-[36px] px-2.5 py-1 rounded-lg border border-washi-300 dark:border-sumi-700 bg-washi-50 dark:bg-sumi-800 text-xs font-mono font-bold text-stone-700 dark:text-stone-200 hover:border-vermilion-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 transition-colors"
                aria-label={isId ? 'Ganti bahasa antarmuka' : 'Switch interface language'}
              >
                {isId ? 'ID' : 'EN'}
              </button>
              <button
                type="button"
                onClick={handleSkipOnboarding}
                className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold text-stone-600 dark:text-stone-300 hover:bg-washi-200 dark:hover:bg-sumi-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 transition-colors"
              >
                {isId ? 'Lewati' : 'Skip'}
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={handleSkipOnboarding}
                  className="p-2 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-washi-200 dark:hover:bg-sumi-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 transition-colors"
                  aria-label={isId ? 'Tutup panduan awal' : 'Close onboarding'}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* 4-bar Stepper */}
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-colors ${
                  idx <= step
                    ? isJLPT
                      ? 'bg-vermilion-500'
                      : 'bg-indigo-600'
                    : 'bg-washi-300 dark:bg-sumi-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-5">
          {/* STEP 1: Language Track */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2
                  id="onboarding-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight"
                >
                  {isId ? 'Pilih Jalur Belajar Utamamu' : 'Choose Your Primary Study Track'}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                  {isId
                    ? 'Materi, studio latihan, dan ujian simulasi dipisahkan agar fokusmu tetap jernih.'
                    : 'Syllabi, practice studios, and mock exams stay strictly isolated so you never lose focus.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setTrack('jlpt');
                    if (!level.startsWith('jlpt_')) setLevel('jlpt_n5');
                  }}
                  className={`min-h-[120px] text-left p-5 rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 flex flex-col justify-between gap-3 ${
                    track === 'jlpt'
                      ? 'border-vermilion-500 bg-vermilion-500/10 dark:bg-vermilion-500/15'
                      : 'border-washi-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-850 hover:border-vermilion-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-jp text-2xl font-bold text-vermilion-500">あ・文</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-vermilion-500/15 text-vermilion-700 dark:text-vermilion-300">
                      JLPT N5–N1
                    </span>
                  </div>
                  <div>
                    <div className="font-bold text-base text-stone-900 dark:text-stone-100">
                      {isId ? 'Bahasa Jepang (JLPT)' : 'Japanese (JLPT)'}
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                      {isId
                        ? 'Hiragana, Katakana, 2.136 Kanji Jōyō, tata bahasa, dan simulasi resmi.'
                        : 'Hiragana, Katakana, 2,136 Joyo Kanji, grammar patterns, and mock exams.'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTrack('ielts');
                    if (!level.startsWith('ielts_')) setLevel('ielts_academic');
                  }}
                  className={`min-h-[120px] text-left p-5 rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 flex flex-col justify-between gap-3 ${
                    track === 'ielts'
                      ? 'border-indigo-600 bg-indigo-600/10 dark:bg-indigo-500/15'
                      : 'border-washi-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-850 hover:border-indigo-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <GraduationCap className="w-7 h-7 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      Band 5.5–9.0
                    </span>
                  </div>
                  <div>
                    <div className="font-bold text-base text-stone-900 dark:text-stone-100">
                      {isId ? 'Bahasa Inggris (IELTS)' : 'English (IELTS)'}
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                      {isId
                        ? 'Academic & General: Menyimak, Membaca, Menulis Task 1/2, dan Berbicara.'
                        : 'Academic & General: Listening, Reading, Task 1/2 Writing, and Speaking.'}
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Level / Target */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2
                  id="onboarding-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight"
                >
                  {isJLPT
                    ? isId
                      ? 'Pilih Tingkat Target JLPT'
                      : 'Select Your Target JLPT Level'
                    : isId
                    ? 'Pilih Kategori & Target Band IELTS'
                    : 'Choose IELTS Module & Target Band'}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                  {isId
                    ? 'Kamu dapat mengganti target ini kapan saja tanpa kehilangan riwayat belajar.'
                    : 'You can adjust this target anytime without losing recorded study progress.'}
                </p>
              </div>

              {isJLPT ? (
                <div className="space-y-2.5">
                  {JLPT_LEVELS.map((item) => {
                    const selected = level === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLevel(item.code)}
                        className={`w-full min-h-[56px] text-left px-4 py-3 rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 flex items-start justify-between gap-3 ${
                          selected
                            ? 'border-vermilion-500 bg-vermilion-500/10'
                            : 'border-washi-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-850 hover:border-vermilion-500/40'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-stone-900 dark:text-stone-100">
                              JLPT {item.tag}
                            </span>
                            <span className="text-xs text-stone-600 dark:text-stone-300">
                              {isId ? item.descId : item.descEn}
                            </span>
                          </div>
                          {(item.noteId || item.noteEn) && (
                            <p className="text-xs font-semibold text-vermilion-600 dark:text-vermilion-400">
                              {isId ? item.noteId : item.noteEn}
                            </p>
                          )}
                        </div>
                        {selected && (
                          <CheckCircle2 className="w-5 h-5 text-vermilion-500 shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setLevel('ielts_academic')}
                      className={`min-h-[84px] text-left p-4 rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        level === 'ielts_academic'
                          ? 'border-indigo-600 bg-indigo-600/10'
                          : 'border-washi-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-850 hover:border-indigo-500/40'
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900 dark:text-stone-100">
                        {isId ? 'IELTS Akademik (Academic)' : 'IELTS Academic'}
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                        {isId
                          ? 'Untuk studi universitas, beasiswa, dan registrasi profesi.'
                          : 'For university admission, scholarships, and professional registration.'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLevel('ielts_general')}
                      className={`min-h-[84px] text-left p-4 rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        level === 'ielts_general'
                          ? 'border-indigo-600 bg-indigo-600/10'
                          : 'border-washi-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-850 hover:border-indigo-500/40'
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900 dark:text-stone-100">
                        {isId ? 'IELTS Pelatihan Umum (General)' : 'IELTS General Training'}
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                        {isId
                          ? 'Untuk keperluan karier internasional dan migrasi tempat tinggal.'
                          : 'For international work experience and migration pathways.'}
                      </p>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                      {isId ? 'Target Skor Band:' : 'Target Band Score:'}
                    </span>
                    <div className="grid grid-cols-3 gap-2.5">
                      {['6.5', '7.0', '7.5+'].map((band) => (
                        <button
                          key={band}
                          type="button"
                          onClick={() => setTargetBand(band)}
                          className={`min-h-[48px] rounded-xl border-2 font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            targetBand === band
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-washi-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-850 text-stone-800 dark:text-stone-200 hover:border-indigo-500/50'
                          }`}
                        >
                          Band {band}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Daily Study Pace */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2
                  id="onboarding-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight"
                >
                  {isId ? 'Seberapa Luang Waktumu per Hari?' : 'Choose Your Daily Study Pace'}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                  {isId
                    ? 'Rekomendasi harian di dasbor akan menyesuaikan durasi latihanmu.'
                    : 'Your next-step guidance adjusts session pacing to fit your daily routine.'}
                </p>
              </div>

              <div className="space-y-3">
                {PACE_OPTIONS.map((pace) => {
                  const selected = dailyPace === pace.id;
                  return (
                    <button
                      key={pace.id}
                      type="button"
                      onClick={() => setDailyPace(pace.id)}
                      className={`w-full min-h-[68px] text-left p-4 rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 flex items-center justify-between gap-4 ${
                        selected
                          ? isJLPT
                            ? 'border-vermilion-500 bg-vermilion-500/10'
                            : 'border-indigo-600 bg-indigo-600/10'
                          : 'border-washi-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-850 hover:border-stone-400'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-stone-900 dark:text-stone-100">
                            {isId ? pace.labelId : pace.labelEn}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-stone-600 dark:text-stone-300">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {pace.mins} {isId ? 'mnt/hari' : 'mins/day'}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-400">
                          {isId ? pace.descId : pace.descEn}
                        </p>
                      </div>
                      {selected && (
                        <CheckCircle2
                          className={`w-5 h-5 shrink-0 ${
                            isJLPT ? 'text-vermilion-500' : 'text-indigo-600'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Immediate 60-Second "Aha!" Micro-Challenge */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                      isJLPT
                        ? 'bg-vermilion-500/15 text-vermilion-700 dark:text-vermilion-300'
                        : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isId ? 'Tantangan Awal 60 Detik' : '60-Second First-Run Challenge'}
                    </span>
                  </div>
                  <h2
                    id="onboarding-modal-title"
                    className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight"
                  >
                    {isJLPT
                      ? isId
                        ? 'Tulis atau Kenali Huruf Hiragana Pertamamu: あ (a)'
                        : 'Trace or Identify Your First Hiragana: あ (a)'
                      : isId
                      ? 'Uji Kalibrasi Kosakata Akademis (1 Soal)'
                      : 'Academic Word List Quick Calibration (1 Question)'}
                  </h2>
                </div>
              </div>

              {isJLPT ? (
                <div className="space-y-4">
                  {/* Accessible Mode Toggle: Canvas Tracing vs Keyboard Quick-Check */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setJlptChallengeMode('trace')}
                      className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        jlptChallengeMode === 'trace'
                          ? 'bg-vermilion-500 text-white border-vermilion-500'
                          : 'bg-washi-100 dark:bg-sumi-850 text-stone-700 dark:text-stone-300 border-washi-300 dark:border-sumi-700'
                      }`}
                    >
                      {isId ? 'Tulis di Kanvas (3 Goresan)' : 'Trace on Canvas (3 Strokes)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setJlptChallengeMode('quiz')}
                      className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        jlptChallengeMode === 'quiz'
                          ? 'bg-vermilion-500 text-white border-vermilion-500'
                          : 'bg-washi-100 dark:bg-sumi-850 text-stone-700 dark:text-stone-300 border-washi-300 dark:border-sumi-700'
                      }`}
                    >
                      {isId ? 'Uji Pengenalan Cepat' : 'Quick Recognition Check'}
                    </button>
                  </div>

                  {jlptChallengeMode === 'trace' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="relative w-[220px] h-[220px] rounded-xl border-2 border-washi-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-950 canvas-rice-grid overflow-hidden shadow-inner">
                          <canvas
                            ref={canvasRef}
                            width={220}
                            height={220}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            className="w-full h-full touch-none cursor-crosshair block"
                            aria-label={
                              isId
                                ? 'Kanvas latihan menulis huruf Hiragana a'
                                : 'Interactive drawing canvas for Hiragana character a'
                            }
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleResetMiniCanvas}
                          className="min-h-[40px] px-3 py-1 rounded-lg text-xs font-semibold text-stone-600 dark:text-stone-300 hover:bg-washi-200 dark:hover:bg-sumi-800 inline-flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isId ? 'Ulangi Goresan' : 'Reset Canvas'}</span>
                        </button>
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="p-3.5 rounded-xl bg-washi-100 dark:bg-sumi-850 border border-washi-300 dark:border-sumi-700 space-y-1.5">
                          <div className="font-bold text-stone-900 dark:text-stone-100 flex items-center justify-between">
                            <span>
                              <span className="font-jp text-lg mr-1.5">あ</span> /a/
                            </span>
                            <span className="font-mono text-vermilion-600 dark:text-vermilion-400">
                              {acceptedStrokes.length} / {kanaSeedA.strokeCount}{' '}
                              {isId ? 'goresan' : 'strokes'}
                            </span>
                          </div>
                          {!ahaCompleted && activeStrokeInfo && (() => {
                            const localizedHint = localizeStrokeGuidance(
                              activeStrokeInfo,
                              isId ? 'id' : 'en',
                              'あ'
                            ).directionalHint;
                            return (
                              <p className="text-stone-600 dark:text-stone-300">
                                {isId
                                  ? `Tarik garis mulai dari titik merah angka ${activeStrokeInfo.strokeIndex}: ${localizedHint}`
                                  : `Draw from red dot ${activeStrokeInfo.strokeIndex}: ${localizedHint}`}
                              </p>
                            );
                          })()}
                          <p className="text-stone-500 dark:text-stone-400">
                            {isId
                              ? 'Mnemonik: Bayangkan sebuah apel (あ) bertangkai dengan pita melingkar.'
                              : 'Mnemonic: An apple (あ) with a top stem and a looping ribbon.'}
                          </p>
                        </div>

                        {strokeFeedback && !strokeFeedback.isValid && (
                          <div
                            className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 flex items-start gap-2"
                            aria-live="polite"
                          >
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{strokeFeedback.message}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-washi-100 dark:bg-sumi-850 border border-washi-300 dark:border-sumi-700 space-y-3">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-700 flex items-center justify-center font-jp text-4xl font-bold text-stone-900 dark:text-stone-100">
                          あ
                        </div>
                        <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 font-medium">
                          {isId
                            ? 'Huruf Hiragana dasar di samping memiliki 3 goresan. Apa pelafalan bunyinya?'
                            : 'This foundational 3-stroke Hiragana character represents which vowel sound?'}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { val: 'a', label: 'a (seperti "apel")' },
                          { val: 'i', label: 'i (seperti "ikan")' },
                          { val: 'u', label: 'u (seperti "ular")' },
                        ].map((opt) => {
                          const picked = jlptQuizChoice === opt.val;
                          const isCorrect = opt.val === 'a';
                          return (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => {
                                setJlptQuizChoice(opt.val);
                                if (isCorrect) {
                                  triggerAhaSuccess(true);
                                } else {
                                  playStrokeErrorSound();
                                }
                              }}
                              className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs font-bold transition-colors ${
                                picked
                                  ? isCorrect
                                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                  : 'border-washi-300 dark:border-sumi-700 bg-washi-50 dark:bg-sumi-900 text-stone-800 dark:text-stone-200 hover:border-vermilion-500/50'
                              }`}
                            >
                              {isId ? opt.label : `/${opt.val}/`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {ahaCompleted && (
                    <div
                      className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2"
                      aria-live="polite"
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                        <span>
                          {isId
                            ? 'Luar biasa! Kamu telah menguasai huruf pertama Hiragana (あ).'
                            : 'Well done! You have mastered your first Hiragana character (あ).'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700 dark:text-stone-300">
                        {isId
                          ? 'Kosakata pembuka: あさ (pagi) • あめ (hujan) • あい (cinta)'
                          : 'Unlocked starter words: あさ (morning) • あめ (rain) • あい (love)'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* IELTS 60-Second AWL Diagnostic */
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-washi-100 dark:bg-sumi-850 border border-washi-300 dark:border-sumi-700 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {isId
                        ? 'Konteks: Kebijakan Iklim & Ekonomi Lingkungan'
                        : 'Context: Environmental Economics & Climate Policy'}
                    </span>
                    <p className="text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 leading-relaxed">
                      &ldquo;To achieve net-zero targets by 2040, municipal governments must implement
                      fiscal incentives to ________ greenhouse gas emissions from heavy industrial
                      transport.&rdquo;
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {IELTS_AWL_OPTIONS.map((opt) => {
                      const picked = selectedIeltsOpt === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSelectedIeltsOpt(opt.id);
                            if (opt.isCorrect) {
                              triggerAhaSuccess(false);
                            } else {
                              playStrokeErrorSound();
                            }
                          }}
                          className={`min-h-[48px] text-left px-4 py-2.5 rounded-xl border-2 text-sm font-bold flex items-center justify-between transition-colors ${
                            picked
                              ? opt.isCorrect
                                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                : 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              : 'border-washi-300 dark:border-sumi-700 bg-washi-50 dark:bg-sumi-900 text-stone-800 dark:text-stone-200 hover:border-indigo-500/50'
                          }`}
                        >
                          <span>
                            {opt.id}. {opt.word}
                          </span>
                          {picked && (
                            <span className="text-[11px] font-mono">{opt.band}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedIeltsData && (
                    <div
                      className={`p-4 rounded-xl border text-xs leading-relaxed ${
                        selectedIeltsData.isCorrect
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                      }`}
                      aria-live="polite"
                    >
                      <div className="font-bold mb-1">
                        {selectedIeltsData.band} — {selectedIeltsData.word}
                      </div>
                      <p>{isId ? selectedIeltsData.feedbackId : selectedIeltsData.feedbackEn}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-5 sm:px-7 py-4 border-t border-washi-200 dark:border-sumi-800 bg-washi-100/70 dark:bg-sumi-850/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                className="min-h-[48px] px-4 py-2 rounded-xl border border-washi-300 dark:border-sumi-700 bg-washi-50 dark:bg-sumi-800 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-washi-200 dark:hover:bg-sumi-750 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? 'Kembali' : 'Back'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSkipOnboarding}
              className="min-h-[48px] px-3 py-2 rounded-xl text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 underline underline-offset-2"
            >
              {isId ? 'Lewati & Masuk Dasbor' : 'Skip & Go to Dashboard'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4)}
                className={`min-h-[48px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 shadow-sm transition-colors ${
                  isJLPT
                    ? 'bg-vermilion-500 hover:bg-vermilion-600'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <span>{isId ? 'Lanjut' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                {isJLPT && (
                  <button
                    type="button"
                    onClick={() =>
                      handleFinishOnboarding({
                        view: 'kanji',
                        options: { category: 'HIRAGANA', level: 'N5' },
                      })
                    }
                    className="min-h-[48px] px-4 py-2.5 rounded-xl border border-vermilion-500/40 text-vermilion-700 dark:text-vermilion-300 bg-vermilion-500/10 hover:bg-vermilion-500/15 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Feather className="w-4 h-4" aria-hidden="true" />
                    <span>{isId ? 'Buka Studio Huruf' : 'Open Kana Studio'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleFinishOnboarding()}
                  className={`min-h-[48px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 shadow-sm transition-colors ${
                    isJLPT
                      ? 'bg-vermilion-500 hover:bg-vermilion-600'
                      : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  <span>{isId ? 'Masuk ke Dasbor' : 'Enter Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
