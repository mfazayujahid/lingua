import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BushuPosition,
  ComponentMotorTemplate,
  ContextualReadingDrill,
  KanjiComponentPrimitive,
  LegoSynthesisChain,
  PatternCatalogData,
  PatternCourseProgress,
  PatternKanjiMeta,
  PatternSrsQueueCardInput,
  PhoneticFamilyGroup,
  PhoneticFamilyMember,
  PhoneticReliability,
  ReadingRuleCode,
  RikushoCategory,
  StrokeDefinition,
  StrokeHabitCode,
  StrokePoint
} from '../../../shared/types';
import rawPatternCatalog from '../data/kanjiPatternCatalog.json';
import {
  fetchPatternCourseProgress,
  QueuedPatternSrsResult,
  savePatternCourseProgress
} from '../api';
import {
  ensureVectorsLoaded,
  loadKanjiVgVector
} from '../lib/kanjiVgLoader';
import {
  resampleStroke,
  sampleSvgPathPoints,
  validateDrawnStroke,
  ValidationOutcome
} from '../lib/strokeValidator';
import { localizeStrokeGuidance } from '../lib/strokeLocalization';
import {
  playCharacterCompleteSound,
  playStrokeErrorSound,
  playStrokeSuccessSound
} from '../lib/sound';
import { useLanguage } from '../context/LanguageContext';
import { useFurigana } from '../context/FuriganaContext';
import { useTheme } from '../context/ThemeContext';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Feather,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Volume2
} from 'lucide-react';

const CATALOG = rawPatternCatalog as unknown as PatternCatalogData;

const JLPT_ORDER: Record<string, number> = {
  N5: 1,
  N4: 2,
  N3: 3,
  N2: 4,
  N1: 5
};

const CORE_PHASE0_TEMPLATE_IDS = [
  'tmpl_sanzui',
  'tmpl_ninben',
  'tmpl_tehen',
  'tmpl_hihen',
  'tmpl_kuchi'
];

// Radical-only motor templates mapped to their exact KanjiVG stroke slices inside host kanji
const RADICAL_TEMPLATE_SLICE: Record<
  string,
  { hostChar: string; startIdx: number; endIdx: number }
> = {
  '氵': { hostChar: '清', startIdx: 0, endIdx: 3 },
  '亻': { hostChar: '休', startIdx: 0, endIdx: 2 },
  '扌': { hostChar: '持', startIdx: 0, endIdx: 3 },
  '辶': { hostChar: '返', startIdx: 4, endIdx: 7 }
};

const BUSHU_POSITION_META: Array<{
  pos: BushuPosition;
  kanji: string;
  key: string;
  examples: string;
}> = [
  { pos: 'HEN', kanji: '偏', key: 'kanji_pattern.pos_hen', examples: '亻・氵・扌・木' },
  { pos: 'TSUKURI', kanji: '旁', key: 'kanji_pattern.pos_tsukuri', examples: '青・寺・可・欠' },
  { pos: 'KANMURI', kanji: '冠', key: 'kanji_pattern.pos_kanmuri', examples: '艹・宀・穴・雨' },
  { pos: 'ASHI', kanji: '脚', key: 'kanji_pattern.pos_ashi', examples: '心・灬・貝・皿' },
  { pos: 'TARE', kanji: '垂', key: 'kanji_pattern.pos_tare', examples: '广・厂・尸' },
  { pos: 'NYOU', kanji: '繞', key: 'kanji_pattern.pos_nyou', examples: '辶・廴' },
  { pos: 'KAMAE', kanji: '構', key: 'kanji_pattern.pos_kamae', examples: '囗・門' }
];

type LoopStage = 1 | 2 | 3 | 4 | 5;
type PhaseIndex = 0 | 1 | 2 | 3 | 4;

export interface KanjiPatternCourseProps {
  activeTrack?: string;
  initialPhase?: number;
  onMasteryUpdate?: (character: string) => void;
  onOpenCatalogCharacter?: (character: string) => void;
}

function getActiveJlptLevel(activeTrack?: string): 'N5' | 'N4' | 'N3' | 'N2' | 'N1' {
  if (!activeTrack || !activeTrack.startsWith('jlpt_')) return 'N5';
  const raw = activeTrack.replace('jlpt_', '').toUpperCase();
  if (raw === 'N4' || raw === 'N3' || raw === 'N2' || raw === 'N1') return raw;
  return 'N5';
}

function isHigherTier(
  itemLevel: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | undefined,
  activeLevel: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
): boolean {
  if (!itemLevel) return false;
  return (JLPT_ORDER[itemLevel] || 1) > (JLPT_ORDER[activeLevel] || 1);
}

function positionKey(pos: BushuPosition): string {
  const map: Record<BushuPosition, string> = {
    HEN: 'kanji_pattern.pos_hen',
    TSUKURI: 'kanji_pattern.pos_tsukuri',
    KANMURI: 'kanji_pattern.pos_kanmuri',
    ASHI: 'kanji_pattern.pos_ashi',
    TARE: 'kanji_pattern.pos_tare',
    NYOU: 'kanji_pattern.pos_nyou',
    KAMAE: 'kanji_pattern.pos_kamae',
    ISOLATED: 'kanji_pattern.pos_isolated'
  };
  return map[pos] || 'kanji_pattern.pos_isolated';
}

function inferSemanticSlotFromLayout(spatialLayout: string, rikusho: RikushoCategory): BushuPosition {
  if (rikusho === 'SHOKEI' || rikusho === 'SHIJI' || spatialLayout === 'SINGLE') return 'ISOLATED';
  if (spatialLayout === 'LEFT_RIGHT') return 'HEN';
  if (spatialLayout === 'TOP_BOTTOM') return 'KANMURI';
  if (spatialLayout === 'NYOU_WRAP') return 'NYOU';
  if (spatialLayout === 'ENCLOSURE') return 'KAMAE';
  return 'HEN';
}

function ruleTranslationKey(rule: ReadingRuleCode): string {
  switch (rule) {
    case 'R1_OKURIGANA_KUN':
      return 'kanji_pattern.rule_okurigana';
    case 'R2_STANDALONE_KUN':
      return 'kanji_pattern.rule_standalone';
    case 'R3_JUKUGO_ON':
      return 'kanji_pattern.rule_jukugo';
    case 'R4_AFFIX_COUNTER_ON':
      return 'kanji_pattern.rule_affix';
    case 'R5_EXCEPTION':
      return 'kanji_pattern.rule_exception';
  }
}

function rikushoTranslationKey(rikusho: RikushoCategory): string {
  switch (rikusho) {
    case 'KEISEI':
      return 'kanji_pattern.rikusho_keisei';
    case 'KAII':
      return 'kanji_pattern.rikusho_kaii';
    case 'SHOKEI':
      return 'kanji_pattern.rikusho_shokei';
    case 'SHIJI':
      return 'kanji_pattern.rikusho_shiji';
    default:
      return 'kanji_pattern.rikusho_other';
  }
}

function reliabilityMeta(reliability: PhoneticReliability): {
  key: string;
  badgeClass: string;
} {
  if (reliability === 'EXACT') {
    return {
      key: 'kanji_pattern.reliability_exact',
      badgeClass:
        'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
    };
  }
  if (reliability === 'SHIFTED') {
    return {
      key: 'kanji_pattern.reliability_shifted',
      badgeClass: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/35'
    };
  }
  return {
    key: 'kanji_pattern.reliability_multi',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35'
  };
}

function buildAnnotatedWord(surfaceWord: string, reading: string): string {
  if (!surfaceWord) return '';
  if (surfaceWord.includes('{') && surfaceWord.includes('|')) return surfaceWord;
  if (!reading) return surfaceWord;
  // Find kanji prefix/body so okurigana stays outside braces when possible
  const match = surfaceWord.match(/^([\u4e00-\u9faf]+)(.*)$/);
  if (match && match[2]) {
    const okurigana = match[2];
    if (reading.endsWith(okurigana) && reading.length > okurigana.length) {
      const stemReading = reading.slice(0, reading.length - okurigana.length);
      return `{${match[1]}|${stemReading}}${okurigana}`;
    }
  }
  if (/^[\u4e00-\u9faf]+$/.test(surfaceWord)) {
    return `{${surfaceWord}|${reading}}`;
  }
  return `${surfaceWord}（${reading}）`;
}

// =========================================================================
// REUSABLE 280x280 KANJIVG VECTOR STROKE CANVAS (SHARES joyoVectors + strokeValidator)
// =========================================================================
interface PatternStrokeCanvasProps {
  targetGlyph: string;
  appliedHabits: StrokeHabitCode[];
  reusedTemplateGlyphs: string[];
  masteredTemplateGlyphs: Set<string>;
  onPass: (scorePct: number) => void;
}

