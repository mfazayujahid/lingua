// Typed Client API Service
import {
  KanjiStrokeData,
  SRSItem,
  WritingEvaluationResult,
  DiagnosticAnalytics,
  LevelCode,
  SpeakingDiagnosticEvaluationResult,
  SpeakingExamPackage,
  MasterExamPackageSummary,
  UserExamAttemptRecord,
  ExamBatteryTrajectoryResult,
  IELTSWritingTaskType,
  IELTSWritingPromptStimulus,
  SentenceAnnotation,
  DiagnosticScorecardResult,
  EssaySubmissionPayload,
  JapaneseFulltextAttemptRecord,
  JapaneseFulltextAttemptPayload,
  JapaneseFulltextScenarioCompletion,
  PatternCourseProgress,
  PatternCourseProgressSavePayload,
  PatternSrsQueueCardInput
} from '../../shared/types';
import { AUTHENTIC_WRITING_PROMPTS, analyzeEssayLocally } from './data/writingPromptsData';
import {
  getEffectiveLocalStreak,
  recordLocalStudyActivity,
  emitStudyActivityUpdated
} from './utils/studyActivity';
import staticDatabase from './data/staticDatabase.json';
import joyoCatalogData from './data/joyoCatalogData.json';
import { KANA_SEEDS } from './data/kanaSeeds';
import { KANJI_SEEDS } from './data/kanjiSeeds';
import { getCachedOrPreloadedVector, loadKanjiVgVector } from './lib/kanjiVgLoader';
import {
  assembleRandomizedExam,
  createSeededRng,
  generateSeedString,
  shuffleQuestionOptions,
  stripOptionPrefix,
  extractOptionPrefix
} from './lib/examRandomizer';
import {
  getJLPTQuestionPool,
  getJLPTPassagePool,
  JLPT_LEVEL_SPECS,
  JLPTLevelTier
} from './data/jlptMockBank';
import {
  LISTENING_MOCK_PACKAGES,
  ALL_LISTENING_BANK_QUESTIONS,
  ListeningBankPackage,
  ListeningBankQuestion,
  ListeningScriptLine
} from './data/listeningMockBank';
import {
  IELTS_ACADEMIC_FALLBACK_POOL,
  IELTS_GENERAL_FALLBACK_POOL,
  MockExamPackItem
} from './data/multiMockExamPacks';
import { stripFurigana } from '../../shared/furigana';

export const BASE_URL = '/api';

// ==========================================
// Anti-Repeat Seen Group Storage Helpers
// ==========================================
const SEEN_GROUPS_PREFIX = 'lingua_seen_groups_';
const MAX_SEEN_GROUPS = 60;

export function getSeenGroupIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(`${SEEN_GROUPS_PREFIX}${key}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

export function recordSeenGroupIds(
  key: string,
  groupIds: string[],
  resetFirst = false
): void {
  if (!Array.isArray(groupIds) || groupIds.length === 0) return;
  try {
    const cleanIncoming = groupIds.filter(id => typeof id === 'string' && id.trim().length > 0);
    const existing = resetFirst ? [] : getSeenGroupIds(key);
    const merged = Array.from(new Set([...cleanIncoming, ...existing])).slice(0, MAX_SEEN_GROUPS);
    localStorage.setItem(`${SEEN_GROUPS_PREFIX}${key}`, JSON.stringify(merged));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

export function clearSeenGroupIds(key: string): void {
  try {
    localStorage.removeItem(`${SEEN_GROUPS_PREFIX}${key}`);
  } catch {
    // Ignore errors
  }
}

export function formatTrackBadge(track?: string): string {
  const norm = String(track || '').trim().toLowerCase();
  const map: Record<string, string> = {
    ielts_academic: 'IELTS Academic',
    ielts_general: 'IELTS General',
    jlpt_n5: 'JLPT N5',
    jlpt_n4: 'JLPT N4',
    jlpt_n3: 'JLPT N3',
    jlpt_n2: 'JLPT N2',
    jlpt_n1: 'JLPT N1'
  };
  if (map[norm]) return map[norm];
  if (norm.startsWith('jlpt_')) return `JLPT ${norm.slice(5).toUpperCase()}`;
  if (norm.startsWith('ielts_')) {
    const sub = norm.slice(6);
    return `IELTS ${sub.charAt(0).toUpperCase()}${sub.slice(1)}`;
  }
  return norm
    .split('_')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function normalizeIeltsQuestionsByPart<
  T extends {
    id?: string;
    passagePart?: number;
    sectionNumber?: number;
    passageId?: string;
    groupId?: string;
    groupOrder?: number;
    displayNumber?: number;
  }
>(questions: readonly T[]): Array<T & { displayNumber: number }> {
  if (!Array.isArray(questions) || questions.length === 0) return [];

  // Bucket strictly by passagePart (1 -> 2 -> 3), preserving contiguous passageId & groupId sub-blocks
  const partMap = new Map<number, Array<{ item: T; originalIndex: number }>>();
  questions.forEach((item, originalIndex) => {
    const partNum = Number(item.passagePart || item.sectionNumber || 1);
    const safePart = Number.isFinite(partNum) && partNum > 0 ? partNum : 1;
    const list = partMap.get(safePart) || [];
    list.push({ item, originalIndex });
    partMap.set(safePart, list);
  });

  const sortedParts = Array.from(partMap.keys()).sort((a, b) => a - b);
  const ordered: Array<T & { displayNumber: number }> = [];

  for (const part of sortedParts) {
    const partEntries = partMap.get(part) || [];
    // Keep same passageId contiguous within each part, preserving first-seen order
    const passageOrder: string[] = [];
    const passageBuckets = new Map<string, Array<{ item: T; originalIndex: number }>>();

    for (const entry of partEntries) {
      const pKey = entry.item.passageId && entry.item.passageId.trim().length > 0
        ? `pas:${entry.item.passageId.trim()}`
        : `part:${part}`;
      if (!passageBuckets.has(pKey)) {
        passageBuckets.set(pKey, []);
        passageOrder.push(pKey);
      }
      passageBuckets.get(pKey)!.push(entry);
    }

    for (const pKey of passageOrder) {
      const pEntries = passageBuckets.get(pKey) || [];
      // Keep linked groupId sub-blocks contiguous & ordered by groupOrder inside each passage
      const groupOrderKeys: string[] = [];
      const groupBuckets = new Map<string, Array<{ item: T; originalIndex: number }>>();

      for (const entry of pEntries) {
        const gKey = entry.item.groupId && entry.item.groupId.trim().length > 0
          ? `grp:${entry.item.groupId.trim()}`
          : `item:${entry.item.id || entry.originalIndex}`;
        if (!groupBuckets.has(gKey)) {
          groupBuckets.set(gKey, []);
          groupOrderKeys.push(gKey);
        }
        groupBuckets.get(gKey)!.push(entry);
      }

      for (const gKey of groupOrderKeys) {
        const gEntries = groupBuckets.get(gKey) || [];
        gEntries.sort((a, b) => {
          const ao = typeof a.item.groupOrder === 'number' && Number.isFinite(a.item.groupOrder)
            ? a.item.groupOrder
            : a.originalIndex;
          const bo = typeof b.item.groupOrder === 'number' && Number.isFinite(b.item.groupOrder)
            ? b.item.groupOrder
            : b.originalIndex;
          if (ao !== bo) return ao - bo;
          return a.originalIndex - b.originalIndex;
        });
        for (const entry of gEntries) {
          ordered.push({
            ...entry.item,
            passagePart: part,
            sectionNumber: entry.item.sectionNumber ?? part,
            displayNumber: ordered.length + 1
          });
        }
      }
    }
  }

  return ordered;
}

export interface ExamRandomizeOptions {
  seed?: string;
  excludeGroupIds?: string[];
  shuffleOptions?: boolean;
  poolScope?: 'pack' | 'all';
  randomize?: boolean;
  drawCount?: number;
}

let backendAvailableCache: boolean | null = null;
let backendProbePromise: Promise<boolean> | null = null;

async function ensureBackendAvailable(): Promise<boolean> {
  if ((import.meta as any).env?.VITE_API_ENABLED === 'false') {
    backendAvailableCache = false;
    return false;
  }
  if (backendAvailableCache !== null) return backendAvailableCache;
  if (backendProbePromise) return backendProbePromise;

  backendProbePromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(`${BASE_URL}/health`, { signal: controller.signal });
      clearTimeout(timeoutId);
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        backendAvailableCache = false;
        return false;
      }
      const data = await res.json().catch(() => null);
      if (!data || data.backendAvailable === false || data.status === 'offline') {
        backendAvailableCache = false;
        return false;
      }
      backendAvailableCache = true;
      return true;
    } catch {
      backendAvailableCache = false;
      return false;
    } finally {
      backendProbePromise = null;
    }
  })();

  return backendProbePromise;
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const available = await ensureBackendAvailable();
  if (!available) {
    return new Response(JSON.stringify({ offline: true }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  return fetch(input, init);
}

const TRACK_EXAM_LESSON_ID: Record<string, string> = {
  jlpt_n5: 'les_n5_exam_star',
  jlpt_n4: 'les_n4_exam_star',
  jlpt_n3: 'les_n3_exam_star',
  jlpt_n2: 'les_n2_exam_star',
  jlpt_n1: 'les_n1_exam_star',
  ielts_academic: 'les_ia_mock_full_1',
  ielts_general: 'les_ig_read_1'
};

interface StaticTrackLesson {
  id: string;
  title: string;
  lesson_type: string;
  estimated_minutes: number;
  orderIndex: number;
  unit_title: string;
  pillar_title: string;
}

function getTrackCurriculumLessons(track: string): StaticTrackLesson[] {
  const curriculums = (staticDatabase as any).curriculums || {};
  const curriculum = curriculums[track];
  if (!curriculum || !Array.isArray(curriculum.pillars)) return [];
  const lessons: StaticTrackLesson[] = [];
  for (const pillar of curriculum.pillars) {
    for (const unit of pillar.units || []) {
      for (const lesson of unit.lessons || []) {
        if (!lesson?.id) continue;
        lessons.push({
          id: lesson.id,
          title: lesson.title || lesson.id,
          lesson_type: lesson.lesson_type || lesson.lessonType || 'grammar_lesson',
          estimated_minutes: lesson.estimated_minutes || lesson.estimatedMinutes || 15,
          orderIndex: lesson.orderIndex ?? lesson.order_index ?? lessons.length + 1,
          unit_title: unit.title || '',
          pillar_title: pillar.title || ''
        });
      }
    }
  }
  return lessons;
}

function readLocalStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function computeEffectiveCompletedLessonIds(track: string): {
  effectiveCompletedIds: string[];
  trackLessons: StaticTrackLesson[];
  masteredChars: string[];
  trackExamAttempts: UserExamAttemptRecord[];
} {
  const trackLessons = getTrackCurriculumLessons(track);
  const trackLessonIdSet = new Set(trackLessons.map((l) => l.id));
  const completedLessons = readLocalStringArray('lingua_completed_lessons');
  const masteredChars = readLocalStringArray('lingua_mastered_characters');
  const trackExamAttempts = getLocalStoredAttempts().filter((a) => a.levelCode === track);

  const effective = new Set<string>();
  for (const lessonId of completedLessons) {
    if (trackLessonIdSet.size === 0 || trackLessonIdSet.has(lessonId)) {
      effective.add(lessonId);
    }
  }

  // Retroactively credit real mastered Kana/Kanji milestones for JLPT N5
  if (track === 'jlpt_n5') {
    const masteredHiraganaCount = new Set(
      masteredChars.filter((c) => c.length === 1 && /[\u3041-\u3096]/.test(c))
    ).size;
    const masteredKatakanaCount = new Set(
      masteredChars.filter((c) => c.length === 1 && /[\u30A1-\u30F6]/.test(c))
    ).size;
    const masteredKanjiCount = new Set(
      masteredChars.filter((c) => c.length === 1 && /[\u4E00-\u9FAF]/.test(c))
    ).size;

    if (masteredHiraganaCount >= 40 || masteredKatakanaCount >= 40) {
      effective.add('kana_a_h');
    }
    if ((masteredHiraganaCount >= 40 && masteredKatakanaCount >= 40) || masteredKanjiCount >= 3) {
      effective.add('les_n5_vocab_1');
    }
    if (masteredKanjiCount >= 3) {
      effective.add('kanji_n5_01_nichi');
    }
  }

  // Retroactively credit track exam milestone when >= 1 real exam attempt exists for active track
  if (trackExamAttempts.length >= 1) {
    const examLessonId = TRACK_EXAM_LESSON_ID[track];
    if (examLessonId && (trackLessonIdSet.size === 0 || trackLessonIdSet.has(examLessonId))) {
      effective.add(examLessonId);
    }
  }

  return {
    effectiveCompletedIds: Array.from(effective),
    trackLessons,
    masteredChars,
    trackExamAttempts
  };
}

function syncLocalCompletedMilestones(track?: string) {
  try {
    const targetTrack = track || localStorage.getItem('lingua_active_track') || 'jlpt_n5';
    const { effectiveCompletedIds } = computeEffectiveCompletedLessonIds(targetTrack);
    if (effectiveCompletedIds.length === 0) return;

    const existing = readLocalStringArray('lingua_completed_lessons');
    const merged = Array.from(new Set([...existing, ...effectiveCompletedIds]));
    if (merged.length > existing.length) {
      localStorage.setItem('lingua_completed_lessons', JSON.stringify(merged));
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export async function fetchHealth(): Promise<{ status: string }> {
  const res = await apiFetch(`${BASE_URL}/health`);
  return res.json();
}

export async function fetchDashboard(userId = 'user_001'): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/dashboard?userId=${userId}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) return await res.json();
  } catch (err) {
    // Offline or static execution
  }
  const localTrack = (localStorage.getItem('lingua_active_track') || 'jlpt_n5') as LevelCode;
  const localDashboard = JSON.parse(JSON.stringify((staticDatabase as any).dashboard));
  localDashboard.user.activeTrack = localTrack;

  const {
    effectiveCompletedIds,
    trackLessons,
    masteredChars,
    trackExamAttempts
  } = computeEffectiveCompletedLessonIds(localTrack);

  const isJLPT = localTrack.startsWith('jlpt_');
  const trackJlptTag = isJLPT ? localTrack.replace('jlpt_', '').toLowerCase() : '';
  const trackFulltextAttempts = isJLPT
    ? getLocalJapaneseFulltextAttempts().filter(
        (a) => !a.jlptLevel || a.jlptLevel.toLowerCase() === trackJlptTag
      )
    : [];

  const totalLessons =
    trackLessons.length > 0 ? trackLessons.length : (localDashboard.totalLevelLessons || 9);
  const completedLessonsCount = effectiveCompletedIds.length;
  const localPatternProgress = readLocalPatternCourseProgress(userId);
  const hasPatternActivity =
    localPatternProgress.completedPhaseIds.length > 0 ||
    localPatternProgress.masteredComponentIds.length > 0 ||
    localPatternProgress.completedTemplateIds.length > 0 ||
    localPatternProgress.patternKanjiMastered.length > 0;
  const hasActivity =
    completedLessonsCount > 0 ||
    trackExamAttempts.length > 0 ||
    (isJLPT && (masteredChars.length > 0 || trackFulltextAttempts.length > 0 || hasPatternActivity));

  localDashboard.totalLevelLessons = totalLessons;
  localDashboard.completedLessonIds = effectiveCompletedIds;
  localDashboard.patternProgress = localPatternProgress;
  const localDueItems = getDueLocalPatternSrsItems(userId, Date.now(), localTrack);
  localDashboard.srsDueCount = localDueItems.length;
  localDashboard.user.streakDays = getEffectiveLocalStreak();
  if (hasActivity) {
    localDashboard.hasActivity = true;
    localDashboard.completedLessonsCount = completedLessonsCount;
    localDashboard.progressPct = Math.min(
      100,
      Math.round((completedLessonsCount / totalLessons) * 100)
    );
  } else {
    localDashboard.hasActivity = false;
    localDashboard.completedLessonsCount = 0;
    localDashboard.progressPct = 0;
  }

  localDashboard.recentSessions = trackExamAttempts.slice(0, 5).map((attempt) => ({
    id: attempt.id,
    session_type: 'mock_exam',
    level_code: attempt.levelCode,
    score: attempt.scaledScore,
    started_at: attempt.completedAt
  }));

  if (trackLessons.length > 0) {
    const completedSet = new Set(effectiveCompletedIds);
    const remaining = trackLessons.filter((l) => !completedSet.has(l.id));
    localDashboard.recommendedLessons =
      remaining.length > 0 ? remaining.slice(0, 3) : trackLessons.slice(0, 1);
  }

  return localDashboard;
}

export async function switchUserTrack(newTrack: LevelCode, userId = 'user_001'): Promise<any> {
  try {
    localStorage.setItem('lingua_active_track', newTrack);
    const res = await apiFetch(`${BASE_URL}/dashboard/switch-track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newTrack, userId })
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, track switched locally', err);
  }
  return { success: true, activeTrack: newTrack };
}

