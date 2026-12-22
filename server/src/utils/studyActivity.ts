import { db } from '../db/database';

/**
 * Normalizes a Date or SQLite/ISO timestamp string into a UTC calendar day string (`YYYY-MM-DD`).
 */
export function getCalendarDayUtc(input: Date | string | null | undefined): string | null {
  if (!input) return null;
  let d: Date;
  if (input instanceof Date) {
    d = input;
  } else {
    const trimmed = String(input).trim();
    if (!trimmed) return null;
    // Handle YYYY-MM-DD directly
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    // Handle SQLite datetime('now') format: "YYYY-MM-DD HH:MM:SS"
    const normalized =
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(trimmed) && !/[zZ]|[+-]\d{2}:\d{2}$/.test(trimmed)
        ? trimmed.replace(' ', 'T') + 'Z'
        : trimmed;
    d = new Date(normalized);
  }

  if (Number.isNaN(d.getTime())) return null;
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes integer difference in UTC calendar days: (laterDay - earlierDay).
 */
export function diffCalendarDays(earlierDay: string, laterDay: string): number {
  const [ey, em, ed] = earlierDay.split('-').map(Number);
  const [ly, lm, ld] = laterDay.split('-').map(Number);
  const earlierMs = Date.UTC(ey, em - 1, ed);
  const laterMs = Date.UTC(ly, lm - 1, ld);
  return Math.round((laterMs - earlierMs) / 86_400_000);
}

/**
 * Computes the new daily streak when a user records a study activity today.
 * - Same day as last_active_at: keep streak (min 1).
 * - Yesterday (diff === 1): increment by 1.
 * - Gap >= 2 days or null: reset to 1.
 */
export function computeUpdatedStreak(
  currentStreak: number | null | undefined,
  lastActiveAt: string | null | undefined,
  now: Date = new Date()
): number {
  const today = getCalendarDayUtc(now);
  const lastDay = getCalendarDayUtc(lastActiveAt);
  const safeCurrent = Math.max(0, Number(currentStreak) || 0);

  if (!today || !lastDay) {
    return 1;
  }

  const diff = diffCalendarDays(lastDay, today);
  if (diff === 0) {
    return Math.max(1, safeCurrent);
  }
  if (diff === 1) {
    return Math.max(1, safeCurrent) + 1;
  }
  if (diff >= 2) {
    return 1;
  }
  // Future timestamp clock skew fallback
  return Math.max(1, safeCurrent);
}

/**
 * Computes the effective display streak at read time.
 * If last_active_at is null or gap >= 2 calendar days from today, returns 0.
 */
export function getEffectiveStreak(
  storedStreak: number | null | undefined,
  lastActiveAt: string | null | undefined,
  now: Date = new Date()
): number {
  const today = getCalendarDayUtc(now);
  const lastDay = getCalendarDayUtc(lastActiveAt);
  if (!today || !lastDay) {
    return 0;
  }
  const diff = diffCalendarDays(lastDay, today);
  if (diff >= 2) {
    return 0;
  }
  return Math.max(0, Number(storedStreak) || 0);
}

/**
 * Records a user study activity, updates streak_days and last_active_at using UTC calendar-day diff,
 * and returns the updated streakDays count.
 */
export function recordUserStudyActivity(userId: string, now: Date = new Date()): number {
  const user = db
    .prepare('SELECT streak_days, last_active_at FROM users WHERE id = ?')
    .get(userId) as { streak_days: number | null; last_active_at: string | null } | undefined;

  if (!user) {
    return 0;
  }

  const newStreak = computeUpdatedStreak(user.streak_days, user.last_active_at, now);
  const nowIso = now.toISOString();

  db.prepare(`
    UPDATE users
    SET streak_days = ?, last_active_at = ?
    WHERE id = ?
  `).run(newStreak, nowIso, userId);

  return newStreak;
}
