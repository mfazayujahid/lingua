import { useState, useEffect, useRef, useCallback } from 'react';

export const MAX_STRICT_STRIKES = 3;
export const VIOLATION_COOLDOWN_MS = 1200;

export type StrictViolationReason =
  | 'tab_switch'
  | 'window_blur'
  | 'cursor_left'
  | 'fullscreen_exit'
  | 'back_button'
  | 'navigation';

export interface StrictExamSummary {
  strikes: number;
  maxStrikes: number;
  autoSubmittedReason: 'strict_max_strikes' | null;
  reasons: StrictViolationReason[];
}

export interface StrictLockBridge {
  active: boolean;
  strikes: number;
  maxStrikes: number;
  onNavAttempt: (label?: string) => void;
}

export interface UseStrictExamLockOptions {
  active: boolean;
  language: 'en' | 'id';
  onAutoSubmit: (summary: StrictExamSummary) => void;
  onBridgeChange?: (bridge: StrictLockBridge | null) => void;
}

export function requestBrowserFullscreen(): void {
  try {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    if (document.fullscreenElement) return;
    if (typeof el.requestFullscreen === 'function') {
      const maybePromise = el.requestFullscreen();
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          // Gracefully ignore denied/blocked fullscreen requests without penalty
        });
      }
    } else if (typeof el.webkitRequestFullscreen === 'function') {
      const maybePromise = el.webkitRequestFullscreen();
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {});
      }
    }
  } catch {
    // Ignore unsupported fullscreen environments
  }
}