export async function fetchCurriculum(trackLevel: LevelCode): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/curriculum?level=${trackLevel}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, using static curriculum', err);
  }
  const curriculums = (staticDatabase as any).curriculums || {};
  const baseCurriculum = curriculums[trackLevel] || curriculums['jlpt_n5'] || { pillars: [], roadmap: [] };
  const { effectiveCompletedIds } = computeEffectiveCompletedLessonIds(trackLevel);
  return {
    ...baseCurriculum,
    completedLessonIds: Array.from(
      new Set([...(baseCurriculum.completedLessonIds || []), ...effectiveCompletedIds])
    )
  };
}

export async function fetchLesson(lessonId: string): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/curriculum/lessons/${lessonId}`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, locating static lesson', err);
  }
  const curriculums = (staticDatabase as any).curriculums || {};
  for (const c of Object.values(curriculums) as any[]) {
    if (!c.pillars) continue;
    for (const p of c.pillars) {
      for (const u of p.units || []) {
        for (const l of u.lessons || []) {
          if (l.id === lessonId) return { lesson: l, unit: u };
        }
      }
    }
  }
  return { lesson: { id: lessonId, title: 'Practice Lesson', content: '' } };
}

export async function fetchSRSQueue(
  userId = 'user_001',
  activeTrack?: LevelCode | string
): Promise<{ count: number; items: SRSItem[] }> {
  try {
    const res = await apiFetch(`${BASE_URL}/srs/queue?userId=${userId}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, using static SRS queue', err);
  }
  const resolvedTrack = activeTrack || (() => {
    try { return localStorage.getItem('lingua_active_track') || undefined; } catch { return undefined; }
  })();
  const localDue = getDueLocalPatternSrsItems(userId, Date.now(), resolvedTrack);
  return { count: localDue.length, items: localDue };
}

export async function submitSRSReview(srsItemId: string, grade: 1 | 2 | 3 | 4): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/srs/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ srsItemId, grade })
    });
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      const data = await res.json();
      recordLocalStudyActivity();
      return data;
    }
  } catch (err) {
    console.warn('Backend unavailable, recording SRS review locally', err);
  }
  const nextReviewDays = grade === 1 ? 0.01 : grade === 2 ? 1 : grade === 3 ? 3 : 6;
  try {
    const stored = getLocalPatternSrsItems();
    const idx = stored.findIndex((item) => item.id === srsItemId);
    if (idx !== -1) {
      const target = stored[idx];
      const nextDue = new Date(Date.now() + nextReviewDays * 24 * 3600 * 1000).toISOString();
      stored[idx] = {
        ...target,
        state: grade === 1 ? 'relearning' : 'review',
        repetitions: (target.repetitions || 0) + 1,
        lapses: grade === 1 ? (target.lapses || 0) + 1 : target.lapses || 0,
        intervalDays: nextReviewDays,
        easeFactor: Math.max(1.3, (target.easeFactor || 2.5) + (grade === 4 ? 0.15 : grade === 1 ? -0.2 : 0)),
        lastReviewedAt: new Date().toISOString(),
        dueDate: nextDue
      };
      localStorage.setItem(LOCAL_PATTERN_SRS_KEY, JSON.stringify(stored));
    }
  } catch {
    // Ignore local storage errors
  }
  recordLocalStudyActivity();
  return { success: true, srsItemId, grade, nextReviewDays: grade >= 3 ? 3 : 1 };
}

export async function startSession(payload: {
  userId?: string;
  sessionType: string;
  trackCode: string;
  levelCode: string;
}): Promise<{ sessionId: string; startedAt: string }> {
  try {
    const res = await apiFetch(`${BASE_URL}/sessions/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, creating local session', err);
  }
  return {
    sessionId: `local_sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    startedAt: new Date().toISOString()
  };
}

export async function submitSession(
  sessionId: string,
  answers: Record<string, any>,
  timeSpentSec: number,
  isAbandoned?: boolean
): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/sessions/${sessionId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers, timeSpentSec, isAbandoned: !!isAbandoned })
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, local session submit', err);
  }
  return { success: true, sessionId, isLocal: true };
}

export async function evaluateWritingEssay(essayText: string, taskType = 2, level = 'jlpt_n5'): Promise<WritingEvaluationResult> {
  try {
    const res = await apiFetch(`${BASE_URL}/studio/writing/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ essayText, taskType, level })
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, evaluating writing locally', err);
  }
  const words = essayText.trim().split(/\s+/).filter(Boolean);
  return {
    score: Math.min(100, Math.max(50, words.length * 2)),
    feedback: `Esai Anda memiliki ${words.length} kata. Struktur kalimat dan koherensi gagasan tersampaikan dengan baik.`,
    grammarErrors: [],
    lexicalRichness: 0.8
  } as any;
}

export async function fetchModelAnswer(level = 'jlpt_n5'): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/studio/writing/model-answer?level=${level}`);
    if (res.ok) return await res.json();
  } catch (err) {}
  return {
    modelAnswer: '{私|わたし}は{毎日|まいにち}{日本語|にほんご}を{勉強|べんきょう}しています。{将来|しょうらい}、{日本|にほん}の{大学|だいがく}で{学|まな}びたいからです。',
    explanation: 'Contoh jawaban model menggunakan tata bahasa ~kara desu untuk menyatakan alasan.'
  };
}

export async function fetchWritingPrompt(level = 'jlpt_n5'): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/studio/writing/prompt?level=${level}`);
    if (res.ok) return await res.json();
  } catch (err) {}
  return {
    title: '{私|わたし}の{目標|もくひょう} (Target Saya)',
    instructions: 'Tuliskan esai pendek 100-150 kata tentang target belajar Anda.',
    minWords: 80,
    maxWords: 200
  };
}

export async function fetchKanjiList(level?: string): Promise<any[]> {
  try {
    const res = await apiFetch(`${BASE_URL}/kanji${level ? `?level=${level}` : ''}`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, using static kanji list', err);
  }
  const list = (staticDatabase as any).kanjiList || [];
  if (level) {
    return list.filter((k: any) => k.jlpt_level === level.toUpperCase());
  }
  return list;
}

export async function fetchKanjiCatalog(level?: string, search?: string, limit = 60, offset = 0): Promise<{
  total: number;
  limit: number;
  offset: number;
  stats: Record<string, number>;
  items: any[];
}> {
  try {
    const params = new URLSearchParams();
    if (level && level !== 'ALL') params.append('level', level);
    if (search) params.append('search', search);
    params.append('limit', String(limit));
    params.append('offset', String(offset));
    const res = await apiFetch(`${BASE_URL}/kanji/catalog?${params.toString()}`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, using static kanji catalog', err);
  }

  let catalog = joyoCatalogData as any[];

  // 1. Filter by JLPT level
  if (level && level !== 'ALL') {
    const targetLvl = level.toUpperCase();
    catalog = catalog.filter(k => k.jlptLevel === targetLvl);
  }

  // 2. Filter by search query
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    catalog = catalog.filter(k => 
      k.character === q ||
      (k.meanings || []).some((m: string) => m.toLowerCase().includes(q)) ||
      (k.onYomi || []).some((r: string) => r.toLowerCase().includes(q)) ||
      (k.kunYomi || []).some((r: string) => r.toLowerCase().includes(q))
    );
  }

  const stats = {
    total: 2136,
    N5: 81,
    N4: 168,
    N3: 369,
    N2: 369,
    N1: 1149
  };

  return {
    total: catalog.length,
    limit,
    offset,
    stats,
    items: catalog.slice(offset, offset + limit)
  };
}

export async function fetchJoyoDetail(character: string): Promise<any> {
  const cleanChar = character.replace(/^.*_/, '');
  try {
    const res = await apiFetch(`${BASE_URL}/kanji/detail/${encodeURIComponent(cleanChar)}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      return await res.json();
    }
  } catch (err) {
    // Offline or static execution
  }
  const catalog = joyoCatalogData as any[];
  const item = catalog.find((c: any) => c.character === cleanChar || c.id === character || c.character === character);
  const strokeSeed = KANJI_SEEDS.find(k => k.character === cleanChar || k.id === character);

  // Check KanjiVG vector dataset (pre-bundled 2,136 Jōyō Kanji)
  let strokes = strokeSeed ? strokeSeed.strokes : null;
  if (!strokes) {
    strokes = getCachedOrPreloadedVector(cleanChar) || await loadKanjiVgVector(cleanChar);
  }

  if (item) {
    return {
      ...item,
      strokePaths: strokes ? strokes.map(s => s.svgPath) : [],
      strokeMetadata: strokes || [],
      hasStrokeVector: Boolean(strokes && strokes.length > 0)
    };
  }
  return {
    id: `joyo_${cleanChar}`,
    character: cleanChar,
    onYomi: strokeSeed ? [strokeSeed.onYomi] : [],
    kunYomi: strokeSeed ? [strokeSeed.kunYomi] : [],
    meanings: strokeSeed ? [strokeSeed.englishGloss] : [],
    strokeCount: strokes?.length || strokeSeed?.strokeCount || 1,
    strokePaths: strokes ? strokes.map(s => s.svgPath) : [],
    strokeMetadata: strokes || [],
    hasStrokeVector: Boolean(strokes && strokes.length > 0)
  };
}

export async function scheduleKanjiSrs(character: string, pacing: 'SUSTAINABLE' | 'SPRINT' = 'SUSTAINABLE'): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/kanji/schedule-srs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character, pacing })
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, scheduling SRS locally', err);
  }
  return {
    success: true,
    character,
    pacing,
    message: `Kanji 「${character}」 dijadwalkan ke dek latihan SRS!`
  };
}

export async function fetchKanjiDetail(kanjiId: string): Promise<KanjiStrokeData> {
  try {
    const res = await apiFetch(`${BASE_URL}/kanji/${kanjiId}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      return await res.json();
    }
  } catch (err) {
    // Offline or static execution
  }

  // 1. Look in Kana seeds
  const kana = KANA_SEEDS.find(k => k.id === kanjiId || k.character === kanjiId);
  if (kana) {
    return {
      id: kana.id,
      character: kana.character,
      jlptLevel: kana.syllabary,
      onYomi: kana.romaji,
      kunYomi: kana.romaji,
      englishGloss: `${kana.syllabary} syllable: ${kana.romaji}`,
      radical: kana.character,
      strokeCount: kana.strokeCount,
      strokePaths: kana.strokes.map(s => s.svgPath),
      strokeMetadata: kana.strokes
    };
  }

  // 2. Look in Kanji seeds
  const kanji = KANJI_SEEDS.find(k => k.id === kanjiId || k.character === kanjiId);
  if (kanji) {
    return {
      id: kanji.id,
      character: kanji.character,
      jlptLevel: kanji.jlptLevel,
      onYomi: kanji.onYomi,
      kunYomi: kanji.kunYomi,
      englishGloss: kanji.englishGloss,
      radical: kanji.radical,
      strokeCount: kanji.strokeCount,
      strokePaths: kanji.strokes.map(s => s.svgPath),
      strokeMetadata: kanji.strokes
    };
  }

  // Extract character for 2,136 Joyo catalog lookup
  const catalog = joyoCatalogData as any[];
  const joyo = catalog.find((c: any) => c.id === kanjiId || c.character === kanjiId || kanjiId.endsWith(`_${c.character}`));
  const targetChar = joyo?.character || (kanjiId.length === 1 ? kanjiId : kanjiId.split('_').pop() || kanjiId);

  // Check KanjiVG vector dataset (pre-bundled 81 N5 + 乙 or dynamic load)
  const strokes = getCachedOrPreloadedVector(targetChar) || await loadKanjiVgVector(targetChar);

  // 3. Look in Joyo catalog
  if (joyo) {
    return {
      id: joyo.id,
      character: joyo.character,
      jlptLevel: joyo.jlptLevel || 'N5',
      onYomi: Array.isArray(joyo.onYomi) ? joyo.onYomi.join('、') : joyo.onYomi,
      kunYomi: Array.isArray(joyo.kunYomi) ? joyo.kunYomi.join('、') : joyo.kunYomi,
      englishGloss: Array.isArray(joyo.meanings) ? joyo.meanings.join(', ') : joyo.englishGloss || '',
      radical: joyo.primaryRadical || joyo.radical || joyo.character,
      strokeCount: strokes?.length || joyo.strokeCount || 1,
      strokePaths: strokes ? strokes.map(s => s.svgPath) : [],
      strokeMetadata: strokes || []
    };
  }

  if (strokes && strokes.length > 0) {
    return {
      id: `kanji_${targetChar}`,
      character: targetChar,
      jlptLevel: 'N5',
      onYomi: '',
      kunYomi: '',
      englishGloss: targetChar,
      radical: targetChar,
      strokeCount: strokes.length,
      strokePaths: strokes.map(s => s.svgPath),
      strokeMetadata: strokes
    };
  }

  // Fallback default
  return {
    id: kanjiId,
    character: targetChar.length === 1 ? targetChar : 'あ',
    jlptLevel: 'HIRAGANA',
    onYomi: 'a',
    kunYomi: 'a',
    englishGloss: 'Syllable a',
    radical: 'あ',
    strokeCount: 3,
    strokePaths: (KANA_SEEDS[0]?.strokes || []).map(s => s.svgPath),
    strokeMetadata: KANA_SEEDS[0]?.strokes || []
  };
}

export async function saveKanjiAttempt(
  kanjiId: string,
  data: {
    userId?: string;
    mode: 'guided' | 'strict_memory';
    hitsujunOrderPct: number;
    geometrySimilarityPct: number;
    compositeScore: number;
    timeSpentSec: number;
  }
): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/kanji/${kanjiId}/attempt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, saving kanji attempt locally', err);
  }
  return {
    success: true,
    compositeScore: data.compositeScore,
    masteryBadge: data.compositeScore >= 80 ? 'MASTERED' : 'IN_PROGRESS'
  };
}

export async function recordKanjiPractice(data: {
  userId?: string;
  character: string;
  syllabary?: string;
  kanjiId?: string;
  score?: number;
  timeSpentSec?: number;
  strokeCount?: number;
  strokeOrderCompliance?: number;
  geometrySimilarity?: number;
}): Promise<{
  success: boolean;
  sessionId: string;
  character: string;
  completedSessions: number;
  progressPct: number;
  streakDays: number;
  xpGained: number;
  message: string;
}> {
  // Always keep local mastered characters and earned curriculum milestones synced
  try {
    const mastered = readLocalStringArray('lingua_mastered_characters');
    let changed = false;
    if ((data.score ?? 100) >= 80) {
      if (data.character && !mastered.includes(data.character)) {
        mastered.push(data.character);
        changed = true;
      }
      if (data.kanjiId && !mastered.includes(data.kanjiId)) {
        mastered.push(data.kanjiId);
        changed = true;
      }
      if (changed) {
        localStorage.setItem('lingua_mastered_characters', JSON.stringify(mastered));
      }
      syncLocalCompletedMilestones();
    }
  } catch {}

  try {
    const res = await apiFetch(`${BASE_URL}/kanji/record-practice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, recording kanji practice locally', err);
  }

  const activeTrack = localStorage.getItem('lingua_active_track') || 'jlpt_n5';
  const { effectiveCompletedIds, trackLessons } = computeEffectiveCompletedLessonIds(activeTrack);
  const totalLessons = trackLessons.length > 0 ? trackLessons.length : 9;
  const computedProgressPct = Math.min(
    100,
    Math.round((effectiveCompletedIds.length / totalLessons) * 100)
  );

  const localStreak = recordLocalStudyActivity();
  if ((data.score ?? 100) < 60 && data.character) {
    enqueueLocalWeakSrsItems(
      [
        {
          prompt: data.character,
          itemType: 'kanji',
          referenceId: data.kanjiId || data.character,
          meaning: data.syllabary ? `${data.syllabary} character ${data.character}` : data.character,
          explanation: `Practice score ${data.score ?? 0}% — review stroke order and reading.`
        }
      ],
      localStorage.getItem('lingua_active_track') || 'jlpt_n5',
      data.userId || 'user_001'
    );
  }

  return {
    success: true,
    sessionId: `local_kwa_${Date.now()}`,
    character: data.character,
    completedSessions: Math.max(1, effectiveCompletedIds.length),
    progressPct: computedProgressPct,
    streakDays: localStreak,
    xpGained: 25,
    message: `Praktik 「${data.character}」 berhasil disimpan secara lokal!`
  };
}

export async function fetchMasteredCharacters(userId = 'user_001'): Promise<string[]> {
  try {
    const res = await apiFetch(`${BASE_URL}/kanji/mastered-characters?userId=${userId}`);
    const ct = res.headers.get('content-type');
    if (!res.ok || !ct || !ct.includes('application/json')) throw new Error(`HTTP error ${res.status}`);
    const data = await res.json();
    const characters: string[] = data.characters || data.masteredCharacters || [];
    try {
      const local = readLocalStringArray('lingua_mastered_characters');
      const combined = Array.from(new Set([...characters, ...local]));
      localStorage.setItem('lingua_mastered_characters', JSON.stringify(combined));
      return combined;
    } catch {
      return characters;
    }
  } catch (err) {
    console.warn('Fallback to local mastered characters', err);
    return readLocalStringArray('lingua_mastered_characters');
  }
}

// =========================================================================
// PATTERN-BASED KANJI COURSE PROGRESS & STATIC LOCAL FSRS QUEUE
// =========================================================================

export const PATTERN_PROGRESS_STORAGE_KEY = 'lingua_pattern_kanji_progress';
export const LOCAL_PATTERN_SRS_KEY = 'lingua_local_pattern_srs_queue';

export interface QueuedPatternSrsResult {
  id: string;
  action: 'created' | 'updated';
  itemType: PatternSrsQueueCardInput['itemType'];
  prompt: string;
  phoneticFamilyId?: string;
  dueDate: string;
  staggerOffsetHours: number;
}

export function createEmptyPatternCourseProgress(userId = 'user_001'): PatternCourseProgress {
  return {
    userId,
    completedPhaseIds: [],
    masteredComponentIds: [],
    unlockedFamilyIds: [],
    completedTemplateIds: [],
    patternKanjiMastered: [],
    contextualQuizAccuracyPct: 0
  };
}

function sanitizeLocalStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw
        .filter((v): v is string => typeof v === 'string')
        .map((v) => v.trim())
        .filter(Boolean)
    )
  );
}

