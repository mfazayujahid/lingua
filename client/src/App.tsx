import React, { useState, useEffect } from 'react';
import { LevelCode } from '../../shared/types';
import { fetchDashboard, switchUserTrack } from './api';
import { ThemeProvider } from './context/ThemeContext';
import { FuriganaProvider } from './context/FuriganaContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { CurriculumView } from './components/CurriculumView';
import { SRSReviewerView } from './components/SRSReviewerView';
import { ExamRunnerView } from './components/ExamRunnerView';
import { StudioView } from './components/StudioView';
import { SpeakingStudioView } from './components/SpeakingStudioView';
import { ListeningStudioView } from './components/ListeningStudioView';
import { LectureView } from './components/LectureView';
import { KanjiCanvasView } from './components/KanjiCanvasView';
import { AnalyticsView } from './components/AnalyticsView';
import { JLPTExamHubView } from './components/JLPTExamHubView';
import { JLPTExamRunnerView } from './components/JLPTExamRunnerView';
import { JLPTFullExamPackage } from './data/jlptMockBank';
import { LegalDisclaimerModal } from './components/LegalDisclaimerModal';
import { OnboardingModal } from './components/OnboardingModal';
import { StrictLockBridge } from './hooks/useStrictExamLock';
import { UserLearningGoal } from './utils/nextStepEngine';
import { STUDY_ACTIVITY_UPDATED_EVENT } from './utils/studyActivity';
import { Scale } from 'lucide-react';