const PatternStrokeCanvas: React.FC<PatternStrokeCanvasProps> = ({
  targetGlyph,
  appliedHabits,
  reusedTemplateGlyphs,
  masteredTemplateGlyphs,
  onPass
}) => {
  const { theme } = useTheme();
  const { t, language } = useLanguage();

  const [strokes, setStrokes] = useState<StrokeDefinition[]>([]);
  const [hostGhostStrokes, setHostGhostStrokes] = useState<StrokeDefinition[]>([]);
  const [loadingVectors, setLoadingVectors] = useState<boolean>(true);
  const [showGhost, setShowGhost] = useState<boolean>(true);
  const [currentStrokeIdx, setCurrentStrokeIdx] = useState<number>(1);
  const [acceptedStrokes, setAcceptedStrokes] = useState<number[]>([]);
  const [userDrawnStrokes, setUserDrawnStrokes] = useState<Record<number, StrokePoint[]>>({});
  const [strokeScores, setStrokeScores] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<ValidationOutcome | null>(null);
  const [passedScore, setPassedScore] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentPathRef = useRef<StrokePoint[]>([]);
  const isAnimatingRef = useRef<boolean>(false);
  const animFrameRef = useRef<number | null>(null);
  const animTimeoutRef = useRef<any>(null);

  const stopDemo = () => {
    isAnimatingRef.current = false;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (animTimeoutRef.current) {
      clearTimeout(animTimeoutRef.current);
      animTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopDemo();
  }, []);

  useEffect(() => {
    let cancelled = false;
    stopDemo();
    setLoadingVectors(true);
    setCurrentStrokeIdx(1);
    setAcceptedStrokes([]);
    setUserDrawnStrokes({});
    setStrokeScores([]);
    setFeedback(null);
    setPassedScore(null);

    (async () => {
      await ensureVectorsLoaded();
      const sliceInfo = RADICAL_TEMPLATE_SLICE[targetGlyph];
      let loaded: StrokeDefinition[] = [];
      let hostGhost: StrokeDefinition[] = [];

      if (sliceInfo) {
        const hostVec = await loadKanjiVgVector(sliceInfo.hostChar);
        if (hostVec && hostVec.length >= sliceInfo.endIdx) {
          hostGhost = hostVec;
          loaded = hostVec
            .slice(sliceInfo.startIdx, sliceInfo.endIdx)
            .map((s, idx) => ({ ...s, strokeIndex: idx + 1 }));
        }
      } else {
        const directVec = await loadKanjiVgVector(targetGlyph);
        if (directVec && directVec.length > 0) {
          loaded = directVec;
        }
      }

      if (!cancelled) {
        setStrokes(loaded);
        setHostGhostStrokes(hostGhost);
        setLoadingVectors(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [targetGlyph]);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 1000, 1000);
    acceptedStrokes.forEach((strokeIndex) => {
      const userPts = userDrawnStrokes[strokeIndex];
      const strokeDef = strokes.find((s) => s.strokeIndex === strokeIndex);
      ctx.save();
      ctx.strokeStyle = theme === 'dark' ? '#F6F5F0' : '#1C1917';
      ctx.lineWidth = 28;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (userPts && userPts.length > 1) {
        ctx.beginPath();
        ctx.moveTo(userPts[0].x, userPts[0].y);
        for (let i = 1; i < userPts.length - 1; i++) {
          const xc = (userPts[i].x + userPts[i + 1].x) / 2;
          const yc = (userPts[i].y + userPts[i + 1].y) / 2;
          ctx.quadraticCurveTo(userPts[i].x, userPts[i].y, xc, yc);
        }
        ctx.lineTo(userPts[userPts.length - 1].x, userPts[userPts.length - 1].y);
        ctx.stroke();
      } else if (strokeDef) {
        ctx.stroke(new Path2D(strokeDef.svgPath));
      }
      ctx.restore();
    });
  };

  useEffect(() => {
    redrawCanvas();
  }, [acceptedStrokes, userDrawnStrokes, strokes, theme]);

  const handleClear = () => {
    stopDemo();
    setCurrentStrokeIdx(1);
    setAcceptedStrokes([]);
    setUserDrawnStrokes({});
    setStrokeScores([]);
    setFeedback(null);
    setPassedScore(null);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, 1000, 1000);
  };

  const playDemo = () => {
    if (!strokes.length) return;
    stopDemo();
    isAnimatingRef.current = true;
    setAcceptedStrokes([]);
    setUserDrawnStrokes({});
    setCurrentStrokeIdx(1);
    setFeedback(null);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const animateStroke = (idx: number) => {
      if (!isAnimatingRef.current) return;
      const def = strokes.find((s) => s.strokeIndex === idx);
      if (!def) {
        isAnimatingRef.current = false;
        playCharacterCompleteSound();
        setCurrentStrokeIdx(1);
        redrawCanvas();
        return;
      }

      setCurrentStrokeIdx(idx);
      const pts = sampleSvgPathPoints(def.svgPath, 32);
      const startTime = performance.now();
      const durationMs = 180;

      const stepFrame = (now: number) => {
        if (!isAnimatingRef.current) return;
        const progress = Math.min(1, (now - startTime) / durationMs);
        ctx.clearRect(0, 0, 1000, 1000);
        for (let i = 1; i < idx; i++) {
          const prevDef = strokes.find((s) => s.strokeIndex === i);
          if (prevDef) {
            ctx.save();
            ctx.strokeStyle = theme === 'dark' ? '#F6F5F0' : '#1C1917';
            ctx.lineWidth = 28;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke(new Path2D(prevDef.svgPath));
            ctx.restore();
          }
        }
        const visible = pts.slice(0, Math.max(2, Math.floor(progress * pts.length)));
        if (visible.length > 1) {
          ctx.save();
          ctx.strokeStyle = '#C23B2B';
          ctx.lineWidth = 30;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(visible[0].x, visible[0].y);
          for (let j = 1; j < visible.length; j++) {
            ctx.lineTo(visible[j].x, visible[j].y);
          }
          ctx.stroke();
          ctx.restore();
        }
        if (progress < 1) {
          animFrameRef.current = requestAnimationFrame(stepFrame);
        } else {
          playStrokeSuccessSound();
          setAcceptedStrokes((prev) => [...prev, idx]);
          animTimeoutRef.current = setTimeout(() => animateStroke(idx + 1), 120);
        }
      };

      animFrameRef.current = requestAnimationFrame(stepFrame);
    };

    animateStroke(1);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isAnimatingRef.current || passedScore !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    setIsDrawing(true);
    setFeedback(null);
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 1000;
    currentPathRef.current = [{ x, y, t: Date.now() }];
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.strokeStyle = theme === 'dark' ? '#F6F5F0' : '#1C1917';
      ctx.lineWidth = 28;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 1000;
    currentPathRef.current.push({ x, y, t: Date.now() });
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}
    setIsDrawing(false);

    const rawPts = currentPathRef.current;
    if (rawPts.length < 2 || strokes.length === 0) return;

    const resampled = resampleStroke(rawPts, 64);
    const outcome = validateDrawnStroke(resampled, currentStrokeIdx, strokes, language);

    // Special H5 Nyou guardrail for 返 / 辶 when learner draws bottom-left wrap early
    if (
      !outcome.isValid &&
      appliedHabits.includes('H5_CENTER_OR_NYOU_LAST') &&
      targetGlyph === '返' &&
      currentStrokeIdx <= 4
    ) {
      setFeedback({
        ...outcome,
        message:
          language === 'id'
            ? 'H5: Gambar bungkus 辶 terakhir setelah bagian dalam (反) selesai.'
            : 'H5: Draw 辶 wrap last after the inner component (反) is complete.'
      });
      playStrokeErrorSound();
      setTimeout(() => redrawCanvas(), 320);
      return;
    }

    setFeedback(outcome);
    if (outcome.isValid) {
      playStrokeSuccessSound();
      const nextIdx = currentStrokeIdx + 1;
      const nextScores = [...strokeScores, outcome.geometryScore || 90];
      setStrokeScores(nextScores);
      setUserDrawnStrokes((prev) => ({ ...prev, [currentStrokeIdx]: [...rawPts] }));
      setAcceptedStrokes((prev) => [...prev, currentStrokeIdx]);
      setCurrentStrokeIdx(nextIdx);

      if (nextIdx > strokes.length) {
        const avg = Math.round(
          nextScores.reduce((acc, v) => acc + v, 0) / Math.max(1, nextScores.length)
        );
        const finalScore = Math.max(80, Math.min(100, avg));
        setPassedScore(finalScore);
        playCharacterCompleteSound();
        onPass(finalScore);
      }
    } else {
      playStrokeErrorSound();
      setTimeout(() => redrawCanvas(), 320);
    }
  };

  const primaryHabit = CATALOG.strokeHabits.find((h) => appliedHabits.includes(h.code)) || CATALOG.strokeHabits[0];
  const activeStrokeDef = strokes.find((s) => s.strokeIndex === currentStrokeIdx);

  return (
    <div className="space-y-3">
      {/* Habit Badge & Reused Template Tags */}
      <div className="flex flex-wrap items-center gap-2">
        {primaryHabit && (
          <span
            data-testid="pattern-habit-badge"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#C23B2B]/40 bg-[#C23B2B]/10 text-[#C23B2B] dark:text-rose-300 text-xs font-bold"
          >
            <span className="font-mono">{primaryHabit.shortCode}</span>
            <span>·</span>
            <span>{language === 'id' ? primaryHabit.titleId : primaryHabit.titleEn}</span>
          </span>
        )}
        {reusedTemplateGlyphs.map((glyph) => {
          const isMastered = masteredTemplateGlyphs.has(glyph);
          return (
            <span
              key={glyph}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-semibold ${
                isMastered
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-stone-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-850 text-stone-700 dark:text-stone-300'
              }`}
            >
              <span className="font-jp font-bold">{glyph}</span>
              <span>
                {isMastered
                  ? t('kanji_pattern.template_mastered')
                  : t('kanji_pattern.write_template_tag', { glyph })}
              </span>
            </span>
          );
        })}
      </div>

      {/* Operational Rule Note */}
      {primaryHabit && (
        <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed border-l-2 border-[#C23B2B] pl-2.5">
          <span className="font-jp font-semibold text-stone-800 dark:text-stone-200 mr-1.5">
            {primaryHabit.japaneseRule}
          </span>
          {language === 'id' ? primaryHabit.operationalRuleId : primaryHabit.operationalRuleEn}
        </p>
      )}

      {/* Centered 280x280 Canvas Container */}
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative box-content w-[280px] h-[280px] bg-[#FAF7F2] dark:bg-sumi-900 border-2 border-stone-800/80 dark:border-stone-500/70 shadow-inner select-none"
          style={{ touchAction: 'none' }}
        >
          {/* Traditional Rice Grid SVG */}
          <svg
            viewBox="0 0 1000 1000"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <line x1="500" y1="0" x2="500" y2="1000" stroke="#D6D3D1" strokeWidth="4" strokeDasharray="16 14" />
            <line x1="0" y1="500" x2="1000" y2="500" stroke="#D6D3D1" strokeWidth="4" strokeDasharray="16 14" />
            <line x1="0" y1="0" x2="1000" y2="1000" stroke="#E7E5E4" strokeWidth="3" strokeDasharray="14 14" />
            <line x1="1000" y1="0" x2="0" y2="1000" stroke="#E7E5E4" strokeWidth="3" strokeDasharray="14 14" />

            {/* Faint host outline for radical-only templates (e.g. 氵 in 清, 辶 in 返) */}
            {showGhost &&
              hostGhostStrokes.map((hs, idx) => (
                <path
                  key={`host-${idx}`}
                  d={hs.svgPath}
                  fill="none"
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(28,25,23,0.08)'}
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

            {/* Target Ghost Strokes */}
            {showGhost &&
              strokes.map((s) => {
                const isDone = acceptedStrokes.includes(s.strokeIndex);
                const isCurrent = s.strokeIndex === currentStrokeIdx && passedScore === null;
                return (
                  <g key={s.strokeIndex}>
                    <path
                      d={s.svgPath}
                      fill="none"
                      stroke={
                        isCurrent
                          ? 'rgba(194,59,43,0.42)'
                          : isDone
                          ? 'rgba(16,185,129,0.22)'
                          : theme === 'dark'
                          ? 'rgba(231,229,228,0.22)'
                          : 'rgba(28,25,23,0.18)'
                      }
                      strokeWidth={isCurrent ? '30' : '24'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {isCurrent && (
                      <g>
                        <circle cx={s.startPoint[0]} cy={s.startPoint[1]} r="28" fill="#C23B2B" />
                        <text
                          x={s.startPoint[0]}
                          y={s.startPoint[1] + 10}
                          textAnchor="middle"
                          fontSize="30"
                          fontWeight="bold"
                          fill="#FFFFFF"
                        >
                          {s.strokeIndex}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
          </svg>

          {/* Interactive Drawing Canvas */}
          <canvas
            ref={canvasRef}
            width={1000}
            height={1000}
            data-testid="pattern-stroke-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 w-full h-full cursor-crosshair"
            style={{ touchAction: 'none' }}
          />

          {loadingVectors && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#FAF7F2]/80 dark:bg-sumi-900/80 text-xs font-medium text-stone-600 dark:text-stone-300">
              {t('jp_ft.loading_vectors')}
            </div>
          )}
        </div>

        {/* Stroke Progress & Controls (>= 48x48px touch targets) */}
        <div className="flex flex-wrap items-center justify-center gap-2 w-full">
          <span className="px-3 py-2 rounded border border-stone-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-850 text-xs font-mono font-bold text-stone-800 dark:text-stone-200">
            {t('kanji_pattern.write_stroke_counter', {
              current: Math.min(currentStrokeIdx, Math.max(1, strokes.length)),
              total: strokes.length || 1
            })}
          </span>
          <button
            type="button"
            onClick={playDemo}
            className="min-h-[48px] min-w-[48px] px-3.5 py-2 rounded border border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 hover:border-[#C23B2B] text-xs font-bold text-stone-800 dark:text-stone-100 flex items-center gap-1.5 transition-colors"
          >
            <Play className="w-4 h-4 text-[#C23B2B]" />
            <span>{t('kanji_pattern.write_demo_btn')}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowGhost((prev) => !prev)}
            className="min-h-[48px] min-w-[48px] px-3 py-2 rounded border border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5"
          >
            {showGhost ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>{showGhost ? t('kanji_pattern.write_ghost_on') : t('kanji_pattern.write_ghost_off')}</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="min-h-[48px] min-w-[48px] px-3 py-2 rounded border border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('kanji_pattern.write_clear_btn')}</span>
          </button>
        </div>

        {/* Active Stroke Guidance or Validation Banner */}
        {passedScore !== null ? (
          <div className="w-full p-3 rounded border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t('kanji_pattern.write_pass_banner', { score: passedScore })}</span>
          </div>
        ) : feedback ? (
          <div
            className={`w-full p-3 rounded border text-xs font-medium flex items-start gap-2 ${
              feedback.isValid
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
            }`}
          >
            {feedback.isValid ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        ) : activeStrokeDef ? (
          <p className="w-full text-center text-xs text-stone-600 dark:text-stone-400">
            {localizeStrokeGuidance(activeStrokeDef, language, targetGlyph).directionalHint}
          </p>
        ) : null}
      </div>
    </div>
  );
};

// =========================================================================
// MAIN JIGEN KATSUJI-DAI PATTERN-BASED KANJI COURSE COMPONENT
// =========================================================================
export const KanjiPatternCourse: React.FC<KanjiPatternCourseProps> = ({
  activeTrack = 'jlpt_n5',
  initialPhase = 1,
  onMasteryUpdate
}) => {
  // Strict Track Isolation: completely unmount on IELTS tracks
  if (activeTrack.startsWith('ielts_')) {
    return null;
  }

  const { t, language } = useLanguage();
  const { renderFurigana, stripFurigana } = useFurigana();
  const isId = language === 'id';
  const activeLevel = getActiveJlptLevel(activeTrack);

  const [loading, setLoading] = useState<boolean>(true);
  const [progress, setProgress] = useState<PatternCourseProgress>({
    userId: 'user_001',
    completedPhaseIds: [],
    masteredComponentIds: [],
    unlockedFamilyIds: [],
    completedTemplateIds: [],
    patternKanjiMastered: [],
    contextualQuizAccuracyPct: 0
  });

  const normalizedInitialPhase = (
    initialPhase >= 0 && initialPhase <= 4 ? initialPhase : 1
  ) as PhaseIndex;
  const [activePhase, setActivePhase] = useState<PhaseIndex>(normalizedInitialPhase);
  const [showFamilyPreviews, setShowFamilyPreviews] = useState<boolean>(false);
  const [loopStage, setLoopStage] = useState<LoopStage>(1);
  const [selectedChar, setSelectedChar] = useState<string>('休');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tmpl_sanzui');
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>('fam_ji_寺');
  const [ledgerExpandedMobile, setLedgerExpandedMobile] = useState<boolean>(true);

  // Stage 2 Micro-Drill state
  const [drillSelectedChoice, setDrillSelectedChoice] = useState<string | null>(null);
  const [drillResult, setDrillResult] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  // Stage 3 Writing state (for multi-char Jukujikun we allow selecting constituent char)
  const [writeCharIndex, setWriteCharIndex] = useState<number>(0);
  const [writePassed, setWritePassed] = useState<boolean>(false);

  // Stage 4 Contextual Reading Decoder state
  const [contextAnswers, setContextAnswers] = useState<Record<string, 'KUN' | 'ON' | 'JUKUJIKUN'>>({});
  const [contextCorrectCount, setContextCorrectCount] = useState<number>(0);
  const [contextTotalCount, setContextTotalCount] = useState<number>(0);

  // Stage 5 FSRS Lock-in state
  const [savingSrs, setSavingSrs] = useState<boolean>(false);
  const [lastQueuedCards, setLastQueuedCards] = useState<QueuedPatternSrsResult[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Fast lookups
  const componentMap = useMemo(() => {
    const m = new Map<string, KanjiComponentPrimitive>();
    for (const c of CATALOG.components) m.set(c.id, c);
    return m;
  }, []);

  const familyMap = useMemo(() => {
    const m = new Map<string, PhoneticFamilyGroup>();
    for (const f of CATALOG.phoneticFamilies) m.set(f.id, f);
    return m;
  }, []);

  const metaByChar = useMemo(() => {
    const m = new Map<string, PatternKanjiMeta>();
    for (const k of CATALOG.kanjiMeta) m.set(k.character, k);
    return m;
  }, []);

  const templateMap = useMemo(() => {
    const m = new Map<string, ComponentMotorTemplate>();
    for (const tmpl of CATALOG.motorTemplates) m.set(tmpl.id, tmpl);
    return m;
  }, []);

  const masteredTemplateGlyphs = useMemo(() => {
    const s = new Set<string>();
    for (const id of progress.completedTemplateIds) {
      const tmpl = templateMap.get(id);
      if (tmpl) s.add(tmpl.glyph);
    }
    return s;
  }, [progress.completedTemplateIds, templateMap]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      await ensureVectorsLoaded();
      const loaded = await fetchPatternCourseProgress();
      if (active) {
        setProgress(loaded);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Build ordered specimens per Phase, respecting active JLPT tier + preview toggle
  const phaseSpecimens = useMemo((): PatternKanjiMeta[] => {
    const tierRank = (k: PatternKanjiMeta) => {
      const lvl = k.jlptLevel || 'N5';
      const exactMatch = lvl === activeLevel ? 0 : isHigherTier(lvl, activeLevel) ? 2 : 1;
      return exactMatch * 10 + (JLPT_ORDER[lvl] || 1);
    };

    if (activePhase === 1) {
      const items = CATALOG.kanjiMeta.filter(
        (k) => k.rikusho === 'SHOKEI' || k.rikusho === 'SHIJI' || k.rikusho === 'KAII'
      );
      const filtered = showFamilyPreviews
        ? items
        : items.filter((k) => !isHigherTier(k.jlptLevel, activeLevel) || k.character === '林' || k.character === '森');
      return filtered.sort((a, b) => tierRank(a) - tierRank(b));
    }

    if (activePhase === 2) {
      const items = CATALOG.kanjiMeta.filter((k) => k.rikusho === 'KEISEI');
      const filtered = showFamilyPreviews
        ? items
        : items.filter((k) => !isHigherTier(k.jlptLevel, activeLevel));
      const list = filtered.length > 0 ? filtered : items.slice(0, 6);
      return [...list].sort((a, b) => tierRank(a) - tierRank(b));
    }

    if (activePhase === 3) {
      const drillChars = Array.from(new Set(CATALOG.readingDrills.map((d) => d.targetCharacter)));
      const items = drillChars
        .map((ch) => metaByChar.get(ch))
        .filter((x): x is PatternKanjiMeta => Boolean(x));
      const filtered = showFamilyPreviews
        ? items
        : items.filter((k) => !isHigherTier(k.jlptLevel, activeLevel));
      const list = filtered.length > 0 ? filtered : items;
      return [...list].sort((a, b) => tierRank(a) - tierRank(b));
    }

    if (activePhase === 4) {
      const shiftedChars = new Set<string>();
      for (const fam of CATALOG.phoneticFamilies) {
        for (const mem of fam.members) {
          if (mem.reliability === 'SHIFTED' || mem.reliability === 'KANYO_MULTI') {
            shiftedChars.add(mem.character);
          }
        }
      }
      const items = CATALOG.kanjiMeta.filter(
        (k) => k.rikusho === 'OTHER' || shiftedChars.has(k.character)
      );
      return [...items].sort((a, b) => tierRank(a) - tierRank(b));
    }

    return CATALOG.kanjiMeta.slice(0, 6);
  }, [activePhase, activeLevel, showFamilyPreviews, metaByChar]);

  // Keep selectedChar valid when phase or level changes
  useEffect(() => {
    if (activePhase === 0) return;
    if (!phaseSpecimens.some((s) => s.character === selectedChar) && phaseSpecimens.length > 0) {
      const preferred =
        activePhase === 1
          ? phaseSpecimens.find((s) => s.character === '休') || phaseSpecimens[0]
          : activePhase === 2
          ? phaseSpecimens.find((s) => !isHigherTier(s.jlptLevel, activeLevel)) || phaseSpecimens[0]
          : activePhase === 4
          ? phaseSpecimens.find((s) => s.character === '今日') || phaseSpecimens[0]
          : phaseSpecimens[0];
      selectSpecimen(preferred.character);
    }
  }, [activePhase, activeLevel, phaseSpecimens]);

  const selectSpecimen = (char: string) => {
    setSelectedChar(char);
    setLoopStage(1);
    setDrillSelectedChoice(null);
    setDrillResult('idle');
    setWriteCharIndex(0);
    setWritePassed(progress.patternKanjiMastered.includes(char));
    setContextAnswers({});
    setLastQueuedCards([]);
    const meta = metaByChar.get(char);
    if (meta?.phoneticFamilyId) {
      setSelectedFamilyId(meta.phoneticFamilyId);
    }
  };

  const activeMeta: PatternKanjiMeta =
    metaByChar.get(selectedChar) || phaseSpecimens[0] || CATALOG.kanjiMeta[0];

  const activeSemanticComp = componentMap.get(activeMeta.semanticComponentId);
  const activeFamily = activeMeta.phoneticFamilyId
    ? familyMap.get(activeMeta.phoneticFamilyId)
    : undefined;
  const activeFamilyMember: PhoneticFamilyMember | undefined = activeFamily?.members.find(
    (m) => m.character === activeMeta.character
  );
  const activeChain: LegoSynthesisChain | undefined = CATALOG.synthesisChains.find(
    (c) =>
      c.targetCharacter === activeMeta.character ||
      c.steps.some((step) => step.character === activeMeta.character)
  );
  const activeSecondaryComp = useMemo(() => {
    if (activeFamily) return componentMap.get(activeFamily.componentId);
    const otherId = activeMeta.subComponentIds.find((id) => id !== activeMeta.semanticComponentId);
    return otherId ? componentMap.get(otherId) : undefined;
  }, [activeFamily, activeMeta, componentMap]);

  const activeSemanticPosition: BushuPosition =
    activeFamilyMember?.semanticPosition ||
    inferSemanticSlotFromLayout(activeMeta.spatialLayout, activeMeta.rikusho);

  const isCurrentSpecimenPreviewOnly = isHigherTier(activeMeta.jlptLevel, activeLevel);

  // Stage 2 Micro-Drill Choices
  const stage2Drill = useMemo(() => {
    if (activeMeta.rikusho === 'KEISEI' && activeFamily && activeFamilyMember) {
      const correct = activeFamilyMember.expectedOnYomi[0] || activeFamily.canonicalOnYomi;
      const distractors = CATALOG.phoneticFamilies
        .map((f) => f.canonicalOnYomi)
        .filter((y) => y !== correct);
      const uniqueChoices = Array.from(new Set([correct, ...distractors])).slice(0, 4);
      // Stable deterministic order based on character code
      const ordered = [...uniqueChoices].sort(
        (a, b) =>
          ((a.charCodeAt(0) + activeMeta.character.charCodeAt(0)) % 7) -
          ((b.charCodeAt(0) + activeMeta.character.charCodeAt(0)) % 7)
      );
      return {
        kind: 'KEISEI_PREDICT' as const,
        correct,
        choices: ordered.map((val) => ({ id: val, label: val, sub: '' }))
      };
    }

    if (activeMeta.rikusho === 'OTHER') {
      const correct = activeMeta.readingDecoders[0]?.reading || '';
      const drillMatch = CATALOG.readingDrills.find(
        (d) => d.targetCharacter === activeMeta.character || d.word === activeMeta.character
      );
      const distractors = drillMatch?.distractorReadings || ['こんにち', 'たいじん', 'めいにち'];
      const unique = Array.from(new Set([correct, ...distractors])).filter(Boolean).slice(0, 4);
      return {
        kind: 'JUKUJIKUN_TRAP' as const,
        correct,
        choices: unique.map((val) => ({ id: val, label: val, sub: '' }))
      };
    }

    // LEGO Assembly: select the semantic radical block (Ifu)
    const correctId = activeMeta.semanticComponentId;
    const correctComp = componentMap.get(correctId);
    const pool = CATALOG.components
      .filter((c) => c.id !== correctId && c.band === 'BAND_A')
      .slice(0, 8);
    const picked = [
      ...(correctComp ? [correctComp] : []),
      ...pool.filter((_, idx) => idx % 2 === 0).slice(0, 3)
    ];
    const ordered = [...picked].sort(
      (a, b) =>
        ((a.glyph.charCodeAt(0) + activeMeta.character.charCodeAt(0)) % 11) -
        ((b.glyph.charCodeAt(0) + activeMeta.character.charCodeAt(0)) % 11)
    );
    return {
      kind: 'LEGO_ASSEMBLE' as const,
      correct: correctId,
      choices: ordered.map((c) => ({
        id: c.id,
        label: c.glyph,
        sub: isId ? c.meaningId.split(',')[0] : c.meaningEn.split(',')[0]
      }))
    };
  }, [activeMeta, activeFamily, activeFamilyMember, componentMap, isId]);

  // Stage 4 Context items: combine readingDecoders + matching readingDrills
  const stage4Items = useMemo(() => {
    const fromDrills = CATALOG.readingDrills.filter(
      (d) => d.targetCharacter === activeMeta.character || d.word === activeMeta.character
    );
    if (fromDrills.length > 0) {
      return fromDrills.map((d) => ({
        id: d.id,
        surfaceWord: d.word,
        annotatedWord: d.annotatedWord,
        reading: d.reading,
        sentenceJp: d.sentenceJp,
        sentenceMeaning: isId ? d.sentenceMeaningId : d.sentenceMeaningEn,
        meaning: isId ? d.meaningId : d.meaningEn,
        rule: d.expectedRule,
        readingType: d.expectedReadingType,
        explanation: isId ? d.explanationId : d.explanationEn
      }));
    }
    return activeMeta.readingDecoders.map((dec, idx) => ({
      id: `${activeMeta.character}_dec_${idx}`,
      surfaceWord: dec.surfaceWord,
      annotatedWord: buildAnnotatedWord(dec.surfaceWord, dec.reading),
      reading: dec.reading,
      sentenceJp: '',
      sentenceMeaning: '',
      meaning: isId ? dec.explanationId : dec.explanationEn,
      rule: dec.rule,
      readingType: dec.readingType,
      explanation: isId ? dec.explanationId : dec.explanationEn
    }));
  }, [activeMeta, isId]);

  const speakJapanese = (text: string) => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const clean = stripFurigana(text);
        const ut = new SpeechSynthesisUtterance(clean);
        ut.lang = 'ja-JP';
        const voices = window.speechSynthesis.getVoices();
        const jpVoice = voices.find((v) => v.lang.startsWith('ja'));
        if (jpVoice) ut.voice = jpVoice;
        ut.rate = 0.9;
        window.speechSynthesis.speak(ut);
      }
    } catch {
      // Ignore TTS runtime errors
    }
  };

  // Phase 0 Template Completion
  const handlePhase0TemplatePass = async (tmpl: ComponentMotorTemplate, scorePct: number) => {
    if (scorePct < 80) return;
    const nextTemplates = Array.from(new Set([...progress.completedTemplateIds, tmpl.id]));
    const nextComponents = Array.from(new Set([...progress.masteredComponentIds, tmpl.componentId]));
    const coreDone = CORE_PHASE0_TEMPLATE_IDS.filter((id) => nextTemplates.includes(id)).length;
    const nextPhases =
      coreDone >= 5
        ? Array.from(new Set([...progress.completedPhaseIds, 'phase_0']))
        : progress.completedPhaseIds;

    const radicalCard: PatternSrsQueueCardInput = {
      itemType: 'radical',
      referenceId: tmpl.componentId,
      prompt: tmpl.glyph,
      backContent: {
        reading: tmpl.japaneseName,
        englishMeaning: isId ? tmpl.unlockedCoverageLabelId : tmpl.unlockedCoverageLabelEn,
        nuanceNotes: isId ? tmpl.vectorHabitId : tmpl.vectorHabitEn,
        patternHint: {
          semanticGlyph: tmpl.glyph,
          semanticMeaningId: tmpl.japaneseName,
          semanticMeaningEn: tmpl.unlockedCoverageLabelEn
        }
      }
    };

    const res = await savePatternCourseProgress({
      completedTemplateIds: nextTemplates,
      masteredComponentIds: nextComponents,
      completedPhaseIds: nextPhases,
      queueSrsCards: [radicalCard]
    });
    setProgress(res.progress);
    setToastMessage(
      `${t('kanji_pattern.template_mastered')}: ${tmpl.glyph} (${scorePct}%)`
    );
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Build preview list of FSRS cards for Stage 5
  const stage5CardsToQueue = useMemo((): PatternSrsQueueCardInput[] => {
    const cards: PatternSrsQueueCardInput[] = [];
    const familyId = activeMeta.phoneticFamilyId;
    const primaryDecoder = activeMeta.readingDecoders[0];

    // 1. Radical component card
    if (activeSemanticComp) {
      cards.push({
        itemType: 'radical',
        referenceId: activeSemanticComp.id,
        prompt: activeSemanticComp.glyph,
        backContent: {
          reading: activeSemanticComp.japaneseName,
          englishMeaning: isId ? activeSemanticComp.meaningId : activeSemanticComp.meaningEn,
          nuanceNotes: isId ? activeSemanticComp.mnemonicId : activeSemanticComp.mnemonicEn,
          jlptLevel: activeMeta.jlptLevel || activeLevel,
          patternHint: {
            semanticGlyph: activeSemanticComp.glyph,
            semanticMeaningId: activeSemanticComp.meaningId,
            semanticMeaningEn: activeSemanticComp.meaningEn
          }
        }
      });
    }

    // 2. Phonetic sound key card (if Keisei)
    if (activeFamily) {
      cards.push({
        itemType: 'phonetic_family',
        referenceId: activeFamily.id,
        prompt: `${activeFamily.phoneticGlyph}（${activeFamily.canonicalOnYomi}）`,
        phoneticFamilyId: activeFamily.id,
        backContent: {
          reading: activeFamily.canonicalOnYomi,
          englishMeaning: isId
            ? `${activeFamily.coreMeaningId} — Kunci Bunyi (${activeFamily.canonicalOnYomi})`
            : `${activeFamily.coreMeaningEn} — Sound Key (${activeFamily.canonicalOnYomi})`,
          nuanceNotes: isId ? activeFamily.coreMeaningId : activeFamily.coreMeaningEn,
          jlptLevel: activeMeta.jlptLevel || activeLevel,
          patternHint: {
            semanticGlyph: activeSemanticComp?.glyph || activeFamily.phoneticGlyph,
            semanticMeaningId: activeSemanticComp?.meaningId || activeFamily.coreMeaningId,
            semanticMeaningEn: activeSemanticComp?.meaningEn || activeFamily.coreMeaningEn,
            phoneticGlyph: activeFamily.phoneticGlyph,
            phoneticReading: activeFamily.canonicalOnYomi,
            ruleCode: 'R3_JUKUGO_ON'
          }
        }
      });
    }

    // 3. Contextual word card
    if (primaryDecoder) {
      const annotated = buildAnnotatedWord(primaryDecoder.surfaceWord, primaryDecoder.reading);
      cards.push({
        itemType: activeMeta.character.length > 1 ? 'vocab' : 'kanji',
        referenceId: `pat_word_${activeMeta.character}_${primaryDecoder.surfaceWord}`,
        prompt: annotated,
        ...(familyId ? { phoneticFamilyId: familyId } : {}),
        backContent: {
          reading: primaryDecoder.reading,
          furigana: primaryDecoder.reading,
          englishMeaning: isId ? primaryDecoder.explanationId : primaryDecoder.explanationEn,
          nuanceNotes: isId ? activeMeta.mnemonicId : activeMeta.mnemonicEn,
          jlptLevel: activeMeta.jlptLevel || activeLevel,
          patternHint: {
            semanticGlyph: activeSemanticComp?.glyph || activeMeta.character,
            semanticMeaningId: activeSemanticComp?.meaningId || activeMeta.mnemonicId,
            semanticMeaningEn: activeSemanticComp?.meaningEn || activeMeta.mnemonicEn,
            ...(activeFamily
              ? {
                  phoneticGlyph: activeFamily.phoneticGlyph,
                  phoneticReading: activeFamilyMember?.expectedOnYomi[0] || activeFamily.canonicalOnYomi
                }
              : {}),
            ruleCode: primaryDecoder.rule
          }
        }
      });
    }

    return cards;
  }, [activeMeta, activeSemanticComp, activeFamily, activeFamilyMember, activeLevel, isId]);

  const handleLockIntoFsrs = async () => {
    setSavingSrs(true);
    try {
      const nextComponents = Array.from(
        new Set([...progress.masteredComponentIds, ...activeMeta.subComponentIds])
      );
      const nextFamilies = activeMeta.phoneticFamilyId
        ? Array.from(new Set([...progress.unlockedFamilyIds, activeMeta.phoneticFamilyId]))
        : progress.unlockedFamilyIds;
      const nextTemplates = Array.from(
        new Set([
          ...progress.completedTemplateIds,
          ...activeMeta.reusedTemplateIds
            .map((cid) => CATALOG.motorTemplates.find((mt) => mt.componentId === cid)?.id)
            .filter((x): x is string => Boolean(x))
        ])
      );

      // Guardrail: Higher-tier structural previews never inflate target-tier readiness counters!
      const nextMasteredKanji = isCurrentSpecimenPreviewOnly
        ? progress.patternKanjiMastered
        : Array.from(new Set([...progress.patternKanjiMastered, activeMeta.character]));

      const phaseId = `phase_${activePhase}`;
      const nextCompletedPhases = isCurrentSpecimenPreviewOnly
        ? progress.completedPhaseIds
        : Array.from(new Set([...progress.completedPhaseIds, phaseId]));

      const computedAccuracy =
        contextTotalCount > 0
          ? Math.round((contextCorrectCount / contextTotalCount) * 100)
          : Math.max(progress.contextualQuizAccuracyPct, 85);

      const res = await savePatternCourseProgress({
        completedPhaseIds: nextCompletedPhases,
        masteredComponentIds: nextComponents,
        unlockedFamilyIds: nextFamilies,
        completedTemplateIds: nextTemplates,
        patternKanjiMastered: nextMasteredKanji,
        contextualQuizAccuracyPct: computedAccuracy,
        queueSrsCards: stage5CardsToQueue
      });

      setProgress(res.progress);
      setLastQueuedCards(res.queuedSrsCards || []);
      if (onMasteryUpdate && !isCurrentSpecimenPreviewOnly) {
        onMasteryUpdate(activeMeta.character);
      }
      setToastMessage(
        t('kanji_pattern.srs_committed_toast', {
          count: (res.queuedSrsCards || stage5CardsToQueue).length,
          char: activeMeta.character
        })
      );
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setSavingSrs(false);
    }
  };

  const handleNextSpecimen = () => {
    const idx = phaseSpecimens.findIndex((s) => s.character === activeMeta.character);
    if (idx !== -1 && phaseSpecimens.length > 1) {
      const next = phaseSpecimens[(idx + 1) % phaseSpecimens.length];
      selectSpecimen(next.character);
    }
  };

  const activeTemplate =
    templateMap.get(selectedTemplateId) || CATALOG.motorTemplates[0];
  const coreTemplatesDoneCount = CORE_PHASE0_TEMPLATE_IDS.filter((id) =>
    progress.completedTemplateIds.includes(id)
  ).length;
  const learnedHabitCount = useMemo(() => {
    const set = new Set<StrokeHabitCode>();
    for (const tmplId of progress.completedTemplateIds) {
      const tmpl = templateMap.get(tmplId);
      tmpl?.appliedHabits.forEach((h) => set.add(h));
    }
    return set.size;
  }, [progress.completedTemplateIds, templateMap]);

  // Constituent chars for Stage 3 canvas (handles single kanji AND 2-char Jukujikun like 今日 / 大人)
  const writableChars = useMemo(() => {
    const chars = Array.from(activeMeta.character).filter((c) =>
      /[\u4e00-\u9faf]/.test(c)
    );
    return chars.length > 0 ? chars : ['日'];
  }, [activeMeta.character]);

  const currentWritableChar = writableChars[Math.min(writeCharIndex, writableChars.length - 1)] || '日';

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse pb-24" data-testid="pattern-course-loading">
        <div className="h-12 bg-washi-200 dark:bg-sumi-850 rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 h-96 bg-washi-200 dark:bg-sumi-850 rounded-lg" />
          <div className="lg:col-span-5 h-96 bg-washi-200 dark:bg-sumi-850 rounded-lg" />
        </div>
        <p className="text-xs text-stone-500 text-center">{t('kanji_pattern.loading_bench')}</p>
      </div>
    );
  }

  return (
    <div
      className="space-y-4 pb-24 min-w-0 max-w-full"
      data-testid="kanji-pattern-course"
    >
      {/* Floating Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 right-4 z-50 max-w-[320px] bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-stone-900 border-l-4 border-[#C23B2B] px-4 py-3 shadow-md flex items-center gap-2 text-xs font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. JIGEN KATSUJI-DAI HEADER & HONEST PROGRESS LEDGER */}
      <div className="bg-[#FAF7F2] dark:bg-sumi-900 border border-stone-300 dark:border-sumi-750 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-300/80 dark:border-sumi-800 pb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#C23B2B] dark:text-rose-400 font-bold">
              <span>字源活字台</span>
              <span>•</span>
              <span>{t('kanji_pattern.active_tier_label', { level: activeLevel })}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              {t('kanji_pattern.course_title')}
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              {t('kanji_pattern.course_subtitle')}
            </p>
          </div>

          {/* Honest Telemetry Strip (True 0% on fresh account) */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-1 border border-stone-300 dark:border-sumi-700 bg-white/80 dark:bg-sumi-950 text-stone-800 dark:text-stone-200">
              {t('kanji_pattern.progress_components', {
                done: progress.masteredComponentIds.length,
                total: CATALOG.curriculumTotalComponentsTarget
              })}
            </span>
            <span className="px-2 py-1 border border-stone-300 dark:border-sumi-700 bg-white/80 dark:bg-sumi-950 text-stone-800 dark:text-stone-200">
              {t('kanji_pattern.progress_habits', { done: learnedHabitCount })}
            </span>
            <span className="px-2 py-1 border border-stone-300 dark:border-sumi-700 bg-white/80 dark:bg-sumi-950 text-stone-800 dark:text-stone-200">
              {t('kanji_pattern.progress_kanji', {
                done: progress.patternKanjiMastered.length
              })}
            </span>
          </div>
        </div>

        {/* Phase Rail (Phases 0-4) — Horizontal Scrollable on 360px Mobile */}
        <div
          className="flex items-center gap-2 overflow-x-auto flex-nowrap pb-1 -mx-1 px-1"
          role="tablist"
          aria-label={t('kanji_pattern.course_title')}
        >
          {([0, 1, 2, 3, 4] as PhaseIndex[]).map((phase) => {
            const isSelected = activePhase === phase;
            const isDone = progress.completedPhaseIds.includes(`phase_${phase}`);
            return (
              <button
                key={phase}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`pattern-phase-tab-${phase}`}
                onClick={() => setActivePhase(phase)}
                className={`shrink-0 min-h-[48px] px-3.5 py-2 border text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-stone-900 border-stone-900 dark:border-washi-100'
                    : 'bg-white dark:bg-sumi-850 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-sumi-700 hover:border-[#C23B2B]'
                }`}
              >
                {isDone && (
                  <span className="w-4 h-4 rounded-full bg-[#C23B2B] text-white text-[10px] flex items-center justify-center font-serif">
                    完
                  </span>
                )}
                <span>{t(`kanji_pattern.phase_${phase}`)}</span>
              </button>
            );
          })}
        </div>

        {/* Extended Sound-Family Preview Toggle (OFF by default to protect JLPT level isolation) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <label className="inline-flex items-center gap-2.5 cursor-pointer min-h-[48px] py-1">
            <input
              type="checkbox"
              checked={showFamilyPreviews}
              onChange={(e) => setShowFamilyPreviews(e.target.checked)}
              data-testid="toggle-family-previews"
              className="w-4 h-4 accent-[#C23B2B]"
            />
            <span className="font-semibold text-stone-800 dark:text-stone-200">
              {t('kanji_pattern.show_family_previews')}
            </span>
          </label>
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {t('kanji_pattern.preview_toggle_hint', { level: activeLevel })}
          </span>
        </div>
      </div>

      {/* 2. PHASE 0 WORKSPACE: 5 STROKE HABITS + 7 BUSHU POSITIONS + 10 MOTOR TEMPLATES */}
      {activePhase === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column (7 cols): Motor Template Bench + 280x280 Vector Canvas */}
          <div className="lg:col-span-7 bg-[#FAF7F2] dark:bg-sumi-900 border border-stone-300 dark:border-sumi-750 p-4 sm:p-5 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 dark:border-sumi-800 pb-3">
              <div>
                <h3 className="text-base font-serif font-bold text-stone-900 dark:text-stone-100">
                  {t('kanji_pattern.phase0_templates_heading')}
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                  {t('kanji_pattern.phase0_exit_gate', { done: coreTemplatesDoneCount })}
                </p>
              </div>
              <span className="px-2.5 py-1 text-xs font-mono font-bold border border-[#C23B2B]/40 text-[#C23B2B] bg-[#C23B2B]/5">
                {t('kanji_pattern.progress_templates', {
                  done: progress.completedTemplateIds.length
                })}
              </span>
            </div>

            {/* 10 Motor Templates Scrollable Rail */}
            <div className="flex items-center gap-2 overflow-x-auto flex-nowrap pb-1">
              {CATALOG.motorTemplates.map((tmpl) => {
                const isSelected = activeTemplate.id === tmpl.id;
                const isMastered = progress.completedTemplateIds.includes(tmpl.id);
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tmpl.id)}
                    className={`shrink-0 min-h-[48px] min-w-[56px] px-3 py-1.5 border flex flex-col items-center justify-center transition-colors ${
                      isSelected
                        ? 'border-[#C23B2B] bg-[#C23B2B] text-white'
                        : isMastered
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : 'border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    <span className="font-jp text-xl font-bold leading-none">{tmpl.glyph}</span>
                    <span className="text-[10px] font-mono opacity-80 mt-0.5">
                      {isMastered ? '✓' : `${tmpl.strokeCount}画`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Motor Template Detail + Live KanjiVG Canvas */}
            <div className="border border-stone-300 dark:border-sumi-750 bg-white dark:bg-sumi-950 p-4 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 border-2 border-[#C23B2B] bg-[#FAF7F2] dark:bg-sumi-900 flex items-center justify-center font-serif font-jp text-4xl font-bold text-[#C23B2B]">
                    {activeTemplate.glyph}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-stone-900 dark:text-stone-100 font-jp">
                      {activeTemplate.japaneseName}
                    </div>
                    <div className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      {isId
                        ? activeTemplate.unlockedCoverageLabelId
                        : activeTemplate.unlockedCoverageLabelEn}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {activeTemplate.exampleKanji.map((ch) => (
                        <span
                          key={ch}
                          className="px-1.5 py-0.5 text-xs font-jp border border-stone-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-850 text-stone-800 dark:text-stone-200"
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                {progress.completedTemplateIds.includes(activeTemplate.id) && (
                  <span className="px-2 py-1 text-[11px] font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shrink-0">
                    {t('kanji_pattern.template_mastered')}
                  </span>
                )}
              </div>

              <p className="text-xs text-stone-700 dark:text-stone-300 bg-washi-100 dark:bg-sumi-900 border border-stone-200 dark:border-sumi-800 p-2.5">
                {isId ? activeTemplate.vectorHabitId : activeTemplate.vectorHabitEn}
              </p>

              <PatternStrokeCanvas
                targetGlyph={activeTemplate.glyph}
                appliedHabits={activeTemplate.appliedHabits}
                reusedTemplateGlyphs={[activeTemplate.glyph]}
                masteredTemplateGlyphs={masteredTemplateGlyphs}
                onPass={(score) => handlePhase0TemplatePass(activeTemplate, score)}
              />
            </div>
          </div>

          {/* Right Column (5 cols): 5 Universal Hitsujun Habits + 7 Bushu Structural Positions */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div className="bg-[#FAF7F2] dark:bg-sumi-900 border border-stone-300 dark:border-sumi-750 p-4 space-y-3">
              <h3 className="text-sm font-serif font-bold text-stone-900 dark:text-stone-100 border-b border-stone-300 dark:border-sumi-800 pb-2">
                {t('kanji_pattern.phase0_habits_heading')}
              </h3>
              <div className="divide-y divide-stone-200 dark:divide-sumi-800">
                {CATALOG.strokeHabits.map((h) => (
                  <div key={h.code} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#C23B2B] dark:text-rose-400 font-mono">
                        {h.shortCode} · {isId ? h.titleId : h.titleEn}
                      </span>
                      <span className="text-xs font-jp text-stone-500 dark:text-stone-400">
                        {h.canonicalExamples.join('・')}
                      </span>
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {isId ? h.operationalRuleId : h.operationalRuleEn}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 italic">
                      {isId ? h.exceptionNoteId : h.exceptionNoteEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#FAF7F2] dark:bg-sumi-900 border border-stone-300 dark:border-sumi-750 p-4 space-y-2.5">
              <h3 className="text-sm font-serif font-bold text-stone-900 dark:text-stone-100 border-b border-stone-300 dark:border-sumi-800 pb-2">
                {t('kanji_pattern.phase0_positions_heading')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BUSHU_POSITION_META.map((item) => (
                  <div
                    key={item.pos}
                    className="p-2 border border-stone-200 dark:border-sumi-800 bg-white dark:bg-sumi-950 flex items-center gap-2.5"
                  >
                    <span className="w-8 h-8 flex items-center justify-center font-serif font-jp text-lg font-bold text-[#C23B2B] border border-[#C23B2B]/30 bg-[#C23B2B]/5 shrink-0">
                      {item.kanji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                        {t(item.key)}
                      </div>
                      <div className="text-[11px] font-jp text-stone-500 dark:text-stone-400">
                        {item.examples}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 3. PHASES 1–4 WORKSPACE: SPECIMEN ASSEMBLY BENCH + SOUND-FAMILY RESONANCE LEDGER */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT/CENTER (7 cols): JIGEN KATSUJI-DAI SPECIMEN ASSEMBLY BENCH */}
          <div className="lg:col-span-7 bg-[#FAF7F2] dark:bg-sumi-900 border border-stone-300 dark:border-sumi-750 p-4 sm:p-5 space-y-4 min-w-0">
            {/* Specimen Selection Rail */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                <span>{t('kanji_pattern.specimen_select')}</span>
                <span>
                  {phaseSpecimens.length} {isId ? 'spesimen' : 'specimens'}
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto flex-nowrap pb-1">
                {phaseSpecimens.map((spec) => {
                  const isSel = spec.character === activeMeta.character;
                  const isMastered = progress.patternKanjiMastered.includes(spec.character);
                  const isPrev = isHigherTier(spec.jlptLevel, activeLevel);
                  return (
                    <button
                      key={spec.character}
                      type="button"
                      data-testid={`specimen-btn-${spec.character}`}
                      onClick={() => selectSpecimen(spec.character)}
                      className={`shrink-0 min-h-[48px] min-w-[56px] px-3 py-1.5 border flex flex-col items-center justify-center transition-colors relative ${
                        isSel
                          ? 'border-[#C23B2B] bg-[#C23B2B] text-white'
                          : isMastered
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                          : 'border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100 hover:border-[#C23B2B]'
                      }`}
                    >
                      <span className="font-serif font-jp text-lg font-bold leading-none">
                        {spec.character}
                      </span>
                      <span className="text-[10px] font-mono opacity-80 mt-0.5">
                        {isPrev ? `${spec.jlptLevel}*` : spec.jlptLevel || activeLevel}
                      </span>
                      {isMastered && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* BIPARTITE TYPE BLOCK (Movable-Type Specimen Chase) */}
            <div
              className="border-2 border-stone-800/85 dark:border-stone-500/75 bg-white dark:bg-sumi-950 p-4 sm:p-5 relative"
              data-testid="bipartite-specimen-block"
            >
              {/* Top Classification Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-sumi-800 pb-2.5 mb-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    data-testid="rikusho-badge"
                    className="px-2 py-0.5 text-[11px] font-bold border border-stone-800/30 dark:border-stone-500/40 bg-washi-100 dark:bg-sumi-900 text-stone-900 dark:text-stone-100"
                  >
                    {t(rikushoTranslationKey(activeMeta.rikusho))}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-mono font-bold bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-stone-900">
                    JLPT {activeMeta.jlptLevel || activeLevel}
                  </span>
                  {isCurrentSpecimenPreviewOnly && (
                    <span
                      data-testid="structure-preview-badge"
                      className="px-2 py-0.5 text-[11px] font-bold border border-amber-500/50 bg-amber-500/12 text-amber-800 dark:text-amber-300"
                    >
                      {t('kanji_pattern.preview_badge', {
                        level: activeMeta.jlptLevel || 'N2'
                      })}
                    </span>
                  )}
                </div>

                {progress.patternKanjiMastered.includes(activeMeta.character) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 border-2 border-[#C23B2B] text-[#C23B2B] font-serif text-xs font-bold">
                    <span>完</span>
                    <span>{t('kanji_pattern.srs_completed_stamp')}</span>
                  </span>
                )}
              </div>

              {/* Focal 72px Kanji + Bipartite Semantic/Phonetic Split */}
              <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4">
                {/* 72px Movable-Type Character Chase */}
                <div className="w-28 h-28 shrink-0 border border-stone-300 dark:border-sumi-700 bg-[#FAF7F2] dark:bg-sumi-900 flex flex-col items-center justify-center relative">
                  <span className="absolute top-1 left-1.5 text-[10px] font-mono text-stone-400">
                    ┌
                  </span>
                  <span className="absolute bottom-1 right-1.5 text-[10px] font-mono text-stone-400">
                    ┘
                  </span>
                  <span
                    className={`font-serif font-jp font-bold text-[#1C1917] dark:text-[#E7E5E4] leading-none ${
                      activeMeta.character.length > 1 ? 'text-[44px]' : 'text-[72px]'
                    }`}
                    data-testid="specimen-main-glyph"
                  >
                    {activeMeta.character}
                  </span>
                </div>

                {/* Bipartite Slot Readout */}
                <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                  {/* Semantic Radical (Ifu) in Vermilion #C23B2B */}
                  <div className="border border-[#C23B2B]/45 bg-[#C23B2B]/5 p-3 space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#C23B2B] dark:text-rose-400">
                      {t('kanji_pattern.semantic_slot')}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif font-jp text-3xl font-bold text-[#C23B2B]">
                        {activeSemanticComp?.glyph || activeMeta.character[0]}
                      </span>
                      <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 truncate">
                        {activeSemanticComp
                          ? isId
                            ? activeSemanticComp.meaningId
                            : activeSemanticComp.meaningEn
                          : ''}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-600 dark:text-stone-400">
                      {t(positionKey(activeSemanticPosition))}
                      {activeSemanticComp?.kangxiNumber
                        ? ` · Kangxi #${activeSemanticComp.kangxiNumber}`
                        : ''}
                    </div>
                  </div>

                  {/* Phonetic Sound Key (Onpu) in Sumi OR Secondary LEGO / Rikusho Slot */}
                  {activeMeta.rikusho === 'KEISEI' && activeFamily ? (
                    <div className="border border-stone-800/40 dark:border-stone-500/40 bg-stone-900/[0.03] dark:bg-washi-100/[0.04] p-3 space-y-1">
                      <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-stone-700 dark:text-stone-300">
                        {t('kanji_pattern.phonetic_slot')}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif font-jp text-3xl font-bold text-[#1C1917] dark:text-[#E7E5E4]">
                          {activeFamily.phoneticGlyph}
                        </span>
                        <span className="font-jp text-sm font-bold text-stone-800 dark:text-stone-200">
                          {activeFamilyMember?.expectedOnYomi.join('・') ||
                            activeFamily.canonicalOnYomi}
                        </span>
                      </div>
                      {activeFamilyMember && (
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 border ${
                            reliabilityMeta(activeFamilyMember.reliability).badgeClass
                          }`}
                        >
                          {t(reliabilityMeta(activeFamilyMember.reliability).key)}
                        </span>
                      )}
                    </div>
                  ) : activeSecondaryComp ? (
                    <div className="border border-stone-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-900 p-3 space-y-1">
                      <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-stone-600 dark:text-stone-400">
                        {t('kanji_pattern.pos_tsukuri')}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif font-jp text-3xl font-bold text-[#1C1917] dark:text-[#E7E5E4]">
                          {activeSecondaryComp.glyph}
                        </span>
                        <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 truncate">
                          {isId ? activeSecondaryComp.meaningId : activeSecondaryComp.meaningEn}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400 font-jp">
                        {activeSecondaryComp.japaneseName}
                      </div>
                    </div>
                  ) : (
                    <div className="border border-stone-300 dark:border-sumi-700 bg-washi-100/60 dark:bg-sumi-900 p-3 flex flex-col justify-center">
                      <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200">
                        {activeMeta.rikusho === 'OTHER'
                          ? t('kanji_pattern.rule_exception')
                          : t(rikushoTranslationKey(activeMeta.rikusho))}
                      </span>
                      <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
                        {activeMeta.rikusho === 'OTHER'
                          ? t('kanji_pattern.ledger_jukujikun_note')
                          : t('kanji_pattern.ledger_shokei_note')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* INLINE 5-STAGE INTERACTIVE LOOP STEPPER */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-1"
              role="tablist"
              aria-label="5-Stage Learning Loop"
            >
              {([
                { stage: 1 as LoopStage, key: 'kanji_pattern.loop_discover' },
                { stage: 2 as LoopStage, key: 'kanji_pattern.loop_drill' },
                { stage: 3 as LoopStage, key: 'kanji_pattern.loop_write' },
                { stage: 4 as LoopStage, key: 'kanji_pattern.loop_context' },
                { stage: 5 as LoopStage, key: 'kanji_pattern.loop_srs' }
              ]).map((step) => {
                const active = loopStage === step.stage;
                return (
                  <button
                    key={step.stage}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`loop-stage-${step.stage}`}
                    onClick={() => setLoopStage(step.stage)}
                    className={`shrink-0 min-h-[48px] px-3 py-2 border text-xs font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#C23B2B] bg-[#C23B2B] text-white'
                        : 'border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 text-stone-700 dark:text-stone-300 hover:border-stone-900 dark:hover:border-stone-300'
                    }`}
                  >
                    {t(step.key)}
                  </button>
                );
              })}
            </div>

            {/* ACTIVE LOOP STAGE BODY */}
            <div className="border border-stone-300 dark:border-sumi-750 bg-white dark:bg-sumi-950 p-4 space-y-4">
              {/* STAGE 1: PATTERN DISCOVERY */}
              {loopStage === 1 && (
                <div className="space-y-4" data-testid="stage-1-panel">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      {isId ? 'Mnemonik Struktur Autentik' : 'Authentic Structural Mnemonic'}
                    </div>
                    <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed font-medium">
                      {isId ? activeMeta.mnemonicId : activeMeta.mnemonicEn}
                    </p>
                  </div>

                  {/* Applied Stroke Habits Preview */}
                  <div className="flex flex-wrap gap-2">
                    {activeMeta.appliedHabits.map((hCode) => {
                      const habit = CATALOG.strokeHabits.find((h) => h.code === hCode);
                      if (!habit) return null;
                      return (
                        <span
                          key={hCode}
                          className="px-2.5 py-1 text-xs border border-stone-300 dark:border-sumi-700 bg-[#FAF7F2] dark:bg-sumi-900 text-stone-800 dark:text-stone-200"
                        >
                          <strong className="font-mono text-[#C23B2B] mr-1">{habit.shortCode}</strong>
                          {isId ? habit.titleId : habit.titleEn}
                        </span>
                      );
                    })}
                  </div>

                  {/* Reliability Caveat if SHIFTED or KANYO_MULTI */}
                  {activeFamilyMember &&
                    (activeFamilyMember.reliabilityNoteId || activeFamilyMember.reliabilityNoteEn) && (
                      <div className="p-3 border border-amber-500/40 bg-amber-500/10 text-xs text-stone-800 dark:text-stone-200 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          {isId
                            ? activeFamilyMember.reliabilityNoteId
                            : activeFamilyMember.reliabilityNoteEn}
                        </span>
                      </div>
                    )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setLoopStage(2)}
                      className="min-h-[48px] px-4 py-2.5 bg-stone-900 hover:bg-stone-800 dark:bg-washi-100 dark:hover:bg-white text-washi-50 dark:text-stone-900 text-xs font-bold flex items-center gap-2 transition-colors"
                    >
                      <span>{t('kanji_pattern.continue_next_stage')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE 2: COMPONENT ASSEMBLY OR SOUND-KEY PREDICTION MICRO-DRILL */}
              {loopStage === 2 && (
                <div className="space-y-4" data-testid="stage-2-panel">
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {stage2Drill.kind === 'KEISEI_PREDICT'
                      ? t('kanji_pattern.drill_predict_prompt', {
                          key: activeFamily?.phoneticGlyph || ''
                        })
                      : stage2Drill.kind === 'JUKUJIKUN_TRAP'
                      ? t('kanji_pattern.context_prompt')
                      : t('kanji_pattern.drill_assemble_prompt')}
                  </p>

                  {/* Visual Equation Prompt */}
                  <div className="flex flex-wrap items-center justify-center gap-3 py-3 px-4 bg-[#FAF7F2] dark:bg-sumi-900 border border-stone-300 dark:border-sumi-750">
                    {stage2Drill.kind === 'LEGO_ASSEMBLE' ? (
                      <>
                        <div className="w-16 h-16 border-2 border-dashed border-[#C23B2B] flex items-center justify-center font-serif font-jp text-3xl font-bold text-[#C23B2B] bg-white dark:bg-sumi-950">
                          {drillResult === 'correct'
                            ? activeSemanticComp?.glyph
                            : '?'}
                        </div>
                        {activeSecondaryComp && (
                          <>
                            <span className="text-lg font-mono text-stone-500">+</span>
                            <div className="w-16 h-16 border border-stone-400 dark:border-sumi-600 flex items-center justify-center font-serif font-jp text-3xl font-bold text-stone-900 dark:text-stone-100 bg-white dark:bg-sumi-950">
                              {activeSecondaryComp.glyph}
                            </div>
                          </>
                        )}
                        <span className="text-lg font-mono text-stone-500">=</span>
                        <div className="w-16 h-16 border-2 border-stone-900 dark:border-stone-200 flex items-center justify-center font-serif font-jp text-3xl font-bold text-stone-900 dark:text-stone-100 bg-white dark:bg-sumi-950">
                          {activeMeta.character}
                        </div>
                      </>
                    ) : (
                      <div className="text-center space-y-1">
                        <div className="font-serif font-jp text-4xl font-bold text-stone-900 dark:text-stone-100">
                          {activeMeta.character}
                        </div>
                        {activeFamily && (
                          <div className="text-xs text-stone-600 dark:text-stone-400 font-jp">
                            <span className="text-[#C23B2B] font-bold">
                              {activeSemanticComp?.glyph}
                            </span>{' '}
                            + <span className="font-bold">{activeFamily.phoneticGlyph}</span> (
                            {activeFamily.canonicalOnYomi})
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Choice Tiles (min 48x48 touch target) */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {stage2Drill.choices.map((choice) => {
                      const picked = drillSelectedChoice === choice.id;
                      const isRight = choice.id === stage2Drill.correct;
                      const style =
                        picked && drillResult === 'correct'
                          ? 'border-emerald-600 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                          : picked && drillResult === 'incorrect'
                          ? 'border-rose-600 bg-rose-500/15 text-rose-900 dark:text-rose-200'
                          : 'border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-900 hover:border-[#C23B2B] text-stone-900 dark:text-stone-100';
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          data-testid={`drill-choice-${choice.id}`}
                          onClick={() => {
                            setDrillSelectedChoice(choice.id);
                            if (isRight) {
                              setDrillResult('correct');
                              playStrokeSuccessSound();
                            } else {
                              setDrillResult('incorrect');
                              playStrokeErrorSound();
                            }
                          }}
                          className={`min-h-[56px] p-3 border text-center flex flex-col items-center justify-center transition-colors ${style}`}
                        >
                          <span className="font-serif font-jp text-2xl font-bold leading-none">
                            {choice.label}
                          </span>
                          {choice.sub && (
                            <span className="text-[11px] opacity-80 mt-1">{choice.sub}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {drillResult !== 'idle' && (
                    <div
                      className={`p-3 border text-xs font-semibold flex items-center justify-between gap-2 ${
                        drillResult === 'correct'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                      }`}
                    >
                      <span>
                        {drillResult === 'correct'
                          ? t('kanji_pattern.drill_correct')
                          : t('kanji_pattern.drill_incorrect')}
                      </span>
                      {drillResult === 'correct' && (
                        <button
                          type="button"
                          onClick={() => setLoopStage(3)}
                          className="min-h-[48px] px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
                        >
                          {t('kanji_pattern.continue_next_stage')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STAGE 3: GUIDED STROKE WRITING (280x280 KANJIVG CANVAS) */}
              {loopStage === 3 && (
                <div className="space-y-4" data-testid="stage-3-panel">
                  {writableChars.length > 1 && (
                    <div className="flex items-center gap-2">
                      {writableChars.map((ch, idx) => (
                        <button
                          key={`${ch}-${idx}`}
                          type="button"
                          onClick={() => setWriteCharIndex(idx)}
                          className={`min-h-[48px] min-w-[48px] px-3 border font-serif font-jp text-xl font-bold ${
                            writeCharIndex === idx
                              ? 'border-[#C23B2B] bg-[#C23B2B] text-white'
                              : 'border-stone-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-850 text-stone-800 dark:text-stone-200'
                          }`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  )}

                  <PatternStrokeCanvas
                    targetGlyph={currentWritableChar}
                    appliedHabits={activeMeta.appliedHabits}
                    reusedTemplateGlyphs={activeMeta.reusedTemplateIds
                      .map((cid) => componentMap.get(cid)?.glyph)
                      .filter((g): g is string => Boolean(g))}
                    masteredTemplateGlyphs={masteredTemplateGlyphs}
                    onPass={() => setWritePassed(true)}
                  />

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setLoopStage(4)}
                      className="min-h-[48px] px-4 py-2 bg-stone-900 hover:bg-stone-800 dark:bg-washi-100 dark:hover:bg-white text-washi-50 dark:text-stone-900 text-xs font-bold flex items-center gap-2"
                    >
                      <span>
                        {writePassed
                          ? t('kanji_pattern.continue_next_stage')
                          : t('kanji_pattern.loop_context')}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE 4: CONTEXTUAL WORD APPLICATION (KUN vs ON + JUKUJIKUN GUARD) */}
              {loopStage === 4 && (
                <div className="space-y-4" data-testid="stage-4-panel">
                  <p className="text-xs font-bold text-stone-700 dark:text-stone-300">
                    {t('kanji_pattern.context_prompt')}
                  </p>

                  <div className="space-y-3">
                    {stage4Items.map((item) => {
                      const chosen = contextAnswers[item.id];
                      const isCorrect = chosen === item.readingType;
                      const isException = item.rule === 'R5_EXCEPTION';
                      return (
                        <div
                          key={item.id}
                          className="border border-stone-300 dark:border-sumi-750 bg-[#FAF7F2] dark:bg-sumi-900 p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-jp text-2xl font-bold text-stone-900 dark:text-stone-100 leading-[2.1]">
                                {chosen
                                  ? renderFurigana(item.annotatedWord)
                                  : stripFurigana(item.surfaceWord)}
                              </div>
                              {item.sentenceJp && (
                                <p className="font-jp text-sm text-stone-700 dark:text-stone-300 leading-[2.1]">
                                  {chosen
                                    ? renderFurigana(item.sentenceJp)
                                    : stripFurigana(item.sentenceJp)}
                                </p>
                              )}
                              <p className="text-xs text-stone-500 dark:text-stone-400">
                                {item.sentenceMeaning || item.meaning}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                speakJapanese(item.sentenceJp || item.surfaceWord)
                              }
                              aria-label={t('kanji_pattern.context_listen_btn')}
                              className="min-h-[48px] min-w-[48px] border border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 hover:border-[#C23B2B] flex items-center justify-center shrink-0"
                            >
                              <Volume2 className="w-4 h-4 text-[#C23B2B]" />
                            </button>
                          </div>

                          {/* Reading System Decoder Buttons (min 48px) */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {(
                              [
                                { val: 'KUN' as const, label: t('kanji_pattern.context_kun') },
                                { val: 'ON' as const, label: t('kanji_pattern.context_on') },
                                {
                                  val: 'JUKUJIKUN' as const,
                                  label: t('kanji_pattern.context_jukujikun')
                                }
                              ] as const
                            ).map((opt) => {
                              const selected = chosen === opt.val;
                              const btnStyle =
                                selected && opt.val === item.readingType
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : selected
                                  ? 'border-rose-600 bg-rose-600 text-white'
                                  : 'border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-950 text-stone-800 dark:text-stone-200 hover:border-[#C23B2B]';
                              return (
                                <button
                                  key={opt.val}
                                  type="button"
                                  data-testid={`context-opt-${item.id}-${opt.val}`}
                                  onClick={() => {
                                    const alreadyAnswered = Boolean(contextAnswers[item.id]);
                                    setContextAnswers((prev) => ({ ...prev, [item.id]: opt.val }));
                                    if (!alreadyAnswered) {
                                      setContextTotalCount((c) => c + 1);
                                      if (opt.val === item.readingType) {
                                        setContextCorrectCount((c) => c + 1);
                                      }
                                    }
                                    if (opt.val === item.readingType) {
                                      playStrokeSuccessSound();
                                    } else {
                                      playStrokeErrorSound();
                                    }
                                  }}
                                  className={`min-h-[48px] px-3 py-2 border text-xs font-bold transition-colors ${btnStyle}`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>

                          {/* Matched Rule Reveal & R5 Jukujikun Seal */}
                          {chosen && (
                            <div
                              className={`p-2.5 border text-xs space-y-1 ${
                                isCorrect
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                                  : 'border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200'
                              }`}
                            >
                              <div className="flex flex-wrap items-center gap-2 font-bold">
                                <span>
                                  {isCorrect
                                    ? t('kanji_pattern.context_correct')
                                    : t('kanji_pattern.context_incorrect')}
                                </span>
                                <span
                                  data-testid={isException ? 'r5-jukujikun-seal' : undefined}
                                  className={`px-2 py-0.5 text-[11px] border ${
                                    isException
                                      ? 'border-[#C23B2B] bg-[#C23B2B] text-white'
                                      : 'border-stone-400 bg-white/80 dark:bg-sumi-950 text-stone-900 dark:text-stone-100'
                                  }`}
                                >
                                  {t(ruleTranslationKey(item.rule))}
                                </span>
                              </div>
                              <p className="leading-relaxed opacity-90">{item.explanation}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setLoopStage(5)}
                      className="min-h-[48px] px-4 py-2 bg-[#C23B2B] hover:bg-[#A83224] text-white text-xs font-bold flex items-center gap-2"
                    >
                      <span>{t('kanji_pattern.loop_srs')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE 5: FSRS LOCK-IN */}
              {loopStage === 5 && (
                <div className="space-y-4" data-testid="stage-5-panel">
                  <div>
                    <h4 className="text-sm font-serif font-bold text-stone-900 dark:text-stone-100">
                      {t('kanji_pattern.srs_lock_title')}
                    </h4>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      {t('kanji_pattern.srs_lock_desc')}
                    </p>
                  </div>

                  {/* Linked Cards Preview */}
                  <div className="divide-y divide-stone-200 dark:divide-sumi-800 border border-stone-300 dark:border-sumi-750 bg-[#FAF7F2] dark:bg-sumi-900">
                    {stage5CardsToQueue.map((card, idx) => {
                      const queuedMatch = lastQueuedCards.find(
                        (q) => q.itemType === card.itemType && q.prompt === card.prompt
                      );
                      const typeLabel =
                        card.itemType === 'radical'
                          ? t('kanji_pattern.srs_card_radical')
                          : card.itemType === 'phonetic_family'
                          ? t('kanji_pattern.srs_card_phonetic')
                          : t('kanji_pattern.srs_card_word');
                      return (
                        <div
                          key={`${card.itemType}-${idx}`}
                          className="p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#C23B2B]">
                              {typeLabel}
                            </span>
                            <div className="font-jp text-base font-bold text-stone-900 dark:text-stone-100 leading-[2.1]">
                              {renderFurigana(card.prompt)}
                            </div>
                            <p className="text-xs text-stone-600 dark:text-stone-400 truncate">
                              {card.backContent.reading} — {card.backContent.englishMeaning}
                            </p>
                          </div>
                          {queuedMatch && (
                            <span className="shrink-0 px-2 py-1 text-[11px] font-mono font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                              {queuedMatch.staggerOffsetHours > 0
                                ? t('kanji_pattern.srs_stagger_hours', {
                                    hours: queuedMatch.staggerOffsetHours
                                  })
                                : t('kanji_pattern.srs_stagger_immediate')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {t('kanji_pattern.srs_fuzz_note')}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={savingSrs}
                      data-testid="commit-pattern-fsrs-btn"
                      onClick={handleLockIntoFsrs}
                      className="min-h-[48px] px-4 py-2.5 bg-[#C23B2B] hover:bg-[#A83224] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      <span>{t('kanji_pattern.srs_commit_btn')}</span>
                    </button>

                    {lastQueuedCards.length > 0 && (
                      <button
                        type="button"
                        onClick={handleNextSpecimen}
                        className="min-h-[48px] px-4 py-2.5 border border-stone-900 dark:border-stone-200 text-stone-900 dark:text-stone-100 text-xs font-bold flex items-center gap-1.5"
                      >
                        <span>{t('kanji_pattern.srs_next_specimen')}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT RAIL (Desktop) / COLLAPSIBLE LEDGER (Mobile): SOUND-FAMILY RESONANCE OR RIKUSHO/LEGO LEDGER */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div className="bg-[#FAF7F2] dark:bg-sumi-900 border border-stone-300 dark:border-sumi-750 p-4 space-y-3">
              {/* Collapsible Header for Mobile Ergonomics */}
              <button
                type="button"
                onClick={() => setLedgerExpandedMobile((prev) => !prev)}
                className="w-full min-h-[48px] flex items-center justify-between gap-2 border-b border-stone-300 dark:border-sumi-800 pb-2 text-left"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#C23B2B] font-bold block">
                    漢和辞典 LEDGER
                  </span>
                  <h3 className="text-sm font-serif font-bold text-stone-900 dark:text-stone-100">
                    {activeMeta.rikusho === 'KEISEI' && activeFamily
                      ? t('kanji_pattern.ledger_family_title')
                      : activeChain
                      ? t('kanji_pattern.ledger_chain_title')
                      : t(rikushoTranslationKey(activeMeta.rikusho))}
                  </h3>
                </div>
                <span className="lg:hidden text-stone-500">
                  {ledgerExpandedMobile ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              <div className={`${ledgerExpandedMobile ? 'block' : 'hidden lg:block'} space-y-3`}>
                {/* CASE A: KEISEI-MOJI SOUND FAMILY LEDGER */}
                {activeMeta.rikusho === 'KEISEI' && activeFamily ? (
                  <div className="space-y-3" data-testid="sound-family-ledger">
                    {/* Family Switcher Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-1">
                      {CATALOG.phoneticFamilies.map((fam) => {
                        const active = fam.id === activeFamily.id;
                        return (
                          <button
                            key={fam.id}
                            type="button"
                            onClick={() => {
                              setSelectedFamilyId(fam.id);
                              const firstUnlocked =
                                fam.members.find((m) => !isHigherTier(m.jlptLevel, activeLevel)) ||
                                fam.members[0];
                              if (firstUnlocked) {
                                if (isHigherTier(firstUnlocked.jlptLevel, activeLevel)) {
                                  setShowFamilyPreviews(true);
                                }
                                selectSpecimen(firstUnlocked.character);
                              }
                            }}
                            className={`shrink-0 min-h-[48px] px-2.5 py-1 border font-jp text-xs font-bold flex items-center gap-1 ${
                              active
                                ? 'border-[#C23B2B] bg-[#C23B2B] text-white'
                                : 'border-stone-300 dark:border-sumi-700 bg-white dark:bg-sumi-850 text-stone-800 dark:text-stone-200'
                            }`}
                          >
                            <span className="text-base">{fam.phoneticGlyph}</span>
                            <span>{fam.canonicalOnYomi}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Sound Key Header */}
                    <div className="p-3 bg-white dark:bg-sumi-950 border border-stone-300 dark:border-sumi-800 flex items-center gap-3">
                      <div className="w-12 h-12 bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-stone-900 font-serif font-jp text-2xl font-bold flex items-center justify-center shrink-0">
                        {activeFamily.phoneticGlyph}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                          {t('kanji_pattern.sound_key_header')}: {activeFamily.phoneticGlyph} •{' '}
                          <span className="font-jp text-[#C23B2B]">{activeFamily.canonicalOnYomi}</span>
                        </div>
                        <p className="text-[11px] text-stone-600 dark:text-stone-400">
                          {isId ? activeFamily.coreMeaningId : activeFamily.coreMeaningEn}
                        </p>
                      </div>
                    </div>

                    {/* Resonance Family Rows */}
                    <div className="divide-y divide-stone-200 dark:divide-sumi-800 border border-stone-300 dark:border-sumi-800 bg-white dark:bg-sumi-950">
                      {activeFamily.members.map((member) => {
                        const isSel = member.character === activeMeta.character;
                        const sem = componentMap.get(member.semanticComponentId);
                        const lockedPreview =
                          isHigherTier(member.jlptLevel, activeLevel) && !showFamilyPreviews;
                        const rel = reliabilityMeta(member.reliability);
                        const anchor = member.anchorWords[0];

                        return (
                          <button
                            key={member.character}
                            type="button"
                            disabled={lockedPreview}
                            data-testid={`family-row-${member.character}`}
                            onClick={() => selectSpecimen(member.character)}
                            className={`w-full min-h-[56px] p-3 text-left flex items-center justify-between gap-2 transition-colors ${
                              isSel
                                ? 'bg-[#C23B2B]/10 border-l-4 border-l-[#C23B2B]'
                                : lockedPreview
                                ? 'opacity-55 cursor-not-allowed bg-stone-100/60 dark:bg-sumi-900/60'
                                : 'hover:bg-washi-100 dark:hover:bg-sumi-900'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="font-serif font-jp text-2xl font-bold text-stone-900 dark:text-stone-100 w-8 text-center shrink-0">
                                {member.character}
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                  <span className="font-jp font-bold text-[#C23B2B]">
                                    {sem?.glyph}
                                  </span>
                                  <span className="text-stone-500">+</span>
                                  <span className="font-jp font-bold text-stone-800 dark:text-stone-200">
                                    {activeFamily.phoneticGlyph}
                                  </span>
                                  <span className="font-jp font-semibold text-stone-700 dark:text-stone-300">
                                    [{member.expectedOnYomi.join('/')}]
                                  </span>
                                </div>
                                {anchor && (
                                  <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate font-jp leading-[1.8]">
                                    {renderFurigana(buildAnnotatedWord(anchor.word, anchor.reading))}{' '}
                                    · {isId ? anchor.meaningId : anchor.meaningEn}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className={`px-1.5 py-0.5 text-[10px] font-bold border ${rel.badgeClass}`}>
                                {t(rel.key)}
                              </span>
                              {lockedPreview ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-700 dark:text-amber-300">
                                  <Lock className="w-3 h-3" />
                                  {t('kanji_pattern.preview_badge', { level: member.jlptLevel })}
                                </span>
                              ) : (
                                <span className="text-[10px] font-mono text-stone-500">
                                  {member.jlptLevel}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : activeChain ? (
                  /* CASE B: KAII / SHOKEI VISUAL LEGO CHAIN (NO FAKE SOUND FAMILY) */
                  <div className="space-y-3" data-testid="lego-chain-ledger">
                    <div className="p-3 bg-white dark:bg-sumi-950 border border-stone-300 dark:border-sumi-800 space-y-1.5">
                      <div className="font-serif font-jp text-lg font-bold text-stone-900 dark:text-stone-100">
                        {activeChain.equationLabel}
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                        {isId ? activeChain.mnemonicId : activeChain.mnemonicEn}
                      </p>
                    </div>

                    <div className="space-y-2">
                      {activeChain.steps.map((step) => {
                        const isSel = step.character === activeMeta.character;
                        const isPreview =
                          step.isStructuralPreview || isHigherTier(step.jlptLevel, activeLevel);
                        return (
                          <button
                            key={step.character}
                            type="button"
                            data-testid={`chain-step-${step.character}`}
                            onClick={() => selectSpecimen(step.character)}
                            className={`w-full min-h-[56px] p-3 border text-left flex items-center justify-between gap-2 transition-colors ${
                              isSel
                                ? 'border-[#C23B2B] bg-[#C23B2B]/10'
                                : 'border-stone-300 dark:border-sumi-800 bg-white dark:bg-sumi-950 hover:border-[#C23B2B]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="font-serif font-jp text-2xl font-bold text-stone-900 dark:text-stone-100">
                                {step.character}
                              </span>
                              <span className="text-xs text-stone-700 dark:text-stone-300">
                                {isId ? step.glossId : step.glossEn}
                              </span>
                            </div>
                            <span
                              className={`shrink-0 px-2 py-0.5 text-[10px] font-bold border ${
                                isPreview
                                  ? 'border-amber-500/40 bg-amber-500/12 text-amber-800 dark:text-amber-300'
                                  : 'border-stone-300 dark:border-sumi-700 text-stone-600 dark:text-stone-300'
                              }`}
                            >
                              {isPreview
                                ? t('kanji_pattern.preview_badge', { level: step.jlptLevel })
                                : `JLPT ${step.jlptLevel}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : activeMeta.rikusho === 'OTHER' ? (
                  /* CASE C: JUKUJIKUN / R5 WHOLE-WORD EXCEPTION SEAL */
                  <div
                    className="p-4 border-2 border-[#C23B2B] bg-white dark:bg-sumi-950 space-y-2.5"
                    data-testid="jukujikun-ledger"
                  >
                    <div className="inline-block px-2.5 py-1 bg-[#C23B2B] text-white text-xs font-bold">
                      {t('kanji_pattern.rule_exception')}
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {t('kanji_pattern.ledger_jukujikun_note')}
                    </p>
                    <div className="divide-y divide-stone-200 dark:divide-sumi-800 pt-1">
                      {CATALOG.kanjiMeta
                        .filter((k) => k.rikusho === 'OTHER')
                        .map((ex) => (
                          <button
                            key={ex.character}
                            type="button"
                            onClick={() => selectSpecimen(ex.character)}
                            className={`w-full min-h-[48px] py-2 px-2 text-left flex items-center justify-between text-xs ${
                              ex.character === activeMeta.character
                                ? 'bg-[#C23B2B]/10 font-bold text-[#C23B2B]'
                                : 'text-stone-800 dark:text-stone-200 hover:bg-washi-100 dark:hover:bg-sumi-900'
                            }`}
                          >
                            <span className="font-jp text-base leading-[2.1]">
                              {renderFurigana(
                                buildAnnotatedWord(
                                  ex.character,
                                  ex.readingDecoders[0]?.reading || ''
                                )
                              )}
                            </span>
                            <span className="font-mono text-[11px]">{ex.jlptLevel}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                ) : (
                  /* CASE D: SHOKEI-MOJI PICTOGRAPH (EXPLICITLY NO FAKE SOUND FAMILY) */
                  <div
                    className="p-4 border border-stone-300 dark:border-sumi-750 bg-white dark:bg-sumi-950 space-y-2"
                    data-testid="shokei-ledger"
                  >
                    <div className="text-xs font-bold text-[#C23B2B]">
                      {t(rikushoTranslationKey(activeMeta.rikusho))}
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {t('kanji_pattern.ledger_shokei_note')}
                    </p>
                    <div className="pt-2 space-y-1.5 border-t border-stone-200 dark:border-sumi-800">
                      {activeMeta.readingDecoders.map((dec, idx) => (
                        <div
                          key={idx}
                          className="text-xs flex items-center justify-between gap-2"
                        >
                          <span className="font-jp font-bold text-stone-900 dark:text-stone-100 leading-[2.1]">
                            {renderFurigana(buildAnnotatedWord(dec.surfaceWord, dec.reading))}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] border border-stone-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-900 text-stone-700 dark:text-stone-300">
                            {t(ruleTranslationKey(dec.rule))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Phase 3 Reference: 5-Rule Reading Decoder Table */}
                {activePhase === 3 && (
                  <div className="border-t border-stone-300 dark:border-sumi-800 pt-3 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                      {t('kanji_pattern.phase3_rules_heading')}
                    </h4>
                    <div className="space-y-1.5">
                      {CATALOG.readingRules.map((rule) => (
                        <div
                          key={rule.code}
                          className="p-2 border border-stone-200 dark:border-sumi-800 bg-white dark:bg-sumi-950 text-xs space-y-0.5"
                        >
                          <div className="font-bold text-stone-900 dark:text-stone-100">
                            <span className="font-mono text-[#C23B2B] mr-1">{rule.shortCode}</span>
                            {isId ? rule.titleId : rule.titleEn}
                          </div>
                          <div className="text-[11px] text-stone-600 dark:text-stone-400">
                            {isId ? rule.triggerPatternId : rule.triggerPatternEn}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