export function readLocalPatternCourseProgress(userId = 'user_001'): PatternCourseProgress {
  try {
    const raw = localStorage.getItem(PATTERN_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyPatternCourseProgress(userId);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyPatternCourseProgress(userId);
    return {
      userId: typeof parsed.userId === 'string' && parsed.userId.trim() ? parsed.userId.trim() : userId,
      completedPhaseIds: sanitizeLocalStringList(parsed.completedPhaseIds),
      masteredComponentIds: sanitizeLocalStringList(parsed.masteredComponentIds),
      unlockedFamilyIds: sanitizeLocalStringList(parsed.unlockedFamilyIds),
      completedTemplateIds: sanitizeLocalStringList(parsed.completedTemplateIds),
      patternKanjiMastered: sanitizeLocalStringList(parsed.patternKanjiMastered),
      contextualQuizAccuracyPct: Number.isFinite(Number(parsed.contextualQuizAccuracyPct))
        ? Math.max(0, Math.min(100, Number(parsed.contextualQuizAccuracyPct)))
        : 0,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined
    };
  } catch {
    return createEmptyPatternCourseProgress(userId);
  }
}

export function getLocalPatternSrsItems(userId = 'user_001'): SRSItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_PATTERN_SRS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is SRSItem => Boolean(item && item.id && item.prompt && (!item.userId || item.userId === userId)));
  } catch {
    return [];
  }
}

export function getDueLocalPatternSrsItems(
  userId = 'user_001',
  nowMs: number = Date.now(),
  activeTrack?: string
): SRSItem[] {
  const trackLower = (activeTrack || '').toLowerCase();
  const isIeltsTrack = trackLower.startsWith('ielts_');
  const isJlptTrack = trackLower.startsWith('jlpt_');

  return getLocalPatternSrsItems(userId).filter((item) => {
    const dueMs = Date.parse(item.dueDate || '');
    const isDue = Number.isNaN(dueMs) || dueMs <= nowMs + 60_000;
    if (!isDue) return false;

    if (!activeTrack) return true;
    const itemTrack = String((item.backContent as any)?.trackCode || '').toLowerCase();
    if (isIeltsTrack) {
      if (itemTrack.startsWith('ielts')) return true;
      if (itemTrack.startsWith('jlpt')) return false;
      // Exclude Japanese-only pattern/kanji cards when viewing IELTS
      return item.itemType !== 'kanji' && item.itemType !== 'radical' && item.itemType !== 'phonetic_family';
    }
    if (isJlptTrack) {
      if (itemTrack.startsWith('ielts')) return false;
      return true;
    }
    return true;
  });
}

export interface WeakLocalSrsCardInput {
  prompt: string;
  itemType?: SRSItem['itemType'];
  referenceId?: string;
  meaning: string;
  explanation?: string;
}

/**
 * Enqueues missed/weak items into the unified local SRS queue with dueDate = now.
 * Deduplicates by itemType::prompt and emits study-activity update event.
 */
export function enqueueLocalWeakSrsItems(
  cards: WeakLocalSrsCardInput[],
  trackCode: string,
  userId = 'user_001'
): number {
  if (!Array.isArray(cards) || cards.length === 0) return 0;
  const nowIso = new Date().toISOString();
  const existing = getLocalPatternSrsItems(userId);
  const updated = [...existing];
  let changed = 0;

  for (const card of cards) {
    const prompt = (card.prompt || '').trim();
    if (!prompt) continue;
    const itemType: SRSItem['itemType'] = card.itemType || (trackCode.startsWith('ielts') ? 'vocab' : 'kanji');
    const idx = updated.findIndex(
      (it) => it.itemType === itemType && it.prompt.trim() === prompt
    );
    const backContent = {
      englishMeaning: card.meaning || prompt,
      meaning: card.meaning || prompt,
      explanation: card.explanation || '',
      trackCode
    } as any;

    if (idx !== -1) {
      updated[idx] = {
        ...updated[idx],
        state: 'relearning',
        lapses: (updated[idx].lapses || 0) + 1,
        dueDate: nowIso,
        backContent: { ...(updated[idx].backContent as any), ...backContent }
      };
      changed += 1;
    } else {
      updated.push({
        id: `srs_local_weak_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        userId,
        itemType,
        referenceId: card.referenceId || prompt,
        prompt,
        backContent,
        state: 'new',
        step: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        stability: 1.0,
        difficulty: 5.0,
        repetitions: 0,
        lapses: 1,
        dueDate: nowIso
      });
      changed += 1;
    }
  }

  if (changed > 0) {
    try {
      localStorage.setItem(LOCAL_PATTERN_SRS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota / privacy errors
    }
    emitStudyActivityUpdated();
  }
  return changed;
}

function queueLocalPatternSrsCards(
  userId: string,
  cards: PatternSrsQueueCardInput[],
  now: Date = new Date()
): QueuedPatternSrsResult[] {
  if (!Array.isArray(cards) || cards.length === 0) return [];
  const existingItems = getLocalPatternSrsItems(userId);
  const existingFamilyCounts = new Map<string, number>();

  for (const item of existingItems) {
    const famId = (item.backContent as any)?.phoneticFamilyId;
    if (typeof famId === 'string' && famId.trim()) {
      existingFamilyCounts.set(famId.trim(), (existingFamilyCounts.get(famId.trim()) || 0) + 1);
    }
  }

  const batchFamilyCounts = new Map<string, number>(existingFamilyCounts);
  const results: QueuedPatternSrsResult[] = [];
  const updatedList: SRSItem[] = [...existingItems];

  for (const card of cards) {
    const prompt = (card.prompt || '').trim();
    if (!prompt || !card.backContent?.englishMeaning) continue;

    const familyId =
      typeof card.phoneticFamilyId === 'string' && card.phoneticFamilyId.trim()
        ? card.phoneticFamilyId.trim()
        : undefined;

    const existingIdx = updatedList.findIndex(
      (item) => item.itemType === card.itemType && item.prompt === prompt
    );

    const storedBackContent: SRSItem['backContent'] & { phoneticFamilyId?: string } = {
      ...card.backContent,
      ...(familyId ? { phoneticFamilyId: familyId } : {})
    };

    if (existingIdx !== -1) {
      updatedList[existingIdx] = {
        ...updatedList[existingIdx],
        referenceId: card.referenceId || updatedList[existingIdx].referenceId,
        backContent: storedBackContent
      };
      results.push({
        id: updatedList[existingIdx].id,
        action: 'updated',
        itemType: card.itemType,
        prompt,
        ...(familyId ? { phoneticFamilyId: familyId } : {}),
        dueDate: updatedList[existingIdx].dueDate,
        staggerOffsetHours: 0
      });
      continue;
    }

    let staggerOffsetHours = 0;
    if (familyId) {
      const seenCount = batchFamilyCounts.get(familyId) || 0;
      if (seenCount === 1) {
        staggerOffsetHours = 4;
      } else if (seenCount === 2) {
        staggerOffsetHours = 24;
      } else if (seenCount >= 3) {
        staggerOffsetHours = 24 * (seenCount - 1);
      }
      batchFamilyCounts.set(familyId, seenCount + 1);
    }

    const dueDate = new Date(now.getTime() + staggerOffsetHours * 3600 * 1000).toISOString();
    const id = `srs_pat_local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const newItem: SRSItem = {
      id,
      userId,
      itemType: card.itemType,
      referenceId: card.referenceId,
      prompt,
      backContent: storedBackContent,
      state: 'new',
      step: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      stability: 1.0,
      difficulty: 5.0,
      repetitions: 0,
      lapses: 0,
      dueDate
    };
    updatedList.push(newItem);

    results.push({
      id,
      action: 'created',
      itemType: card.itemType,
      prompt,
      ...(familyId ? { phoneticFamilyId: familyId } : {}),
      dueDate,
      staggerOffsetHours
    });
  }

  try {
    localStorage.setItem(LOCAL_PATTERN_SRS_KEY, JSON.stringify(updatedList));
  } catch {
    // Ignore quota errors
  }

  return results;
}

export async function fetchPatternCourseProgress(userId = 'user_001'): Promise<PatternCourseProgress> {
  try {
    const res = await apiFetch(`${BASE_URL}/kanji/pattern/progress?userId=${encodeURIComponent(userId)}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      const data = (await res.json()) as PatternCourseProgress;
      try {
        localStorage.setItem(PATTERN_PROGRESS_STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage write errors
      }
      return data;
    }
  } catch {
    // Offline or static Cloudflare Pages SPA fallback
  }
  return readLocalPatternCourseProgress(userId);
}

export async function savePatternCourseProgress(
  payload: PatternCourseProgressSavePayload
): Promise<{
  success: boolean;
  progress: PatternCourseProgress;
  queuedSrsCards: QueuedPatternSrsResult[];
}> {
  const userId = payload.userId?.trim() || 'user_001';
  const current = readLocalPatternCourseProgress(userId);

  const nextProgress: PatternCourseProgress = {
    userId,
    completedPhaseIds:
      payload.completedPhaseIds !== undefined
        ? sanitizeLocalStringList(payload.completedPhaseIds)
        : current.completedPhaseIds,
    masteredComponentIds:
      payload.masteredComponentIds !== undefined
        ? sanitizeLocalStringList(payload.masteredComponentIds)
        : current.masteredComponentIds,
    unlockedFamilyIds:
      payload.unlockedFamilyIds !== undefined
        ? sanitizeLocalStringList(payload.unlockedFamilyIds)
        : current.unlockedFamilyIds,
    completedTemplateIds:
      payload.completedTemplateIds !== undefined
        ? sanitizeLocalStringList(payload.completedTemplateIds)
        : current.completedTemplateIds,
    patternKanjiMastered:
      payload.patternKanjiMastered !== undefined
        ? sanitizeLocalStringList(payload.patternKanjiMastered)
        : current.patternKanjiMastered,
    contextualQuizAccuracyPct:
      payload.contextualQuizAccuracyPct !== undefined && Number.isFinite(Number(payload.contextualQuizAccuracyPct))
        ? Math.max(0, Math.min(100, Math.round(Number(payload.contextualQuizAccuracyPct) * 100) / 100))
        : current.contextualQuizAccuracyPct,
    updatedAt: new Date().toISOString()
  };

  try {
    localStorage.setItem(PATTERN_PROGRESS_STORAGE_KEY, JSON.stringify(nextProgress));
    if (nextProgress.patternKanjiMastered.length > 0) {
      const mastered = readLocalStringArray('lingua_mastered_characters');
      let changed = false;
      for (const ch of nextProgress.patternKanjiMastered) {
        if (ch.length === 1 && !mastered.includes(ch)) {
          mastered.push(ch);
          changed = true;
        }
      }
      if (changed) {
        localStorage.setItem('lingua_mastered_characters', JSON.stringify(mastered));
      }
      syncLocalCompletedMilestones();
    }
  } catch {
    // Ignore storage write errors
  }

  try {
    const res = await apiFetch(`${BASE_URL}/kanji/pattern/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, userId })
    });
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      const data = await res.json();
      if (data?.progress) {
        try {
          localStorage.setItem(PATTERN_PROGRESS_STORAGE_KEY, JSON.stringify(data.progress));
        } catch {}
      }
      return data;
    }
  } catch {
    // Static Cloudflare Pages SPA fallback
  }

  const queuedSrsCards = queueLocalPatternSrsCards(userId, payload.queueSrsCards || []);
  return {
    success: true,
    progress: nextProgress,
    queuedSrsCards
  };
}

