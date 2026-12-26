import React, { useState, useRef, useEffect } from 'react';
import { LevelCode } from '../../../shared/types';
import { useTheme } from '../context/ThemeContext';
import { useFurigana } from '../context/FuriganaContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Flame,
  GraduationCap,
  BookOpen,
  Layers,
  Clock,
  PenTool,
  BarChart3,
  Feather,
  CheckCircle2,
  Sun,
  Moon,
  Languages,
  ArrowLeftRight,
  Mic,
  Headphones,
  Scale,
  ChevronDown,
  ChevronUp,
  Sparkles,
  X,
  Lock
} from 'lucide-react';
import { StrictLockBridge } from '../hooks/useStrictExamLock';

interface NavbarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  activeTrack: LevelCode;
  onTrackChange: (track: LevelCode) => void;
  srsDueCount: number;
  streakDays: number;
  onOpenDisclaimer?: () => void;
  strictLock?: StrictLockBridge | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  activeTrack,
  onTrackChange,
  srsDueCount,
  streakDays,
  onOpenDisclaimer,
  strictLock
}) => {
  const isStrictLocked = Boolean(strictLock?.active);
  const interceptOrRun = (label: string, action: () => void) => {
    if (isStrictLocked && strictLock) {
      setMoreMenuOpen(false);
      setMobileStudioSheetOpen(false);
      strictLock.onNavAttempt(label);
      return;
    }
    action();
  };
  const { theme, toggleTheme } = useTheme();
  const { furiganaEnabled, toggleFurigana } = useFurigana();
  const { language, toggleLanguage, t } = useLanguage();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [mobileStudioSheetOpen, setMobileStudioSheetOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isJapaneseTrack = activeTrack.startsWith('jlpt_') || activeTrack.startsWith('ja_');
  const trackLevelBadge = isJapaneseTrack
    ? `JLPT ${activeTrack.replace('jlpt_', '').toUpperCase()}`
    : activeTrack === 'ielts_general'
    ? 'IELTS General'
    : 'IELTS Academic';

  // Close desktop dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close desktop dropdown & mobile slide-up sheet on Escape
  useEffect(() => {
    if (!moreMenuOpen && !mobileStudioSheetOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreMenuOpen(false);
        setMobileStudioSheetOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [moreMenuOpen, mobileStudioSheetOpen]);

  // Close sheets whenever track or strict lock changes externally
  useEffect(() => {
    setMobileStudioSheetOpen(false);
    setMoreMenuOpen(false);
  }, [activeTrack, isStrictLocked]);

  // Toggle between Japanese and English tracks
  const handleToggleTrackLanguage = () => {
    interceptOrRun(isJapaneseTrack ? 'IELTS Track' : 'JLPT Track', () => {
      setMobileStudioSheetOpen(false);
      setMoreMenuOpen(false);
      if (isJapaneseTrack) {
        onTrackChange('ielts_academic');
        if (activeView === 'kanji') setActiveView('dashboard');
      } else {
        onTrackChange('jlpt_n5');
      }
    });
  };

  // Primary links visible directly in the desktop top header (4 primary tabs + Studio & Latihan dropdown)
  const primaryNavItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: BookOpen },
    { id: 'curriculum', label: t('nav.curriculum'), icon: Layers },
    { id: 'srs', label: language === 'id' ? 'Kartu SRS' : 'SRS Review', icon: CheckCircle2, badge: srsDueCount },
    { id: 'exam', label: language === 'id' ? 'Simulasi Ujian' : 'Mock Exam', icon: Clock }
  ];

  // Track-appropriate practice studio links shared between desktop dropdown and mobile slide-up sheet
  const studioItems = isJapaneseTrack
    ? [
        {
          id: 'studio',
          label: language === 'id' ? 'Studio Menulis' : 'Writing Studio',
          icon: PenTool,
          desc: language === 'id' ? 'Obrolan/Surat Kontekstual & Sakubun' : 'Full-Text Chat, Letters & Sakubun'
        },
        {
          id: 'kanji',
          label: language === 'id' ? 'Studio Kanji & Kana' : 'Kana & Kanji Studio',
          icon: Feather,
          desc: language === 'id' ? '92 Kana & 2.136 Kanji Jōyō' : '92 Kana & 2,136 Jōyō Kanji'
        },
        {
          id: 'lecture',
          label: t('nav.lecture'),
          icon: GraduationCap,
          desc: language === 'id' ? 'Materi Tata Bahasa, Strategi & Kosakata' : 'Grammar, Strategy & Vocabulary Modules'
        },
        {
          id: 'analytics',
          label: language === 'id' ? 'Analisis Diagnostik' : 'Diagnostic Analytics',
          icon: BarChart3,
          desc: language === 'id' ? 'Proyeksi Skor & Batas Seksi JLPT' : 'Readiness Trajectory & Sectional Cutoffs'
        }
      ]
    : [
        {
          id: 'studio',
          label: language === 'id' ? 'Studio Menulis' : 'Writing Studio',
          icon: PenTool,
          desc: language === 'id' ? 'Laporan Task 1 & Esai Task 2' : 'Task 1 & 2 Academic Writing Studio'
        },
        {
          id: 'speaking',
          label: language === 'id' ? 'Studio Berbicara' : 'Speaking Studio',
          icon: Mic,
          desc: language === 'id' ? 'Wawancara Lisan 9-Band (Part 1–3)' : '9-Band Voice Interview (Parts 1–3)'
        },
        {
          id: 'listening',
          label: language === 'id' ? 'Studio Menyimak' : 'Listening Studio',
          icon: Headphones,
          desc: language === 'id' ? 'Audio CD-IELTS & Multi-Aksen' : 'CD-IELTS Multi-Accent Audio'
        },
        {
          id: 'lecture',
          label: t('nav.lecture'),
          icon: GraduationCap,
          desc: language === 'id' ? 'Modul Strategi & Kosakata' : 'Strategy & Vocabulary Modules'
        },
        {
          id: 'analytics',
          label: language === 'id' ? 'Analisis Diagnostik' : 'Diagnostic Analytics',
          icon: BarChart3,
          desc: language === 'id' ? 'Analisis Skor Band & Progresi' : 'Band Diagnostics & Trajectory'
        }
      ];

  const studioViewIds = new Set(['studio', 'kanji', 'listening', 'speaking', 'analytics', 'lecture']);
  const isStudioActive = studioViewIds.has(activeView);

  // 5 accessible touch targets (>= 48px) for mobile bottom bar across all tracks
  const mobileNavItems = [
    {
      id: 'dashboard',
      label: language === 'id' ? 'Beranda' : 'Dashboard',
      shortLabel: language === 'id' ? 'Beranda' : 'Dashboard',
      icon: BookOpen
    },
    {
      id: 'curriculum',
      label: t('nav.curriculum'),
      shortLabel: t('nav.short.curriculum'),
      icon: Layers
    },
    {
      id: 'studio_sheet',
      label: language === 'id' ? 'Studio & Latihan' : 'Studios',
      shortLabel: language === 'id' ? 'Studio' : 'Studios',
      icon: Sparkles,
      isSheetTrigger: true
    },
    {
      id: 'srs',
      label: isJapaneseTrack ? t('nav.srs') : t('nav.ielts_vocab'),
      shortLabel: t('nav.short.srs'),
      icon: CheckCircle2,
      badge: srsDueCount
    },
    {
      id: 'exam',
      label: isJapaneseTrack ? t('nav.exam') : t('nav.ielts_exam'),
      shortLabel: t('nav.short.exam'),
      icon: Clock
    }
  ];

  return (
    <>
      {/* Top Header Bar - Strictly Contained Horizontally for 360px+ Mobile Viewports, Vertically Visible for Dropdowns */}
      <header className="bg-washi-50 dark:bg-sumi-900 border-b border-washi-300 dark:border-sumi-800 sticky top-0 z-50 transition-colors duration-200 w-full max-w-full overflow-x-clip overflow-y-visible">
        <div className="max-w-7xl mx-auto px-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-1 sm:gap-3">
            
            {/* Left: Brand Identity */}
            <button
              type="button"
              aria-disabled={isStrictLocked || undefined}
              className={`flex items-center space-x-1 sm:space-x-2 shrink-0 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 rounded-xl ${
                isStrictLocked ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
              }`}
              onClick={() => interceptOrRun('LinguaMastery', () => setActiveView('dashboard'))}
            >
              <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-xl ${isJapaneseTrack ? 'bg-vermilion-500' : 'bg-indigo-600'} text-white flex items-center justify-center font-bold text-xs sm:text-base shadow-sm shrink-0`}>
                {isJapaneseTrack ? '文' : 'EN'}
              </div>
              <div className={`${isStrictLocked ? 'hidden sm:flex' : 'flex'} flex-col min-w-0`}>
                <span className="text-xs sm:text-base font-bold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-0.5 truncate">
                  Lingua<span className={isJapaneseTrack ? 'text-vermilion-500 font-extrabold' : 'text-indigo-600 dark:text-indigo-400 font-extrabold'}>Mastery</span>
                </span>
                <span className="text-[10px] text-stone-400 font-medium hidden md:block -mt-1">
                  {language === 'id'
                    ? isJapaneseTrack
                      ? 'Pusat Persiapan JLPT'
                      : 'Pusat Persiapan IELTS'
                    : isJapaneseTrack
                    ? 'JLPT Prep Hub'
                    : 'IELTS Prep Hub'}
                </span>
              </div>
            </button>

            {/* Center: Streamlined Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1.5">
              {primaryNavItems.map(item => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    aria-disabled={isStrictLocked || undefined}
                    onClick={() => interceptOrRun(item.label, () => setActiveView(item.id))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 relative whitespace-nowrap shrink-0 ${
                      isStrictLocked ? 'opacity-55 cursor-not-allowed' : ''
                    } ${
                      isActive
                        ? isJapaneseTrack
                          ? 'bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-400 border border-vermilion-500/30 shadow-xs'
                          : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-washi-200 dark:hover:bg-sumi-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                    {item.badge && item.badge > 0 ? (
                      <span className={`ml-0.5 px-1.5 py-0.2 rounded-full ${isJapaneseTrack ? 'bg-vermilion-500' : 'bg-indigo-600'} text-white text-[10px] font-bold`}>
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}

              {/* Studios Dropdown Menu */}
              <div className="relative" ref={menuRef}>
                <button
                  aria-disabled={isStrictLocked || undefined}
                  onClick={() =>
                    interceptOrRun(
                      language === 'id' ? 'Studio & Latihan' : 'More Practice',
                      () => setMoreMenuOpen(prev => !prev)
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    isStrictLocked ? 'opacity-55 cursor-not-allowed' : ''
                  } ${
                    isStudioActive
                      ? isJapaneseTrack
                        ? 'bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-400 border border-vermilion-500/30 shadow-xs'
                        : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-washi-200 dark:hover:bg-sumi-800'
                  }`}
                  aria-expanded={moreMenuOpen}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{language === 'id' ? 'Studio & Latihan' : 'More Practice'}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {moreMenuOpen && (
                  <div className="absolute left-0 mt-2 w-60 bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl shadow-xl p-2 z-50 animate-fadeIn">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-2.5 py-1">
                      {language === 'id' ? 'Modul Spesialis' : 'Specialized Modules'}
                    </div>
                    {studioItems.map(item => {
                      const Icon = item.icon;
                      const isActive = activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            interceptOrRun(item.label, () => {
                              setActiveView(item.id);
                              setMoreMenuOpen(false);
                            });
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                            isActive
                              ? isJapaneseTrack
                                ? 'bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-400'
                                : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                              : 'text-stone-700 dark:text-stone-300 hover:bg-washi-200 dark:hover:bg-sumi-800'
                          }`}
                        >
                          <div
                            className={`p-1.5 rounded-lg ${
                              isActive
                                ? isJapaneseTrack
                                  ? 'bg-vermilion-500 text-white'
                                  : 'bg-indigo-600 text-white'
                                : 'bg-stone-100 dark:bg-sumi-800 text-stone-600 dark:text-stone-400'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="font-bold">{item.label}</div>
                            <div className="text-[10px] text-stone-400 font-normal">{item.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>

            {/* Right: Consolidated Controls (Responsive & Mobile-Optimized) */}
            <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">

              {/* Active Strict Mode Lock Indicator Pill */}
              {isStrictLocked && strictLock && (
                <div
                  data-testid="navbar-strict-lock-pill"
                  className={`flex items-center justify-center gap-1 min-w-[28px] min-h-[28px] sm:min-w-0 sm:min-h-0 px-1.5 sm:px-2.5 py-1 rounded-lg border text-[10px] sm:text-[11px] font-bold font-mono whitespace-nowrap shrink-0 ${
                    strictLock.strikes > 0
                      ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                      : 'bg-red-500/10 border-red-500/40 text-red-700 dark:text-red-300'
                  }`}
                  title={
                    language === 'id'
                      ? `Ujian Mode Ketat aktif — navigasi dikunci (${strictLock.strikes}/${strictLock.maxStrikes})`
                      : `Strict Mode exam active — navigation locked (${strictLock.strikes}/${strictLock.maxStrikes})`
                  }
                  aria-label={
                    language === 'id'
                      ? `Ujian Mode Ketat terkunci, pelanggaran ${strictLock.strikes} dari ${strictLock.maxStrikes}`
                      : `Strict Exam Locked, strikes ${strictLock.strikes} of ${strictLock.maxStrikes}`
                  }
                >
                  <Lock className="w-3.5 h-3.5 sm:w-3 sm:h-3 shrink-0" />
                  <span className="hidden md:inline">
                    {language === 'id' ? 'Terkunci' : 'Locked'}
                  </span>
                  <span className="hidden sm:inline">
                    {strictLock.strikes}/{strictLock.maxStrikes}
                  </span>
                </div>
              )}
              
              {/* Program & Level Pill Selector */}
              <div className={`flex items-center bg-stone-100 dark:bg-sumi-850 p-0.5 rounded-xl border border-washi-300 dark:border-sumi-700 shadow-inner ${isStrictLocked ? 'opacity-55' : ''}`}>
                <button
                  onClick={handleToggleTrackLanguage}
                  aria-disabled={isStrictLocked || undefined}
                  className={`flex items-center gap-0.5 sm:gap-1 min-h-[36px] sm:min-h-0 px-1.5 sm:px-2 py-1 rounded-lg text-xs font-bold transition-all shadow-sm ${
                    isJapaneseTrack
                      ? 'bg-vermilion-500 text-white shadow-vermilion-500/20'
                      : 'bg-indigo-600 text-white shadow-indigo-600/20'
                  } ${isStrictLocked ? 'cursor-not-allowed' : ''}`}
                  title={isJapaneseTrack ? t('topbar.switch_to_en') : t('topbar.switch_to_jp')}
                  aria-label={isJapaneseTrack ? t('topbar.switch_to_en') : t('topbar.switch_to_jp')}
                >
                  <span className="text-[11px] sm:text-xs leading-none">{isJapaneseTrack ? 'JP' : 'EN'}</span>
                  <ArrowLeftRight className="w-2.5 h-2.5 opacity-80" />
                </button>

                <select
                  value={activeTrack}
                  aria-disabled={isStrictLocked || undefined}
                  onChange={(e) => {
                    const nextTrack = e.target.value as LevelCode;
                    interceptOrRun(
                      language === 'id' ? 'Pilihan Tingkat' : 'Level Selector',
                      () => onTrackChange(nextTrack)
                    );
                  }}
                  className={`bg-transparent text-stone-800 dark:text-stone-200 text-xs font-semibold px-0.5 sm:px-2 py-0.5 sm:py-1 rounded-lg focus:outline-none max-w-[50px] sm:max-w-none ${
                    isStrictLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                  aria-label={language === 'id' ? 'Pilih Tingkat Target' : 'Select Target Level'}
                >
                  <optgroup label={language === 'id' ? '🇯🇵 JLPT (Bahasa Jepang)' : '🇯🇵 JLPT (Japanese)'}>
                    <option value="jlpt_n5" className="bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100">N5</option>
                    <option value="jlpt_n4" className="bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100">N4</option>
                    <option value="jlpt_n3" className="bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100">N3</option>
                    <option value="jlpt_n2" className="bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100">N2</option>
                    <option value="jlpt_n1" className="bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100">N1</option>
                  </optgroup>
                  <optgroup label={language === 'id' ? '🇬🇧 IELTS (Bahasa Inggris)' : '🇬🇧 IELTS (English)'}>
                    <option value="ielts_academic" className="bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100">{language === 'id' ? 'Akademik' : 'Academic'}</option>
                    <option value="ielts_general" className="bg-white dark:bg-sumi-850 text-stone-900 dark:text-stone-100">{language === 'id' ? 'Umum' : 'General'}</option>
                  </optgroup>
                </select>
              </div>

              {/* Japanese Furigana Toggle */}
              {isJapaneseTrack && (
                <button
                  aria-disabled={isStrictLocked || undefined}
                  onClick={() => interceptOrRun('Furigana', toggleFurigana)}
                  className={`flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1 min-h-[36px] sm:min-h-0 rounded-xl text-xs font-semibold border transition-all ${
                    isStrictLocked ? 'opacity-55 cursor-not-allowed' : ''
                  } ${
                    furiganaEnabled
                      ? 'bg-vermilion-500/10 border-vermilion-500 text-vermilion-600 dark:text-vermilion-400 shadow-xs'
                      : 'bg-washi-100 dark:bg-sumi-800 border-washi-300 dark:border-sumi-700 text-stone-500 hover:text-stone-800'
                  }`}
                  title={t('topbar.furigana_tooltip')}
                >
                  <Languages className="w-3.5 h-3.5 text-vermilion-500 shrink-0" />
                  <span className="hidden sm:inline font-jp text-[11px]">ふりがな</span>
                  <span className={`px-1 py-0.2 rounded text-[9px] font-bold ${
                    furiganaEnabled ? 'bg-vermilion-500 text-white' : 'bg-stone-300 dark:bg-stone-700 text-stone-600 dark:text-stone-300'
                  }`}>
                    {furiganaEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}

              {/* Preferences Group: Language, Theme, & Legal in a clean pill */}
              <div className={`flex items-center bg-stone-100 dark:bg-sumi-850 p-0.5 rounded-xl border border-washi-300 dark:border-sumi-700 ${isStrictLocked ? 'opacity-55' : ''}`}>
                {/* Language Toggle */}
                <button
                  aria-disabled={isStrictLocked || undefined}
                  onClick={() =>
                    interceptOrRun(
                      language === 'id' ? 'Bahasa Antarmuka' : 'Language Toggle',
                      toggleLanguage
                    )
                  }
                  className={`min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 px-2 py-1 rounded-lg text-xs font-bold text-stone-700 dark:text-stone-300 hover:text-vermilion-500 hover:bg-white dark:hover:bg-sumi-800 transition-all font-mono flex items-center justify-center ${
                    isStrictLocked ? 'cursor-not-allowed' : ''
                  }`}
                  title={t('topbar.lang_tooltip')}
                  aria-label={language === 'id' ? 'Ganti Bahasa Antarmuka' : 'Toggle Interface Language'}
                >
                  {language === 'id' ? 'ID' : 'EN'}
                </button>

                {/* Theme Toggle */}
                <button
                  aria-disabled={isStrictLocked || undefined}
                  onClick={() =>
                    interceptOrRun(
                      language === 'id' ? 'Pengaturan Tema' : 'Theme Toggle',
                      toggleTheme
                    )
                  }
                  className={`min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-white dark:hover:bg-sumi-800 transition-colors flex items-center justify-center ${
                    isStrictLocked ? 'cursor-not-allowed' : ''
                  }`}
                  title={theme === 'light' ? t('topbar.theme_tooltip_dark') : t('topbar.theme_tooltip_light')}
                  aria-label={language === 'id' ? 'Ganti Tema' : 'Toggle Theme'}
                >
                  {theme === 'light' ? <Moon className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Sun className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-400" />}
                </button>

                {/* Legal Disclaimer Modal (Desktop/Tablet only; available in footer on mobile) */}
                {onOpenDisclaimer && (
                  <button
                    aria-disabled={isStrictLocked || undefined}
                    onClick={() =>
                      interceptOrRun(
                        language === 'id' ? 'Penafian Hukum' : 'Legal Disclaimer',
                        onOpenDisclaimer
                      )
                    }
                    className={`hidden sm:inline-flex p-1.5 rounded-lg text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white dark:hover:bg-sumi-800 transition-colors items-center justify-center ${
                      isStrictLocked ? 'cursor-not-allowed' : ''
                    }`}
                    title={language === 'id' ? 'Penafian Hukum & Merek (Fair Use)' : 'Legal Disclaimer & Fair Use'}
                    aria-label={language === 'id' ? 'Penafian Hukum' : 'Legal Disclaimer'}
                  >
                    <Scale className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Streak Badge (Desktop only) */}
              <div className="hidden xl:flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-800/40 text-amber-800 dark:text-amber-300 text-xs font-bold shrink-0">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{streakDays}{t('topbar.streak_suffix')}</span>
              </div>

            </div>
          </div>
        </div>
      </header>

      {/* Mobile Studio & Latihan Slide-Up Sheet (<lg) */}
      {mobileStudioSheetOpen && (
        <div className="lg:hidden">
          {/* Backdrop dismiss overlay */}
          <div
            data-testid="mobile-studio-backdrop"
            className="fixed inset-0 z-40 bg-sumi-950/55 backdrop-blur-[1px]"
            onClick={() => setMobileStudioSheetOpen(false)}
            aria-hidden="true"
          />

          {/* High-contrast Slide-Up Sheet right above the bottom nav */}
          <div
            id="mobile-studio-sheet"
            data-testid="mobile-studio-sheet"
            role="dialog"
            aria-modal="false"
            aria-label={language === 'id' ? 'Menu Studio & Latihan' : 'Studios & Practice Menu'}
            className="fixed left-0 right-0 bottom-[60px] z-50 mx-auto w-full max-w-full bg-washi-50 dark:bg-sumi-900 border-t-2 border-washi-300 dark:border-sumi-700 rounded-t-2xl shadow-2xl px-3 pt-3 pb-3 max-h-[72vh] overflow-y-auto animate-fadeIn"
          >
            {/* Sheet Header */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-washi-200 dark:border-sumi-800">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className={`w-4 h-4 shrink-0 ${isJapaneseTrack ? 'text-vermilion-500' : 'text-indigo-500'}`} aria-hidden="true" />
                <span className="text-sm font-extrabold text-stone-900 dark:text-stone-100 truncate">
                  {language === 'id' ? 'Studio & Latihan' : 'Studios & Practice'}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    isJapaneseTrack
                      ? 'bg-vermilion-500/15 text-vermilion-700 dark:text-vermilion-300'
                      : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                  }`}
                >
                  {trackLevelBadge}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileStudioSheetOpen(false)}
                className="min-w-[44px] min-h-[44px] -mr-1.5 flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-washi-200 dark:hover:bg-sumi-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500"
                aria-label={language === 'id' ? 'Tutup menu Studio' : 'Close Studios menu'}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Studio Action Rows (>=48px touch targets) */}
            <div className="space-y-1.5">
              {studioItems.map(item => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`mobile-studio-item-${item.id}`}
                    onClick={() => {
                      interceptOrRun(item.label, () => {
                        setActiveView(item.id);
                        setMobileStudioSheetOpen(false);
                      });
                    }}
                    className={`w-full min-h-[52px] text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 ${
                      isActive
                        ? isJapaneseTrack
                          ? 'bg-vermilion-500/12 border-vermilion-500/50 text-vermilion-700 dark:text-vermilion-300'
                          : 'bg-indigo-500/12 border-indigo-500/50 text-indigo-700 dark:text-indigo-300'
                        : 'bg-white dark:bg-sumi-850 border-washi-200 dark:border-sumi-800 text-stone-800 dark:text-stone-200 hover:bg-washi-100 dark:hover:bg-sumi-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive
                            ? isJapaneseTrack
                              ? 'bg-vermilion-500 text-white'
                              : 'bg-indigo-600 text-white'
                            : 'bg-washi-200 dark:bg-sumi-800 text-stone-700 dark:text-stone-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug truncate mt-0.5">
                          {item.desc}
                        </div>
                      </div>
                    </div>

                    {isActive && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          isJapaneseTrack
                            ? 'bg-vermilion-500 text-white'
                            : 'bg-indigo-600 text-white'
                        }`}
                      >
                        {language === 'id' ? 'Aktif' : 'Active'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (5 targets, >= 48px touch areas) */}
      <nav
        aria-label={language === 'id' ? 'Navigasi Utama Seluler' : 'Mobile Primary Navigation'}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-washi-50/95 dark:bg-sumi-900/95 backdrop-blur-md border-t border-washi-300 dark:border-sumi-800 px-1 py-1 flex items-center justify-around shadow-lg safe-bottom w-full max-w-full overflow-x-clip"
      >
        {mobileNavItems.map(item => {
          const Icon = item.icon;
          const isTrigger = Boolean(item.isSheetTrigger);
          const isActive = isTrigger ? isStudioActive || mobileStudioSheetOpen : activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={isTrigger ? 'mobile-studio-trigger' : `mobile-nav-${item.id}`}
              aria-expanded={isTrigger ? mobileStudioSheetOpen : undefined}
              aria-controls={isTrigger ? 'mobile-studio-sheet' : undefined}
              aria-disabled={isStrictLocked || undefined}
              onClick={() => {
                if (isStrictLocked) {
                  interceptOrRun(item.label, () => {});
                  return;
                }
                if (isTrigger) {
                  setMobileStudioSheetOpen(prev => !prev);
                } else {
                  setMobileStudioSheetOpen(false);
                  setActiveView(item.id);
                }
              }}
              className={`flex flex-col items-center justify-center flex-1 min-w-[48px] min-h-[48px] py-1 px-0.5 rounded-xl transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-500 ${
                isStrictLocked ? 'opacity-55 cursor-not-allowed' : ''
              } ${
                isActive
                  ? isJapaneseTrack
                    ? 'text-vermilion-600 dark:text-vermilion-400 font-bold bg-vermilion-500/8'
                    : 'text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-500/8'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} aria-hidden="true" />
                {isTrigger && (
                  <ChevronUp
                    className={`w-2.5 h-2.5 ml-0.5 transition-transform ${
                      mobileStudioSheetOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                )}
                {item.badge && item.badge > 0 ? (
                  <span className={`absolute -top-1 -right-2 px-1 rounded-full ${isJapaneseTrack ? 'bg-vermilion-500' : 'bg-indigo-600'} text-white text-[8px] font-bold`}>
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[64px] text-center">
                {item.shortLabel || item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
