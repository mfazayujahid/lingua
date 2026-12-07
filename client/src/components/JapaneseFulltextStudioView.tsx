import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  JapaneseWritingScenario,
  JapaneseFulltextScenarioCompletion,
  JapanesePhraseHint,
  LevelCode,
  ModeBCompositionResult,
  StrokePoint
} from '../../../shared/types';
import { getScenariosForTrack } from '../data/japaneseFulltextScenarios';
import {
  ResolvedCharacterStrokes,
  resolveTextSequence
} from '../lib/japaneseVectorResolver';
import {
  resampleStroke,
  sampleSvgPathPoints,
  validateDrawnStroke,
  ValidationOutcome
} from '../lib/strokeValidator';
import { evaluateJapaneseComposition } from '../lib/japaneseFulltextEvaluator';
import {
  fetchJapaneseFulltextAttempts,
  submitJapaneseFulltextAttempt
} from '../api';
import {
  playStrokeSuccessSound,
  playStrokeErrorSound,
  playCharacterCompleteSound
} from '../lib/sound';
import { useLanguage } from '../context/LanguageContext';
import { useFurigana } from '../context/FuriganaContext';
import { useTheme } from '../context/ThemeContext';
import { stripFurigana } from '../../../shared/furigana';
import {
  alignPhraseWithReading,
  buildModelTextCellGlossMap,
  annotateTextWithScenarioGloss
} from '../lib/japaneseRubyAlignment';
import {
  PenTool,
  MessageSquare,
  BookOpen,
  Eye,
  EyeOff,
  Hash,
  Play,
  Square,
  RotateCcw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  Grid,
  Sparkles,
  FileText,
  X,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Undo2
} from 'lucide-react';

interface JapaneseFulltextStudioViewProps {
  activeTrack: LevelCode;
}

type StudioMode = 'mode_a' | 'mode_b';
type GridType = 'rice' | 'cross' | 'blank';
type EpistolaryField = 'opening' | 'body' | 'closing';

interface CellRuntimeState {
  index: number;
  resolved: ResolvedCharacterStrokes;
  status: 'pending' | 'active' | 'completed' | 'auto_filled';
  score: number;
  violations: number;
  drawnPaths: StrokePoint[][];
}

const KANJI_EXTRACT_REGEX = /[\u4e00-\u9faf\u3400-\u4dbf]/g;