export async function fetchAnalytics(userId = 'user_001'): Promise<DiagnosticAnalytics> {
  try {
    const res = await apiFetch(`${BASE_URL}/analytics?userId=${userId}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      return await res.json();
    }
  } catch (err) {
    // Offline or static execution — build authentic telemetry from localStorage
  }

  const activeTrack = (localStorage.getItem('lingua_active_track') || 'jlpt_n5') as LevelCode;
  const isJLPT = activeTrack.startsWith('jlpt_');
  const isCombinedN5N4 = activeTrack === 'jlpt_n5' || activeTrack === 'jlpt_n4';
  const targetScore = isJLPT ? (activeTrack === 'jlpt_n5' ? 80 : 90) : 7.0;

  const trackExamAttempts = getLocalStoredAttempts()
    .filter((a) => a.levelCode === activeTrack)
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());

  // True empty state when no real exam attempts exist yet (zero synthetic scores)
  if (trackExamAttempts.length === 0) {
    return {
      activeTrack,
      projectedScore: 0,
      targetScore,
      confidenceInterval: [0, 0],
      history: [],
      jlptSectionalGauges: isJLPT
        ? {
            languageKnowledge: {
              score: 0,
              max: isCombinedN5N4 ? 120 : 60,
              cutoff: isCombinedN5N4 ? 38 : 19,
              isCasualty: false
            },
            reading: isCombinedN5N4
              ? undefined
              : { score: 0, max: 60, cutoff: 19, isCasualty: false },
            listening: { score: 0, max: 60, cutoff: 19, isCasualty: false },
            total: { score: 0, max: 180, passThreshold: targetScore, passed: false }
          }
        : undefined,
      radarCompetencies: [],
      srsMemoryHealth: {
        retentionProbabilityPct: 0,
        dueToday: 0,
        upcoming7Days: [0, 0, 0, 0, 0, 0, 0]
      },
      criticalWeakSpots: []
    };
  }

  // Compute authentic projected score from real recorded attempts (exponential recency weight)
  const K = trackExamAttempts.length;
  let sumWeight = 0;
  const weights: number[] = [];
  for (let k = 0; k < K; k++) {
    const w = Math.exp(0.5 * k);
    weights.push(w);
    sumWeight += w;
  }
  let weightedSum = 0;
  for (let k = 0; k < K; k++) {
    weightedSum += (weights[k] / sumWeight) * trackExamAttempts[k].scaledScore;
  }

  let projectedScore = weightedSum;
  if (!isJLPT) {
    const floor = Math.floor(projectedScore);
    const frac = projectedScore - floor;
    if (frac < 0.25) projectedScore = floor;
    else if (frac < 0.75) projectedScore = floor + 0.5;
    else projectedScore = floor + 1.0;
  } else {
    projectedScore = Math.round(projectedScore);
  }

  const scores = trackExamAttempts.map((a) => a.scaledScore);
  const minScore = Math.min(...scores);
  const maxScore = Math.max(...scores);
  const confidenceInterval: [number, number] = isJLPT
    ? [Math.max(0, Math.round(Math.min(minScore, projectedScore - 5))), Math.min(180, Math.round(Math.max(maxScore, projectedScore + 5)))]
    : [Math.max(0, Number(Math.min(minScore, projectedScore - 0.5).toFixed(1))), Math.min(9, Number(Math.max(maxScore, projectedScore + 0.5).toFixed(1)))];

  const history = trackExamAttempts.map((a) => ({
    date: a.completedAt,
    score: a.scaledScore
  }));

  const latest = trackExamAttempts[K - 1];
  const breakdown = latest.sectionalBreakdown || {};

  let jlptSectionalGauges: DiagnosticAnalytics['jlptSectionalGauges'] = undefined;
  if (isJLPT) {
    const lk = breakdown.languageKnowledge;
    const rd = breakdown.reading;
    const ls = breakdown.listening;

    if (isCombinedN5N4) {
      const combinedCorrect = (lk?.correct || 0) + (rd?.correct || 0);
      const combinedTotal = (lk?.total || 0) + (rd?.total || 0);
      const lkScore =
        combinedTotal > 0
          ? Math.round((combinedCorrect / combinedTotal) * 120)
          : Math.min(120, Math.round((latest.scaledScore / 180) * 120));
      const lsScore =
        ls && ls.total > 0
          ? Math.round((ls.correct / ls.total) * 60)
          : Math.max(0, Math.min(60, latest.scaledScore - lkScore));

      jlptSectionalGauges = {
        languageKnowledge: {
          score: lkScore,
          max: 120,
          cutoff: 38,
          isCasualty: lkScore < 38
        },
        listening: {
          score: lsScore,
          max: 60,
          cutoff: 19,
          isCasualty: lsScore < 19
        },
        total: {
          score: latest.scaledScore,
          max: 180,
          passThreshold: targetScore,
          passed: Boolean(latest.passed)
        }
      };
    } else {
      const lkScore = lk && lk.total > 0 ? Math.round((lk.correct / lk.total) * 60) : 0;
      const rdScore = rd && rd.total > 0 ? Math.round((rd.correct / rd.total) * 60) : 0;
      const lsScore = ls && ls.total > 0 ? Math.round((ls.correct / ls.total) * 60) : 0;

      jlptSectionalGauges = {
        languageKnowledge: { score: lkScore, max: 60, cutoff: 19, isCasualty: lkScore < 19 },
        reading: { score: rdScore, max: 60, cutoff: 19, isCasualty: rdScore < 19 },
        listening: { score: lsScore, max: 60, cutoff: 19, isCasualty: lsScore < 19 },
        total: {
          score: latest.scaledScore,
          max: 180,
          passThreshold: targetScore,
          passed: Boolean(latest.passed)
        }
      };
    }
  }

  const sectionLabelMap: Record<string, string> = {
    languageKnowledge: 'Language Knowledge',
    reading: 'Reading Comprehension',
    listening: 'Listening Comprehension',
    writing: 'Writing',
    speaking: 'Speaking'
  };

  const radarCompetencies = Object.entries(breakdown)
    .filter(([, val]) => val && val.total > 0)
    .map(([key, val]) => ({
      skill: sectionLabelMap[key] || key,
      studentScore: val.percentage,
      benchmark: 80
    }));

  const criticalWeakSpots = Object.entries(breakdown)
    .filter(([, val]) => val && val.total > 0 && val.percentage < 60)
    .map(([key, val]) => ({
      tag: key,
      label: sectionLabelMap[key] || key,
      attempts: K,
      accuracyPct: val.percentage,
      masteryIndex: Math.round((val.percentage / 100) * 100) / 100,
      isCritical: val.percentage < 50
    }));

  return {
    activeTrack,
    projectedScore,
    targetScore,
    confidenceInterval,
    history,
    jlptSectionalGauges,
    radarCompetencies,
    srsMemoryHealth: {
      retentionProbabilityPct: 0,
      dueToday: 0,
      upcoming7Days: [0, 0, 0, 0, 0, 0, 0]
    },
    criticalWeakSpots
  };
}

// Speaking Studio APIs
export async function fetchSpeakingPackages(): Promise<{ packages: any[] }> {
  try {
    const res = await apiFetch(`${BASE_URL}/speaking/packages`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, using static speaking packages', err);
  }
  return (staticDatabase as any).speakingPackages || { packages: [] };
}

export async function fetchSpeakingPackage(packageId: string): Promise<{ package: SpeakingExamPackage }> {
  try {
    const res = await apiFetch(`${BASE_URL}/speaking/packages/${packageId}`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, using static speaking package', err);
  }
  const packages = (staticDatabase as any).speakingPackages?.packages || [];
  const found = packages.find((p: any) => p.id === packageId) || packages[0];
  return { package: found };
}

export async function evaluateSpeaking(payload: {
  transcript: string;
  durationSeconds: number;
  silentPausesCount?: number;
  hesitationCount?: number;
  packageId?: string;
  partNumber?: number;
  promptTitle?: string;
  userId?: string;
}): Promise<SpeakingDiagnosticEvaluationResult & { sessionId?: string }> {
  try {
    const res = await apiFetch(`${BASE_URL}/speaking/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      return await res.json();
    }
  } catch (err) {
    // Offline / static execution
  }

  const cleanTranscript = (payload.transcript || '').trim();
  const words = cleanTranscript.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const duration = Math.max(1, payload.durationSeconds || 1);
  const wpm = wordCount > 0 ? Math.round((wordCount / duration) * 60) : 0;

  const lowerWords = words.map(w => w.toLowerCase().replace(/[^a-z']/g, '')).filter(Boolean);
  const uniqueWords = new Set(lowerWords);
  const uniqueWordsCount = uniqueWords.size;
  const typeTokenRatio = wordCount > 0 ? Number((uniqueWordsCount / wordCount).toFixed(2)) : 0;

  // Detect complex clause connectors
  const complexMarkers = ['because', 'although', 'though', 'however', 'moreover', 'therefore', 'which', 'whereas', 'while', 'since', 'unless', 'despite', 'furthermore', 'consequently'];
  const complexHits = lowerWords.filter(w => complexMarkers.includes(w)).length;
  const complexClauseRatio = wordCount > 0 ? Math.min(85, Math.round((complexHits / Math.max(1, wordCount / 15)) * 45)) : 0;

  const roundHalf = (n: number) => Math.max(0, Math.min(9, Math.round(n * 2) / 2));

  let fluencyScore = 0;
  let lexicalScore = 0;
  let grammarScore = 0;
  let pronunciationScore = 0;
  let fluencyFeedback = '';
  let lexicalFeedback = '';
  let grammarFeedback = '';
  let pronunciationFeedback = '';

  if (wordCount === 0) {
    fluencyFeedback = 'No speech was detected. Please ensure your microphone is enabled and speak clearly.';
    lexicalFeedback = 'No vocabulary sample captured.';
    grammarFeedback = 'No grammatical structures captured.';
    pronunciationFeedback = 'No audio speech recognized.';
  } else if (wordCount < 10) {
    fluencyScore = 1.5;
    lexicalScore = 1.5;
    grammarScore = 1.5;
    pronunciationScore = 2.0;
    fluencyFeedback = `Insufficient speech sample (${wordCount} word${wordCount === 1 ? '' : 's'} detected). An IELTS Part 2 Long Turn requires 1–2 minutes of continuous speaking (~120–250 words).`;
    lexicalFeedback = `Only ${uniqueWordsCount} unique word${uniqueWordsCount === 1 ? '' : 's'} recorded — too brief to assess lexical range.`;
    grammarFeedback = 'Too brief to evaluate sentence variety or grammatical accuracy.';
    pronunciationFeedback = 'Brief utterance recognized; sustain speech longer for phonological rhythm assessment.';
  } else if (wordCount < 30) {
    fluencyScore = 3.5;
    lexicalScore = 3.5;
    grammarScore = 3.5;
    pronunciationScore = 4.0;
    fluencyFeedback = `Very short response (${wordCount} words at ${wpm} WPM). Aim for at least 100–150 words across 60–120 seconds.`;
    lexicalFeedback = `Limited sample (${uniqueWordsCount} unique words, TTR ${typeTokenRatio}). Expand with descriptive adjectives and topic vocabulary.`;
    grammarFeedback = 'Short response limits demonstration of complex grammatical structures.';
    pronunciationFeedback = 'Recognizable words detected, but more extended speech is needed.';
  } else if (wordCount < 60) {
    fluencyScore = roundHalf(wpm >= 85 ? 5.5 : 4.5);
    lexicalScore = roundHalf(typeTokenRatio >= 0.6 ? 5.5 : 4.5);
    grammarScore = roundHalf(complexHits >= 2 ? 5.5 : 4.5);
    pronunciationScore = 5.0;
    fluencyFeedback = `Moderate pace (${wpm} WPM, ${wordCount} words). Try to sustain your monologue closer to the 2-minute mark.`;
    lexicalFeedback = `${uniqueWordsCount} unique words used (TTR ${typeTokenRatio}). Add more idiomatic collocations and precise vocabulary.`;
    grammarFeedback = `${complexHits} complex connector(s) detected. Incorporate more subordinate clauses.`;
    pronunciationFeedback = 'Speech recognized with acceptable clarity over a brief turn.';
  } else {
    // 60+ words: authentic multi-factor IELTS band calculation
    const paceBonus = wpm >= 110 && wpm <= 165 ? 1.5 : wpm >= 85 ? 1.0 : 0.5;
    const lengthBonus = wordCount >= 140 ? 1.5 : wordCount >= 100 ? 1.0 : 0.5;
    fluencyScore = roundHalf(4.5 + paceBonus + lengthBonus);
    lexicalScore = roundHalf(5.0 + (typeTokenRatio >= 0.55 ? 1.5 : 0.5) + (uniqueWordsCount >= 70 ? 1.0 : 0.5));
    grammarScore = roundHalf(5.0 + (complexHits >= 4 ? 1.5 : complexHits >= 2 ? 1.0 : 0.5) + (wordCount >= 110 ? 0.5 : 0));
    pronunciationScore = roundHalf(5.5 + (wpm >= 95 ? 1.0 : 0.5) + (wordCount >= 100 ? 0.5 : 0));

    fluencyFeedback = `Speaking rate of ${wpm} WPM across ${wordCount} words (${duration}s).`;
    lexicalFeedback = `${uniqueWordsCount} unique words with a Type-Token Ratio of ${typeTokenRatio}.`;
    grammarFeedback = `Detected ${complexHits} complex discourse/clause marker(s) (${complexClauseRatio}% clause complexity index).`;
    pronunciationFeedback = 'Clear articulation recognized consistently by Web Speech API.';
  }

  const overallBand = wordCount === 0
    ? 0
    : roundHalf((fluencyScore + lexicalScore + grammarScore + pronunciationScore) / 4);

  return {
    sessionId: `local_speaking_${Date.now()}`,
    overallBand,
    fluencyScore,
    lexicalScore,
    grammarScore,
    pronunciationScore,
    wpm,
    wordCount,
    speakingDurationSec: duration,
    wordsPerMinute: wpm,
    transcript: cleanTranscript,
    criteria: {
      fluencyAndCoherence: {
        score: fluencyScore,
        wpm,
        pausesCount: payload.silentPausesCount ?? 0,
        continuityPenalty: wordCount < 30 ? 25 : 0,
        feedback: fluencyFeedback
      },
      lexicalResource: {
        score: lexicalScore,
        typeTokenRatio,
        awlWordsDetected: [],
        feedback: lexicalFeedback
      },
      grammaticalRangeAndAccuracy: {
        score: grammarScore,
        complexClauseRatio,
        feedback: grammarFeedback
      },
      pronunciation: {
        score: pronunciationScore,
        intelligibilityEstimate: wordCount === 0 ? 0 : wordCount < 10 ? 40 : 88,
        feedback: pronunciationFeedback
      }
    }
  } as any;
}

export async function fetchListeningPackages(): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/listening/packages`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend listening packages error, fallback', err);
  }
  const fallbackList = LISTENING_MOCK_PACKAGES.map(pkg => {
    const actualCount = pkg.sections.reduce((sum, s) => sum + s.questions.length, 0);
    return {
      id: pkg.id,
      title: pkg.title,
      description: pkg.description,
      levelCode: pkg.levelCode,
      totalDurationSeconds: pkg.totalDurationSeconds,
      totalQuestions: actualCount,
      sectionCount: pkg.sections.length,
      sections: pkg.sections.map(s => ({
        sectionNumber: s.sectionNumber,
        title: s.title,
        contextDescription: s.contextDescription,
        durationSeconds: s.durationSeconds,
        speakers: s.speakers,
        scriptLineCount: s.audioScript.length,
        questionCount: s.questions.length
      }))
    };
  });
  return { status: 'ok', packages: fallbackList };
}

function getListeningQuestionSetId(qId?: string, groupId?: string): 'pkg_listening_01' | 'pkg_listening_02' {
  if (qId?.startsWith('lsn_b_') || groupId?.includes('setB')) return 'pkg_listening_02';
  return 'pkg_listening_01';
}

function buildSectionScriptForQuestions(
  secNum: number,
  secQuestions: ListeningBankQuestion[],
  preferredPkg: ListeningBankPackage
): {
  title: string;
  contextDescription: string;
  speakers: ListeningBankPackage['sections'][number]['speakers'];
  spatialMapConfig?: Record<string, unknown>;
  audioScript: ListeningScriptLine[];
} {
  const pkgA = LISTENING_MOCK_PACKAGES.find(p => p.id === 'pkg_listening_01') || preferredPkg;
  const pkgB = LISTENING_MOCK_PACKAGES.find(p => p.id === 'pkg_listening_02') || preferredPkg;
  const secA = pkgA.sections.find(s => s.sectionNumber === secNum);
  const secB = pkgB.sections.find(s => s.sectionNumber === secNum);

  const uniqueSets = Array.from(
    new Set(secQuestions.map(q => getListeningQuestionSetId(q.id, q.groupId)))
  );

  if (uniqueSets.length === 1) {
    const srcSec = uniqueSets[0] === 'pkg_listening_02' ? (secB || secA) : (secA || secB);
    return {
      title: srcSec?.title || `Section ${secNum}`,
      contextDescription: srcSec?.contextDescription || '',
      speakers: srcSec?.speakers || [],
      spatialMapConfig: srcSec?.spatialMapConfig,
      audioScript: srcSec?.audioScript ? srcSec.audioScript.slice() : []
    };
  }

  // Mixed section (e.g., first block from Set A, second block from Set B):
  // Splice inline script lines matching each drawn question group's original question numbers.
  const blocksInOrder: Array<{ setId: 'pkg_listening_01' | 'pkg_listening_02'; qNums: Set<number> }> = [];
  for (const q of secQuestions) {
    const setId = getListeningQuestionSetId(q.id, q.groupId);
    const last = blocksInOrder[blocksInOrder.length - 1];
    if (last && last.setId === setId) {
      last.qNums.add(q.questionNumber);
    } else {
      blocksInOrder.push({ setId, qNums: new Set([q.questionNumber]) });
    }
  }

  const primarySec = blocksInOrder[0]?.setId === 'pkg_listening_02' ? (secB || secA) : (secA || secB);
  const secondarySec = blocksInOrder[0]?.setId === 'pkg_listening_02' ? secA : secB;
  const combinedScript: ListeningScriptLine[] = [];

  blocksInOrder.forEach((blk, blkIdx) => {
    const src = blk.setId === 'pkg_listening_02' ? secB : secA;
    if (!src?.audioScript) return;
    const minQ = Math.min(...Array.from(blk.qNums));
    const maxQ = Math.max(...Array.from(blk.qNums));
    const lines = src.audioScript.filter(line => {
      if (typeof line.questionRef === 'number') {
        return line.questionRef >= minQ && line.questionRef <= maxQ;
      }
      // Keep intro/transition announcer cues lightly anchored to their half
      if (line.speaker === 'Announcer') {
        return blkIdx === 0
          ? !/rest of the|end of section|end of the listening/i.test(line.text)
          : /end of section|end of the listening/i.test(line.text);
      }
      return false;
    });
    if (lines.length > 0) {
      combinedScript.push(...lines);
    }
  });

  return {
    title: primarySec && secondarySec
      ? `Section ${secNum}: ${primarySec.title.replace(/^Section\s+\d+:\s*/i, '')} + ${secondarySec.title.replace(/^Section\s+\d+:\s*/i, '')}`
      : (primarySec?.title || `Section ${secNum}`),
    contextDescription: primarySec?.contextDescription || '',
    speakers: [...(primarySec?.speakers || []), ...(secondarySec?.speakers || [])],
    spatialMapConfig: primarySec?.spatialMapConfig || secondarySec?.spatialMapConfig,
    audioScript: combinedScript.length > 0 ? combinedScript : (primarySec?.audioScript || [])
  };
}

function assembleCohesiveListeningSectionsOffline(
  baseSections: ListeningBankPackage['sections'],
  allPackages: ListeningBankPackage[],
  opts: {
    seed?: string;
    excludeGroupIds?: string[];
    shuffleOptions?: boolean;
  }
) {
  const seed = opts.seed !== undefined && opts.seed !== '' ? String(opts.seed) : generateSeedString();
  const rng = createSeededRng(seed);
  const shuffleOptionsFlag = opts.shuffleOptions !== false;
  const excludeGroupSet = new Set(opts.excludeGroupIds || []);

  const poolSize = allPackages.reduce(
    (sum, pkg) => sum + pkg.sections.reduce((s, sec) => s + sec.questions.length, 0),
    0
  );

  const flatQuestions: Array<ListeningBankQuestion & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean }> = [];
  const selectedGroupIds: string[] = [];
  const seenGroupIds = new Set<string>();
  let excludedFallbackUsed = false;

  const sections = baseSections.map(baseSec => {
    const secNum = baseSec.sectionNumber;
    const candidates = allPackages
      .map(pkg => {
        const sec = pkg.sections.find(s => s.sectionNumber === secNum);
        if (!sec || !Array.isArray(sec.questions) || sec.questions.length === 0) return null;
        const normalizedQs = sec.questions.map((q, idx) => ({
          item: {
            ...q,
            id: q.id || `${pkg.id}_q${q.questionNumber ?? idx + 1}`
          },
          originalIndex: idx
        }));
        const groupIds = Array.from(
          new Set(
            normalizedQs
              .map(entry => entry.item.groupId)
              .filter((g): g is string => typeof g === 'string' && g.trim().length > 0)
          )
        );
        const isExcluded = groupIds.some(g => excludeGroupSet.has(g));
        return { pkg, sec, normalizedQs, groupIds, isExcluded };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null);

    if (candidates.length === 0) {
      return {
        ...baseSec,
        sourcePackageId: undefined as string | undefined,
        audioScript: baseSec.audioScript ? baseSec.audioScript.slice() : [],
        spatialMapConfig: baseSec.spatialMapConfig,
        questions: [] as Array<ListeningBankQuestion & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean }>
      };
    }

    const fresh = candidates.filter(c => !c.isExcluded);
    const eligible = fresh.length > 0 ? fresh : candidates;
    if (fresh.length === 0 && candidates.some(c => c.isExcluded)) {
      excludedFallbackUsed = true;
    }

    const chosen = eligible.length === 1 ? eligible[0] : eligible[Math.floor(rng() * eligible.length)];

    // Keep sub-blocks (e.g. q1_5, q6_10) strictly contiguous in chronological audio order (Q1-Q10)
    const orderedQs = chosen.normalizedQs.slice().sort((a, b) => {
      const qDiff = (a.item.questionNumber ?? a.originalIndex) - (b.item.questionNumber ?? b.originalIndex);
      if (qDiff !== 0) return qDiff;
      const gDiff = (a.item.groupOrder ?? a.originalIndex) - (b.item.groupOrder ?? b.originalIndex);
      if (gDiff !== 0) return gDiff;
      return a.originalIndex - b.originalIndex;
    });

    const sectionQuestions = orderedQs.map(entry => {
      const q = entry.item;
      if (q.groupId && !seenGroupIds.has(q.groupId)) {
        seenGroupIds.add(q.groupId);
        selectedGroupIds.push(q.groupId);
      }
      const processed = shuffleOptionsFlag
        ? shuffleQuestionOptions(q as any, rng)
        : {
            ...q,
            options: q.options ? q.options.slice() : q.options,
            optionsShuffled: false
          };
      const hydrated = {
        ...processed,
        displayNumber: flatQuestions.length + 1
      } as ListeningBankQuestion & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean };
      flatQuestions.push(hydrated);
      return hydrated;
    });

    return {
      ...chosen.sec,
      sourcePackageId: chosen.pkg.id,
      audioScript: chosen.sec.audioScript ? chosen.sec.audioScript.slice() : [],
      spatialMapConfig: chosen.sec.spatialMapConfig,
      questions: sectionQuestions
    };
  });

  return {
    seed,
    poolSize,
    sections,
    questions: flatQuestions,
    selectedGroupIds,
    excludedFallbackUsed
  };
}

export async function fetchListeningPackageById(
  packageId = 'pkg_listening_01',
  opts: ExamRandomizeOptions = {}
): Promise<any> {
  const shouldRandomize = opts.randomize !== false;
  const seed = shouldRandomize ? (opts.seed || generateSeedString()) : opts.seed;
  const poolScope = opts.poolScope || 'all';
  const shuffleOptions = opts.shuffleOptions !== false;
  const excludeGroupIds =
    opts.excludeGroupIds !== undefined
      ? opts.excludeGroupIds
      : (shouldRandomize ? getSeenGroupIds('ielts_listening') : []);

  const params = new URLSearchParams();
  if (seed) params.set('seed', seed);
  if (excludeGroupIds.length > 0) params.set('excludeGroupIds', excludeGroupIds.join(','));
  params.set('shuffleOptions', String(shuffleOptions));
  params.set('poolScope', poolScope);
  if (shouldRandomize) params.set('randomize', 'true');

  try {
    const res = await apiFetch(`${BASE_URL}/listening/packages/${encodeURIComponent(packageId)}?${params.toString()}`);
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        const rawPkg = data.package || data;
        if (rawPkg && Array.isArray(rawPkg.sections) && rawPkg.sections.length > 0) {
          // Ensure each section carries exact audioScript, title, speakers & spatialMapConfig matching its drawn questions
          const baseFallback =
            LISTENING_MOCK_PACKAGES.find(p => p.id === rawPkg.id) || LISTENING_MOCK_PACKAGES[0];
          const enrichedSections = rawPkg.sections.map((sec: any) => {
            const secQs: ListeningBankQuestion[] = sec.questions || [];
            const hasMixedSets =
              new Set(secQs.map(q => getListeningQuestionSetId(q.id, q.groupId))).size > 1;
            const firstSetId = secQs.length > 0 ? getListeningQuestionSetId(secQs[0].id, secQs[0].groupId) : 'pkg_listening_01';
            const serverScriptValid =
              Array.isArray(sec.audioScript) && sec.audioScript.length > 0;
            const needsFallback = hasMixedSets || !serverScriptValid || !sec.sourcePackageId;
            if (!needsFallback) {
              return {
                ...sec,
                sourcePackageId: sec.sourcePackageId,
                audioScript: sec.audioScript,
                spatialMapConfig: sec.spatialMapConfig,
                speakers: sec.speakers,
                title: sec.title,
                contextDescription: sec.contextDescription
              };
            }
            const matchedMeta = buildSectionScriptForQuestions(sec.sectionNumber, secQs, baseFallback);
            return {
              ...sec,
              sourcePackageId: sec.sourcePackageId || (!hasMixedSets ? firstSetId : undefined),
              title: firstSetId === 'pkg_listening_02' || hasMixedSets ? matchedMeta.title : (sec.title || matchedMeta.title),
              contextDescription:
                firstSetId === 'pkg_listening_02' || hasMixedSets
                  ? matchedMeta.contextDescription
                  : (sec.contextDescription || matchedMeta.contextDescription),
              speakers:
                firstSetId === 'pkg_listening_02' || hasMixedSets
                  ? matchedMeta.speakers
                  : (sec.speakers || matchedMeta.speakers),
              spatialMapConfig:
                firstSetId === 'pkg_listening_02'
                  ? matchedMeta.spatialMapConfig
                  : (sec.spatialMapConfig || matchedMeta.spatialMapConfig),
              audioScript:
                hasMixedSets || !serverScriptValid
                  ? matchedMeta.audioScript
                  : sec.audioScript
            };
          });
          const flatQs = enrichedSections.flatMap((s: any) => s.questions || []);
          const pkg = {
            ...rawPkg,
            totalQuestions: flatQs.length,
            sections: enrichedSections,
            questions: flatQs
          };
          return { package: pkg, ...pkg };
        }
      }
    }
  } catch (err) {
    console.warn('Backend fetchListeningPackageById error, using offline randomizer', err);
  }

  // Offline / static parity using listeningMockBank.ts + examRandomizer.ts
  const basePkg =
    LISTENING_MOCK_PACKAGES.find(p => p.id === packageId) || LISTENING_MOCK_PACKAGES[0];
  const useAllSets = poolScope === 'all' || excludeGroupIds.length > 0;
  const sourcePkgs = useAllSets ? LISTENING_MOCK_PACKAGES : [basePkg];
  const poolQuestions: ListeningBankQuestion[] = sourcePkgs.flatMap(p =>
    p.sections.flatMap(s =>
      s.questions.map(q => ({ ...q, id: q.id || `${p.id}_q${q.questionNumber}` }))
    )
  );

  if (shouldRandomize) {
    const assembled = assembleCohesiveListeningSectionsOffline(basePkg.sections, sourcePkgs, {
      seed: seed || generateSeedString(),
      excludeGroupIds,
      shuffleOptions
    });
    const offlinePkg = {
      ...basePkg,
      totalQuestions: assembled.questions.length,
      poolSize: assembled.poolSize,
      seed: assembled.seed,
      selectedGroupIds: assembled.selectedGroupIds,
      excludedFallbackUsed: assembled.excludedFallbackUsed,
      sections: assembled.sections,
      questions: assembled.questions
    };
    return { package: offlinePkg, ...offlinePkg };
  }

  const flatQs: ListeningBankQuestion[] = [];
  const hydratedSections = basePkg.sections.map(sec => ({
    ...sec,
    sourcePackageId: basePkg.id,
    questions: sec.questions.map(q => {
      const item = { ...q, id: q.id || `${basePkg.id}_q${q.questionNumber}`, displayNumber: flatQs.length + 1 };
      flatQs.push(item);
      return item;
    })
  }));
  const offlineStatic = {
    ...basePkg,
    totalQuestions: flatQs.length,
    poolSize: poolQuestions.length,
    sections: hydratedSections,
    questions: flatQs
  };
  return { package: offlineStatic, ...offlineStatic };
}

function normalizeListeningAnswer(str: string): string {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const LISTENING_SPELLING_VARIANTS: Record<string, string> = {
  theatre: 'theater',
  theater: 'theatre',
  colour: 'color',
  color: 'colour',
  favour: 'favor',
  favor: 'favour',
  centre: 'center',
  center: 'centre',
  programme: 'program',
  program: 'programme',
  analyse: 'analyze',
  analyze: 'analyse',
  dialogue: 'dialog',
  dialog: 'dialogue',
  practise: 'practice',
  practice: 'practise',
  travelling: 'traveling',
  traveling: 'travelling'
};

function matchesListeningKey(
  userAns: string,
  correctAnswer: string,
  acceptedAnswers: string[] = [],
  options?: ListeningBankQuestion['options']
): boolean {
  const normUser = normalizeListeningAnswer(userAns);
  if (!normUser) return false;

  const acceptableList = [correctAnswer, ...acceptedAnswers].filter(Boolean);
  if (options && options.length > 0) {
    const keyUpper = String(correctAnswer).trim().toUpperCase();
    const matchedOpt = options.find(
      o => typeof o === 'object' && o !== null && String(o.key || o.id || '').toUpperCase() === keyUpper
    );
    if (matchedOpt && typeof matchedOpt === 'object') {
      if (matchedOpt.labelEn) acceptableList.push(matchedOpt.labelEn);
      if (matchedOpt.text) acceptableList.push(matchedOpt.text);
    }
  }

  const normalizedKeys = acceptableList.map(normalizeListeningAnswer);
  if (normalizedKeys.includes(normUser)) return true;

  const compactUser = normUser.replace(/\s+/g, '');
  if (normalizedKeys.some(k => compactUser === k.replace(/\s+/g, ''))) return true;

  const numericUser = normUser.replace(/[^0-9]/g, '');
  if (numericUser) {
    for (const acc of normalizedKeys) {
      const numericAcc = acc.replace(/[^0-9]/g, '');
      if (numericAcc && numericAcc === numericUser && (normUser.includes(numericAcc) || acc.includes(numericUser))) {
        return true;
      }
    }
  }

  const userWords = normUser.split(' ');
  for (const acc of normalizedKeys) {
    const accWords = acc.split(' ');
    if (userWords.length === accWords.length) {
      if (userWords.every((w, i) => w === accWords[i] || LISTENING_SPELLING_VARIANTS[w] === accWords[i])) {
        return true;
      }
    }
  }

  return false;
}

function rawToListeningBand(raw: number, total: number): number {
  const scaled = total > 0 && total !== 40 ? Math.round((raw / total) * 40) : raw;
  if (scaled >= 39) return 9.0;
  if (scaled >= 37) return 8.5;
  if (scaled >= 35) return 8.0;
  if (scaled >= 32) return 7.5;
  if (scaled >= 30) return 7.0;
  if (scaled >= 26) return 6.5;
  if (scaled >= 23) return 6.0;
  if (scaled >= 19) return 5.5;
  if (scaled >= 16) return 5.0;
  if (scaled >= 13) return 4.5;
  if (scaled >= 10) return 4.0;
  return 3.5;
}

export async function evaluateListening(payload: {
  packageId?: string;
  userId?: string;
  batteryMode: string;
  examType: string;
  seed?: string;
  questionIds?: string[];
  answers: Record<string | number, string>;
  timeSpentSeconds?: number;
  timeSpentSec?: number;
}): Promise<any> {
  const timeSpentSeconds = payload.timeSpentSeconds ?? payload.timeSpentSec ?? 0;
  const reqBody = {
    packageId: payload.packageId || 'pkg_listening_01',
    userId: payload.userId || 'user_001',
    mode: payload.examType === 'practice' ? 'practice' : 'strict',
    batteryMode: payload.batteryMode,
    seed: payload.seed,
    questionIds: payload.questionIds,
    answers: payload.answers,
    timeSpentSeconds
  };

  try {
    const res = await apiFetch(`${BASE_URL}/listening/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody)
    });
    if (res.ok) {
      const data = await res.json();
      const ev = data.evaluation || data;
      const sectionScores = {
        1: { correct: ev.sectionalScores?.section1?.raw ?? ev.sectionScores?.[1]?.correct ?? 0, total: ev.sectionalScores?.section1?.total ?? ev.sectionScores?.[1]?.total ?? 10 },
        2: { correct: ev.sectionalScores?.section2?.raw ?? ev.sectionScores?.[2]?.correct ?? 0, total: ev.sectionalScores?.section2?.total ?? ev.sectionScores?.[2]?.total ?? 10 },
        3: { correct: ev.sectionalScores?.section3?.raw ?? ev.sectionScores?.[3]?.correct ?? 0, total: ev.sectionalScores?.section3?.total ?? ev.sectionScores?.[3]?.total ?? 10 },
        4: { correct: ev.sectionalScores?.section4?.raw ?? ev.sectionScores?.[4]?.correct ?? 0, total: ev.sectionalScores?.section4?.total ?? ev.sectionScores?.[4]?.total ?? 10 }
      };
      const totalQuestions =
        payload.questionIds?.length ||
        ev.questionResults?.length ||
        ev.totalQuestions ||
        (sectionScores[1].total + sectionScores[2].total + sectionScores[3].total + sectionScores[4].total);
      recordLocalStudyActivity();
      return {
        ...ev,
        rawScore: ev.rawScore,
        totalQuestions,
        overallBand: ev.overallBand,
        cefrLevel: ev.cefrLevel,
        sectionScores,
        answers: payload.answers
      };
    }
  } catch (err) {
    console.warn('Backend listening evaluation error, using local bank evaluation', err);
  }

  // Offline / static parity evaluation across Set A + Set B by canonical q.id
  const bankById = new Map<string, ListeningBankQuestion>(
    ALL_LISTENING_BANK_QUESTIONS.map(q => [q.id, q])
  );
  const targetQuestions: ListeningBankQuestion[] =
    Array.isArray(payload.questionIds) && payload.questionIds.length > 0
      ? payload.questionIds
          .map(id => bankById.get(id))
          .filter((q): q is ListeningBankQuestion => Boolean(q))
      : ALL_LISTENING_BANK_QUESTIONS.filter(q => payload.answers[q.id] !== undefined || q.id.startsWith('lsn_a_'));

  let rawScore = 0;
  const sectionScores: Record<number, { correct: number; total: number }> = {
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 }
  };
  const accentMap: Record<string, { name: string; section: number; correct: number; total: number }> = {};
  const questionResults: any[] = [];

  targetQuestions.forEach((q, idx) => {
    const secNum = q.sectionNumber;
    if (!sectionScores[secNum]) sectionScores[secNum] = { correct: 0, total: 0 };
    sectionScores[secNum].total++;

    const userAns = String(
      payload.answers[q.id] ?? payload.answers[q.questionNumber] ?? payload.answers[String(q.questionNumber)] ?? ''
    ).trim();
    const isCorrect = matchesListeningKey(userAns, q.correctAnswer, q.acceptedAnswers, q.options);
    if (isCorrect) {
      rawScore++;
      sectionScores[secNum].correct++;
    }

    const accentKey = q.targetAccent || 'british_rp';
    if (!accentMap[accentKey]) {
      const labelMap: Record<string, string> = {
        british_rp: 'British RP',
        australian: 'Australian',
        scottish: 'Scottish',
        general_american: 'North American',
        canadian: 'Canadian'
      };
      accentMap[accentKey] = {
        name: labelMap[accentKey] || accentKey,
        section: secNum,
        correct: 0,
        total: 0
      };
    }
    accentMap[accentKey].total++;
    if (isCorrect) accentMap[accentKey].correct++;

    questionResults.push({
      questionId: q.id,
      questionNumber: q.questionNumber,
      displayNumber: idx + 1,
      sectionNumber: secNum,
      userAnswer: userAns,
      correctAnswer: q.correctAnswer,
      acceptedAnswers: q.acceptedAnswers,
      isCorrect,
      distractorAnalysis: q.distractorAnalysis
    });
  });

  const totalQuestions = targetQuestions.length;
  const overallBand = rawToListeningBand(rawScore, totalQuestions);
  const cefrLevel =
    overallBand >= 8.5 ? 'C2 Mastery' : overallBand >= 7.0 ? 'C1 Effective Operational' : overallBand >= 5.5 ? 'B2 Vantage' : 'B1 Threshold';

  const accentVulnerabilities = Object.entries(accentMap).map(([accent, stat]) => {
    const accuracyPct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
    return {
      accent,
      accentName: stat.name,
      sectionNumber: stat.section,
      correctCount: stat.correct,
      totalCount: stat.total,
      accuracyPct,
      riskLevel: accuracyPct >= 80 ? 'LOW' : accuracyPct >= 60 ? 'MODERATE' : 'HIGH'
    };
  });

  recordLocalStudyActivity();
  return {
    rawScore,
    totalQuestions,
    overallBand,
    cefrLevel,
    sectionScores,
    accentVulnerabilities,
    questionResults,
    answers: payload.answers
  };
}