export const AppContent: React.FC = () => {
  const { t, language } = useLanguage();
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [activeTrack, setActiveTrack] = useState<LevelCode>(() => {
    try {
      const saved = localStorage.getItem('lingua_active_track');
      if (saved && (saved.startsWith('jlpt_') || saved.startsWith('ielts_'))) {
        return saved as LevelCode;
      }
    } catch (e) {}
    return 'jlpt_n5';
  });
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [srsDueCount, setSrsDueCount] = useState<number>(0);
  const [currentExamLessonId, setCurrentExamLessonId] = useState<string>("les_n5_gram_1");
  const [currentLectureLessonId, setCurrentLectureLessonId] = useState<string | undefined>();
  const [kanjiNavOptions, setKanjiNavOptions] = useState<{
    category?: 'HIRAGANA' | 'KATAKANA' | 'KANJI';
    level?: string;
    subMode?: 'pattern' | 'catalog';
    patternPhase?: number;
  }>({
    category: 'HIRAGANA',
    level: 'N5',
    subMode: 'pattern',
    patternPhase: 1
  });
  const [jlptActiveExam, setJlptActiveExam] = useState<{ pkg: JLPTFullExamPackage; mode: 'strict' | 'practice' } | null>(null);
  const [jlptShowLessonDrill, setJlptShowLessonDrill] = useState<boolean>(false);
  const [strictLock, setStrictLock] = useState<StrictLockBridge | null>(null);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lingua_onboarding_completed') === 'true';
    } catch {
      return false;
    }
  });
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lingua_onboarding_completed') !== 'true';
    } catch {
      return true;
    }
  });
  const [userGoal, setUserGoal] = useState<UserLearningGoal | null>(() => {
    try {
      const raw = localStorage.getItem('lingua_user_goal');
      return raw ? (JSON.parse(raw) as UserLearningGoal) : null;
    } catch {
      return null;
    }
  });

  const handleNavigate = (
    view: string,
    options?: {
      category?: 'HIRAGANA' | 'KATAKANA' | 'KANJI';
      level?: string;
      char?: string;
      lessonId?: string;
      mode?: string;
    }
  ) => {
    if (strictLock?.active) {
      strictLock.onNavAttempt(view);
      return;
    }
    if (view === 'kanji' && options) {
      let parsedPhase: number | undefined;
      if (options.mode && options.mode.startsWith('pattern_phase_')) {
        const n = Number(options.mode.replace('pattern_phase_', ''));
        if (Number.isInteger(n) && n >= 0 && n <= 4) parsedPhase = n;
      }
      setKanjiNavOptions({
        category: options.category || 'HIRAGANA',
        level: options.level || 'N5',
        subMode: options.mode === 'catalog' ? 'catalog' : 'pattern',
        patternPhase: parsedPhase ?? 1
      });
    }
    if (view === 'lecture' && options?.lessonId) {
      setCurrentLectureLessonId(options.lessonId);
    }
    if (view === 'exam') {
      if (options?.lessonId) {
        setCurrentExamLessonId(options.lessonId);
      }
      setJlptActiveExam(null);
      setJlptShowLessonDrill(false);
    }
    setActiveView(view);
  };

  // Initial load & refresh whenever returning to Dashboard view
  useEffect(() => {
    if (activeView === 'dashboard') {
      loadDashboard();
    }
  }, [activeView]);

  // Live refresh whenever any study action updates streak or SRS queue
  useEffect(() => {
    const handleActivityUpdate = () => {
      loadDashboard();
    };
    window.addEventListener(STUDY_ACTIVITY_UPDATED_EVENT, handleActivityUpdate);
    return () => window.removeEventListener(STUDY_ACTIVITY_UPDATED_EVENT, handleActivityUpdate);
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await fetchDashboard();
      setDashboardData(data);
      if (data?.user?.activeTrack) {
        setActiveTrack(data.user.activeTrack);
        const DEFAULT_EXAMS: Record<string, string> = {
          jlpt_n5: 'les_n5_gram_1',
          jlpt_n4: 'les_n4_gram_1',
          jlpt_n3: 'les_n3_gram_1',
          jlpt_n2: 'les_n2_gram_1',
          jlpt_n1: 'les_n1_gram_1',
          ielts_academic: 'les_ia_mock_full_1',
          ielts_general: 'les_ia_mock_full_1'
        };
        if (DEFAULT_EXAMS[data.user.activeTrack]) {
          setCurrentExamLessonId(DEFAULT_EXAMS[data.user.activeTrack]);
        }
      }
      setSrsDueCount(data?.srsDueCount || 0);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    }
  };

  const handleTrackChange = async (newTrack: LevelCode) => {
    if (newTrack.startsWith('ielts_') && activeView === 'kanji') {
      setActiveView('dashboard');
    }
    if (newTrack.startsWith('jlpt_') && (activeView === 'speaking' || activeView === 'listening')) {
      setActiveView('dashboard');
    }
    setActiveTrack(newTrack);
    if (newTrack.startsWith('jlpt_')) {
      const lvl = newTrack.replace('jlpt_', '').toUpperCase();
      setKanjiNavOptions(prev => ({ ...prev, level: lvl }));
    }
    try {
      localStorage.setItem('lingua_active_track', newTrack);
    } catch (e) {}

    const DEFAULT_EXAMS: Record<string, string> = {
      jlpt_n5: 'les_n5_gram_1',
      jlpt_n4: 'les_n4_gram_1',
      jlpt_n3: 'les_n3_gram_1',
      jlpt_n2: 'les_n2_gram_1',
      jlpt_n1: 'les_n1_gram_1',
      ielts_academic: 'les_ia_mock_full_1',
      ielts_general: 'les_ia_mock_full_1'
    };
    if (DEFAULT_EXAMS[newTrack]) {
      setCurrentExamLessonId(DEFAULT_EXAMS[newTrack]);
    }

    setDashboardData((prev: any) => ({
      ...(prev || {}),
      user: { ...(prev?.user || {}), activeTrack: newTrack }
    }));

    try {
      await switchUserTrack(newTrack);
      const data = await fetchDashboard();
      if (data) {
        setDashboardData(data);
        setSrsDueCount(data?.srsDueCount || 0);
      }
    } catch (err) {
      console.warn('Track switch remote sync notice:', err);
    }
  };

  const handleLaunchLesson = (lessonType: string, lessonId?: string, mode: 'lecture' | 'drill' = 'lecture') => {
    if (lessonId) {
      setCurrentExamLessonId(lessonId);
      setCurrentLectureLessonId(lessonId);
    }
    if (lessonType === 'kanji_pattern') {
      const lvl = activeTrack.startsWith('jlpt_') ? activeTrack.replace('jlpt_', '').toUpperCase() : 'N5';
      const defaultPhase = lvl === 'N5' ? 1 : lvl === 'N4' ? 2 : lvl === 'N3' ? 3 : 4;
      setKanjiNavOptions({
        category: 'KANJI',
        level: lvl,
        subMode: 'pattern',
        patternPhase: defaultPhase
      });
      setActiveView('kanji');
    } else if (lessonType === 'kanji_writing') {
      const lvl = activeTrack.startsWith('jlpt_') ? activeTrack.replace('jlpt_', '').toUpperCase() : 'N5';
      const isKanaLesson = lessonId === 'kana_a_h';
      setKanjiNavOptions({
        category: isKanaLesson ? 'HIRAGANA' : 'KANJI',
        level: lvl,
        subMode: 'pattern',
        patternPhase: 1
      });
      setActiveView('kanji');
    } else if (lessonType === 'listening_task' || lessonType === 'listening') {
      setActiveView('listening');
    } else if (lessonType === 'speaking_task' || lessonType === 'speaking') {
      setActiveView('speaking');
    } else if (lessonType === 'writing_task') {
      setActiveView('studio');
    } else if (lessonType === 'flashcard_review' || lessonType === 'srs') {
      setActiveView('srs');
    } else if (mode === 'drill') {
      setJlptShowLessonDrill(true);
      setJlptActiveExam(null);
      setActiveView('exam');
    } else {
      setActiveView('lecture');
    }
  };

  const handleOnboardingComplete = async (
    goal: UserLearningGoal,
    navigateTo?: { view: string; options?: any }
  ) => {
    setUserGoal(goal);
    setOnboardingCompleted(true);
    setIsOnboardingOpen(false);
    await handleTrackChange(goal.level);
    if (navigateTo) {
      handleNavigate(navigateTo.view, navigateTo.options);
    }
  };

  const handleOnboardingSkip = async (goal: UserLearningGoal) => {
    setUserGoal(goal);
    setOnboardingCompleted(true);
    setIsOnboardingOpen(false);
    await handleTrackChange(goal.level);
  };

  return (
    <div className="min-h-screen bg-washi-100 dark:bg-sumi-950 text-stone-900 dark:text-stone-100 flex flex-col selection:bg-vermilion-500 selection:text-white transition-colors duration-200">
      <Navbar
        activeView={activeView}
        setActiveView={handleNavigate}
        activeTrack={activeTrack}
        onTrackChange={(newTrack) => {
          if (strictLock?.active) {
            strictLock.onNavAttempt(newTrack);
            return;
          }
          setJlptActiveExam(null);
          setJlptShowLessonDrill(false);
          handleTrackChange(newTrack);
        }}
        srsDueCount={srsDueCount}
        streakDays={dashboardData?.user?.streakDays || 0}
        onOpenDisclaimer={() => {
          if (strictLock?.active) {
            strictLock.onNavAttempt(language === 'id' ? 'Penafian Hukum' : 'Legal Disclaimer');
            return;
          }
          setIsDisclaimerOpen(true);
        }}
        strictLock={strictLock}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-8 pb-24 lg:pb-8">
        {activeView === 'dashboard' && (
          <DashboardView
            data={dashboardData}
            activeTrack={activeTrack}
            onNavigate={handleNavigate}
            onTrackChange={handleTrackChange}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
            userGoal={userGoal}
            onboardingCompleted={onboardingCompleted}
          />
        )}

        {activeView === 'curriculum' && (
          <CurriculumView
            activeTrack={activeTrack}
            onLaunchLesson={handleLaunchLesson}
            onTrackChange={handleTrackChange}
          />
        )}

        {activeView === 'srs' && (
          <SRSReviewerView
            activeTrack={activeTrack}
            onSessionComplete={loadDashboard}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'lecture' && (
          <LectureView
            activeTrack={activeTrack}
            initialLessonId={currentLectureLessonId}
            onStartDrill={(lessonId) => {
              setCurrentExamLessonId(lessonId);
              setJlptShowLessonDrill(true);
              setJlptActiveExam(null);
              setActiveView('exam');
            }}
            onNavigateToWriting={() => setActiveView('studio')}
            onNavigateToSRS={() => setActiveView('srs')}
          />
        )}

        {activeView === 'exam' && (
          activeTrack.startsWith('jlpt_') ? (
            jlptShowLessonDrill ? (
              <ExamRunnerView
                lessonId={currentExamLessonId}
                activeTrack={activeTrack}
                onNavigateBack={() => setJlptShowLessonDrill(false)}
                onSelectExam={(id) => setCurrentExamLessonId(id)}
                onStrictLockChange={setStrictLock}
              />
            ) : jlptActiveExam ? (
              <JLPTExamRunnerView
                examPackage={jlptActiveExam.pkg}
                mode={jlptActiveExam.mode}
                onExitToHub={() => setJlptActiveExam(null)}
                onStrictLockChange={setStrictLock}
              />
            ) : (
              <JLPTExamHubView
                activeTrack={activeTrack}
                onStartExam={(pkg, examMode) => setJlptActiveExam({ pkg, mode: examMode })}
                onOpenLessonDrill={() => setJlptShowLessonDrill(true)}
              />
            )
          ) : (
            <ExamRunnerView
              lessonId={currentExamLessonId}
              activeTrack={activeTrack}
              onNavigateBack={() => setActiveView('curriculum')}
              onSelectExam={(id) => setCurrentExamLessonId(id)}
              onStrictLockChange={setStrictLock}
            />
          )
        )}

        {activeView === 'studio' && (
          <StudioView activeTrack={activeTrack} />
        )}

        {activeView === 'speaking' && (
          <SpeakingStudioView activeTrack={activeTrack} />
        )}

        {activeView === 'listening' && (
          <ListeningStudioView activeTrack={activeTrack} onStrictLockChange={setStrictLock} />
        )}

        {activeView === 'kanji' && (
          <KanjiCanvasView
            initialCategory={kanjiNavOptions.category}
            initialLevel={activeTrack.startsWith('jlpt_') ? (activeTrack.replace('jlpt_', '').toUpperCase() as any) : kanjiNavOptions.level}
            initialKanjiSubMode={kanjiNavOptions.subMode}
            initialPatternPhase={kanjiNavOptions.patternPhase}
            activeTrack={activeTrack}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsView
            activeTrack={activeTrack}
            onPracticeWeakSpot={() => setActiveView('exam')}
            onNavigateToExam={(packageId) => {
              if (packageId) setCurrentExamLessonId(packageId);
              setActiveView('exam');
            }}
          />
        )}
      </main>

      {/* Footer (Dimmed & Locked during active Strict Mode exams) */}
      <footer
        className={`border-t border-washi-300 dark:border-sumi-850 bg-washi-50 dark:bg-sumi-900 py-6 pb-24 lg:pb-6 text-center text-xs text-stone-500 transition-colors ${
          strictLock?.active ? 'opacity-60' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <div className="flex items-center gap-2">
              <span className="font-jp text-vermilion-500 font-bold">文</span>
              <span>{t('footer.brand_desc')}</span>
            </div>
            <button
              onClick={() => {
                if (strictLock?.active) {
                  strictLock.onNavAttempt(language === 'id' ? 'Penafian Hukum' : 'Legal Disclaimer');
                  return;
                }
                setIsDisclaimerOpen(true);
              }}
              aria-disabled={strictLock?.active || undefined}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 transition-colors ml-0 sm:ml-2 ${
                strictLock?.active
                  ? 'cursor-not-allowed opacity-70'
                  : 'hover:text-vermilion-600 dark:hover:text-vermilion-400 underline underline-offset-2'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'Penafian Hukum & Merek (Fair Use)' : 'Legal Disclaimer & Fair Use'}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-stone-400">
            <span>{t('footer.theme_label')}</span>
            <span>•</span>
            <span>KanjiVG © Ulrich Apel (CC BY-SA 3.0)</span>
          </div>
        </div>
      </footer>

      {/* Guided Onboarding & Goal Calibration Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        initialGoal={userGoal}
        initialTrack={activeTrack}
        onComplete={handleOnboardingComplete}
        onSkip={handleOnboardingSkip}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Legal Disclaimer & Trademark Notice Modal */}
      <LegalDisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <FuriganaProvider>
          <AppContent />
        </FuriganaProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
