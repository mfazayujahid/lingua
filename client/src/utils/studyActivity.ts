export const STUDY_ACTIVITY_KEY = 'lingua_study_activity';
export const STUDY_ACTIVITY_UPDATED_EVENT = 'lingua:study-activity-updated';

export interface LocalStudyActivityState {
  streakDays: number;
  lastActiveDate: string | null;
}

/**
 * Returns local calendar day formatted as YYYY-MM-DD.
 */
export function getLocalCalendarDay(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Normalizes a YYYY-MM-DD string or ISO timestamp to a local YYYY-MM-DD calendar day.
 */
function normalizeToCalendarDay(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return getLocalCalendarDay(parsed);
}

/**
 * Computes integer difference in calendar days: (laterDay - earlierDay).
 */
export function diffLocalCalendarDays(earlierDay: string, laterDay: string): number {
  const [ey, em, ed] = earlierDay.split('-').map(Number);
  const [ly, lm, ld] = laterDay.split('-').map(Number);
  const earlierMs = Date.UTC(ey, em - 1, ed);
  const laterMs = Date.UTC(ly, lm - 1, ld);
  return Math.round((laterMs - earlierMs) / 86_400_000);
}

export function getStoredStudyActivity(): LocalStudyActivityState {
  try {
    const raw = localStorage.getItem(STUDY_ACTIVITY_KEY);
    if (!raw) {
      return { streakDays: 0, lastActiveDate: null };
    }
    const parsed = JSON.parse(raw);
    const streakDays = typeof parsed?.streakDays === 'number' && Number.isFinite(parsed.streakDays)
      ? Math.max(0, Math.floor(parsed.streakDays))
      : 0;
    const lastActiveDate = normalizeToCalendarDay(parsed?.lastActiveDate);
    return { streakDays, lastActiveDate };
  } catch {
    return { streakDays: 0, lastActiveDate: null };
  }
}

/**
 * Returns effective streak for display at read time.
 * Missing lastActiveDate or gap >= 2 days returns 0. Never invents historical streaks.
 */
export function getEffectiveLocalStreak(now: Date = new Date()): number {
  const state = getStoredStudyActivity();
  if (!state.lastActiveDate) return 0;
  const today = getLocalCalendarDay(now);
  const diff = diffLocalCalendarDays(state.lastActiveDate, today);
  if (diff >= 2) return 0;
  return Math.max(0, state.streakDays);
}

export function emitStudyActivityUpdated(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(STUDY_ACTIVITY_UPDATED_EVENT));
    }
  } catch {
    // Ignore environments without window event support
  }
}

/**
 * Records study activity in localStorage using local calendar YYYY-MM-DD:
 * - Same day: keep streak (min 1).
 * - Yesterday (diff === 1): increment by 1.
 * - Gap >= 2 days or null: set to 1.
 * Emits a lightweight window event so Navbar & Dashboard refresh immediately.
 */
export function recordLocalStudyActivity(now: Date = new Date()): number {
  const state = getStoredStudyActivity();
  const today = getLocalCalendarDay(now);
  let nextStreak = 1;

  if (state.lastActiveDate) {
    const diff = diffLocalCalendarDays(state.lastActiveDate, today);
    if (diff === 0) {
      nextStreak = Math.max(1, state.streakDays);
    } else if (diff === 1) {
      nextStreak = Math.max(1, state.streakDays) + 1;
    } else if (diff >= 2) {
      nextStreak = 1;
    } else {
      // Clock skew where lastActiveDate is ahead of today
      nextStreak = Math.max(1, state.streakDays);
    }
  }

  try {
    localStorage.setItem(
      STUDY_ACTIVITY_KEY,
      JSON.stringify({ streakDays: nextStreak, lastActiveDate: today })
    );
  } catch {
    // Ignore storage quota / privacy errors
  }

  emitStudyActivityUpdated();
  return nextStreak;
}