// ==========================================
// Phase 3: Multi-Mock Exam API Service
// ==========================================

export const DEFAULT_EXAM_PACKAGES: Record<string, MasterExamPackageSummary[]> = {
  ielts_academic: [
    {
      id: 'ielts_acad_mock_01',
      levelCode: 'ielts_academic',
      packNumber: 1,
      titleEn: 'Academic Set 1',
      titleId: 'Paket Akademik 1',
      thematicFocusEn: 'Chronometry, Trophic Cascades & Bilingualism',
      thematicFocusId: 'Kronometri, Kaskade Trofik & Kedwibahasaan',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 60,
      passThresholdScore: 6.5,
      questionCount: 40,
      totalQuestions: 40
    },
    {
      id: 'ielts_acad_mock_02',
      levelCode: 'ielts_academic',
      packNumber: 2,
      titleEn: 'Academic Set 2',
      titleId: 'Paket Akademik 2',
      thematicFocusEn: 'Deep Tunnel Sewerage, Oceanic Paleoclimatology & High-Frequency Trading',
      thematicFocusId: 'Sistem Terowongan Pembuangan Dalam, Paleoklimatologi Laut & Perdagangan Frekuensi Tinggi',
      difficultyTier: 'standard',
      totalDurationMinutes: 60,
      passThresholdScore: 7.0,
      questionCount: 24,
      totalQuestions: 24
    },
    {
      id: 'ielts_acad_mock_03',
      levelCode: 'ielts_academic',
      packNumber: 3,
      titleEn: 'Academic Set 3',
      titleId: 'Paket Akademik 3',
      thematicFocusEn: 'Maize Domestication, Linguistic Relativity & Epigenetic Inheritance',
      thematicFocusId: 'Domestikasi Jagung Purba, Relativitas Linguistik & Warisan Epigenetika',
      difficultyTier: 'challenging',
      totalDurationMinutes: 60,
      passThresholdScore: 7.5,
      questionCount: 24,
      totalQuestions: 24
    },
    {
      id: 'ielts_acad_mock_04',
      levelCode: 'ielts_academic',
      packNumber: 4,
      titleEn: 'Academic Set 4',
      titleId: 'Paket Akademik 4',
      thematicFocusEn: 'Acoustic Ecology, Ancient Metallurgical Networks & Cognitive Neuromorphic AI',
      thematicFocusId: 'Ekologi Akustik, Jaringan Metalurgi Kuno & AI Neuromorfik Kognitif',
      difficultyTier: 'advanced',
      totalDurationMinutes: 60,
      passThresholdScore: 7.5,
      questionCount: 24,
      totalQuestions: 24
    },
    {
      id: 'ielts_acad_mock_05',
      levelCode: 'ielts_academic',
      packNumber: 5,
      titleEn: 'Academic Set 5',
      titleId: 'Paket Akademik 5',
      thematicFocusEn: 'Antarctic Glaciology, Urban Microclimate Thermodynamics & Quantum Metrology',
      thematicFocusId: 'Glasiologi Antartika, Termodinamika Perkotaan & Metrologi Kuantum',
      difficultyTier: 'mastery',
      totalDurationMinutes: 60,
      passThresholdScore: 8.0,
      questionCount: 24,
      totalQuestions: 24
    }
  ],
  ielts_general: [
    {
      id: 'ielts_gen_mock_01',
      levelCode: 'ielts_general',
      packNumber: 1,
      titleEn: 'General Set 1',
      titleId: 'Paket General 1',
      thematicFocusEn: 'DSE Workplace Ergonomics & Emergency HVAC Protocols',
      thematicFocusId: 'Ergonomi Tempat Kerja DSE & Protokol Darurat HVAC',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 60,
      passThresholdScore: 6.0,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'ielts_gen_mock_02',
      levelCode: 'ielts_general',
      packNumber: 2,
      titleEn: 'General Set 2',
      titleId: 'Paket General 2',
      thematicFocusEn: 'Statutory Parental Leave Entitlements & HR Grievances',
      thematicFocusId: 'Hak Cuti Orang Tua Resmi & Prosedur Pengaduan HR',
      difficultyTier: 'standard',
      totalDurationMinutes: 60,
      passThresholdScore: 6.5,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'ielts_gen_mock_03',
      levelCode: 'ielts_general',
      packNumber: 3,
      titleEn: 'General Set 3',
      titleId: 'Paket General 3',
      thematicFocusEn: 'Municipal Waste Sorting By-Laws & Public Transit Circulars',
      thematicFocusId: 'Peraturan Pemilahan Sampah Kotamadya & Edaran Transit Publik',
      difficultyTier: 'challenging',
      totalDurationMinutes: 60,
      passThresholdScore: 7.0,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'ielts_gen_mock_04',
      levelCode: 'ielts_general',
      packNumber: 4,
      titleEn: 'General Set 4',
      titleId: 'Paket General 4',
      thematicFocusEn: 'Commercial Tenancy Lease Agreements & Workplace Mediation',
      thematicFocusId: 'Perjanjian Sewa Komersial & Mediasi Tempat Kerja',
      difficultyTier: 'advanced',
      totalDurationMinutes: 60,
      passThresholdScore: 7.5,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'ielts_gen_mock_05',
      levelCode: 'ielts_general',
      packNumber: 5,
      titleEn: 'General Set 5',
      titleId: 'Paket General 5',
      thematicFocusEn: 'Occupational Safety Regulations & Environmental Compliance',
      thematicFocusId: 'Regulasi Keselamatan Kerja & Kepatuhan Lingkungan',
      difficultyTier: 'mastery',
      totalDurationMinutes: 60,
      passThresholdScore: 8.0,
      questionCount: 12,
      totalQuestions: 12
    }
  ],
  jlpt_n5: [
    {
      id: 'jlpt_n5_mock_pack_01',
      levelCode: 'jlpt_n5',
      packNumber: 1,
      titleEn: 'JLPT N5 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N5 Paket 1',
      thematicFocusEn: 'Essential Verbal Conjugations & Campus Daily Schedules',
      thematicFocusId: 'Konjugasi Dasar Kata Kerja & Jadwal Harian Kampus',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 90,
      passThresholdScore: 80,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'jlpt_n5_mock_pack_02',
      levelCode: 'jlpt_n5',
      packNumber: 2,
      titleEn: 'JLPT N5 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N5 Paket 2',
      thematicFocusEn: 'Te-Form Chains, Sequential Actions & Department Store Shopping',
      thematicFocusId: 'Rangkaian Bentuk Te, Urutan Tindakan & Belanja Toserba',
      difficultyTier: 'standard',
      totalDurationMinutes: 90,
      passThresholdScore: 80,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'jlpt_n5_mock_pack_03',
      levelCode: 'jlpt_n5',
      packNumber: 3,
      titleEn: 'JLPT N5 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N5 Paket 3',
      thematicFocusEn: 'Short Notice Board Bulletins & Train Transfer Information',
      thematicFocusId: 'Papan Pengumuman Singkat & Informasi Transit Kereta',
      difficultyTier: 'challenging',
      totalDurationMinutes: 90,
      passThresholdScore: 80,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'jlpt_n5_mock_pack_04',
      levelCode: 'jlpt_n5',
      packNumber: 4,
      titleEn: 'JLPT N5 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N5 Paket 4',
      thematicFocusEn: 'Star Sentence Reordering (★) & Social Gathering Invitations',
      thematicFocusId: 'Rekonstruksi Kalimat Bintang (★) & Undangan Pertemuan',
      difficultyTier: 'advanced',
      totalDurationMinutes: 90,
      passThresholdScore: 80,
      questionCount: 12,
      totalQuestions: 12
    },
    {
      id: 'jlpt_n5_mock_pack_05',
      levelCode: 'jlpt_n5',
      packNumber: 5,
      titleEn: 'JLPT N5 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N5 Paket 5',
      thematicFocusEn: 'Full-Length Standardized JEES Diagnostic Simulation',
      thematicFocusId: 'Simulasi Komprehensif Penuh Standar JEES N5',
      difficultyTier: 'mastery',
      totalDurationMinutes: 90,
      passThresholdScore: 80,
      questionCount: 12,
      totalQuestions: 12
    }
  ],
  jlpt_n4: [
    {
      id: 'jlpt_n4_mock_pack_01',
      levelCode: 'jlpt_n4',
      packNumber: 1,
      titleEn: 'JLPT N4 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N4 Paket 1',
      thematicFocusEn: 'Complex Clause Connectors & Giving/Receiving Verbs',
      thematicFocusId: 'Penghubung Klausa Majemuk & Verba Memberi/Menerima',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 115,
      passThresholdScore: 90,
      questionCount: 8,
      totalQuestions: 8
    },
    {
      id: 'jlpt_n4_mock_pack_02',
      levelCode: 'jlpt_n4',
      packNumber: 2,
      titleEn: 'JLPT N4 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N4 Paket 2',
      thematicFocusEn: 'Conditional Forms (〜たら, 〜ば) & Workplace Circulars',
      thematicFocusId: 'Bentuk Pengandaian & Surat Edaran Kerja',
      difficultyTier: 'standard',
      totalDurationMinutes: 115,
      passThresholdScore: 90,
      questionCount: 8,
      totalQuestions: 8
    },
    {
      id: 'jlpt_n4_mock_pack_03',
      levelCode: 'jlpt_n4',
      packNumber: 3,
      titleEn: 'JLPT N4 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N4 Paket 3',
      thematicFocusEn: 'Daily Practical Notices & Neighborhood Waste Guidelines',
      thematicFocusId: 'Pengumuman Praktis Harian & Aturan Pemilahan Sampah',
      difficultyTier: 'challenging',
      totalDurationMinutes: 115,
      passThresholdScore: 90,
      questionCount: 8,
      totalQuestions: 8
    },
    {
      id: 'jlpt_n4_mock_pack_04',
      levelCode: 'jlpt_n4',
      packNumber: 4,
      titleEn: 'JLPT N4 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N4 Paket 4',
      thematicFocusEn: 'Complex Sentence Synthesis & Star Drills (★)',
      thematicFocusId: 'Sintesis Kalimat Majemuk & Latihan Bintang (★)',
      difficultyTier: 'advanced',
      totalDurationMinutes: 115,
      passThresholdScore: 90,
      questionCount: 8,
      totalQuestions: 8
    },
    {
      id: 'jlpt_n4_mock_pack_05',
      levelCode: 'jlpt_n4',
      packNumber: 5,
      titleEn: 'JLPT N4 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N4 Paket 5',
      thematicFocusEn: 'Full Standardized JEES N4 Simulation',
      thematicFocusId: 'Simulasi Standar Penuh JEES N4',
      difficultyTier: 'mastery',
      totalDurationMinutes: 115,
      passThresholdScore: 90,
      questionCount: 8,
      totalQuestions: 8
    }
  ],
  jlpt_n3: [
    {
      id: 'jlpt_n3_mock_pack_01',
      levelCode: 'jlpt_n3',
      packNumber: 1,
      titleEn: 'JLPT N3 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N3 Paket 1',
      thematicFocusEn: 'Nuanced Contrastive Grammar & Intermediate Modality',
      thematicFocusId: 'Tata Bahasa Kontras Bernuansa & Modalitas Menengah',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 140,
      passThresholdScore: 95,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n3_mock_pack_02',
      levelCode: 'jlpt_n3',
      packNumber: 2,
      titleEn: 'JLPT N3 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N3 Paket 2',
      thematicFocusEn: 'Passive, Causative & Formal Written Registers',
      thematicFocusId: 'Bentuk Pasif, Kausatif & Ragam Tulis Formal',
      difficultyTier: 'standard',
      totalDurationMinutes: 140,
      passThresholdScore: 95,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n3_mock_pack_03',
      levelCode: 'jlpt_n3',
      packNumber: 3,
      titleEn: 'JLPT N3 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N3 Paket 3',
      thematicFocusEn: 'Editorial Articles & Complex Paragraph Cohesion',
      thematicFocusId: 'Artikel Tajuk Rencana & Kohesi Paragraf Kompleks',
      difficultyTier: 'challenging',
      totalDurationMinutes: 140,
      passThresholdScore: 95,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n3_mock_pack_04',
      levelCode: 'jlpt_n3',
      packNumber: 4,
      titleEn: 'JLPT N3 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N3 Paket 4',
      thematicFocusEn: 'Advanced Sentence Order (★) & Conversational Subtleties',
      thematicFocusId: 'Urutan Kalimat Lanjutan (★) & Nuansa Percakapan',
      difficultyTier: 'advanced',
      totalDurationMinutes: 140,
      passThresholdScore: 95,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n3_mock_pack_05',
      levelCode: 'jlpt_n3',
      packNumber: 5,
      titleEn: 'JLPT N3 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N3 Paket 5',
      thematicFocusEn: 'Full Official N3 JEES Examination Simulation',
      thematicFocusId: 'Simulasi Resmi Ujian JEES N3 Lengkap',
      difficultyTier: 'mastery',
      totalDurationMinutes: 140,
      passThresholdScore: 95,
      questionCount: 6,
      totalQuestions: 6
    }
  ],
  jlpt_n2: [
    {
      id: 'jlpt_n2_mock_pack_01',
      levelCode: 'jlpt_n2',
      packNumber: 1,
      titleEn: 'JLPT N2 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N2 Paket 1',
      thematicFocusEn: 'Professional Keigo Registers & Business Communication',
      thematicFocusId: 'Ragam Keigo Profesional & Komunikasi Bisnis',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 155,
      passThresholdScore: 90,
      questionCount: 7,
      totalQuestions: 7
    },
    {
      id: 'jlpt_n2_mock_pack_02',
      levelCode: 'jlpt_n2',
      packNumber: 2,
      titleEn: 'JLPT N2 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N2 Paket 2',
      thematicFocusEn: 'Formal Discourse Markers & Abstract Exposition',
      thematicFocusId: 'Penanda Wacana Formal & Eksposisi Abstrak',
      difficultyTier: 'standard',
      totalDurationMinutes: 155,
      passThresholdScore: 90,
      questionCount: 7,
      totalQuestions: 7
    },
    {
      id: 'jlpt_n2_mock_pack_03',
      levelCode: 'jlpt_n2',
      packNumber: 3,
      titleEn: 'JLPT N2 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N2 Paket 3',
      thematicFocusEn: 'Critical Essay Argumentation & Editorial Critiques',
      thematicFocusId: 'Argumentasi Esai Kritis & Kritik Redaksional',
      difficultyTier: 'challenging',
      totalDurationMinutes: 155,
      passThresholdScore: 90,
      questionCount: 7,
      totalQuestions: 7
    },
    {
      id: 'jlpt_n2_mock_pack_04',
      levelCode: 'jlpt_n2',
      packNumber: 4,
      titleEn: 'JLPT N2 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N2 Paket 4',
      thematicFocusEn: 'High-Speed Academic Listening & Dokkai Synthesis',
      thematicFocusId: 'Menyimak Akademik Cepat & Sintesis Dokkai',
      difficultyTier: 'advanced',
      totalDurationMinutes: 155,
      passThresholdScore: 90,
      questionCount: 7,
      totalQuestions: 7
    },
    {
      id: 'jlpt_n2_mock_pack_05',
      levelCode: 'jlpt_n2',
      packNumber: 5,
      titleEn: 'JLPT N2 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N2 Paket 5',
      thematicFocusEn: 'Full Official N2 JEES Exam Benchmark',
      thematicFocusId: 'Tolok Ukur Ujian Resmi Penuh JEES N2',
      difficultyTier: 'mastery',
      totalDurationMinutes: 155,
      passThresholdScore: 90,
      questionCount: 7,
      totalQuestions: 7
    }
  ],
  jlpt_n1: [
    {
      id: 'jlpt_n1_mock_pack_01',
      levelCode: 'jlpt_n1',
      packNumber: 1,
      titleEn: 'JLPT N1 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N1 Paket 1',
      thematicFocusEn: 'Supreme Literary Syntactic Ordering & Classical Registers',
      thematicFocusId: 'Rekonstruksi Sintaksis Sastra Puncak & Ragam Klasik',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 170,
      passThresholdScore: 100,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n1_mock_pack_02',
      levelCode: 'jlpt_n1',
      packNumber: 2,
      titleEn: 'JLPT N1 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N1 Paket 2',
      thematicFocusEn: 'Philosophical Discourse & Abstract Epistemology',
      thematicFocusId: 'Wacana Filosofis & Epistemologi Abstrak',
      difficultyTier: 'standard',
      totalDurationMinutes: 170,
      passThresholdScore: 100,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n1_mock_pack_03',
      levelCode: 'jlpt_n1',
      packNumber: 3,
      titleEn: 'JLPT N1 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N1 Paket 3',
      thematicFocusEn: 'Socio-Legal Commentaries & Juridical Critiques',
      thematicFocusId: 'Komentar Sosio-Hukum & Kritik Yuridis',
      difficultyTier: 'challenging',
      totalDurationMinutes: 170,
      passThresholdScore: 100,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n1_mock_pack_04',
      levelCode: 'jlpt_n1',
      packNumber: 4,
      titleEn: 'JLPT N1 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N1 Paket 4',
      thematicFocusEn: 'Advanced Cultural Discourse & High Cognitive Chokai',
      thematicFocusId: 'Wacana Kultural Lanjut & Chokai Kognitif Tinggi',
      difficultyTier: 'advanced',
      totalDurationMinutes: 170,
      passThresholdScore: 100,
      questionCount: 6,
      totalQuestions: 6
    },
    {
      id: 'jlpt_n1_mock_pack_05',
      levelCode: 'jlpt_n1',
      packNumber: 5,
      titleEn: 'JLPT N1 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N1 Paket 5',
      thematicFocusEn: 'Full Official N1 JEES Mastery Simulation',
      thematicFocusId: 'Simulasi Penguasaan Mutlak Resmi JEES N1',
      difficultyTier: 'mastery',
      totalDurationMinutes: 170,
      passThresholdScore: 100,
      questionCount: 6,
      totalQuestions: 6
    }
  ]
};