export const JapaneseFulltextStudioView: React.FC<JapaneseFulltextStudioViewProps> = ({
  activeTrack
}) => {
  const { t, language } = useLanguage();
  const { furiganaEnabled, renderFurigana } = useFurigana();
  const { theme } = useTheme();
  const isId = language === 'id';

  // Strictly level-locked scenarios (zero cross-level fallback)
  const levelScenarios = useMemo(() => getScenariosForTrack(activeTrack), [activeTrack]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    () => levelScenarios[0]?.id || 'jp_w_n5_chat_casual'
  );
  const [studioMode, setStudioMode] = useState<StudioMode>('mode_a');
  const [completionMap, setCompletionMap] = useState<Record<string, JapaneseFulltextScenarioCompletion>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Keep selected scenario locked to current JLPT level when track changes
  useEffect(() => {
    if (!levelScenarios.some(s => s.id === selectedScenarioId)) {
      setSelectedScenarioId(levelScenarios[0]?.id || 'jp_w_n5_chat_casual');
    }
  }, [activeTrack, levelScenarios, selectedScenarioId]);

  const scenario: JapaneseWritingScenario = useMemo(
    () => levelScenarios.find(s => s.id === selectedScenarioId) || levelScenarios[0],
    [levelScenarios, selectedScenarioId]
  );

  // Per-cell contextual readings derived directly from scenario wordGloss + phraseBank
  const cellGlossMap = useMemo(
    () => buildModelTextCellGlossMap(scenario.modelText, scenario.wordGloss, scenario.phraseBank),
    [scenario]
  );

  // Load persisted attempts (SQLite + localStorage fallback)
  useEffect(() => {
    let active = true;
    fetchJapaneseFulltextAttempts()
      .then(res => {
        if (active && res.completionByScenario) {
          setCompletionMap(res.completionByScenario);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [activeTrack]);

  // =========================================================================
  // MODE A STATE: Multi-Character Guided Handwriting
  // =========================================================================
  const [loadingVectors, setLoadingVectors] = useState<boolean>(true);
  const [cells, setCells] = useState<CellRuntimeState[]>([]);
  const [activeCellIdx, setActiveCellIdx] = useState<number>(0);
  const [currentStrokeIdx, setCurrentStrokeIdx] = useState<number>(1);
  const [acceptedStrokes, setAcceptedStrokes] = useState<number[]>([]);
  const [userDrawnStrokes, setUserDrawnStrokes] = useState<Record<number, StrokePoint[]>>({});
  const [strokeScores, setStrokeScores] = useState<number[]>([]);
  const [cellViolations, setCellViolations] = useState<number>(0);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [strokeFeedback, setStrokeFeedback] = useState<ValidationOutcome | null>(null);
  const [autoFillBadgeChar, setAutoFillBadgeChar] = useState<string | null>(null);
  const [sequenceCompleted, setSequenceCompleted] = useState<boolean>(false);
  const [sequenceAccuracy, setSequenceAccuracy] = useState<number>(0);

  // Mode A study toggles (owner decision: manualChoonpu defaults to false => auto-fill 'ー')
  const [gridType, setGridType] = useState<GridType>('rice');
  const [showGhost, setShowGhost] = useState<boolean>(true);
  const [showNumbers, setShowNumbers] = useState<boolean>(true);
  const [showRomaji, setShowRomaji] = useState<boolean>(true);
  const [showWordGloss, setShowWordGloss] = useState<boolean>(false);
  const [manualChoonpu, setManualChoonpu] = useState<boolean>(false);
  const [showGenkoyoshiSheet, setShowGenkoyoshiSheet] = useState<boolean>(false);

  // Full-Sentence TTS state
  const [ttsSpeed, setTtsSpeed] = useState<0.8 | 1.0>(1.0);
  const [ttsPlaying, setTtsPlaying] = useState<boolean>(false);
  const [ttsActiveCharIdx, setTtsActiveCharIdx] = useState<number>(-1);
  const [ttsFallbackUsed, setTtsFallbackUsed] = useState<boolean>(false);

  // Mode A Refs
  const cellsRef = useRef<CellRuntimeState[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentPathRef = useRef<StrokePoint[]>([]);
  const stripCellRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const isAnimatingRef = useRef<boolean>(false);
  const animFrameRef = useRef<number | null>(null);
  const animTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoFillTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ttsTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // =========================================================================
  // MODE B STATE: Real-World Chat & Letter Composition
  // =========================================================================
  const [singleReply, setSingleReply] = useState<string>('');
  const [openingText, setOpeningText] = useState<string>('');
  const [bodyText, setBodyText] = useState<string>('');
  const [closingText, setClosingText] = useState<string>('');
  const [activeEpistolaryField, setActiveEpistolaryField] = useState<EpistolaryField>('opening');
  const [showIncomingTranslation, setShowIncomingTranslation] = useState<boolean>(false);
  const [showModelReply, setShowModelReply] = useState<boolean>(false);
  const [modeBResult, setModeBResult] = useState<ModeBCompositionResult | null>(null);

  const singleInputRef = useRef<HTMLTextAreaElement | null>(null);
  const openingInputRef = useRef<HTMLTextAreaElement | null>(null);
  const bodyInputRef = useRef<HTMLTextAreaElement | null>(null);
  const closingInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Cleanup animations & timers
  const stopDemoAnimation = useCallback(() => {
    isAnimatingRef.current = false;
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (animTimeoutRef.current !== null) {
      clearTimeout(animTimeoutRef.current);
      animTimeoutRef.current = null;
    }
  }, []);

  const stopTtsPlayback = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    if (ttsTimerRef.current !== null) {
      clearInterval(ttsTimerRef.current);
      ttsTimerRef.current = null;
    }
    setTtsPlaying(false);
    setTtsActiveCharIdx(-1);
  }, []);

  useEffect(() => {
    return () => {
      stopDemoAnimation();
      stopTtsPlayback();
      if (autoFillTimerRef.current) clearTimeout(autoFillTimerRef.current);
    };
  }, [stopDemoAnimation, stopTtsPlayback]);

  // Reset Mode B composer state when scenario changes
  useEffect(() => {
    setSingleReply('');
    setOpeningText('');
    setBodyText('');
    setClosingText('');
    setActiveEpistolaryField('opening');
    setModeBResult(null);
    setShowModelReply(false);
    setShowIncomingTranslation(false);
    setSavedNotice(null);
  }, [scenario.id]);

  // Initialize Mode A character cells whenever scenario or manualChoonpu changes
  const initializeModeASequence = useCallback(async () => {
    stopDemoAnimation();
    stopTtsPlayback();
    if (autoFillTimerRef.current) {
      clearTimeout(autoFillTimerRef.current);
      autoFillTimerRef.current = null;
    }
    setLoadingVectors(true);
    setSequenceCompleted(false);
    setSequenceAccuracy(0);
    setStrokeFeedback(null);
    setAutoFillBadgeChar(null);
    setCurrentStrokeIdx(1);
    setAcceptedStrokes([]);
    setUserDrawnStrokes({});
    setStrokeScores([]);
    setCellViolations(0);
    setTtsFallbackUsed(false);

    try {
      const resolvedList = await resolveTextSequence(scenario.modelText, { manualChoonpu });
      const initialCells: CellRuntimeState[] = resolvedList.map((resolved, index) => ({
        index,
        resolved,
        status: index === 0 ? 'active' : 'pending',
        score: 0,
        violations: 0,
        drawnPaths: []
      }));
      cellsRef.current = initialCells;
      setCells(initialCells);
      setActiveCellIdx(0);
    } catch (err) {
      console.error('Failed to resolve Japanese fulltext stroke sequence', err);
    } finally {
      setLoadingVectors(false);
    }
  }, [scenario.modelText, manualChoonpu, stopDemoAnimation, stopTtsPlayback]);

  useEffect(() => {
    initializeModeASequence();
  }, [initializeModeASequence]);

  const activeCell = cells[activeCellIdx] || null;
  const activeStrokes =
    activeCell && activeCell.resolved.kind === 'writable' ? activeCell.resolved.strokes : [];

  // Auto-center active cell inside the single-row snap-scrolling strip
  useEffect(() => {
    const el = stripCellRefs.current[activeCellIdx];
    if (el && typeof el.scrollIntoView === 'function') {
      try {
        el.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
      } catch {}
    }
  }, [activeCellIdx]);

  // Finalize Mode A sequence completion (Hanko seal + save attempt + FSRS Kanji sync)
  const finalizeModeASequence = useCallback(
    async (finalCells: CellRuntimeState[]) => {
      const sourceCells = finalCells.length > 0 ? finalCells : cellsRef.current;
      if (sourceCells.length === 0) {
        console.error(
          '[JapaneseFulltextStudioView] finalizeModeASequence called with empty cells snapshot; aborting attempt submission.'
        );
        return;
      }

      const completedWritableCells = sourceCells.filter(
        c => c.resolved.kind === 'writable' && c.status === 'completed'
      );
      if (completedWritableCells.length === 0) {
        console.warn(
          '[JapaneseFulltextStudioView] finalizeModeASequence found 0 completed writable cells; using compositeScore=0 instead of fallback 100.'
        );
      }
      const avgScore =
        completedWritableCells.length > 0
          ? Math.round(
              completedWritableCells.reduce((acc, c) => acc + c.score, 0) /
                completedWritableCells.length
            )
          : 0;

      setSequenceAccuracy(avgScore);
      setSequenceCompleted(true);
      playCharacterCompleteSound();

      const uniqueKanji = Array.from(new Set(scenario.modelText.match(KANJI_EXTRACT_REGEX) || []));

      try {
        await submitJapaneseFulltextAttempt({
          scenarioId: scenario.id,
          jlptLevel: scenario.jlptLevel,
          mode: 'mode_a_handwriting',
          submittedText: scenario.modelText,
          compositeScore: avgScore,
          writableCharsCompleted: completedWritableCells.length,
          practicedKanji: uniqueKanji
        });
        const refreshed = await fetchJapaneseFulltextAttempts();
        setCompletionMap(refreshed.completionByScenario);
        setSavedNotice(t('jp_ft.saved_notice'));
      } catch (err) {
        console.warn('Could not sync Mode A attempt', err);
      }
    },
    [scenario.id, scenario.jlptLevel, scenario.modelText, t]
  );

  // Auto-fill punctuation / space / 'ー' (220ms stamp & advance)
  useEffect(() => {
    if (loadingVectors || sequenceCompleted || studioMode !== 'mode_a') return;
    const cell = cells[activeCellIdx];
    if (!cell || cell.resolved.kind !== 'auto_fill' || cell.status === 'auto_filled') return;

    setAutoFillBadgeChar(cell.resolved.char);
    const delay = cell.resolved.autoFillDelayMs || 220;

    autoFillTimerRef.current = setTimeout(() => {
      const nextIdx = activeCellIdx + 1;
      const currentCells = cellsRef.current.length > 0 ? cellsRef.current : cells;
      const updatedCellsSnapshot: CellRuntimeState[] = currentCells.map((c, idx) => {
        if (idx === activeCellIdx) {
          return { ...c, status: 'auto_filled' as const, score: 100 };
        }
        if (idx === nextIdx && c.status === 'pending') {
          return { ...c, status: 'active' as const };
        }
        return c;
      });

      cellsRef.current = updatedCellsSnapshot;
      setCells(updatedCellsSnapshot);

      if (nextIdx >= updatedCellsSnapshot.length) {
        setAutoFillBadgeChar(null);
        finalizeModeASequence(updatedCellsSnapshot);
      } else {
        setActiveCellIdx(nextIdx);
        setCurrentStrokeIdx(1);
        setAcceptedStrokes([]);
        setUserDrawnStrokes({});
        setStrokeScores([]);
        setCellViolations(0);
      }
    }, delay);

    return () => {
      if (autoFillTimerRef.current) {
        clearTimeout(autoFillTimerRef.current);
        autoFillTimerRef.current = null;
      }
    };
  }, [activeCellIdx, cells, loadingVectors, sequenceCompleted, studioMode, finalizeModeASequence]);

  // Redraw Mode A HTML5 canvas whenever accepted strokes or active cell changes
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 1000, 1000);

    acceptedStrokes.forEach(sIdx => {
      const pts = userDrawnStrokes[sIdx];
      const strokeDef = activeStrokes.find(s => s.strokeIndex === sIdx);

      ctx.save();
      ctx.strokeStyle = theme === 'dark' ? '#F6F5F0' : '#1E293B';
      ctx.lineWidth = 28;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (pts && pts.length > 1) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) / 2;
          const yc = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
      } else if (strokeDef) {
        try {
          const p = new Path2D(strokeDef.svgPath);
          ctx.stroke(p);
        } catch {}
      }
      ctx.restore();
    });
  }, [acceptedStrokes, userDrawnStrokes, activeStrokes, theme]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas, activeCellIdx]);

  // Pointer drawing handlers for Mode A 60 FPS canvas
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (sequenceCompleted || isAnimatingRef.current || !activeCell || activeCell.resolved.kind !== 'writable') {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}

    setIsDrawing(true);
    setStrokeFeedback(null);
    setAutoFillBadgeChar(null);

    const rect = canvas.getBoundingClientRect();
    const canonX = ((e.clientX - rect.left) / rect.width) * 1000;
    const canonY = ((e.clientY - rect.top) / rect.height) * 1000;
    currentPathRef.current = [{ x: canonX, y: canonY, t: Date.now() }];

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.strokeStyle = theme === 'dark' ? '#F6F5F0' : '#1E293B';
      ctx.lineWidth = 28;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(canonX, canonY);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.preventDefault();

    const rect = canvas.getBoundingClientRect();
    const canonX = ((e.clientX - rect.left) / rect.width) * 1000;
    const canonY = ((e.clientY - rect.top) / rect.height) * 1000;
    currentPathRef.current.push({ x: canonX, y: canonY, t: Date.now() });

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineTo(canonX, canonY);
      ctx.stroke();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !activeCell || activeCell.resolved.kind !== 'writable') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}
    setIsDrawing(false);

    const rawPoints = currentPathRef.current;
    if (rawPoints.length < 2) {
      redrawCanvas();
      return;
    }

    const resampled = resampleStroke(rawPoints, 64);
    let outcome = validateDrawnStroke(resampled, currentStrokeIdx, activeStrokes, language);

    // Closed-loop handakuten (゜) helper: start & end coincide near [820, 145], so start->end chord angle is arbitrary
    const expectedStroke = activeStrokes.find(s => s.strokeIndex === currentStrokeIdx);
    if (
      !outcome.isValid &&
      expectedStroke &&
      activeCell.resolved.hasHandakuten &&
      currentStrokeIdx === activeStrokes.length
    ) {
      const pStart = resampled[0];
      const pEnd = resampled[resampled.length - 1];
      let arcLen = 0;
      for (let i = 1; i < resampled.length; i++) {
        arcLen += Math.hypot(resampled[i].x - resampled[i - 1].x, resampled[i].y - resampled[i - 1].y);
      }
      const distStart = Math.hypot(pStart.x - expectedStroke.startPoint[0], pStart.y - expectedStroke.startPoint[1]);
      const distEnd = Math.hypot(pEnd.x - expectedStroke.endPoint[0], pEnd.y - expectedStroke.endPoint[1]);
      if (distStart <= 190 && distEnd <= 210 && arcLen >= 160) {
        outcome = {
          isValid: true,
          status: 'accepted',
          message: isId ? 'Goresan handakuten diterima!' : 'Handakuten circle accepted!',
          matchedStrokeIndex: currentStrokeIdx,
          geometryScore: 92
        };
      }
    }

    setStrokeFeedback(outcome);

    if (!outcome.isValid) {
      playStrokeErrorSound();
      setCellViolations(prev => prev + 1);
      setTimeout(() => {
        redrawCanvas();
      }, 320);
      return;
    }

    // Accepted stroke
    playStrokeSuccessSound();
    const nextUserStrokes: Record<number, StrokePoint[]> = {
      ...userDrawnStrokes,
      [currentStrokeIdx]: [...rawPoints]
    };
    const nextAccepted = [...acceptedStrokes, currentStrokeIdx];
    const nextStrokeScores = [...strokeScores, outcome.geometryScore];

    setUserDrawnStrokes(nextUserStrokes);
    setAcceptedStrokes(nextAccepted);
    setStrokeScores(nextStrokeScores);

    if (currentStrokeIdx >= activeStrokes.length) {
      // Character cell completed! Compute S_char and advance cursor
      const avgGeom = Math.round(
        nextStrokeScores.reduce((sum, s) => sum + s, 0) / nextStrokeScores.length
      );
      const charScore = Math.max(50, avgGeom - cellViolations * 6);
      const capturedPaths = nextAccepted.map(idx => nextUserStrokes[idx]).filter(Boolean);
      const nextIdx = activeCellIdx + 1;

      const currentCells = cellsRef.current.length > 0 ? cellsRef.current : cells;
      const updatedCellsSnapshot: CellRuntimeState[] = currentCells.map((c, idx) => {
        if (idx === activeCellIdx) {
          return {
            ...c,
            status: 'completed' as const,
            score: charScore,
            violations: cellViolations,
            drawnPaths: capturedPaths
          };
        }
        if (idx === nextIdx && c.status === 'pending') {
          return { ...c, status: 'active' as const };
        }
        return c;
      });

      cellsRef.current = updatedCellsSnapshot;
      setCells(updatedCellsSnapshot);

      playCharacterCompleteSound();

      setTimeout(() => {
        setStrokeFeedback(null);
        setCurrentStrokeIdx(1);
        setAcceptedStrokes([]);
        setUserDrawnStrokes({});
        setStrokeScores([]);
        setCellViolations(0);

        if (nextIdx >= updatedCellsSnapshot.length) {
          finalizeModeASequence(updatedCellsSnapshot);
        } else {
          setActiveCellIdx(nextIdx);
        }
      }, 240);
    } else {
      setCurrentStrokeIdx(prev => prev + 1);
    }
  };

  // Mode A: No-skip 180ms dwell stroke-by-stroke demonstration playback
  const handleRunDemo = () => {
    if (!activeCell || activeCell.resolved.kind !== 'writable' || activeStrokes.length === 0) return;
    stopDemoAnimation();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    isAnimatingRef.current = true;
    const strokesToPlay = activeStrokes;
    let strokeIdx = 0;

    const drawCompletedPrefix = (count: number) => {
      ctx.clearRect(0, 0, 1000, 1000);
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.strokeStyle = theme === 'dark' ? '#CBD5E1' : '#334155';
        ctx.lineWidth = 26;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        try {
          ctx.stroke(new Path2D(strokesToPlay[i].svgPath));
        } catch {}
        ctx.restore();
      }
    };

    const playNextStroke = () => {
      if (!isAnimatingRef.current) return;
      if (strokeIdx >= strokesToPlay.length) {
        animTimeoutRef.current = setTimeout(() => {
          isAnimatingRef.current = false;
          redrawCanvas();
        }, 420);
        return;
      }

      const stroke = strokesToPlay[strokeIdx];
      const pts = sampleSvgPathPoints(stroke.svgPath, 36);
      const durationMs = 460;
      const startTime = performance.now();

      const step = (now: number) => {
        if (!isAnimatingRef.current) return;
        const progress = Math.min(1, (now - startTime) / durationMs);
        drawCompletedPrefix(strokeIdx);

        const maxPt = Math.max(1, Math.floor(progress * (pts.length - 1)));
        ctx.save();
        ctx.strokeStyle = '#C83C23';
        ctx.lineWidth = 30;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i <= maxPt; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();

        // Moving tip bead
        const tip = pts[maxPt];
        ctx.fillStyle = '#C83C23';
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (progress < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          strokeIdx += 1;
          // 180ms pedagogical dwell between strokes
          animTimeoutRef.current = setTimeout(playNextStroke, 180);
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    };

    playNextStroke();
  };

  const handleUndoStroke = () => {
    stopDemoAnimation();
    if (acceptedStrokes.length === 0) return;
    const lastIdx = acceptedStrokes[acceptedStrokes.length - 1];
    setAcceptedStrokes(prev => prev.slice(0, -1));
    setStrokeScores(prev => prev.slice(0, -1));
    setUserDrawnStrokes(prev => {
      const next = { ...prev };
      delete next[lastIdx];
      return next;
    });
    setCurrentStrokeIdx(lastIdx);
    setStrokeFeedback(null);
  };

  const handleClearCell = () => {
    stopDemoAnimation();
    setAcceptedStrokes([]);
    setUserDrawnStrokes({});
    setStrokeScores([]);
    setCurrentStrokeIdx(1);
    setStrokeFeedback(null);
  };

  const handleJumpToCell = (idx: number) => {
    const target = cells[idx];
    if (!target || target.resolved.kind === 'auto_fill') return;
    stopDemoAnimation();
    setSequenceCompleted(false);
    setActiveCellIdx(idx);
    setCurrentStrokeIdx(1);
    setAcceptedStrokes([]);
    setUserDrawnStrokes({});
    setStrokeScores([]);
    setCellViolations(0);
    setStrokeFeedback(null);
    const currentCells = cellsRef.current.length > 0 ? cellsRef.current : cells;
    const updatedCellsSnapshot: CellRuntimeState[] = currentCells.map((c, i) => {
      if (i === idx) {
        return c.status === 'pending' ? { ...c, status: 'active' as const } : c;
      }
      return c.status === 'active' ? { ...c, status: 'pending' as const } : c;
    });
    cellsRef.current = updatedCellsSnapshot;
    setCells(updatedCellsSnapshot);
  };

  // Full-Sentence ja-JP TTS Playback with synchronized visual highlight fallback
  const handlePlayFullSentenceTts = () => {
    if (ttsPlaying) {
      stopTtsPlayback();
      return;
    }

    const text = stripFurigana(scenario.modelText);
    const totalChars = Array.from(text).length;
    setTtsPlaying(true);
    setTtsActiveCharIdx(0);
    setTtsFallbackUsed(false);

    const startVisualTracker = (msPerChar: number) => {
      let cursor = 0;
      setTtsActiveCharIdx(0);
      ttsTimerRef.current = setInterval(() => {
        cursor += 1;
        if (cursor >= totalChars) {
          stopTtsPlayback();
        } else {
          setTtsActiveCharIdx(cursor);
        }
      }, msPerChar);
    };

    const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
    if (hasSpeech) {
      try {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices();
        const jaVoice = voices.find(v => v.lang.toLowerCase().startsWith('ja'));

        if (jaVoice || voices.length === 0) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'ja-JP';
          utterance.rate = ttsSpeed;
          if (jaVoice) utterance.voice = jaVoice;

          let boundaryFired = false;
          utterance.onboundary = ev => {
            boundaryFired = true;
            if (typeof ev.charIndex === 'number') {
              setTtsActiveCharIdx(Math.min(totalChars - 1, ev.charIndex));
            }
          };
          utterance.onend = () => {
            stopTtsPlayback();
          };
          utterance.onerror = () => {
            setTtsFallbackUsed(true);
            playCharacterCompleteSound();
            startVisualTracker(ttsSpeed === 0.8 ? 190 : 140);
          };

          window.speechSynthesis.speak(utterance);

          // Backup smooth highlight ticker if browser does not emit onboundary for ja-JP
          const msPerChar = ttsSpeed === 0.8 ? 200 : 145;
          let fallbackCursor = 0;
          ttsTimerRef.current = setInterval(() => {
            if (boundaryFired) return;
            fallbackCursor += 1;
            if (fallbackCursor < totalChars) {
              setTtsActiveCharIdx(fallbackCursor);
            }
          }, msPerChar);
          return;
        }
      } catch {}
    }

    // Graceful visual-highlight fallback when browser lacks ja-JP voice
    setTtsFallbackUsed(true);
    playCharacterCompleteSound();
    startVisualTracker(ttsSpeed === 0.8 ? 190 : 140);
  };

  // =========================================================================
  // MODE B HANDLERS
  // =========================================================================
  const composedText = useMemo(() => {
    if (scenario.requiresEpistolaryStructure) {
      return [openingText.trim(), bodyText.trim(), closingText.trim()]
        .filter(Boolean)
        .join('\n');
    }
    return singleReply;
  }, [scenario.requiresEpistolaryStructure, openingText, bodyText, closingText, singleReply]);

  const liveCharCount = useMemo(
    () => composedText.replace(/[\s\u3000]+/g, '').length,
    [composedText]
  );

  const insertPhraseAtCursor = (phrase: JapanesePhraseHint) => {
    const snippet = phrase.japanese;

    if (!scenario.requiresEpistolaryStructure) {
      const el = singleInputRef.current;
      if (el) {
        const start = el.selectionStart ?? singleReply.length;
        const end = el.selectionEnd ?? singleReply.length;
        const nextVal = singleReply.slice(0, start) + snippet + singleReply.slice(end);
        setSingleReply(nextVal);
        requestAnimationFrame(() => {
          el.focus();
          const pos = start + snippet.length;
          el.setSelectionRange(pos, pos);
        });
      } else {
        setSingleReply(prev => prev + snippet);
      }
      return;
    }

    // Determine target field for structured email / formal letter
    let targetField: EpistolaryField = activeEpistolaryField;
    // Smart default if current field wasn't explicitly changed yet
    if (phrase.category === 'opening' && openingText.trim().length === 0) {
      targetField = 'opening';
    } else if (phrase.category === 'closing' && closingText.trim().length === 0) {
      targetField = 'closing';
    }

    const fieldMap: Record<
      EpistolaryField,
      {
        val: string;
        setter: React.Dispatch<React.SetStateAction<string>>;
        ref: React.RefObject<HTMLTextAreaElement | null>;
      }
    > = {
      opening: { val: openingText, setter: setOpeningText, ref: openingInputRef },
      body: { val: bodyText, setter: setBodyText, ref: bodyInputRef },
      closing: { val: closingText, setter: setClosingText, ref: closingInputRef }
    };

    const target = fieldMap[targetField];
    const el = target.ref.current;
    if (el) {
      const start = el.selectionStart ?? target.val.length;
      const end = el.selectionEnd ?? target.val.length;
      const nextVal = target.val.slice(0, start) + snippet + target.val.slice(end);
      target.setter(nextVal);
      setActiveEpistolaryField(targetField);
      requestAnimationFrame(() => {
        el.focus();
        const pos = start + snippet.length;
        el.setSelectionRange(pos, pos);
      });
    } else {
      target.setter(prev => prev + snippet);
    }
  };

  const handleEvaluateModeB = async () => {
    if (liveCharCount === 0) return;
    const result = evaluateJapaneseComposition(scenario, composedText);
    setModeBResult(result);

    try {
      await submitJapaneseFulltextAttempt({
        scenarioId: scenario.id,
        jlptLevel: scenario.jlptLevel,
        mode: 'mode_b_composition',
        submittedText: composedText,
        compositeScore: result.totalScore,
        registerScore: result.breakdown.registerScore,
        keyPointsMatched: result.matchedKeyPointIds.length,
        keyPointsTotal: scenario.keyPoints.length
      });
      const refreshed = await fetchJapaneseFulltextAttempts();
      setCompletionMap(refreshed.completionByScenario);
      setSavedNotice(t('jp_ft.saved_notice'));
    } catch (err) {
      console.warn('Could not sync Mode B attempt', err);
    }
  };

  const handleHandoffModelToModeA = () => {
    setStudioMode('mode_a');
    initializeModeASequence();
  };

  // =========================================================================
  // LOCALIZED FORMAT & REGISTER HELPERS
  // =========================================================================
  const formatLabel = (fmt: JapaneseWritingScenario['format']) => {
    switch (fmt) {
      case 'chat_casual':
        return t('jp_ft.format_chat_casual');
      case 'diary_nikki':
        return t('jp_ft.format_diary_nikki');
      case 'chat_polite':
        return t('jp_ft.format_chat_polite');
      case 'email_semiformal':
        return t('jp_ft.format_email_semiformal');
      case 'letter_formal':
        return t('jp_ft.format_letter_formal');
    }
  };

  const registerLabel = (reg: JapaneseWritingScenario['targetRegister']) => {
    switch (reg) {
      case 'CASUAL':
        return t('jp_ft.register_casual');
      case 'POLITE':
        return t('jp_ft.register_polite');
      case 'FORMAL_KEIGO':
        return t('jp_ft.register_keigo');
    }
  };

  const registerToneClass = (reg: JapaneseWritingScenario['targetRegister']) => {
    switch (reg) {
      case 'CASUAL':
        return 'bg-emerald-900/10 dark:bg-emerald-400/10 text-emerald-800 dark:text-emerald-300 border-emerald-700/25';
      case 'POLITE':
        return 'bg-indigoMuted-500/10 text-indigoMuted-600 dark:text-sky-300 border-indigoMuted-500/25';
      case 'FORMAL_KEIGO':
        return 'bg-vermilion-500/10 text-vermilion-700 dark:text-vermilion-400 border-vermilion-500/30';
    }
  };

  const categoryLabel = (cat: JapanesePhraseHint['category']) => {
    switch (cat) {
      case 'opening':
        return t('jp_ft.cat_opening');
      case 'core':
        return t('jp_ft.cat_core');
      case 'connector':
        return t('jp_ft.cat_connector');
      case 'closing':
        return t('jp_ft.cat_closing');
    }
  };

  const isChatFormat = scenario.format === 'chat_casual' || scenario.format === 'chat_polite';
  const writableTotal = useMemo(
    () => cells.filter(c => c.resolved.kind === 'writable').length,
    [cells]
  );
  const writableDone = useMemo(
    () => cells.filter(c => c.resolved.kind === 'writable' && c.status === 'completed').length,
    [cells]
  );

  // Convert captured StrokePoint[] to compact SVG path string for strip cell thumbnails
  const pointsToMiniPath = (pts: StrokePoint[]): string => {
    if (!pts || pts.length < 2) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${Math.round(p.x)},${Math.round(p.y)}`).join(' ');
  };

  return (
    <div
      className="w-full max-w-5xl mx-auto space-y-5 pb-24 overflow-x-clip"
      data-testid="jp-fulltext-studio"
    >
      {/* =================================================================
          HEADER STRIP & LEVEL-LOCKED SCENARIO SELECTOR
      ================================================================= */}
      <section className="border-b border-washi-300 dark:border-sumi-800 pb-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold tracking-wider uppercase border border-vermilion-500/40 text-vermilion-700 dark:text-vermilion-400 bg-vermilion-500/5">
                JLPT {scenario.jlptLevel}
              </span>
              <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
                {formatLabel(scenario.format)}
              </span>
              <span
                className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold border ${registerToneClass(
                  scenario.targetRegister
                )}`}
              >
                {registerLabel(scenario.targetRegister)}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight font-jp leading-[2.1]">
              {renderFurigana(scenario.titleJp)}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
              {isId ? scenario.titleId : scenario.titleEn}
            </p>
          </div>

          {/* Unified Mode Switch */}
          <div
            role="tablist"
            aria-label={t('jp_ft.studio_title')}
            className="grid grid-cols-2 sm:inline-flex border border-washi-300 dark:border-sumi-700 bg-washi-100 dark:bg-sumi-900 p-1 rounded-lg shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'mode_a'}
              data-testid="mode-a-tab"
              onClick={() => setStudioMode('mode_a')}
              className={`min-h-[48px] px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                studioMode === 'mode_a'
                  ? 'bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-sumi-950'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-washi-200/70 dark:hover:bg-sumi-800'
              }`}
            >
              <PenTool className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-normal leading-tight text-center sm:whitespace-nowrap">
                {t('jp_ft.mode_a_tab')}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'mode_b'}
              data-testid="mode-b-tab"
              onClick={() => setStudioMode('mode_b')}
              className={`min-h-[48px] px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                studioMode === 'mode_b'
                  ? 'bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-sumi-950'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-washi-200/70 dark:hover:bg-sumi-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-normal leading-tight text-center sm:whitespace-nowrap">
                {t('jp_ft.mode_b_tab')}
              </span>
            </button>
          </div>
        </div>

        {/* Level-Locked Scenario Selector Pills (2 authentic scenarios per JLPT tier) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {levelScenarios.map(item => {
            const isSelected = item.id === scenario.id;
            const comp = completionMap[item.id];
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`scenario-pill-${item.id}`}
                onClick={() => setSelectedScenarioId(item.id)}
                className={`min-h-[56px] text-left px-3.5 py-2.5 border transition-colors flex items-start justify-between gap-2 ${
                  isSelected
                    ? 'bg-[#FBF9F5] dark:bg-sumi-900 border-vermilion-600 dark:border-vermilion-500 border-l-4'
                    : 'bg-washi-50/70 dark:bg-sumi-950/60 border-washi-300 dark:border-sumi-800 hover:border-stone-400 dark:hover:border-sumi-700'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                    <span className="text-[11px] font-bold text-vermilion-700 dark:text-vermilion-400">
                      {formatLabel(item.format)}
                    </span>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400">
                      • {registerLabel(item.targetRegister)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                    {isId ? item.titleId : item.titleEn}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0 pt-0.5">
                  {comp?.modeACompleted && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold border border-vermilion-600 text-vermilion-700 dark:text-vermilion-400 font-jp">
                      完 A
                    </span>
                  )}
                  {comp?.modeBCompleted && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold border border-emerald-700/40 text-emerald-700 dark:text-emerald-400">
                      ✓ B
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================
          MODE A: GUIDED MULTI-CHARACTER HANDWRITING (INK-ON-WASHI)
      ================================================================= */}
      {studioMode === 'mode_a' && (
        <section className="space-y-4" data-testid="mode-a-workspace">
          {/* Medium-Aware Strip Header (LINE incoming bubble for chat, or Genkoyoshi strip for diary/email/letter) */}
          <div
            className={`border ${
              isChatFormat
                ? 'bg-[#EEF2EC] dark:bg-[#171E1A] border-stone-300 dark:border-sumi-700 rounded-xl'
                : 'bg-[#FBF9F5] dark:bg-[#181614] border-washi-300 dark:border-sumi-700'
            } p-3 sm:p-4 space-y-3`}
          >
            {/* Compact incoming chat stimulus in Mode A for chat formats */}
            {isChatFormat && scenario.incomingMessages && scenario.incomingMessages.length > 0 && (
              <div className="flex items-start gap-2.5 pb-2.5 border-b border-stone-300/70 dark:border-sumi-700">
                <div className="w-9 h-9 rounded-full bg-stone-800 dark:bg-washi-200 text-washi-50 dark:text-sumi-950 font-jp font-bold text-sm flex items-center justify-center shrink-0">
                  {scenario.contextSender?.avatarChar || '話'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-stone-600 dark:text-stone-400">
                    <span className="font-bold text-stone-900 dark:text-stone-100 font-jp">
                      {renderFurigana(scenario.contextSender?.nameJp || '')}
                    </span>
                    <span>{scenario.incomingMessages[0].timestamp}</span>
                  </div>
                  <div className="mt-1 inline-block bg-white dark:bg-sumi-900 border border-stone-200 dark:border-sumi-700 rounded-2xl rounded-tl-sm px-3 py-1.5 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-jp leading-[2.1]">
                    {renderFurigana(scenario.incomingMessages[0].textJp)}
                  </div>
                </div>
              </div>
            )}

            {/* Strip top metadata + Genkoyoshi Preview toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-stone-700 dark:text-stone-300">
                <span className="font-mono font-semibold">
                  {writableDone}/{writableTotal}
                </span>
                {autoFillBadgeChar && (
                  <span
                    data-testid="auto-fill-badge"
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 rounded"
                  >
                    <span>「{autoFillBadgeChar}」</span>
                    <span>{t('jp_ft.auto_fill_badge')}</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowGenkoyoshiSheet(true)}
                className="min-h-[48px] px-3 py-1.5 text-xs font-semibold border border-vermilion-600/35 text-vermilion-700 dark:text-vermilion-400 bg-vermilion-500/5 hover:bg-vermilion-500/10 rounded flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{t('jp_ft.toggle_genkoyoshi')}</span>
              </button>
            </div>

            {/* Single-Row Snap-Scrolling Character Strip */}
            {loadingVectors ? (
              <div className="py-6 text-center text-xs text-stone-600 dark:text-stone-400">
                {t('jp_ft.loading_vectors')}
              </div>
            ) : (
              <div
                className="flex items-stretch gap-1.5 overflow-x-auto snap-x pb-2 -mx-1 px-1"
                data-testid="mode-a-strip"
              >
                {cells.map(cell => {
                  const isActive = cell.index === activeCellIdx && !sequenceCompleted;
                  const isTtsActive = ttsPlaying && ttsActiveCharIdx === cell.index;
                  const isAuto = cell.resolved.kind === 'auto_fill';
                  const displayChar =
                    cell.resolved.char === ' ' || cell.resolved.char === '　'
                      ? '␣'
                      : cell.resolved.char === '\n'
                      ? '↵'
                      : cell.resolved.char;

                  return (
                    <button
                      key={cell.index}
                      ref={el => {
                        stripCellRefs.current[cell.index] = el;
                      }}
                      type="button"
                      disabled={isAuto}
                      onClick={() => handleJumpToCell(cell.index)}
                      data-testid={`strip-cell-${cell.index}`}
                      data-cell-status={cell.status}
                      className={`snap-center shrink-0 min-w-[48px] w-12 sm:w-14 min-h-[60px] flex flex-col items-center justify-center p-1 border transition-all relative ${
                        isTtsActive
                          ? 'bg-vermilion-500/20 border-vermilion-600 ring-2 ring-vermilion-500/40'
                          : isActive
                          ? 'bg-white dark:bg-sumi-850 border-vermilion-600 border-2 shadow-sm'
                          : cell.status === 'completed'
                          ? 'bg-[#FBF9F5] dark:bg-sumi-900 border-vermilion-600/35'
                          : cell.status === 'auto_filled'
                          ? 'bg-washi-200/60 dark:bg-sumi-800/70 border-washi-300 dark:border-sumi-700'
                          : 'bg-washi-100/70 dark:bg-sumi-950/60 border-washi-300/80 dark:border-sumi-800 opacity-75'
                      }`}
                    >
                      {/* Render miniature SVG of user's completed handwriting, or glyph */}
                      {cell.status === 'completed' && cell.drawnPaths.length > 0 ? (
                        <svg viewBox="0 0 1000 1000" className="w-8 h-8">
                          {cell.drawnPaths.map((pts, pIdx) => (
                            <path
                              key={pIdx}
                              d={pointsToMiniPath(pts)}
                              fill="none"
                              stroke={theme === 'dark' ? '#F6F5F0' : '#1E293B'}
                              strokeWidth="42"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}
                        </svg>
                      ) : (
                        <span
                          className={`font-jp leading-[2.1] ${
                            cell.resolved.isSutegana ? 'text-sm' : 'text-lg'
                          } ${
                            cell.status === 'auto_filled'
                              ? 'text-stone-700 dark:text-stone-300'
                              : isActive
                              ? 'text-stone-900 dark:text-stone-100 font-bold'
                              : 'text-stone-400 dark:text-stone-500'
                          }`}
                        >
                          {(() => {
                            const cellGloss = cellGlossMap[cell.index];
                            if (
                              furiganaEnabled &&
                              cell.resolved.kind === 'writable' &&
                              cell.resolved.scriptKind === 'kanji' &&
                              cellGloss?.charReading
                            ) {
                              return (
                                <ruby className="font-jp">
                                  {displayChar}
                                  <rp>(</rp>
                                  <rt className="text-[clamp(9px,0.5em,11px)] text-vermilion-600 dark:text-vermilion-400 font-jp font-semibold tracking-tight leading-none select-none">
                                    {cellGloss.charReading}
                                  </rt>
                                  <rp>)</rp>
                                </ruby>
                              );
                            }
                            return displayChar;
                          })()}
                        </span>
                      )}

                      {showRomaji && cell.resolved.romaji && (
                        <span className="text-[9px] font-mono text-stone-500 dark:text-stone-400 leading-none mt-0.5">
                          {cell.resolved.romaji}
                        </span>
                      )}

                      {cell.status === 'completed' && (
                        <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-vermilion-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Center Stage: Focused Calligraphic Cell & Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 flex flex-col items-center space-y-3 bg-[#FBF9F5] dark:bg-[#181614] border border-washi-300 dark:border-sumi-800 p-4 sm:p-5">
              {/* Active Cell Metadata Chip */}
              {activeCell && !sequenceCompleted && (
                <div className="w-full flex flex-wrap items-center justify-between gap-2 border-b border-washi-300/70 dark:border-sumi-800 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    {(() => {
                      const activeGloss = cellGlossMap[activeCell.index];
                      return (
                        <>
                          <span className="text-2xl font-jp font-bold text-stone-900 dark:text-stone-100 leading-[2.1]">
                            {furiganaEnabled &&
                            activeCell.resolved.kind === 'writable' &&
                            activeCell.resolved.scriptKind === 'kanji' &&
                            activeGloss?.charReading ? (
                              <ruby className="font-jp">
                                {activeCell.resolved.char}
                                <rp>(</rp>
                                <rt className="text-[11px] text-vermilion-600 dark:text-vermilion-400 font-jp font-semibold tracking-tight leading-none select-none">
                                  {activeGloss.charReading}
                                </rt>
                                <rp>)</rp>
                              </ruby>
                            ) : (
                              activeCell.resolved.char
                            )}
                          </span>
                          {activeGloss && (
                            <span className="px-2 py-0.5 rounded bg-washi-100 dark:bg-sumi-850 border border-washi-300 dark:border-sumi-700 text-[11px] font-jp text-stone-700 dark:text-stone-300">
                              {activeGloss.wordSurface}【{activeGloss.wordReading}】
                            </span>
                          )}
                        </>
                      );
                    })()}
                    <div className="text-xs">
                      {activeCell.resolved.kind === 'writable' && (
                        <div className="font-semibold text-stone-800 dark:text-stone-200">
                          {t('jp_ft.stroke_progress', {
                            current: Math.min(currentStrokeIdx, activeStrokes.length),
                            total: activeStrokes.length
                          })}
                        </div>
                      )}
                      {showRomaji && activeCell.resolved.romaji && (
                        <div className="font-mono text-[11px] text-stone-500 dark:text-stone-400">
                          {activeCell.resolved.romaji}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeCell.resolved.isSutegana && (
                      <span
                        data-testid="sutegana-badge"
                        className="px-2 py-0.5 text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-600/30"
                      >
                        {t('jp_ft.sutegana_badge')}
                      </span>
                    )}
                    {activeCell.resolved.kind === 'writable' && activeCell.resolved.hasDakuten && (
                      <span className="px-2 py-0.5 text-[11px] font-semibold bg-indigoMuted-500/10 text-indigoMuted-600 dark:text-sky-300 border border-indigoMuted-500/25">
                        {t('jp_ft.dakuten_badge')}
                      </span>
                    )}
                    {activeCell.resolved.kind === 'writable' && activeCell.resolved.hasHandakuten && (
                      <span className="px-2 py-0.5 text-[11px] font-semibold bg-vermilion-500/10 text-vermilion-700 dark:text-vermilion-400 border border-vermilion-500/25">
                        {t('jp_ft.handakuten_badge')}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* 1:1 Vector Canvas (280px on 360px mobile, 320px on sm+) */}
              <div
                className="relative w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] max-w-full aspect-square bg-[#FBF9F5] dark:bg-[#141312] border-2 border-stone-800/80 dark:border-washi-300/40 select-none overflow-hidden"
                style={{ touchAction: 'none', overscrollBehavior: 'contain' }}
              >
                {/* Guide Grid & Ghost Vector SVG Underlay */}
                <svg
                  viewBox="0 0 1000 1000"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  {/* Grid lines */}
                  {gridType !== 'blank' && (
                    <g
                      stroke={theme === 'dark' ? 'rgba(220,217,205,0.16)' : 'rgba(168,43,20,0.18)'}
                      strokeWidth="3"
                      strokeDasharray="16 14"
                    >
                      <line x1="500" y1="0" x2="500" y2="1000" />
                      <line x1="0" y1="500" x2="1000" y2="500" />
                      {gridType === 'rice' && (
                        <>
                          <line x1="0" y1="0" x2="1000" y2="1000" />
                          <line x1="1000" y1="0" x2="0" y2="1000" />
                        </>
                      )}
                    </g>
                  )}

                  {/* Ghost Guide Silhouette */}
                  {showGhost &&
                    !sequenceCompleted &&
                    activeStrokes.map(s => {
                      const isCurrent = s.strokeIndex === currentStrokeIdx;
                      const isDone = acceptedStrokes.includes(s.strokeIndex);
                      return (
                        <path
                          key={s.strokeIndex}
                          d={s.svgPath}
                          fill="none"
                          stroke={
                            isDone
                              ? 'transparent'
                              : isCurrent
                              ? theme === 'dark'
                                ? 'rgba(200,60,35,0.45)'
                                : 'rgba(200,60,35,0.34)'
                              : theme === 'dark'
                              ? 'rgba(246,245,240,0.16)'
                              : 'rgba(20,22,26,0.13)'
                          }
                          strokeWidth={isCurrent ? '30' : '24'}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })}

                  {/* Stroke Start Numbers */}
                  {showNumbers &&
                    !sequenceCompleted &&
                    activeStrokes.map(s => {
                      const isCurrent = s.strokeIndex === currentStrokeIdx;
                      const isDone = acceptedStrokes.includes(s.strokeIndex);
                      if (isDone) return null;
                      return (
                        <g key={`num-${s.strokeIndex}`}>
                          <circle
                            cx={s.startPoint[0]}
                            cy={s.startPoint[1]}
                            r={isCurrent ? 30 : 22}
                            fill={isCurrent ? '#C83C23' : theme === 'dark' ? '#383838' : '#78716C'}
                          />
                          <text
                            x={s.startPoint[0]}
                            y={s.startPoint[1] + 9}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize={isCurrent ? '28' : '22'}
                            fontWeight="bold"
                          >
                            {s.strokeIndex}
                          </text>
                        </g>
                      );
                    })}

                  {/* Corrective Guide Arrow on Rejected Stroke */}
                  {strokeFeedback && !strokeFeedback.isValid && strokeFeedback.animatedGuide && (
                    <g>
                      <line
                        x1={strokeFeedback.animatedGuide.start[0]}
                        y1={strokeFeedback.animatedGuide.start[1]}
                        x2={strokeFeedback.animatedGuide.end[0]}
                        y2={strokeFeedback.animatedGuide.end[1]}
                        stroke="#D97706"
                        strokeWidth="18"
                        strokeLinecap="round"
                        strokeDasharray="24 16"
                      />
                      <circle
                        cx={strokeFeedback.animatedGuide.start[0]}
                        cy={strokeFeedback.animatedGuide.start[1]}
                        r="24"
                        fill="#D97706"
                      />
                    </g>
                  )}
                </svg>

                {/* Interactive Drawing Surface */}
                <canvas
                  ref={canvasRef}
                  width={1000}
                  height={1000}
                  data-testid="mode-a-canvas"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ touchAction: 'none', overscrollBehavior: 'contain' }}
                  className="relative z-10 w-full h-full cursor-crosshair"
                />

                {/* Completion Hanko Seal Overlay */}
                {sequenceCompleted && (
                  <div
                    data-testid="mode-a-hanko-seal"
                    className="absolute inset-0 z-20 bg-[#FBF9F5]/92 dark:bg-[#141312]/92 flex flex-col items-center justify-center p-4 text-center space-y-2"
                  >
                    <div className="w-20 h-20 border-4 border-vermilion-600 text-vermilion-600 flex items-center justify-center font-jp text-4xl font-bold rotate-[-6deg] bg-vermilion-500/5">
                      完
                    </div>
                    <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                      {t('jp_ft.completed_seal_label')}
                    </p>
                    <p className="text-xs font-mono text-stone-600 dark:text-stone-300">
                      {t('jp_ft.sequence_accuracy')}: <strong className="text-vermilion-700 dark:text-vermilion-400">{sequenceAccuracy}%</strong>
                    </p>
                  </div>
                )}
              </div>

              {/* Stroke Validation Feedback */}
              {strokeFeedback && (
                <div
                  className={`w-full px-3 py-2 text-xs border flex items-start gap-2 ${
                    strokeFeedback.isValid
                      ? 'bg-emerald-500/10 border-emerald-600/30 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-500/10 border-amber-600/35 text-amber-900 dark:text-amber-300'
                  }`}
                >
                  {strokeFeedback.isValid ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{strokeFeedback.message}</span>
                </div>
              )}

              {/* Primary Canvas Actions (48px+ touch targets) */}
              <div className="w-full grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleRunDemo}
                  disabled={sequenceCompleted}
                  className="min-h-[48px] px-2.5 py-2 text-xs font-semibold border border-washi-300 dark:border-sumi-700 bg-white dark:bg-sumi-900 text-stone-800 dark:text-stone-200 hover:bg-washi-100 dark:hover:bg-sumi-800 disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 text-vermilion-600" />
                  <span>{t('jp_ft.demo_btn')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleUndoStroke}
                  disabled={acceptedStrokes.length === 0 || sequenceCompleted}
                  className="min-h-[48px] px-2.5 py-2 text-xs font-semibold border border-washi-300 dark:border-sumi-700 bg-white dark:bg-sumi-900 text-stone-800 dark:text-stone-200 hover:bg-washi-100 dark:hover:bg-sumi-800 disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>{t('jp_ft.undo_btn')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearCell}
                  disabled={sequenceCompleted}
                  className="min-h-[48px] px-2.5 py-2 text-xs font-semibold border border-washi-300 dark:border-sumi-700 bg-white dark:bg-sumi-900 text-stone-800 dark:text-stone-200 hover:bg-washi-100 dark:hover:bg-sumi-800 disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('jp_ft.clear_btn')}</span>
                </button>
              </div>
            </div>

            {/* Right Rail: Study Toggles, Word Gloss & Full-Sentence TTS */}
            <div className="lg:col-span-5 space-y-4">
              {/* Study Toggles */}
              <div className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 p-3.5 space-y-3">
                <div className="grid grid-cols-3 gap-1.5">
                  {(['rice', 'cross', 'blank'] as GridType[]).map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGridType(g)}
                      className={`min-h-[48px] px-2 py-1.5 text-xs font-semibold border flex items-center justify-center gap-1 ${
                        gridType === g
                          ? 'bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-sumi-950 border-stone-900 dark:border-washi-100'
                          : 'bg-white dark:bg-sumi-950 text-stone-700 dark:text-stone-300 border-washi-300 dark:border-sumi-800'
                      }`}
                    >
                      <Grid className="w-3 h-3" />
                      <span>
                        {g === 'rice'
                          ? t('jp_ft.grid_rice')
                          : g === 'cross'
                          ? t('jp_ft.grid_cross')
                          : t('jp_ft.grid_blank')}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGhost(prev => !prev)}
                    className={`min-h-[48px] px-2.5 py-2 text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                      showGhost
                        ? 'bg-vermilion-500/10 border-vermilion-600/40 text-vermilion-700 dark:text-vermilion-400'
                        : 'bg-white dark:bg-sumi-950 border-washi-300 dark:border-sumi-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{t('jp_ft.toggle_ghost')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowNumbers(prev => !prev)}
                    className={`min-h-[48px] px-2.5 py-2 text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                      showNumbers
                        ? 'bg-vermilion-500/10 border-vermilion-600/40 text-vermilion-700 dark:text-vermilion-400'
                        : 'bg-white dark:bg-sumi-950 border-washi-300 dark:border-sumi-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <Hash className="w-3.5 h-3.5" />
                    <span>{t('jp_ft.toggle_numbers')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowRomaji(prev => !prev)}
                    className={`min-h-[48px] px-2.5 py-2 text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                      showRomaji
                        ? 'bg-indigoMuted-500/10 border-indigoMuted-500/40 text-indigoMuted-600 dark:text-sky-300'
                        : 'bg-white dark:bg-sumi-950 border-washi-300 dark:border-sumi-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <span>Aa</span>
                    <span>{t('jp_ft.toggle_romaji')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowWordGloss(prev => !prev)}
                    className={`min-h-[48px] px-2.5 py-2 text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                      showWordGloss
                        ? 'bg-indigoMuted-500/10 border-indigoMuted-500/40 text-indigoMuted-600 dark:text-sky-300'
                        : 'bg-white dark:bg-sumi-950 border-washi-300 dark:border-sumi-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t('jp_ft.toggle_meaning')}</span>
                  </button>
                </div>

                {/* Manual Choonpu Toggle & Reset */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-washi-200 dark:border-sumi-800">
                  <button
                    type="button"
                    data-testid="toggle-manual-choonpu"
                    onClick={() => setManualChoonpu(prev => !prev)}
                    className={`min-h-[48px] px-2.5 py-2 text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                      manualChoonpu
                        ? 'bg-amber-500/15 border-amber-600/40 text-amber-900 dark:text-amber-300'
                        : 'bg-white dark:bg-sumi-950 border-washi-300 dark:border-sumi-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <span>
                      {t('jp_ft.toggle_manual_choonpu')}:{' '}
                      {isId
                        ? manualChoonpu
                          ? 'Aktif'
                          : 'Otomatis'
                        : manualChoonpu
                        ? 'ON'
                        : 'AUTO'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={initializeModeASequence}
                    className="min-h-[48px] px-2.5 py-2 text-xs font-semibold border border-washi-300 dark:border-sumi-800 bg-white dark:bg-sumi-950 text-stone-700 dark:text-stone-300 hover:bg-washi-100 dark:hover:bg-sumi-800 flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('jp_ft.reset_strip_btn')}</span>
                  </button>
                </div>
              </div>

              {/* Word-by-Word Gloss Drawer */}
              {showWordGloss && (
                <div
                  data-testid="word-gloss-drawer"
                  className="bg-[#FBF9F5] dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 p-3.5 space-y-2.5"
                >
                  <p className="text-xs font-bold text-stone-800 dark:text-stone-200">
                    {t('jp_ft.toggle_meaning')}
                  </p>
                  <p className="text-xs text-stone-600 dark:text-stone-400 border-b border-washi-200 dark:border-sumi-800 pb-2">
                    {isId ? scenario.modelMeaningId : scenario.modelMeaningEn}
                  </p>
                  <div className="divide-y divide-washi-200 dark:divide-sumi-800 max-h-56 overflow-y-auto">
                    {scenario.wordGloss.map((wg, idx) => (
                      <div key={idx} className="py-1.5 flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-jp font-semibold text-stone-900 dark:text-stone-100 leading-[2.1]">
                          {furiganaEnabled &&
                          wg.reading &&
                          wg.reading !== wg.surface &&
                          /[\u4e00-\u9faf\u3400-\u4dbf々]/.test(wg.surface) ? (
                            <ruby className="font-jp">
                              {wg.surface}
                              <rp>(</rp>
                              <rt className="text-[clamp(9.5px,0.55em,12px)] text-vermilion-600 dark:text-vermilion-400 font-jp font-semibold tracking-tight leading-none select-none">
                                {wg.reading}
                              </rt>
                              <rp>)</rp>
                            </ruby>
                          ) : (
                            wg.surface
                          )}
                        </span>
                        <span className="text-stone-600 dark:text-stone-400 text-right">
                          {isId ? wg.meaningId : wg.meaningEn}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Full-Sentence Japanese TTS Playback Bar */}
              <div
                data-testid="mode-a-tts-bar"
                className={`border p-3.5 space-y-2.5 ${
                  sequenceCompleted
                    ? 'bg-vermilion-500/5 border-vermilion-600/40'
                    : 'bg-washi-50 dark:bg-sumi-900 border-washi-300 dark:border-sumi-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="tts-play-btn"
                    onClick={handlePlayFullSentenceTts}
                    className="min-h-[48px] flex-1 px-3 py-2 text-xs font-semibold bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-sumi-950 hover:opacity-90 flex items-center justify-center gap-2"
                  >
                    {ttsPlaying ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        <span>{t('jp_ft.tts_stop')}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>{t('jp_ft.tts_play_full')}</span>
                      </>
                    )}
                  </button>

                  <div className="inline-flex border border-washi-300 dark:border-sumi-700">
                    <button
                      type="button"
                      onClick={() => setTtsSpeed(0.8)}
                      className={`min-h-[48px] px-2.5 text-xs font-semibold ${
                        ttsSpeed === 0.8
                          ? 'bg-vermilion-600 text-white'
                          : 'bg-white dark:bg-sumi-950 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      {t('jp_ft.tts_speed_slow')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTtsSpeed(1.0)}
                      className={`min-h-[48px] px-2.5 text-xs font-semibold ${
                        ttsSpeed === 1.0
                          ? 'bg-vermilion-600 text-white'
                          : 'bg-white dark:bg-sumi-950 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      {t('jp_ft.tts_speed_normal')}
                    </button>
                  </div>
                </div>

                {/* Synchronized Reading Highlight Strip */}
                {ttsPlaying && (
                  <p className="text-sm font-jp leading-[2.1] bg-white dark:bg-sumi-950 border border-washi-200 dark:border-sumi-800 p-2.5">
                    {Array.from(scenario.modelText).map((ch, idx) => (
                      <span
                        key={idx}
                        className={
                          idx === ttsActiveCharIdx
                            ? 'bg-vermilion-500 text-white px-0.5 rounded-sm'
                            : idx < ttsActiveCharIdx
                            ? 'text-stone-900 dark:text-stone-100'
                            : 'text-stone-400 dark:text-stone-500'
                        }
                      >
                        {ch}
                      </span>
                    ))}
                  </p>
                )}

                {ttsFallbackUsed && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">
                    {t('jp_ft.tts_fallback_notice')}
                  </p>
                )}

                {savedNotice && sequenceCompleted && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{savedNotice}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Expandable Genkōyōshi Sheet Modal */}
          {showGenkoyoshiSheet && (
            <div
              className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-3"
              role="dialog"
              aria-modal="true"
              aria-label={t('jp_ft.toggle_genkoyoshi')}
            >
              <div className="w-full max-w-2xl max-h-[82vh] overflow-y-auto bg-[#FBF9F5] dark:bg-[#181614] border-2 border-vermilion-600/40 p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-vermilion-600/25 pb-2.5">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-jp">
                    {renderFurigana('{原稿用紙|げんこうようし}')} — {t('jp_ft.toggle_genkoyoshi')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowGenkoyoshiSheet(false)}
                    className="min-h-[48px] min-w-[48px] flex items-center justify-center text-stone-600 dark:text-stone-300 hover:text-vermilion-600"
                    aria-label={t('jp_ft.close_sheet')}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-8 sm:grid-cols-10 border-t border-l border-vermilion-600/35">
                  {cells.map(cell => (
                    <div
                      key={cell.index}
                      className={`aspect-square border-r border-b border-vermilion-600/35 flex items-center justify-center p-1 ${
                        cell.index === activeCellIdx
                          ? 'bg-vermilion-500/15'
                          : cell.status === 'completed'
                          ? 'bg-white dark:bg-sumi-900'
                          : 'bg-transparent'
                      }`}
                    >
                      {cell.status === 'completed' && cell.drawnPaths.length > 0 ? (
                        <svg viewBox="0 0 1000 1000" className="w-full h-full">
                          {cell.drawnPaths.map((pts, pIdx) => (
                            <path
                              key={pIdx}
                              d={pointsToMiniPath(pts)}
                              fill="none"
                              stroke={theme === 'dark' ? '#F6F5F0' : '#1E293B'}
                              strokeWidth="38"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}
                        </svg>
                      ) : (
                        <span
                          className={`font-jp text-base ${
                            cell.status === 'auto_filled'
                              ? 'text-stone-800 dark:text-stone-200'
                              : 'text-stone-300 dark:text-stone-600'
                          }`}
                        >
                          {cell.resolved.char}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =================================================================
          MODE B: REAL-WORLD CHAT & LETTER COMPOSITION
      ================================================================= */}
      {studioMode === 'mode_b' && (
        <section className="space-y-4" data-testid="mode-b-workspace">
          {/* Stimulus Medium: LINE Chat Thread OR Ruled Binsen Stationery Prompt */}
          {isChatFormat ? (
            <div
              data-testid="mode-b-chat-thread"
              className="bg-[#EEF2EC] dark:bg-[#171E1A] border border-stone-300 dark:border-sumi-700 rounded-xl overflow-hidden"
            >
              {/* Chat Partner Header */}
              <div className="px-4 py-3 bg-stone-900 dark:bg-sumi-950 text-washi-50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-vermilion-600 text-white font-jp font-bold text-sm flex items-center justify-center shrink-0">
                    {scenario.contextSender?.avatarChar || '話'}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold font-jp leading-[1.8] truncate">
                      {renderFurigana(scenario.contextSender?.nameJp || '')}
                    </div>
                    <div className="text-[11px] text-washi-300 truncate">
                      {isId ? scenario.contextSender?.roleId : scenario.contextSender?.roleEn}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] px-2 py-0.5 border border-washi-400/40 text-washi-200 shrink-0">
                  {registerLabel(scenario.targetRegister)}
                </span>
              </div>

              {/* Scrollable Thread (capped to 34vh on mobile so composer stays visible) */}
              <div className="p-3.5 sm:p-4 space-y-3 max-h-[34vh] overflow-y-auto">
                {scenario.incomingMessages?.map((msg, idx) => (
                  <div key={idx} className="flex items-end gap-2">
                    <div className="max-w-[85%] bg-white dark:bg-sumi-900 border border-stone-200 dark:border-sumi-700 rounded-2xl rounded-tl-sm px-3.5 py-2.5 space-y-1.5">
                      <p className="text-sm text-stone-900 dark:text-stone-100 font-jp leading-[2.1] py-0.5">
                        {renderFurigana(msg.textJp)}
                      </p>
                      {showIncomingTranslation && (
                        <p className="text-xs text-stone-600 dark:text-stone-400 border-t border-stone-200 dark:border-sumi-800 pt-1.5">
                          {isId ? msg.meaningId : msg.meaningEn}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowIncomingTranslation(prev => !prev)}
                        className="text-[11px] font-semibold text-vermilion-700 dark:text-vermilion-400 hover:underline"
                      >
                        {showIncomingTranslation
                          ? t('jp_ft.hide_translation')
                          : t('jp_ft.toggle_translation')}
                      </button>
                    </div>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 shrink-0">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}

                {/* User's Outgoing Bubble Preview */}
                {liveCharCount > 0 && (
                  <div className="flex items-end justify-end gap-2">
                    <div className="text-right text-[10px] text-stone-500 dark:text-stone-400 shrink-0">
                      {modeBResult && <div className="font-jp font-semibold">{renderFurigana('{既読|きどく}')}</div>}
                      <div>{liveCharCount}字</div>
                    </div>
                    <div className="max-w-[85%] bg-[#D9EED2] dark:bg-[#233829] border border-emerald-700/25 rounded-2xl rounded-tr-sm px-3.5 py-2">
                      <p className="text-sm text-stone-900 dark:text-stone-100 font-jp leading-[2.1] whitespace-pre-wrap py-0.5">
                        {renderFurigana(
                          annotateTextWithScenarioGloss(composedText, scenario.wordGloss, scenario.phraseBank)
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Task Prompt Strip */}
              <div className="px-4 py-2.5 bg-washi-50/90 dark:bg-sumi-900/90 border-t border-stone-300/70 dark:border-sumi-800 text-xs text-stone-700 dark:text-stone-300">
                {renderFurigana(isId ? scenario.promptId : scenario.promptEn)}
              </div>
            </div>
          ) : (
            /* Ruled Washi / Binsen Stationery Stimulus */
            <div
              data-testid="mode-b-binsen-header"
              className="bg-[#FBF9F5] dark:bg-[#181614] border border-washi-300 dark:border-sumi-700 border-l-4 border-l-vermilion-600 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-washi-300/70 dark:border-sumi-800 pb-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 border border-vermilion-600/50 text-vermilion-700 dark:text-vermilion-400 font-jp font-bold text-sm flex items-center justify-center">
                    {scenario.contextSender?.avatarChar || '文'}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-stone-900 dark:text-stone-100 font-jp leading-[1.8]">
                      {renderFurigana(scenario.contextSender?.nameJp || '')}
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isId ? scenario.contextSender?.roleId : scenario.contextSender?.roleEn}
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 text-[11px] font-semibold border ${registerToneClass(scenario.targetRegister)}`}>
                  {registerLabel(scenario.targetRegister)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                {renderFurigana(isId ? scenario.promptId : scenario.promptEn)}
              </p>
            </div>
          )}

          {/* Clickable Phrase Bank Rail (Horizontal Swipe on <640px Mobile) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-stone-700 dark:text-stone-300">
                {t('jp_ft.phrase_bank_title')}
              </h3>
            </div>
            <div
              data-testid="phrase-bank-rail"
              className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-2 -mx-1 px-1"
            >
              {scenario.phraseBank.map(phrase => (
                <button
                  key={phrase.id}
                  type="button"
                  data-testid={`phrase-chip-${phrase.id}`}
                  onClick={() => insertPhraseAtCursor(phrase)}
                  className="shrink-0 min-h-[48px] px-3 py-2 text-left bg-[#FBF9F5] dark:bg-sumi-900 border border-washi-300 dark:border-sumi-700 hover:border-vermilion-600 dark:hover:border-vermilion-500 rounded-lg transition-colors flex flex-col justify-center"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-vermilion-700 dark:text-vermilion-400">
                      {categoryLabel(phrase.category)}
                    </span>
                    <span className="text-xs sm:text-sm font-jp font-semibold text-stone-900 dark:text-stone-100 leading-[2.1]">
                      {furiganaEnabled
                        ? alignPhraseWithReading(phrase.japanese, phrase.reading).map((seg, sIdx) =>
                            seg.reading ? (
                              <ruby key={sIdx} className="font-jp mx-[0.5px]">
                                {seg.text}
                                <rp>(</rp>
                                <rt className="text-[clamp(9.5px,0.55em,12px)] text-vermilion-600 dark:text-vermilion-400 font-jp font-semibold tracking-tight leading-none select-none">
                                  {seg.reading}
                                </rt>
                                <rp>)</rp>
                              </ruby>
                            ) : (
                              <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                            )
                          )
                        : phrase.japanese}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 dark:text-stone-400">
                    {isId ? phrase.meaningId : phrase.meaningEn}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Composer: Single-Box OR 3-Part Epistolary Binsen */}
          <div className="bg-[#FBF9F5] dark:bg-[#181614] border border-washi-300 dark:border-sumi-800 p-4 space-y-3">
            {scenario.requiresEpistolaryStructure ? (
              <div className="space-y-3" data-testid="epistolary-composer">
                <div>
                  <label
                    htmlFor="jp-ft-opening"
                    className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1"
                  >
                    {t('jp_ft.section_opening')}
                  </label>
                  <textarea
                    id="jp-ft-opening"
                    ref={openingInputRef}
                    rows={2}
                    value={openingText}
                    onFocus={() => setActiveEpistolaryField('opening')}
                    onChange={e => setOpeningText(e.target.value)}
                    placeholder={t('jp_ft.placeholder_opening')}
                    className="w-full bg-white dark:bg-sumi-950 border border-washi-300 dark:border-sumi-700 p-3 text-sm font-jp text-stone-900 dark:text-stone-100 leading-relaxed focus:outline-none focus:border-vermilion-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="jp-ft-body"
                    className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1"
                  >
                    {t('jp_ft.section_body')}
                  </label>
                  <textarea
                    id="jp-ft-body"
                    ref={bodyInputRef}
                    rows={4}
                    value={bodyText}
                    onFocus={() => setActiveEpistolaryField('body')}
                    onChange={e => setBodyText(e.target.value)}
                    placeholder={t('jp_ft.placeholder_body')}
                    className="w-full bg-white dark:bg-sumi-950 border border-washi-300 dark:border-sumi-700 p-3 text-sm font-jp text-stone-900 dark:text-stone-100 leading-relaxed focus:outline-none focus:border-vermilion-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="jp-ft-closing"
                    className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1"
                  >
                    {t('jp_ft.section_closing')}
                  </label>
                  <textarea
                    id="jp-ft-closing"
                    ref={closingInputRef}
                    rows={2}
                    value={closingText}
                    onFocus={() => setActiveEpistolaryField('closing')}
                    onChange={e => setClosingText(e.target.value)}
                    placeholder={t('jp_ft.placeholder_closing')}
                    className="w-full bg-white dark:bg-sumi-950 border border-washi-300 dark:border-sumi-700 p-3 text-sm font-jp text-stone-900 dark:text-stone-100 leading-relaxed focus:outline-none focus:border-vermilion-600"
                  />
                </div>
              </div>
            ) : (
              <div>
                <textarea
                  ref={singleInputRef}
                  data-testid="mode-b-textarea"
                  rows={5}
                  value={singleReply}
                  onChange={e => setSingleReply(e.target.value)}
                  placeholder={t('jp_ft.placeholder_reply')}
                  className="w-full bg-white dark:bg-sumi-950 border border-washi-300 dark:border-sumi-700 p-3.5 text-sm font-jp text-stone-900 dark:text-stone-100 leading-relaxed focus:outline-none focus:border-vermilion-600"
                />
              </div>
            )}

            {/* Character Count Meter & Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 border-t border-washi-200 dark:border-sumi-800">
              <div
                data-testid="live-char-counter"
                className={`text-xs font-mono font-semibold ${
                  liveCharCount === 0
                    ? 'text-stone-500 dark:text-stone-400'
                    : liveCharCount >= scenario.minChars && liveCharCount <= scenario.maxChars
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {liveCharCount === 0
                  ? t('jp_ft.empty_composer')
                  : t('jp_ft.char_count_label', {
                      count: liveCharCount,
                      min: scenario.minChars,
                      max: scenario.maxChars
                    })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="toggle-model-btn"
                  onClick={() => setShowModelReply(prev => !prev)}
                  className="min-h-[48px] px-3.5 py-2 text-xs font-semibold border border-washi-300 dark:border-sumi-700 bg-white dark:bg-sumi-900 text-stone-800 dark:text-stone-200 hover:bg-washi-100 dark:hover:bg-sumi-800 flex items-center gap-1.5"
                >
                  {showModelReply ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>{t('jp_ft.hide_model_btn')}</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>{t('jp_ft.show_model_btn')}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-testid="evaluate-composition-btn"
                  disabled={liveCharCount === 0}
                  onClick={handleEvaluateModeB}
                  className="min-h-[48px] px-4 py-2 text-xs font-semibold bg-vermilion-600 hover:bg-vermilion-700 text-white disabled:opacity-40 flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t('jp_ft.evaluate_btn')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Deterministic Mode B Diagnostic Scorecard */}
          {modeBResult && (
            <div
              data-testid="mode-b-scorecard"
              className="bg-[#FBF9F5] dark:bg-sumi-900 border border-washi-300 dark:border-sumi-700 p-4 sm:p-5 space-y-5"
            >
              {/* Verdict Masthead */}
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-washi-300 dark:border-sumi-800 pb-3.5">
                <div>
                  <span
                    className={`inline-block text-xs font-bold px-2.5 py-1 border ${
                      modeBResult.verdictTier === 'natural'
                        ? 'bg-emerald-500/10 border-emerald-700/35 text-emerald-800 dark:text-emerald-300'
                        : modeBResult.verdictTier === 'good'
                        ? 'bg-indigoMuted-500/10 border-indigoMuted-500/35 text-indigoMuted-600 dark:text-sky-300'
                        : 'bg-vermilion-500/10 border-vermilion-600/35 text-vermilion-700 dark:text-vermilion-400'
                    }`}
                  >
                    {modeBResult.verdictTier === 'natural'
                      ? t('jp_ft.verdict_natural')
                      : modeBResult.verdictTier === 'good'
                      ? t('jp_ft.verdict_good')
                      : t('jp_ft.verdict_revise')}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span
                    data-testid="mode-b-total-score"
                    className="text-3xl font-extrabold font-mono text-stone-900 dark:text-stone-100"
                  >
                    {modeBResult.totalScore}
                  </span>
                  <span className="text-xs font-mono text-stone-500">/ 100</span>
                </div>
              </div>

              {/* 4-Criterion Breakdown (Tabular Editorial Layout) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    label: t('jp_ft.rubric_register'),
                    weight: '35%',
                    score: modeBResult.breakdown.registerScore
                  },
                  {
                    label: t('jp_ft.rubric_keypoints'),
                    weight: '30%',
                    score: modeBResult.breakdown.keyPointsScore
                  },
                  {
                    label: t('jp_ft.rubric_structure'),
                    weight: '20%',
                    score: modeBResult.breakdown.structureScore
                  },
                  {
                    label: t('jp_ft.rubric_naturalness'),
                    weight: '15%',
                    score: modeBResult.breakdown.naturalnessScore
                  }
                ].map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 bg-white dark:bg-sumi-950 border border-washi-200 dark:border-sumi-800"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                        {c.label}
                      </div>
                      <div className="text-[10px] font-mono text-stone-500">{c.weight}</div>
                    </div>
                    <span
                      className={`text-base font-mono font-bold shrink-0 ${
                        c.score >= 85
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : c.score >= 70
                          ? 'text-indigoMuted-600 dark:text-sky-300'
                          : 'text-vermilion-700 dark:text-vermilion-400'
                      }`}
                    >
                      {c.score}
                    </span>
                  </div>
                ))}
              </div>

              {/* Required Key Points Checklist */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                  {t('jp_ft.rubric_keypoints')} ({modeBResult.matchedKeyPointIds.length}/{scenario.keyPoints.length})
                </h4>
                <ul className="space-y-1.5">
                  {scenario.keyPoints.map(kp => {
                    const matched = modeBResult.matchedKeyPointIds.includes(kp.id);
                    return (
                      <li
                        key={kp.id}
                        data-testid={`keypoint-${kp.id}`}
                        data-matched={matched ? 'true' : 'false'}
                        className="flex items-start gap-2 text-xs"
                      >
                        {matched ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <span
                          className={
                            matched
                              ? 'text-stone-800 dark:text-stone-200'
                              : 'text-amber-900 dark:text-amber-300 font-medium'
                          }
                        >
                          {isId ? kp.labelId : kp.labelEn}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Clause-by-Clause Register Audit */}
              {modeBResult.clauseDiagnostics.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    {t('jp_ft.clause_audit_title')}
                  </h4>
                  <div className="space-y-2">
                    {modeBResult.clauseDiagnostics.map(diag => (
                      <div
                        key={diag.clauseIndex}
                        data-testid={`clause-diag-${diag.clauseIndex}`}
                        data-register-match={diag.isRegisterMatch ? 'true' : 'false'}
                        className={`p-2.5 border text-xs space-y-1 ${
                          diag.isRegisterMatch
                            ? 'bg-white dark:bg-sumi-950 border-washi-200 dark:border-sumi-800'
                            : 'bg-vermilion-500/10 border-vermilion-600/45 border-l-4'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-jp text-sm text-stone-900 dark:text-stone-100 leading-[2.1]">
                            {diag.clauseIndex}.{' '}
                            {renderFurigana(
                              annotateTextWithScenarioGloss(
                                diag.clauseText,
                                scenario.wordGloss,
                                scenario.phraseBank
                              )
                            )}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 border border-stone-300 dark:border-sumi-700 text-stone-600 dark:text-stone-300">
                            {diag.detectedRegister === 'CASUAL'
                              ? t('jp_ft.register_casual')
                              : diag.detectedRegister === 'POLITE'
                              ? t('jp_ft.register_polite')
                              : diag.detectedRegister === 'FORMAL_KEIGO'
                              ? t('jp_ft.register_keigo')
                              : '—'}
                          </span>
                        </div>
                        {!diag.isRegisterMatch && (
                          <div className="text-vermilion-700 dark:text-vermilion-400 font-medium space-y-0.5">
                            <p>{t('jp_ft.drift_warning', { index: diag.clauseIndex })}</p>
                            {(isId ? diag.tipId : diag.tipEn) && (
                              <p className="text-stone-700 dark:text-stone-300 font-normal">
                                {isId ? diag.tipId : diag.tipEn}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Linguistic Diagnostics & Tips */}
              {(isId ? modeBResult.tipsId : modeBResult.tipsEn).length > 0 && (
                <div className="space-y-1.5 border-t border-washi-300 dark:border-sumi-800 pt-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    {t('jp_ft.tips_title')}
                  </h4>
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300 list-disc pl-4">
                    {(isId ? modeBResult.tipsId : modeBResult.tipsEn).map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Annotated Model Reply Drawer & 1-Click Mode B -> Mode A Handoff */}
          {(showModelReply || modeBResult) && (
            <div
              data-testid="mode-b-model-card"
              className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-700 p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-washi-200 dark:border-sumi-800 pb-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-vermilion-700 dark:text-vermilion-400">
                  {t('jp_ft.show_model_btn')}
                </h4>
                <span className="text-[11px] font-mono text-stone-500">
                  {stripFurigana(scenario.modelText).replace(/[\s\u3000]+/g, '').length}字
                </span>
              </div>

              <div className="bg-white dark:bg-sumi-950 border border-washi-200 dark:border-sumi-800 p-3.5 font-jp text-sm sm:text-base text-stone-900 dark:text-stone-100 leading-[2.1] py-2">
                {renderFurigana(
                  annotateTextWithScenarioGloss(
                    scenario.modelText,
                    scenario.wordGloss,
                    scenario.phraseBank
                  )
                )}
              </div>

              <p className="text-xs text-stone-600 dark:text-stone-400">
                {isId ? scenario.modelMeaningId : scenario.modelMeaningEn}
              </p>

              <div className="bg-vermilion-500/5 border-l-2 border-vermilion-600 px-3 py-2 text-xs text-stone-700 dark:text-stone-300 space-y-0.5">
                <div className="font-bold text-vermilion-700 dark:text-vermilion-400">
                  {t('jp_ft.model_rationale_title')}
                </div>
                <p>{renderFurigana(isId ? scenario.modelRationaleId : scenario.modelRationaleEn)}</p>
              </div>

              <button
                type="button"
                data-testid="handwrite-model-btn"
                onClick={handleHandoffModelToModeA}
                className="min-h-[48px] w-full sm:w-auto px-4 py-2.5 text-xs font-semibold bg-stone-900 dark:bg-washi-100 text-washi-50 dark:text-sumi-950 hover:opacity-90 flex items-center justify-center gap-2"
              >
                <PenTool className="w-4 h-4" />
                <span>{t('jp_ft.handwrite_model_btn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