export function useStrictExamLock({
  active,
  language,
  onAutoSubmit,
  onBridgeChange
}: UseStrictExamLockOptions) {
  const [strikes, setStrikes] = useState<number>(0);
  const [violationModalOpen, setViolationModalOpen] = useState<boolean>(false);
  const [lastReason, setLastReason] = useState<StrictViolationReason | null>(null);
  const [lastNavLabel, setLastNavLabel] = useState<string | undefined>(undefined);
  const [reasonsHistory, setReasonsHistory] = useState<StrictViolationReason[]>([]);
  const [autoSubmitting, setAutoSubmitting] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const [inlineToast, setInlineToast] = useState<string | null>(null);

  const activeRef = useRef<boolean>(active);
  const strikesRef = useRef<number>(0);
  const modalOpenRef = useRef<boolean>(false);
  const autoSubmittedRef = useRef<boolean>(false);
  const cooldownUntilRef = useRef<number>(0);
  const enteredFullscreenRef = useRef<boolean>(false);
  const pushedHistoryGuardRef = useRef<boolean>(false);
  const reasonsRef = useRef<StrictViolationReason[]>([]);
  const onAutoSubmitRef = useRef(onAutoSubmit);
  const onBridgeChangeRef = useRef(onBridgeChange);
  const toastTimerRef = useRef<number | null>(null);
  const autoSubmitTimerRef = useRef<number | null>(null);
  const languageRef = useRef(language);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    onAutoSubmitRef.current = onAutoSubmit;
  }, [onAutoSubmit]);

  useEffect(() => {
    onBridgeChangeRef.current = onBridgeChange;
  }, [onBridgeChange]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const clearTimers = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (autoSubmitTimerRef.current !== null) {
      window.clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback((message: string) => {
    if (!activeRef.current) return;
    setInlineToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setInlineToast(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  const exitFullscreenSafely = useCallback(() => {
    // Disarm fullscreen-exit penalty before leaving fullscreen intentionally
    enteredFullscreenRef.current = false;
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        const maybePromise = document.exitFullscreen();
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {});
        }
      }
    } catch {
      // Ignore safely
    }
    setIsFullscreen(false);
  }, []);

  const requestFullscreen = useCallback(() => {
    requestBrowserFullscreen();
  }, []);

  const getSummary = useCallback((): StrictExamSummary => {
    return {
      strikes: strikesRef.current,
      maxStrikes: MAX_STRICT_STRIKES,
      autoSubmittedReason: strikesRef.current >= MAX_STRICT_STRIKES ? 'strict_max_strikes' : null,
      reasons: [...reasonsRef.current]
    };
  }, []);

  const triggerViolation = useCallback((reason: StrictViolationReason, navLabel?: string) => {
    if (!activeRef.current) return;
    if (autoSubmittedRef.current) return;
    // Do NOT increment another strike while the warning modal is already open
    if (modalOpenRef.current) return;

    const now = Date.now();
    if (now < cooldownUntilRef.current) return;
    cooldownUntilRef.current = now + VIOLATION_COOLDOWN_MS;

    const nextStrikes = Math.min(MAX_STRICT_STRIKES, strikesRef.current + 1);
    strikesRef.current = nextStrikes;
    const nextReasons = [...reasonsRef.current, reason];
    reasonsRef.current = nextReasons;

    setStrikes(nextStrikes);
    setReasonsHistory(nextReasons);
    setLastReason(reason);
    setLastNavLabel(navLabel);
    modalOpenRef.current = true;
    setViolationModalOpen(true);

    if (nextStrikes >= MAX_STRICT_STRIKES) {
      autoSubmittedRef.current = true;
      setAutoSubmitting(true);
      const summary: StrictExamSummary = {
        strikes: nextStrikes,
        maxStrikes: MAX_STRICT_STRIKES,
        autoSubmittedReason: 'strict_max_strikes',
        reasons: nextReasons
      };
      if (autoSubmitTimerRef.current !== null) {
        window.clearTimeout(autoSubmitTimerRef.current);
      }
      autoSubmitTimerRef.current = window.setTimeout(() => {
        autoSubmitTimerRef.current = null;
        exitFullscreenSafely();
        onAutoSubmitRef.current(summary);
      }, 1200);
    }
  }, [exitFullscreenSafely]);

  const dismissWarning = useCallback(() => {
    // Final 3/3 warning is non-dismissible while auto-submit runs
    if (autoSubmittedRef.current) return;
    modalOpenRef.current = false;
    setViolationModalOpen(false);
    // Reset cooldown when user clicks "Return to Exam" so returning doesn't insta-trigger a 2nd strike
    cooldownUntilRef.current = Date.now() + VIOLATION_COOLDOWN_MS;
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    strikesRef.current = 0;
    modalOpenRef.current = false;
    autoSubmittedRef.current = false;
    cooldownUntilRef.current = 0;
    enteredFullscreenRef.current = false;
    reasonsRef.current = [];
    setStrikes(0);
    setViolationModalOpen(false);
    setLastReason(null);
    setLastNavLabel(undefined);
    setReasonsHistory([]);
    setAutoSubmitting(false);
    setInlineToast(null);
  }, [clearTimers]);

  // Report lock bridge to App/Navbar shell
  useEffect(() => {
    if (!onBridgeChangeRef.current) return;
    if (active) {
      onBridgeChangeRef.current({
        active: true,
        strikes,
        maxStrikes: MAX_STRICT_STRIKES,
        onNavAttempt: (label?: string) => triggerViolation('navigation', label)
      });
    } else {
      onBridgeChangeRef.current(null);
    }
  }, [active, strikes, triggerViolation]);

  // Ensure bridge is cleared on unmount
  useEffect(() => {
    return () => {
      if (onBridgeChangeRef.current) {
        onBridgeChangeRef.current(null);
      }
      clearTimers();
      exitFullscreenSafely();
    };
  }, [clearTimers, exitFullscreenSafely]);

  // Main proctoring & lock listeners (active ONLY during Strict Mode running exam)
  useEffect(() => {
    if (!active) {
      pushedHistoryGuardRef.current = false;
      enteredFullscreenRef.current = false;
      modalOpenRef.current = false;
      setViolationModalOpen(false);
      setInlineToast(null);
      return;
    }

    // Arm fresh session state on activation
    strikesRef.current = 0;
    reasonsRef.current = [];
    autoSubmittedRef.current = false;
    modalOpenRef.current = false;
    cooldownUntilRef.current = 0;
    setStrikes(0);
    setReasonsHistory([]);
    setAutoSubmitting(false);
    setLastReason(null);
    setLastNavLabel(undefined);

    // Check if fullscreen is already active when entering strict mode
    const currentlyFs = Boolean(document.fullscreenElement);
    setIsFullscreen(currentlyFs);
    enteredFullscreenRef.current = currentlyFs;

    // Push a single history guard entry so browser Back triggers warning instead of leaving
    if (!pushedHistoryGuardRef.current) {
      try {
        window.history.pushState({ strictExamGuard: true }, '', window.location.href);
        pushedHistoryGuardRef.current = true;
      } catch {
        // Ignore safely
      }
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation('tab_switch');
      }
    };

    const handleBlur = () => {
      triggerViolation('window_blur');
    };

    const handleMouseLeave = (e: MouseEvent) => {
      // Avoid false positives from native <select> popups or internal controls
      if (document.activeElement?.tagName === 'SELECT') return;
      const outOfBounds =
        e.clientY <= 0 ||
        e.clientX <= 0 ||
        e.clientX >= window.innerWidth ||
        e.clientY >= window.innerHeight;
      if (outOfBounds) {
        triggerViolation('cursor_left');
      }
    };

    const handleFullscreenChange = () => {
      const nowFs = Boolean(document.fullscreenElement);
      setIsFullscreen(nowFs);
      if (nowFs) {
        enteredFullscreenRef.current = true;
      } else if (enteredFullscreenRef.current) {
        triggerViolation('fullscreen_exit');
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!activeRef.current || autoSubmittedRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };

    const handlePopState = () => {
      if (!activeRef.current) return;
      try {
        window.history.pushState({ strictExamGuard: true }, '', window.location.href);
      } catch {
        // Ignore safely
      }
      triggerViolation('back_button');
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      showToast(
        languageRef.current === 'id'
          ? 'Klik kanan dinonaktifkan selama Mode Ketat.'
          : 'Right-click is disabled during Strict Mode.'
      );
    };

    const handleClipboardBlock = (e: ClipboardEvent) => {
      e.preventDefault();
      showToast(
        languageRef.current === 'id'
          ? 'Salin/tempel dinonaktifkan selama Mode Ketat.'
          : 'Copy, cut, and paste are disabled during Strict Mode.'
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key?.toLowerCase() || '';
      const mod = e.ctrlKey || e.metaKey;
      const isF12 = e.key === 'F12';
      const isDevTools = mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c');
      const isViewSource = mod && key === 'u';

      if (isF12 || isDevTools || isViewSource) {
        e.preventDefault();
        e.stopPropagation();
        showToast(
          languageRef.current === 'id'
            ? 'Pintasan pengembang dinonaktifkan selama Mode Ketat.'
            : 'Developer shortcuts are disabled during Strict Mode.'
        );
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleClipboardBlock);
    document.addEventListener('cut', handleClipboardBlock);
    document.addEventListener('paste', handleClipboardBlock);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleClipboardBlock);
      document.removeEventListener('cut', handleClipboardBlock);
      document.removeEventListener('paste', handleClipboardBlock);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [active, triggerViolation, showToast]);

  return {
    strikes,
    maxStrikes: MAX_STRICT_STRIKES,
    violationModalOpen,
    lastReason,
    lastNavLabel,
    reasonsHistory,
    autoSubmitting,
    isFullscreen,
    inlineToast,
    dismissWarning,
    requestFullscreen,
    exitFullscreenSafely,
    triggerViolation,
    getSummary,
    reset
  };
}