function getLocalStoredAttempts(): UserExamAttemptRecord[] {
  const keys = ['lingua_user_exam_attempts', 'lingua_exam_attempts'];
  const merged = new Map<string, UserExamAttemptRecord>();
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) continue;
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue;
        const dedupeKey =
          item.id || `${item.packageId || ''}_${item.levelCode || ''}_${item.completedAt || ''}_${item.scaledScore ?? ''}`;
        if (!merged.has(dedupeKey)) {
          merged.set(dedupeKey, item as UserExamAttemptRecord);
        }
      }
    } catch {
      // Ignore malformed JSON
    }
  }
  return Array.from(merged.values());
}

function saveLocalStoredAttempt(attempt: UserExamAttemptRecord) {
  try {
    const existing = getLocalStoredAttempts();
    const updated = [attempt, ...existing.filter(a => a.id !== attempt.id)];
    localStorage.setItem('lingua_user_exam_attempts', JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save attempt to localStorage', err);
  }
}

export async function fetchExamPackages(track: LevelCode): Promise<{ packages: MasterExamPackageSummary[] }> {
  try {
    const res = await apiFetch(`${BASE_URL}/exams/packages?track=${track}`);
    if (res.ok) {
      const data = await res.json();
      if (data.packages && data.packages.length > 0) {
        const normalized = data.packages.map((p: MasterExamPackageSummary) => {
          const count = p.totalQuestions ?? p.questionCount ?? 0;
          return {
            ...p,
            totalQuestions: count,
            questionCount: count
          };
        });
        return { ...data, packages: normalized };
      }
    }
  } catch (err) {
    console.warn('Backend fetchExamPackages error, fallback to defaults', err);
  }

  // Fallback defaults decorated with local attempts
  const basePackages = DEFAULT_EXAM_PACKAGES[track] || DEFAULT_EXAM_PACKAGES.ielts_academic;
  const attempts = getLocalStoredAttempts().filter(a => a.levelCode === track);

  const decorated = basePackages.map(pkg => {
    const count = pkg.totalQuestions ?? pkg.questionCount ?? 0;
    const pkgAttempts = attempts.filter(a => a.packageId === pkg.id || a.packNumber === pkg.packNumber);
    if (pkgAttempts.length > 0) {
      const best = pkgAttempts.reduce((prev, curr) => curr.scaledScore > prev.scaledScore ? curr : prev, pkgAttempts[0]);
      return {
        ...pkg,
        totalQuestions: count,
        questionCount: count,
        completed: true,
        bestScore: best.scaledScore,
        bestBand: best.scaledScore,
        lastAttemptAt: best.completedAt
      };
    }
    return { ...pkg, totalQuestions: count, questionCount: count };
  });

  return { packages: decorated };
}

function resolveLevelFromPackageId(packageId: string): {
  levelCode: string;
  packNumber: number;
  isJLPT: boolean;
  isGT: boolean;
  tier: JLPTLevelTier;
} {
  const lower = String(packageId || '').toLowerCase();
  const packMatch = lower.match(/(?:pack_0?|mock_0?)(\d+)/);
  const packNumber = packMatch ? Math.max(1, parseInt(packMatch[1], 10) || 1) : 1;

  if (lower.includes('jlpt_') || /^n[1-5]/.test(lower)) {
    let tier: JLPTLevelTier = 'n5';
    if (lower.includes('n1')) tier = 'n1';
    else if (lower.includes('n2')) tier = 'n2';
    else if (lower.includes('n3')) tier = 'n3';
    else if (lower.includes('n4')) tier = 'n4';
    return { levelCode: `jlpt_${tier}`, packNumber, isJLPT: true, isGT: false, tier };
  }
  if (lower.includes('gt') || lower.includes('general') || lower.includes('ielts_gen') || lower.includes('les_ig')) {
    return { levelCode: 'ielts_general', packNumber, isJLPT: false, isGT: true, tier: 'n5' };
  }
  return { levelCode: 'ielts_academic', packNumber, isJLPT: false, isGT: false, tier: 'n5' };
}

export function matchCanonicalOptionAnswer(
  userAnswer: string,
  correctAnswer: string,
  canonicalAnswer?: string,
  options?: Array<string | { key?: string; id?: string; text?: string; labelEn?: string }>
): boolean {
  const rawUser = stripFurigana(String(userAnswer || '')).trim();
  if (!rawUser) return false;
  const userNorm = stripOptionPrefix(rawUser).trim().toLowerCase();
  const targetCanonical = stripFurigana(String(canonicalAnswer || correctAnswer || '')).trim();
  const targetNorm = stripOptionPrefix(targetCanonical).trim().toLowerCase();

  if (rawUser.toLowerCase() === stripFurigana(String(correctAnswer || '')).trim().toLowerCase()) {
    return true;
  }
  if (userNorm.length > 0 && targetNorm.length > 0 && userNorm === targetNorm) {
    return true;
  }
  // Check bare letter key ("A".."H") against selected option's prefix
  const rawCorrectTrim = String(correctAnswer || '').trim();
  if (/^[A-H]$/i.test(rawCorrectTrim)) {
    const userPref = extractOptionPrefix(rawUser);
    if (userPref && userPref.key.toUpperCase() === rawCorrectTrim.toUpperCase()) {
      return true;
    }
    if (options) {
      const matched = options.find(o => {
        if (typeof o === 'string') return extractOptionPrefix(o)?.key.toUpperCase() === rawCorrectTrim.toUpperCase();
        return String(o.key || o.id || '').toUpperCase() === rawCorrectTrim.toUpperCase();
      });
      if (matched) {
        const body = typeof matched === 'string'
          ? stripOptionPrefix(matched).trim().toLowerCase()
          : String(matched.text || matched.labelEn || '').trim().toLowerCase();
        if (body && userNorm === body) return true;
      }
    }
  }
  return false;
}

export async function fetchExamPackageById(
  packageId: string,
  opts: ExamRandomizeOptions = {}
): Promise<any> {
  const meta = resolveLevelFromPackageId(packageId);
  const shouldRandomize = opts.randomize !== false;
  const seed = shouldRandomize ? (opts.seed || generateSeedString()) : opts.seed;
  const poolScope = opts.poolScope || 'all';
  const shuffleOptions = opts.shuffleOptions !== false;
  const excludeGroupIds =
    opts.excludeGroupIds !== undefined
      ? opts.excludeGroupIds
      : (shouldRandomize ? getSeenGroupIds(meta.levelCode) : []);

  const params = new URLSearchParams();
  if (seed) params.set('seed', seed);
  if (excludeGroupIds.length > 0) params.set('excludeGroupIds', excludeGroupIds.join(','));
  params.set('shuffleOptions', String(shuffleOptions));
  params.set('poolScope', poolScope);
  if (shouldRandomize) params.set('randomize', 'true');
  if (opts.drawCount && opts.drawCount > 0) params.set('drawCount', String(opts.drawCount));

  try {
    const res = await apiFetch(`${BASE_URL}/exams/packages/${encodeURIComponent(packageId)}?${params.toString()}`);
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        const pkg = data.package || data;
        if (pkg && Array.isArray(pkg.questions) && pkg.questions.length > 0) {
          const normalizedQuestions = meta.isJLPT
            ? pkg.questions
            : normalizeIeltsQuestionsByPart(pkg.questions);
          let normalizedPassages = pkg.passages;
          if (!meta.isJLPT) {
            const pMap = new Map<string, any>();
            for (const q of normalizedQuestions as any[]) {
              const pKey = q.passageId || `part_${q.passagePart || q.sectionNumber || 1}`;
              if (!pMap.has(pKey) && (q.passageText || q.passage_text)) {
                const textVal = String(q.passageText || q.passage_text || '');
                pMap.set(pKey, {
                  id: q.passageId,
                  partNumber: q.passagePart || q.sectionNumber || 1,
                  title: q.passageTitle || pKey,
                  titleId: q.passageTitle || pKey,
                  wordCount: textVal.trim().split(/\s+/).length,
                  text: textVal
                });
              }
            }
            if (pMap.size > 0) {
              normalizedPassages = Array.from(pMap.values()).sort((a, b) => a.partNumber - b.partNumber);
            }
          }
          const normalized = {
            ...pkg,
            questions: normalizedQuestions,
            passages: normalizedPassages,
            poolScope,
            totalQuestions: normalizedQuestions.length,
            questionCount: normalizedQuestions.length
          };
          return { package: normalized, ...normalized };
        }
      }
    }
  } catch (err) {
    console.warn('Backend fetchExamPackageById error, using offline randomizer', err);
  }

  // Offline / static parity matching server/src/routes/exams.ts exactly
  const summaryDefaults = DEFAULT_EXAM_PACKAGES[meta.levelCode] || DEFAULT_EXAM_PACKAGES.ielts_academic;
  const pkgMeta = summaryDefaults.find(p => p.id === packageId || p.packNumber === meta.packNumber) || summaryDefaults[0];
  const effectiveSeed = seed || generateSeedString();

  if (meta.isJLPT) {
    const spec = JLPT_LEVEL_SPECS[meta.tier];
    const fullPool = getJLPTQuestionPool(meta.levelCode);
    const allPassages = getJLPTPassagePool(meta.levelCode);
    const targetCount = opts.drawCount || spec.packSize;

    const assembled = assembleRandomizedExam(
      fullPool.map(q => ({ ...q, sectionNumber: q.sessionNumber || 1 })) as any,
      {
        seed: effectiveSeed,
        excludeGroupIds,
        drawCount: targetCount,
        shuffleOptions,
        preserveSectionOrder: true
      }
    );
    const assembledQs = assembled.questions as any[];
    const usedIds = new Set(
      assembledQs.map(q => q.passageId).filter((id): id is string => Boolean(id))
    );
    const passages = usedIds.size > 0
      ? allPassages.filter(p => usedIds.has(p.id)).map(pas => ({
          ...pas,
          title: pas.titleJp || pas.titleEn,
          text: pas.textJp
        }))
      : allPassages.map(pas => ({ ...pas, title: pas.titleJp || pas.titleEn, text: pas.textJp }));

    const offlinePkg = {
      id: pkgMeta?.id || packageId,
      levelCode: meta.levelCode,
      packNumber: meta.packNumber,
      titleEn: pkgMeta?.titleEn || `${spec.label} Official Simulation Pack ${meta.packNumber}`,
      titleId: pkgMeta?.titleId || `Simulasi Resmi ${spec.label} Paket ${meta.packNumber}`,
      totalDurationMinutes: spec.totalDurationMinutes,
      passThresholdScore: spec.passThreshold,
      totalQuestions: assembledQs.length,
      questionCount: assembledQs.length,
      poolSize: fullPool.length,
      seed: assembled.seed,
      selectedGroupIds: assembled.selectedGroupIds,
      excludedFallbackUsed: assembled.excludedFallbackUsed,
      passages,
      questions: assembledQs
    };
    return { package: offlinePkg, ...offlinePkg };
  }

  // IELTS Academic or General offline fallback
  const fullPool: MockExamPackItem[] = meta.isGT
    ? IELTS_GENERAL_FALLBACK_POOL
    : IELTS_ACADEMIC_FALLBACK_POOL;
  const targetCount = opts.drawCount || (meta.isGT ? 12 : (meta.packNumber === 1 ? 40 : 24));
  const ieltsSectionDrawCounts: Record<number, number> | undefined =
    meta.isGT && !opts.drawCount
      ? { 1: 4, 2: 4, 3: 4 }
      : targetCount >= 6
        ? (() => {
            const p1 = Math.floor(targetCount / 3);
            const p2 = Math.floor(targetCount / 3);
            const p3 = targetCount - p1 - p2;
            return { 1: p1, 2: p2, 3: p3 };
          })()
        : undefined;

  const assembled = assembleRandomizedExam(fullPool as any, {
    seed: effectiveSeed,
    excludeGroupIds,
    drawCount: targetCount,
    sectionDrawCounts: ieltsSectionDrawCounts,
    shuffleOptions,
    preserveSectionOrder: true
  });
  const assembledQs = normalizeIeltsQuestionsByPart(assembled.questions as any[]);
  const passageMap = new Map<string, any>();
  for (const q of assembledQs) {
    const pKey = q.passageId || `part_${q.passagePart || q.sectionNumber || 1}`;
    if (!passageMap.has(pKey) && q.passageText) {
      passageMap.set(pKey, {
        id: q.passageId,
        partNumber: q.passagePart || q.sectionNumber || 1,
        title: q.passageTitle || pKey,
        titleId: q.passageTitle || pKey,
        wordCount: String(q.passageText).trim().split(/\s+/).length,
        text: q.passageText
      });
    }
  }
  const passages = Array.from(passageMap.values()).sort((a, b) => a.partNumber - b.partNumber);

  const offlineIeltsPkg = {
    id: pkgMeta?.id || packageId,
    levelCode: meta.levelCode,
    packNumber: meta.packNumber,
    titleEn: pkgMeta?.titleEn || (meta.isGT ? 'IELTS General Training Mock Exam' : 'Official Computer-Delivered IELTS Academic Practice Exam'),
    titleId: pkgMeta?.titleId || (meta.isGT ? 'Simulasi Resmi IELTS General Training' : 'Ujian Resmi Computer-Delivered IELTS Akademik'),
    totalDurationMinutes: pkgMeta?.totalDurationMinutes || 60,
    passThresholdScore: pkgMeta?.passThresholdScore || (meta.isGT ? 6.0 : 6.5),
    totalQuestions: assembledQs.length,
    questionCount: assembledQs.length,
    poolSize: fullPool.length,
    poolScope,
    seed: assembled.seed,
    selectedGroupIds: assembled.selectedGroupIds,
    excludedFallbackUsed: assembled.excludedFallbackUsed,
    passages,
    questions: assembledQs
  };
  return { package: offlineIeltsPkg, ...offlineIeltsPkg };
}

