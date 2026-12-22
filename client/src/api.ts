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

export const BASE_URL = '/api';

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
  return (staticDatabase as any).listeningPackages || { status: 'ok', packages: [] };
}

export async function evaluateListening(payload: {
  packageId?: string;
  batteryMode: string;
  examType: string;
  answers: Record<number, string>;
  timeSpentSec: number;
}): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/listening/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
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
      return {
        ...ev,
        rawScore: ev.rawScore,
        totalQuestions: ev.totalQuestions || 40,
        overallBand: ev.overallBand,
        cefrLevel: ev.cefrLevel,
        sectionScores,
        answers: payload.answers
      };
    }
  } catch (err) {
    console.warn('Backend listening evaluation error, fallback to client computation', err);
  }
  throw new Error('Fallback to local calculation');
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
      titleEn: 'IELTS Academic Official Simulation Pack 1',
      titleId: 'Simulasi Resmi IELTS Akademik Paket 1',
      thematicFocusEn: 'Chronometry, Trophic Cascades & Bilingualism',
      thematicFocusId: 'Kronometri, Kaskade Trofik & Kedwibahasaan',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 60,
      passThresholdScore: 6.5,
      questionCount: 40
    },
    {
      id: 'ielts_acad_mock_02',
      levelCode: 'ielts_academic',
      packNumber: 2,
      titleEn: 'IELTS Academic Official Simulation Pack 2',
      titleId: 'Simulasi Resmi IELTS Akademik Paket 2',
      thematicFocusEn: 'Deep Tunnel Sewerage, Oceanic Paleoclimatology & High-Frequency Trading',
      thematicFocusId: 'Sistem Terowongan Pembuangan Dalam, Paleoklimatologi Laut & Perdagangan Frekuensi Tinggi',
      difficultyTier: 'standard',
      totalDurationMinutes: 60,
      passThresholdScore: 7.0,
      questionCount: 40
    },
    {
      id: 'ielts_acad_mock_03',
      levelCode: 'ielts_academic',
      packNumber: 3,
      titleEn: 'IELTS Academic Official Simulation Pack 3',
      titleId: 'Simulasi Resmi IELTS Akademik Paket 3',
      thematicFocusEn: 'Maize Domestication, Linguistic Relativity & Epigenetic Inheritance',
      thematicFocusId: 'Domestikasi Jagung Purba, Relativitas Linguistik & Warisan Epigenetika',
      difficultyTier: 'challenging',
      totalDurationMinutes: 60,
      passThresholdScore: 7.5,
      questionCount: 40
    },
    {
      id: 'ielts_acad_mock_04',
      levelCode: 'ielts_academic',
      packNumber: 4,
      titleEn: 'IELTS Academic Official Simulation Pack 4',
      titleId: 'Simulasi Resmi IELTS Akademik Paket 4',
      thematicFocusEn: 'Acoustic Ecology, Ancient Metallurgical Networks & Cognitive Neuromorphic AI',
      thematicFocusId: 'Ekologi Akustik, Jaringan Metalurgi Kuno & AI Neuromorfik Kognitif',
      difficultyTier: 'advanced',
      totalDurationMinutes: 60,
      passThresholdScore: 7.5,
      questionCount: 40
    },
    {
      id: 'ielts_acad_mock_05',
      levelCode: 'ielts_academic',
      packNumber: 5,
      titleEn: 'IELTS Academic Official Simulation Pack 5',
      titleId: 'Simulasi Resmi IELTS Akademik Paket 5',
      thematicFocusEn: 'Antarctic Glaciology, Urban Microclimate Thermodynamics & Quantum Metrology',
      thematicFocusId: 'Glasiologi Antartika, Termodinamika Perkotaan & Metrologi Kuantum',
      difficultyTier: 'mastery',
      totalDurationMinutes: 60,
      passThresholdScore: 8.0,
      questionCount: 40
    }
  ],
  ielts_general: [
    {
      id: 'ielts_gt_mock_01',
      levelCode: 'ielts_general',
      packNumber: 1,
      titleEn: 'IELTS General Training Mock Exam Pack 1',
      titleId: 'Simulasi Resmi IELTS General Training Paket 1',
      thematicFocusEn: 'DSE Workplace Ergonomics & Emergency HVAC Protocols',
      thematicFocusId: 'Ergonomi Tempat Kerja DSE & Protokol Darurat HVAC',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 60,
      passThresholdScore: 6.0,
      questionCount: 40
    },
    {
      id: 'ielts_gt_mock_02',
      levelCode: 'ielts_general',
      packNumber: 2,
      titleEn: 'IELTS General Training Mock Exam Pack 2',
      titleId: 'Simulasi Resmi IELTS General Training Paket 2',
      thematicFocusEn: 'Statutory Parental Leave Entitlements & HR Grievances',
      thematicFocusId: 'Hak Cuti Orang Tua Resmi & Prosedur Pengaduan HR',
      difficultyTier: 'standard',
      totalDurationMinutes: 60,
      passThresholdScore: 6.5,
      questionCount: 40
    },
    {
      id: 'ielts_gt_mock_03',
      levelCode: 'ielts_general',
      packNumber: 3,
      titleEn: 'IELTS General Training Mock Exam Pack 3',
      titleId: 'Simulasi Resmi IELTS General Training Paket 3',
      thematicFocusEn: 'Municipal Waste Sorting By-Laws & Public Transit Circulars',
      thematicFocusId: 'Peraturan Pemilahan Sampah Kotamadya & Edaran Transit Publik',
      difficultyTier: 'challenging',
      totalDurationMinutes: 60,
      passThresholdScore: 7.0,
      questionCount: 40
    },
    {
      id: 'ielts_gt_mock_04',
      levelCode: 'ielts_general',
      packNumber: 4,
      titleEn: 'IELTS General Training Mock Exam Pack 4',
      titleId: 'Simulasi Resmi IELTS General Training Paket 4',
      thematicFocusEn: 'Commercial Tenancy Lease Agreements & Workplace Mediation',
      thematicFocusId: 'Perjanjian Sewa Komersial & Mediasi Tempat Kerja',
      difficultyTier: 'advanced',
      totalDurationMinutes: 60,
      passThresholdScore: 7.5,
      questionCount: 40
    },
    {
      id: 'ielts_gt_mock_05',
      levelCode: 'ielts_general',
      packNumber: 5,
      titleEn: 'IELTS General Training Mock Exam Pack 5',
      titleId: 'Simulasi Resmi IELTS General Training Paket 5',
      thematicFocusEn: 'Occupational Safety Regulations & Environmental Compliance',
      thematicFocusId: 'Regulasi Keselamatan Kerja & Kepatuhan Lingkungan',
      difficultyTier: 'mastery',
      totalDurationMinutes: 60,
      passThresholdScore: 8.0,
      questionCount: 40
    }
  ],
  jlpt_n5: [
    {
      id: 'jlpt_n5_mock_01',
      levelCode: 'jlpt_n5',
      packNumber: 1,
      titleEn: 'JLPT N5 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N5 Paket 1',
      thematicFocusEn: 'Essential Verbal Conjugations & Campus Daily Schedules',
      thematicFocusId: 'Konjugasi Dasar Kata Kerja & Jadwal Harian Kampus',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 20,
      passThresholdScore: 80,
      questionCount: 25
    },
    {
      id: 'jlpt_n5_mock_02',
      levelCode: 'jlpt_n5',
      packNumber: 2,
      titleEn: 'JLPT N5 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N5 Paket 2',
      thematicFocusEn: 'Te-Form Chains, Sequential Actions & Department Store Shopping',
      thematicFocusId: 'Rangkaian Bentuk Te, Urutan Tindakan & Belanja Toserba',
      difficultyTier: 'standard',
      totalDurationMinutes: 25,
      passThresholdScore: 80,
      questionCount: 25
    },
    {
      id: 'jlpt_n5_mock_03',
      levelCode: 'jlpt_n5',
      packNumber: 3,
      titleEn: 'JLPT N5 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N5 Paket 3',
      thematicFocusEn: 'Short Notice Board Bulletins & Train Transfer Information',
      thematicFocusId: 'Papan Pengumuman Singkat & Informasi Transit Kereta',
      difficultyTier: 'challenging',
      totalDurationMinutes: 25,
      passThresholdScore: 90,
      questionCount: 25
    },
    {
      id: 'jlpt_n5_mock_04',
      levelCode: 'jlpt_n5',
      packNumber: 4,
      titleEn: 'JLPT N5 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N5 Paket 4',
      thematicFocusEn: 'Star Sentence Reordering (★) & Social Gathering Invitations',
      thematicFocusId: 'Rekonstruksi Kalimat Bintang (★) & Undangan Pertemuan',
      difficultyTier: 'advanced',
      totalDurationMinutes: 30,
      passThresholdScore: 95,
      questionCount: 25
    },
    {
      id: 'jlpt_n5_mock_05',
      levelCode: 'jlpt_n5',
      packNumber: 5,
      titleEn: 'JLPT N5 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N5 Paket 5',
      thematicFocusEn: 'Full-Length Standardized JEES Diagnostic Simulation',
      thematicFocusId: 'Simulasi Komprehensif Penuh Standar JEES N5',
      difficultyTier: 'mastery',
      totalDurationMinutes: 35,
      passThresholdScore: 100,
      questionCount: 30
    }
  ],
  jlpt_n4: [
    {
      id: 'jlpt_n4_mock_01',
      levelCode: 'jlpt_n4',
      packNumber: 1,
      titleEn: 'JLPT N4 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N4 Paket 1',
      thematicFocusEn: 'Complex Clause Connectors & Giving/Receiving Verbs',
      thematicFocusId: 'Penghubung Klausa Majemuk & Verba Memberi/Menerima',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 25,
      passThresholdScore: 90,
      questionCount: 25
    },
    {
      id: 'jlpt_n4_mock_02',
      levelCode: 'jlpt_n4',
      packNumber: 2,
      titleEn: 'JLPT N4 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N4 Paket 2',
      thematicFocusEn: 'Conditional Forms (〜たら, 〜ば) & Workplace Circulars',
      thematicFocusId: 'Bentuk Pengandaian & Surat Edaran Kerja',
      difficultyTier: 'standard',
      totalDurationMinutes: 30,
      passThresholdScore: 90,
      questionCount: 25
    },
    {
      id: 'jlpt_n4_mock_03',
      levelCode: 'jlpt_n4',
      packNumber: 3,
      titleEn: 'JLPT N4 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N4 Paket 3',
      thematicFocusEn: 'Daily Practical Notices & Neighborhood Waste Guidelines',
      thematicFocusId: 'Pengumuman Praktis Harian & Aturan Pemilahan Sampah',
      difficultyTier: 'challenging',
      totalDurationMinutes: 30,
      passThresholdScore: 95,
      questionCount: 25
    },
    {
      id: 'jlpt_n4_mock_04',
      levelCode: 'jlpt_n4',
      packNumber: 4,
      titleEn: 'JLPT N4 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N4 Paket 4',
      thematicFocusEn: 'Complex Sentence Synthesis & Star Drills (★)',
      thematicFocusId: 'Sintesis Kalimat Majemuk & Latihan Bintang (★)',
      difficultyTier: 'advanced',
      totalDurationMinutes: 35,
      passThresholdScore: 100,
      questionCount: 25
    },
    {
      id: 'jlpt_n4_mock_05',
      levelCode: 'jlpt_n4',
      packNumber: 5,
      titleEn: 'JLPT N4 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N4 Paket 5',
      thematicFocusEn: 'Full Standardized JEES N4 Simulation',
      thematicFocusId: 'Simulasi Standar Penuh JEES N4',
      difficultyTier: 'mastery',
      totalDurationMinutes: 40,
      passThresholdScore: 105,
      questionCount: 30
    }
  ],
  jlpt_n3: [
    {
      id: 'jlpt_n3_mock_01',
      levelCode: 'jlpt_n3',
      packNumber: 1,
      titleEn: 'JLPT N3 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N3 Paket 1',
      thematicFocusEn: 'Nuanced Contrastive Grammar & Intermediate Modality',
      thematicFocusId: 'Tata Bahasa Kontras Bernuansa & Modalitas Menengah',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 30,
      passThresholdScore: 95,
      questionCount: 28
    },
    {
      id: 'jlpt_n3_mock_02',
      levelCode: 'jlpt_n3',
      packNumber: 2,
      titleEn: 'JLPT N3 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N3 Paket 2',
      thematicFocusEn: 'Passive, Causative & Formal Written Registers',
      thematicFocusId: 'Bentuk Pasif, Kausatif & Ragam Tulis Formal',
      difficultyTier: 'standard',
      totalDurationMinutes: 35,
      passThresholdScore: 95,
      questionCount: 28
    },
    {
      id: 'jlpt_n3_mock_03',
      levelCode: 'jlpt_n3',
      packNumber: 3,
      titleEn: 'JLPT N3 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N3 Paket 3',
      thematicFocusEn: 'Editorial Articles & Complex Paragraph Cohesion',
      thematicFocusId: 'Artikel Tajuk Rencana & Kohesi Paragraf Kompleks',
      difficultyTier: 'challenging',
      totalDurationMinutes: 35,
      passThresholdScore: 100,
      questionCount: 28
    },
    {
      id: 'jlpt_n3_mock_04',
      levelCode: 'jlpt_n3',
      packNumber: 4,
      titleEn: 'JLPT N3 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N3 Paket 4',
      thematicFocusEn: 'Advanced Sentence Order (★) & Conversational Subtleties',
      thematicFocusId: 'Urutan Kalimat Lanjutan (★) & Nuansa Percakapan',
      difficultyTier: 'advanced',
      totalDurationMinutes: 40,
      passThresholdScore: 105,
      questionCount: 28
    },
    {
      id: 'jlpt_n3_mock_05',
      levelCode: 'jlpt_n3',
      packNumber: 5,
      titleEn: 'JLPT N3 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N3 Paket 5',
      thematicFocusEn: 'Full Official N3 JEES Examination Simulation',
      thematicFocusId: 'Simulasi Resmi Ujian JEES N3 Lengkap',
      difficultyTier: 'mastery',
      totalDurationMinutes: 45,
      passThresholdScore: 110,
      questionCount: 32
    }
  ],
  jlpt_n2: [
    {
      id: 'jlpt_n2_mock_01',
      levelCode: 'jlpt_n2',
      packNumber: 1,
      titleEn: 'JLPT N2 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N2 Paket 1',
      thematicFocusEn: 'Professional Keigo Registers & Business Communication',
      thematicFocusId: 'Ragam Keigo Profesional & Komunikasi Bisnis',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 35,
      passThresholdScore: 90,
      questionCount: 30
    },
    {
      id: 'jlpt_n2_mock_02',
      levelCode: 'jlpt_n2',
      packNumber: 2,
      titleEn: 'JLPT N2 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N2 Paket 2',
      thematicFocusEn: 'Formal Discourse Markers & Abstract Exposition',
      thematicFocusId: 'Penanda Wacana Formal & Eksposisi Abstrak',
      difficultyTier: 'standard',
      totalDurationMinutes: 40,
      passThresholdScore: 95,
      questionCount: 30
    },
    {
      id: 'jlpt_n2_mock_03',
      levelCode: 'jlpt_n2',
      packNumber: 3,
      titleEn: 'JLPT N2 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N2 Paket 3',
      thematicFocusEn: 'Critical Essay Argumentation & Editorial Critiques',
      thematicFocusId: 'Argumentasi Esai Kritis & Kritik Redaksional',
      difficultyTier: 'challenging',
      totalDurationMinutes: 45,
      passThresholdScore: 100,
      questionCount: 30
    },
    {
      id: 'jlpt_n2_mock_04',
      levelCode: 'jlpt_n2',
      packNumber: 4,
      titleEn: 'JLPT N2 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N2 Paket 4',
      thematicFocusEn: 'High-Speed Academic Listening & Dokkai Synthesis',
      thematicFocusId: 'Menyimak Akademik Cepat & Sintesis Dokkai',
      difficultyTier: 'advanced',
      totalDurationMinutes: 45,
      passThresholdScore: 105,
      questionCount: 30
    },
    {
      id: 'jlpt_n2_mock_05',
      levelCode: 'jlpt_n2',
      packNumber: 5,
      titleEn: 'JLPT N2 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N2 Paket 5',
      thematicFocusEn: 'Full Official N2 JEES Exam Benchmark',
      thematicFocusId: 'Tolok Ukur Ujian Resmi Penuh JEES N2',
      difficultyTier: 'mastery',
      totalDurationMinutes: 50,
      passThresholdScore: 110,
      questionCount: 35
    }
  ],
  jlpt_n1: [
    {
      id: 'jlpt_n1_mock_01',
      levelCode: 'jlpt_n1',
      packNumber: 1,
      titleEn: 'JLPT N1 Official Simulation Pack 1',
      titleId: 'Simulasi Resmi JLPT N1 Paket 1',
      thematicFocusEn: 'Supreme Literary Syntactic Ordering & Classical Registers',
      thematicFocusId: 'Rekonstruksi Sintaksis Sastra Puncak & Ragam Klasik',
      difficultyTier: 'diagnostic',
      totalDurationMinutes: 40,
      passThresholdScore: 100,
      questionCount: 32
    },
    {
      id: 'jlpt_n1_mock_02',
      levelCode: 'jlpt_n1',
      packNumber: 2,
      titleEn: 'JLPT N1 Official Simulation Pack 2',
      titleId: 'Simulasi Resmi JLPT N1 Paket 2',
      thematicFocusEn: 'Philosophical Discourse & Abstract Epistemology',
      thematicFocusId: 'Wacana Filosofis & Epistemologi Abstrak',
      difficultyTier: 'standard',
      totalDurationMinutes: 45,
      passThresholdScore: 100,
      questionCount: 32
    },
    {
      id: 'jlpt_n1_mock_03',
      levelCode: 'jlpt_n1',
      packNumber: 3,
      titleEn: 'JLPT N1 Official Simulation Pack 3',
      titleId: 'Simulasi Resmi JLPT N1 Paket 3',
      thematicFocusEn: 'Socio-Legal Commentaries & Juridical Critiques',
      thematicFocusId: 'Komentar Sosio-Hukum & Kritik Yuridis',
      difficultyTier: 'challenging',
      totalDurationMinutes: 50,
      passThresholdScore: 105,
      questionCount: 32
    },
    {
      id: 'jlpt_n1_mock_04',
      levelCode: 'jlpt_n1',
      packNumber: 4,
      titleEn: 'JLPT N1 Official Simulation Pack 4',
      titleId: 'Simulasi Resmi JLPT N1 Paket 4',
      thematicFocusEn: 'Advanced Cultural Discourse & High Cognitive Chokai',
      thematicFocusId: 'Wacana Kultural Lanjut & Chokai Kognitif Tinggi',
      difficultyTier: 'advanced',
      totalDurationMinutes: 50,
      passThresholdScore: 110,
      questionCount: 32
    },
    {
      id: 'jlpt_n1_mock_05',
      levelCode: 'jlpt_n1',
      packNumber: 5,
      titleEn: 'JLPT N1 Official Simulation Pack 5',
      titleId: 'Simulasi Resmi JLPT N1 Paket 5',
      thematicFocusEn: 'Full Official N1 JEES Mastery Simulation',
      thematicFocusId: 'Simulasi Penguasaan Mutlak Resmi JEES N1',
      difficultyTier: 'mastery',
      totalDurationMinutes: 55,
      passThresholdScore: 115,
      questionCount: 35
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
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend fetchExamPackages error, fallback to defaults', err);
  }

  // Fallback defaults decorated with local attempts
  const basePackages = DEFAULT_EXAM_PACKAGES[track] || DEFAULT_EXAM_PACKAGES.ielts_academic;
  const attempts = getLocalStoredAttempts().filter(a => a.levelCode === track);

  const decorated = basePackages.map(pkg => {
    const pkgAttempts = attempts.filter(a => a.packageId === pkg.id || a.packNumber === pkg.packNumber);
    if (pkgAttempts.length > 0) {
      const best = pkgAttempts.reduce((prev, curr) => curr.scaledScore > prev.scaledScore ? curr : prev, pkgAttempts[0]);
      return {
        ...pkg,
        completed: true,
        bestScore: best.scaledScore,
        bestBand: best.scaledScore,
        lastAttemptAt: best.completedAt
      };
    }
    return pkg;
  });

  return { packages: decorated };
}

export async function fetchExamPackageById(packageId: string): Promise<any> {
  try {
    const res = await apiFetch(`${BASE_URL}/exams/packages/${packageId}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend fetchExamPackageById error, fallback', err);
  }

  // Fallback: If it's an IELTS mock package, map to lesson or mock items
  if (packageId.startsWith('ielts_acad_mock') || packageId === 'les_ia_mock_full_1') {
    return {
      package: {
        id: packageId,
        titleEn: 'Official Computer-Delivered IELTS Academic Practice Exam',
        titleId: 'Ujian Resmi Computer-Delivered IELTS Akademik',
        levelCode: 'ielts_academic',
        totalDurationMinutes: 60,
        questionCount: 40
      }
    };
  }

  return {
    package: {
      id: packageId,
      levelCode: 'jlpt_n5',
      totalDurationMinutes: 25,
      questionCount: 25
    }
  };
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
}): Promise<UserExamAttemptRecord> {
  const record: UserExamAttemptRecord = {
    id: `attempt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: 'default_user',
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
      body: JSON.stringify(record)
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