export async function submitExamAttempt(payload: {
  packageId: string;
  levelCode: LevelCode;
  packNumber: number;
  rawScore: number;
  totalQuestions: number;
  scaledScore: number;
  passed: boolean;
  sectionalBreakdown: Record<string, { correct: number; total: number; percentage: number }>;
  timeSpentSeconds: number;
  seed?: string;
  questionIds?: string[];
  answers?: Record<string, string>;
  userId?: string;
}): Promise<any> {
  const record: UserExamAttemptRecord = {
    id: `attempt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: payload.userId || 'user_001',
    packageId: payload.packageId,
    levelCode: payload.levelCode,
    packNumber: payload.packNumber,
    rawScore: payload.rawScore,
    totalQuestions: payload.totalQuestions,
    scaledScore: payload.scaledScore,
    passed: payload.passed,
    sectionalBreakdown: payload.sectionalBreakdown,
    timeSpentSeconds: payload.timeSpentSeconds,
    completedAt: new Date().toISOString()
  };

  saveLocalStoredAttempt(record);
  syncLocalCompletedMilestones(payload.levelCode);
  recordLocalStudyActivity();

  try {
    const res = await apiFetch(`${BASE_URL}/exams/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...record,
        seed: payload.seed,
        questionIds: payload.questionIds,
        answers: payload.answers || {}
      })
    });
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      const serverResult = await res.json();
      return serverResult.attempt || serverResult || record;
    }
  } catch (err) {
    console.warn('Backend submitExamAttempt error, saved locally', err);
  }

  return record;
}

export async function fetchExamTrajectory(track: LevelCode): Promise<ExamBatteryTrajectoryResult> {
  try {
    const res = await apiFetch(`${BASE_URL}/exams/trajectory?track=${track}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      const data = await res.json();
      if (data && (data.attempts || data.weightedReadinessIndex !== undefined)) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend fetchExamTrajectory error, calculating locally', err);
  }

  // Local calculation based on recorded attempts
  const allAttempts = getLocalStoredAttempts()
    .filter(a => a.levelCode === track)
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());

  const isIelts = track.startsWith('ielts');
  const targetThreshold = isIelts ? 7.0 : (track === 'jlpt_n5' ? 80 : 90);

  if (allAttempts.length === 0) {
    return {
      attempts: [],
      weightedReadinessIndex: 0,
      readinessMargin: 0,
      targetThreshold,
      predictedScore: 0,
      totalAttemptsCount: 0,
      progressionTrend: 'stable'
    };
  }

  const K = allAttempts.length;
  // Exponential recency weighting: w_k = e^(0.5*(k-1)) / sum(e^(0.5*(j-1)))
  let sumWeight = 0;
  const weights: number[] = [];
  for (let k = 0; k < K; k++) {
    const w = Math.exp(0.5 * k);
    weights.push(w);
    sumWeight += w;
  }

  let weightedSum = 0;
  for (let k = 0; k < K; k++) {
    const normWeight = weights[k] / sumWeight;
    weightedSum += normWeight * allAttempts[k].scaledScore;
  }

  let finalWRI = weightedSum;
  if (isIelts) {
    // Standard IELTS 0.25/0.75 rounding
    const floor = Math.floor(finalWRI);
    const frac = finalWRI - floor;
    if (frac < 0.25) finalWRI = floor;
    else if (frac < 0.75) finalWRI = floor + 0.5;
    else finalWRI = floor + 1.0;
  } else {
    finalWRI = Math.round(finalWRI);
  }

  const margin = isIelts
    ? Math.round((finalWRI - targetThreshold) * 10) / 10
    : Math.round(finalWRI - targetThreshold);

  const firstScore = allAttempts[0].scaledScore;
  const lastScore = allAttempts[K - 1].scaledScore;
  let trend: 'ascending' | 'stable' | 'needs_reinforcement' = 'stable';
  if (lastScore > firstScore + (isIelts ? 0.25 : 5)) {
    trend = 'ascending';
  } else if (lastScore < firstScore - (isIelts ? 0.25 : 5)) {
    trend = 'needs_reinforcement';
  }

  return {
    attempts: allAttempts,
    weightedReadinessIndex: finalWRI,
    readinessMargin: margin,
    targetThreshold,
    predictedScore: finalWRI,
    totalAttemptsCount: K,
    progressionTrend: trend
  };
}

// ==========================================
// ==========================================
// Phase 4: Production Writing Studio API
// ==========================================

export async function fetchWritingPrompts(taskType?: IELTSWritingTaskType | string): Promise<{ prompts: IELTSWritingPromptStimulus[] }> {
  try {
    const url = taskType ? `${BASE_URL}/writing/prompts?taskType=${encodeURIComponent(taskType)}` : `${BASE_URL}/writing/prompts`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.prompts && data.prompts.length > 0) return data;
    }
  } catch (err) {
    console.warn('Backend fetchWritingPrompts error, fallback to defaults', err);
  }

  const filtered = taskType
    ? AUTHENTIC_WRITING_PROMPTS.filter(p => p.taskType === taskType)
    : AUTHENTIC_WRITING_PROMPTS;
  return { prompts: filtered };
}

export async function fetchWritingPromptById(id: string): Promise<{ prompt: IELTSWritingPromptStimulus }> {
  try {
    const res = await apiFetch(`${BASE_URL}/writing/prompts/${encodeURIComponent(id)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.prompt) return data;
    }
  } catch (err) {
    console.warn('Backend fetchWritingPromptById error, fallback to defaults', err);
  }
  const prompt = AUTHENTIC_WRITING_PROMPTS.find(p => p.promptId === id) || AUTHENTIC_WRITING_PROMPTS[0];
  return { prompt };
}

export async function evaluateWritingSubmission(payload: EssaySubmissionPayload): Promise<DiagnosticScorecardResult> {
  try {
    const res = await apiFetch(`${BASE_URL}/writing/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.overallBand !== undefined) {
        saveLocalWritingSubmission(data);
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend evaluateWritingSubmission error, analyzing locally', err);
  }

  const prompt = AUTHENTIC_WRITING_PROMPTS.find(p => p.promptId === payload.promptId) || AUTHENTIC_WRITING_PROMPTS[0];
  const localResult = analyzeEssayLocally(payload, prompt);
  saveLocalWritingSubmission(localResult);
  return localResult;
}

export async function submitWritingEssayForDiagnostic(payload: EssaySubmissionPayload): Promise<DiagnosticScorecardResult> {
  return evaluateWritingSubmission(payload);
}

function getLocalWritingSubmissions(): DiagnosticScorecardResult[] {
  try {
    const raw = localStorage.getItem('lingua_writing_submissions');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalWritingSubmission(result: DiagnosticScorecardResult) {
  try {
    const existing = getLocalWritingSubmissions();
    const updated = [result, ...existing.filter(s => s.submissionId !== result.submissionId)];
    localStorage.setItem('lingua_writing_submissions', JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save writing submission to localStorage', err);
  }
}

export async function fetchWritingSubmissions(userId = 'user_001'): Promise<{ submissions: any[] }> {
  try {
    const res = await apiFetch(`${BASE_URL}/writing/submissions?userId=${encodeURIComponent(userId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.submissions) return data;
    }
  } catch (err) {
    console.warn('Backend fetchWritingSubmissions error, fallback to local', err);
  }
  return { submissions: getLocalWritingSubmissions() };
}

export async function fetchWritingSubmissionById(id: string): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/writing/submissions/${encodeURIComponent(id)}`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend fetchWritingSubmissionById error', err);
  }
  const local = getLocalWritingSubmissions().find(s => s.submissionId === id);
  return local || null;
}

// =========================================================================
// Stage 3: Full-Text Japanese Writing Studio (Offline-First + SQLite Sync)
// =========================================================================

const JP_FULLTEXT_STORAGE_KEY = 'lingua_jp_fulltext_attempts';
const JP_FULLTEXT_MODE_B_PASS = 70;

function getLocalJapaneseFulltextAttempts(): JapaneseFulltextAttemptRecord[] {
  try {
    const raw = localStorage.getItem(JP_FULLTEXT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalJapaneseFulltextAttempt(record: JapaneseFulltextAttemptRecord) {
  try {
    const existing = getLocalJapaneseFulltextAttempts();
    const updated = [record, ...existing.filter(item => item.id !== record.id)].slice(0, 200);
    localStorage.setItem(JP_FULLTEXT_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to persist Japanese fulltext attempt locally', err);
  }
}

export function buildJapaneseFulltextCompletionMap(
  attempts: JapaneseFulltextAttemptRecord[]
): Record<string, JapaneseFulltextScenarioCompletion> {
  const map: Record<string, JapaneseFulltextScenarioCompletion> = {};

  for (const attempt of attempts) {
    let summary = map[attempt.scenarioId];
    if (!summary) {
      summary = {
        scenarioId: attempt.scenarioId,
        modeACompleted: false,
        modeBCompleted: false,
        bestModeAScore: null,
        bestModeBScore: null,
        attemptsCount: 0,
        lastCompletedAt: null
      };
      map[attempt.scenarioId] = summary;
    }

    summary.attemptsCount += 1;
    if (!summary.lastCompletedAt || attempt.completedAt > summary.lastCompletedAt) {
      summary.lastCompletedAt = attempt.completedAt;
    }

    if (attempt.mode === 'mode_a_handwriting') {
      summary.modeACompleted = true;
      summary.bestModeAScore =
        summary.bestModeAScore === null
          ? attempt.compositeScore
          : Math.max(summary.bestModeAScore, attempt.compositeScore);
    } else if (attempt.mode === 'mode_b_composition') {
      if (attempt.compositeScore >= JP_FULLTEXT_MODE_B_PASS) {
        summary.modeBCompleted = true;
      }
      summary.bestModeBScore =
        summary.bestModeBScore === null
          ? attempt.compositeScore
          : Math.max(summary.bestModeBScore, attempt.compositeScore);
    }
  }

  return map;
}

export async function fetchJapaneseFulltextAttempts(
  scenarioId?: string,
  userId = 'user_001'
): Promise<{
  attempts: JapaneseFulltextAttemptRecord[];
  completionByScenario: Record<string, JapaneseFulltextScenarioCompletion>;
}> {
  const localAttempts = getLocalJapaneseFulltextAttempts();
  try {
    const params = new URLSearchParams({ userId });
    if (scenarioId) params.set('scenarioId', scenarioId);
    const res = await apiFetch(`${BASE_URL}/writing/fulltext/attempts?${params.toString()}`);
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      const data = await res.json();
      if (Array.isArray(data.attempts)) {
        // Merge remote + any offline-only local attempts so local progress is never lost
        const mergedById = new Map<string, JapaneseFulltextAttemptRecord>();
        for (const item of data.attempts as JapaneseFulltextAttemptRecord[]) {
          mergedById.set(item.id, item);
        }
        for (const item of localAttempts) {
          if (!scenarioId || item.scenarioId === scenarioId) {
            if (!mergedById.has(item.id)) {
              mergedById.set(item.id, item);
            }
          }
        }
        const mergedAttempts = Array.from(mergedById.values()).sort((a, b) =>
          b.completedAt.localeCompare(a.completedAt)
        );
        return {
          attempts: mergedAttempts,
          completionByScenario: buildJapaneseFulltextCompletionMap(mergedAttempts)
        };
      }
    }
  } catch (err) {
    console.warn('Backend fetchJapaneseFulltextAttempts unavailable, using localStorage mirror', err);
  }

  const filteredLocal = scenarioId
    ? localAttempts.filter(a => a.scenarioId === scenarioId)
    : localAttempts;
  return {
    attempts: filteredLocal,
    completionByScenario: buildJapaneseFulltextCompletionMap(filteredLocal)
  };
}

export async function submitJapaneseFulltextAttempt(
  payload: JapaneseFulltextAttemptPayload
): Promise<{
  attempt: JapaneseFulltextAttemptRecord;
  srsUpdatedCount: number;
  offlineSaved: boolean;
}> {
  const nowIso = new Date().toISOString();
  const fallbackRecord: JapaneseFulltextAttemptRecord = {
    id: `jpft_local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId: payload.userId || 'user_001',
    scenarioId: payload.scenarioId,
    jlptLevel: payload.jlptLevel,
    mode: payload.mode,
    submittedText: payload.submittedText.trim(),
    compositeScore: Math.round(payload.compositeScore * 100) / 100,
    registerScore: payload.registerScore ?? null,
    keyPointsMatched: payload.keyPointsMatched ?? null,
    keyPointsTotal: payload.keyPointsTotal ?? null,
    writableCharsCompleted: payload.writableCharsCompleted ?? null,
    completedAt: nowIso
  };

  try {
    const res = await apiFetch(`${BASE_URL}/writing/fulltext/attempt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const ct = res.headers.get('content-type');
    if (res.ok && ct && ct.includes('application/json')) {
      const data = await res.json();
      const saved: JapaneseFulltextAttemptRecord = data.attempt || {
        ...fallbackRecord,
        id: data.id || fallbackRecord.id,
        completedAt: data.completedAt || nowIso
      };
      saveLocalJapaneseFulltextAttempt(saved);
      return {
        attempt: saved,
        srsUpdatedCount: typeof data.srsUpdatedCount === 'number' ? data.srsUpdatedCount : 0,
        offlineSaved: false
      };
    }
  } catch (err) {
    console.warn('Backend submitJapaneseFulltextAttempt unavailable, persisting locally', err);
  }

  saveLocalJapaneseFulltextAttempt(fallbackRecord);
  recordLocalStudyActivity();
  let localSrsCount = 0;
  if (payload.compositeScore < 60 && Array.isArray(payload.practicedKanji) && payload.practicedKanji.length > 0) {
    localSrsCount = enqueueLocalWeakSrsItems(
      payload.practicedKanji.slice(0, 10).map((ch) => ({
        prompt: ch,
        itemType: 'kanji',
        meaning: `Kanji ${ch}`,
        explanation: `Score ${payload.compositeScore}% in fulltext scenario ${payload.scenarioId}`
      })),
      `jlpt_${payload.jlptLevel.toLowerCase()}`,
      payload.userId || 'user_001'
    );
  }
  return {
    attempt: fallbackRecord,
    srsUpdatedCount: localSrsCount,
    offlineSaved: true
  };
}
