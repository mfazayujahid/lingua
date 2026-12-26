import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  fetchLesson,
  startSession,
  submitSession,
  fetchExamPackages,
  fetchExamPackageById,
  submitExamAttempt,
  enqueueLocalWeakSrsItems,
  DEFAULT_EXAM_PACKAGES,
  getSeenGroupIds,
  recordSeenGroupIds,
  matchCanonicalOptionAnswer,
  formatTrackBadge,
  normalizeIeltsQuestionsByPart
} from '../api';
import { recordLocalStudyActivity } from '../utils/studyActivity';
import { LevelCode, MasterExamPackageSummary } from '../../../shared/types';
import { generateSeedString } from '../lib/examRandomizer';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Layers,
  ChevronRight,
  ChevronLeft,
  Flag,
  ShieldAlert,
  AlertTriangle,
  X,
  Check,
  Award,
  Play,
  Timer,
  Shuffle,
  Link2
} from 'lucide-react';
import { useFurigana } from '../context/FuriganaContext';
import { useLanguage } from '../context/LanguageContext';
import {
  useStrictExamLock,
  StrictLockBridge,
  StrictExamSummary,
  requestBrowserFullscreen
} from '../hooks/useStrictExamLock';
import { StrictViolationModal, StrictLockToast } from './StrictViolationModal';

interface ExamRunnerViewProps {
  lessonId?: string;
  activeTrack?: LevelCode;
  onNavigateBack?: () => void;
  onSelectExam?: (lessonId: string) => void;
  onStrictLockChange?: (bridge: StrictLockBridge | null) => void;
}

interface ExamPresetItem {
  id: string;
  titleEn: string;
  titleId: string;
  subEn: string;
  subId: string;
  estMin: number;
  itemsCount: number;
}

const BILINGUAL_EXAM_PRESETS: Record<string, ExamPresetItem[]> = {
  jlpt_n5: [
    {
      id: 'les_n5_gram_1',
      titleEn: 'N5 Star Exam: Essential Grammar Particles & Predicates',
      titleId: 'Ujian Bintang N5: Partikel Tata Bahasa & Predikat Inti',
      subEn: 'Syntax reordering drills with ★ position mastery',
      subId: 'Latihan susunan kalimat sintaksis dengan penguasaan posisi bintang ★',
      estMin: 20,
      itemsCount: 1
    },
    {
      id: 'les_n5_read_1',
      titleEn: 'N5 Star Exam: Short Notices & Timetable Information',
      titleId: 'Ujian Bintang N5: Pengumuman Pendek & Informasi Jadwal',
      subEn: 'Real-world information retrieval and comprehension',
      subId: 'Pengambilan informasi dunia nyata dan pemahaman bacaan praktis',
      estMin: 20,
      itemsCount: 1
    }
  ],
  jlpt_n4: [
    {
      id: 'les_n4_gram_1',
      titleEn: 'N4 Star Exam: Complex Clause Connectors & Modality',
      titleId: 'Ujian Bintang N4: Penghubung Klausa Majemuk & Modalitas',
      subEn: 'Conditionals (〜たら, 〜ば), giving/receiving directionality',
      subId: 'Bentuk pengandaian (〜たら, 〜ば) dan arah ungkapan memberi/menerima',
      estMin: 25,
      itemsCount: 1
    },
    {
      id: 'les_n4_read_1',
      titleEn: 'N4 Star Exam: Daily Practical & Workplace Reading',
      titleId: 'Ujian Bintang N4: Bacaan Praktis Sehari-hari & Dunia Kerja',
      subEn: 'Waste sorting protocols, medical clinic schedules, and circulars',
      subId: 'Protokol pemilahan sampah, jadwal klinik dokter, dan surat edaran',
      estMin: 25,
      itemsCount: 1
    }
  ],
  jlpt_n3: [
    {
      id: 'les_n3_gram_1',
      titleEn: 'N3 Star Exam: Nuanced Discourse & Contrastive Patterns',
      titleId: 'Ujian Bintang N3: Wacana Bernuansa & Pola Kontras',
      subEn: 'Nuanced grammar contrasts (〜に{対|たい}して vs 〜{反面|はんめん})',
      subId: 'Perbandingan tata bahasa bernuansa (〜に{対|たい}して vs 〜{反面|はんめん})',
      estMin: 30,
      itemsCount: 1
    },
    {
      id: 'les_n3_exam_star',
      titleEn: 'N3 Star Exam: Sentence Synthesis & Clause Structuring',
      titleId: 'Ujian Bintang N3: Sintesis Kalimat & Struktur Klausa',
      subEn: 'Formal written expressions and cohesive sentence ordering',
      subId: 'Ungkapan ragam tulis formal dan susunan kalimat kohesif',
      estMin: 30,
      itemsCount: 1
    }
  ],
  jlpt_n2: [
    {
      id: 'les_n2_exam_star',
      titleEn: 'N2 Star Exam: Advanced Argumentative Syntax',
      titleId: 'Ujian Bintang N2: Sintaksis Argumentatif Tingkat Lanjut',
      subEn: 'Advanced modality, structural coherence, and editorial expressions',
      subId: 'Modalitas tingkat lanjut, koherensi struktural, dan ungkapan tajuk rencana',
      estMin: 35,
      itemsCount: 1
    }
  ],
  jlpt_n1: [
    {
      id: 'les_n1_exam_star',
      titleEn: 'N1 Star Exam: Supreme Literary & Syntactic Reordering',
      titleId: 'Ujian Bintang N1: Rekonstruksi Kalimat Sastra & Sintaksis Puncak',
      subEn: 'Highest level JLPT syntax puzzles demanding complete structural mastery',
      subId: 'Teka-teki sintaksis JLPT tingkat tertinggi yang menuntut penguasaan struktural mutlak',
      estMin: 40,
      itemsCount: 1
    }
  ],
  ielts_academic: [
    {
      id: 'les_ia_mock_full_1',
      titleEn: 'Official Computer-Delivered IELTS Academic Practice Exam (Full 40 Questions)',
      titleId: 'Ujian Resmi Computer-Delivered IELTS Akademik (Simulasi Lengkap 40 Soal)',
      subEn: 'Full 40 Questions • 3 Academic Reading Passages • Strict 60-Minute Countdown',
      subId: '40 Soal Penuh • 3 Teks Akademik • Timer 60 Menit Ketat & Mode Pengawasan',
      estMin: 60,
      itemsCount: 40
    },
    {
      id: 'les_ia_read_1',
      titleEn: 'Section 1 Reading Drill: Cognitive Architecture of Bilingualism',
      titleId: 'Latihan Membaca Bagian 1: Arsitektur Kognitif Kedwibahasaan',
      subEn: 'Matching Headings, True/False/Not Given, and Sentence Completion',
      subId: 'Mencocokkan Judul Bagian, Benar/Salah/Tidak Disebutkan, dan Melengkapi Kalimat',
      estMin: 20,
      itemsCount: 13
    },
    {
      id: 'les_ia_read_2',
      titleEn: 'Section 2 Reading Drill: Passive Cooling & Urban Microclimates',
      titleId: 'Latihan Membaca Bagian 2: Pendinginan Pasif & Iklim Mikro Perkotaan',
      subEn: 'Multiple Choice, True/False/Not Given, and Environmental Engineering',
      subId: 'Pilihan Ganda, Benar/Salah/Tidak Disebutkan, dan Rekayasa Lingkungan',
      estMin: 20,
      itemsCount: 13
    },
    {
      id: 'les_ia_read_3',
      titleEn: 'Section 3 Reading Drill: Epistemology & Archaeological Stratigraphy',
      titleId: 'Latihan Membaca Bagian 3: Epistemologi & Stratigrafi Arkeologi',
      subEn: 'Harris Matrix paradigms, taphonomic disruption, and chronological dating',
      subId: 'Paradigma Matriks Harris, gangguan tafonomik, dan penanggalan kronologis',
      estMin: 20,
      itemsCount: 14
    }
  ],
  ielts_general: [
    {
      id: 'les_ia_mock_full_1',
      titleEn: 'Official Computer-Delivered IELTS General Practice Exam (Full 40 Questions)',
      titleId: 'Ujian Resmi Computer-Delivered IELTS General (Simulasi Lengkap 40 Soal)',
      subEn: 'Full 40 Questions • 3 Sections • Strict 60-Minute Timed Simulation',
      subId: '40 Soal Penuh • 3 Bagian Teks • Timer 60 Menit Ketat & Mode Pengawasan',
      estMin: 60,
      itemsCount: 40
    },
    {
      id: 'les_ig_read_1',
      titleEn: 'Section 1 Reading: Ergonomics Protocol & Tenant Notices',
      titleId: 'Membaca Bagian 1: Protokol Ergonomi & Pemberitahuan Penyewa Gedung',
      subEn: 'Occupational health standards and 24/7 HVAC heating emergency protocols',
      subId: 'Standar keselamatan kerja DSE dan protokol darurat pemanas gedung 24 jam',
      estMin: 20,
      itemsCount: 2
    },
    {
      id: 'les_ig_read_2',
      titleEn: 'Section 2 Reading: Statutory Parental Leave & HR Disputes',
      titleId: 'Membaca Bagian 2: Cuti Orang Tua Resmi & Prosedur Pengaduan HR',
      subEn: 'Statutory leave entitlements, advance notice rules, and formal grievance steps',
      subId: 'Hak cuti orang tua resmi, aturan pemberitahuan awal, dan tahap pengaduan resmi',
      estMin: 20,
      itemsCount: 2
    }
  ]
};

function localizeExamTitle(title: string, lang: string): string {
  if (lang !== 'id') return title;
  return title
    .replace(/Section 1 Reading:\s*/i, 'Membaca Bagian 1: ')
    .replace(/Section 2 Reading:\s*/i, 'Membaca Bagian 2: ')
    .replace(/Section 3 Reading:\s*/i, 'Membaca Bagian 3: ')
    .replace(/Cognitive Architecture & Executive Function/i, 'Arsitektur Kognitif & Fungsi Eksekutif')
    .replace(/Passive Cooling & Urban Microclimates/i, 'Pendinginan Pasif & Iklim Mikro Perkotaan')
    .replace(/Epistemology & Archaeological Typology/i, 'Epistemologi & Tipologi Arkeologi')
    .replace(/Official Computer-Delivered IELTS Academic Practice Exam/i, 'Ujian Resmi Computer-Delivered IELTS Akademik')
    .replace(/\(Full 40 Questions\)/i, '(40 Soal Lengkap)')
    .replace(/Star Exam/i, 'Ujian Bintang');
}

function localizePromptText(prompt: string, lang: string): string {
  if (lang !== 'id' || !prompt) return prompt;
  return prompt
    .replace(/Choose the correct heading for Paragraph ([A-G]) from the list of headings below\.?/gi, 'Pilihlah judul bagian yang tepat untuk Paragraf $1 dari daftar pilihan judul di bawah ini.')
    .replace(/Which paragraph explains the physical phenomenon enabling sub-ambient cooling via an optical transparency window\??/gi, 'Paragraf mana yang menjelaskan fenomena fisik pendinginan sub-ambien melalui celah optik atmosfer?')
    .replace(/Which paragraph discusses the unexpected physiological thermal discomfort pedestrians may experience from reflective pavements\??/gi, 'Paragraf mana yang membahas ketidaknyamanan termal fisiologis pejalan kaki akibat perkerasan jalan reflektif?')
    .replace(/Which paragraph describes the aerodynamic flow regimes that occur when street canyon height-to-width ratios exceed critical thresholds\??/gi, 'Paragraf mana yang mendeskripsikan rezim aliran aerodinamika ketika rasio tinggi-terhadap-lebar ngarai jalan melebihi ambang batas kritis?')
    .replace(/Which paragraph outlines the water resource limitations of maintaining vegetative infrastructure in arid metropolitan areas\??/gi, 'Paragraf mana yang memaparkan keterbatasan sumber daya air dalam pemeliharaan infrastruktur vegetasi di wilayah metropolitan kering?')
    .replace(/According to Paragraph A, what is the primary physical driver of the Urban Heat Island effect\??/gi, 'Berdasarkan Paragraf A, apa pemicu fisik utama dari fenomena Urban Heat Island (Pulau Panas Perkotaan)?')
    .replace(/Why do modern cool roof coatings incorporate titanium dioxide nanoparticles or porous polymers\??/gi, 'Mengapa pelapis atap sejuk modern menyertakan nanopartikel titanium dioksida atau polimer berpori?')
    .replace(/What key optical advantage do retroreflective pavements offer over conventional diffuse reflective pavements\??/gi, 'Apa keunggulan optik utama dari perkerasan retroreflektif dibandingkan perkerasan reflektif baur konvensional?')
    .replace(/What aerodynamic hazard arises when the Height-to-Width ratio of an urban street canyon exceeds 2\.5\??/gi, 'Bahaya aerodinamika apa yang timbul ketika rasio Tinggi-terhadap-Lebar ngarai jalan kota melebihi 2.5?')
    .replace(/Match the stratigraphic principle with its definition:/gi, 'Cocokkan prinsip stratigrafi berikut dengan definisinya:')
    .replace(/Match the stratigraphic concept with its definition:/gi, 'Cocokkan konsep stratigrafi berikut dengan definisinya:')
    .replace(/Choose NO MORE THAN TWO WORDS from the passage/gi, 'Pilih TIDAK LEBIH DARI DUA KATA dari teks bacaan')
    .replace(/Choose NO MORE THAN ONE WORD from the passage/gi, 'Pilih TIDAK LEBIH DARI SATU KATA dari teks bacaan')
    .replace(/Rearrange the numbered words to form a correct sentence, then choose the word that goes into the ★ position:/gi, 'Susun kembali kata-kata bernomor untuk membentuk kalimat yang benar, lalu pilihlah kata yang menempati posisi ★:');
}

export const ExamRunnerView: React.FC<ExamRunnerViewProps> = ({
  lessonId,
  activeTrack = 'jlpt_n5',
  onNavigateBack,
  onSelectExam,
  onStrictLockChange
}) => {
  const { renderFurigana, stripFurigana } = useFurigana();
  const { t, language } = useLanguage();
  const isJapaneseTrack = (activeTrack || 'jlpt_n5').startsWith('jlpt_');
  const renderWithFuriganaIfJapanese = (txt: string) => (isJapaneseTrack ? renderFurigana(txt) : stripFurigana(txt));

  const trackKey = activeTrack || 'jlpt_n5';
  const presetsForLevel = BILINGUAL_EXAM_PRESETS[trackKey] || BILINGUAL_EXAM_PRESETS.ielts_academic;
  const defaultLessonId = presetsForLevel[0]?.id || (isJapaneseTrack ? 'les_n5_gram_1' : 'les_ia_mock_full_1');
  const targetLessonId = lessonId && lessonId !== 'les_n5_grammar_1' ? lessonId : defaultLessonId;

  const [currentLessonId, setCurrentLessonId] = useState<string>(targetLessonId);
  const [lessonInfo, setLessonInfo] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [attemptSeed, setAttemptSeed] = useState<string>(() => generateSeedString());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flaggedItems, setFlaggedItems] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [sessionId, setSessionId] = useState<string>('');
  const [timeRemaining, setTimeRemaining] = useState<number>(3600);
  const [initialDuration, setInitialDuration] = useState<number>(3600);
  const [loading, setLoading] = useState<boolean>(isJapaneseTrack);
  const [hasStarted, setHasStarted] = useState<boolean>(isJapaneseTrack);
  const [result, setResult] = useState<any>(null);
  const [pendingSeedOverride, setPendingSeedOverride] = useState<string | undefined>(undefined);

  // Phase 3 Multi-Mock Engine State
  const [packages, setPackages] = useState<MasterExamPackageSummary[]>([]);
  const [selectedPackNumber, setSelectedPackNumber] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [examMode, setExamMode] = useState<'strict' | 'practice'>('strict');

  // CD-IELTS state
  const [fontSizeLevel, setFontSizeLevel] = useState<'sm' | 'base' | 'lg'>('base');
  const [showExitConfirmModal, setShowExitConfirmModal] = useState<boolean>(false);
  const [showFinishConfirmModal, setShowFinishConfirmModal] = useState<boolean>(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct' | 'flagged'>('all');

  const passageScrollRef = useRef<HTMLDivElement>(null);
  const handleSubmitRef = useRef<((isAbandoned?: boolean, explicitSummary?: StrictExamSummary) => Promise<void>) | null>(null);

  const isStrictActive = hasStarted && !loading && !result && examMode === 'strict';
  const strictLock = useStrictExamLock({
    active: isStrictActive,
    language: language === 'id' ? 'id' : 'en',
    onAutoSubmit: (summary) => {
      if (handleSubmitRef.current) {
        void handleSubmitRef.current(false, summary);
      }
    },
    onBridgeChange: onStrictLockChange
  });

  const isFullMockExam = currentLessonId.includes('mock') || currentLessonId === 'les_ia_mock_full_1' || items.length >= 12;
  const isIELTSTrack = !isJapaneseTrack;

  const loadPackages = async () => {
    try {
      const res = await fetchExamPackages(activeTrack);
      if (res && res.packages && res.packages.length > 0) {
        setPackages(res.packages);
      } else {
        setPackages(DEFAULT_EXAM_PACKAGES[activeTrack] || DEFAULT_EXAM_PACKAGES.ielts_academic);
      }
    } catch {
      setPackages(DEFAULT_EXAM_PACKAGES[activeTrack] || DEFAULT_EXAM_PACKAGES.ielts_academic);
    }
  };

  useEffect(() => {
    loadPackages();
  }, [activeTrack]);

  const resetToPreTestGate = () => {
    setHasStarted(false);
    setLoading(false);
    setResult(null);
    setItems([]);
    setLessonInfo(null);
    setAnswers({});
    setFlaggedItems({});
    setCurrentIdx(0);
    setSessionId('');
    strictLock.reset();
    setShowExitConfirmModal(false);
    setShowFinishConfirmModal(false);
    setReviewFilter('all');
    const activeList = packages.length > 0 ? packages : (DEFAULT_EXAM_PACKAGES[activeTrack] || DEFAULT_EXAM_PACKAGES.ielts_academic);
    const selectedPkg = activeList.find(p => p.packNumber === selectedPackNumber) || activeList[0];
    const defaultDur = (selectedPkg?.totalDurationMinutes || 60) * 60;
    setTimeRemaining(defaultDur);
    setInitialDuration(defaultDur);
  };

  useEffect(() => {
    const nextIsJp = (activeTrack || 'jlpt_n5').startsWith('jlpt_');
    if (lessonId && lessonId !== 'les_n5_grammar_1') {
      setCurrentLessonId(lessonId);
    } else {
      setCurrentLessonId(defaultLessonId);
    }
    if (!nextIsJp) {
      resetToPreTestGate();
    } else {
      setHasStarted(true);
    }
  }, [lessonId, activeTrack]);

  useEffect(() => {
    if (!hasStarted) return;
    initExam(currentLessonId, pendingSeedOverride);
    if (pendingSeedOverride) setPendingSeedOverride(undefined);
  }, [currentLessonId, hasStarted]);

  const initExam = async (idToLoad: string, explicitSeed?: string) => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setFlaggedItems({});
    setCurrentIdx(0);
    strictLock.reset();
    setShowExitConfirmModal(false);
    setShowFinishConfirmModal(false);

    const activeSeed = explicitSeed || generateSeedString();
    const excludeGroupIds = getSeenGroupIds(activeTrack || 'ielts_academic');

    try {
      let loadedItems: any[] = [];
      let loadedLessonInfo: any = null;
      let loadedGroupIds: string[] = [];
      let loadedFallbackUsed = false;
      let resolvedSeed = activeSeed;

      const isIeltsMockPack =
        idToLoad.startsWith('ielts_acad_mock_') ||
        idToLoad.startsWith('ielts_gen_mock_') ||
        idToLoad === 'les_ia_mock_full_1';
      const isJlptMockPack = idToLoad.startsWith('jlpt_') && idToLoad.includes('mock');

      if (isIeltsMockPack) {
        const packMatch = idToLoad.match(/mock_0?(\d+)/);
        const packNum = Math.min(5, Math.max(1, packMatch ? parseInt(packMatch[1], 10) : selectedPackNumber)) as 1 | 2 | 3 | 4 | 5;
        setSelectedPackNumber(packNum);
        const targetPkgId =
          idToLoad === 'les_ia_mock_full_1'
            ? (activeTrack === 'ielts_general' ? `ielts_gen_mock_0${packNum}` : `ielts_acad_mock_0${packNum}`)
            : idToLoad;

        const pkgRes = await fetchExamPackageById(targetPkgId, {
          seed: activeSeed,
          excludeGroupIds,
          shuffleOptions: true,
          poolScope: 'all',
          randomize: true
        });
        const pkgData = pkgRes?.package || pkgRes;
        if (pkgData && Array.isArray(pkgData.questions) && pkgData.questions.length > 0) {
          loadedItems = normalizeIeltsQuestionsByPart(
            pkgData.questions.map((it: any, idx: number) => ({
              ...it,
              id: it.id || `${targetPkgId}_q${idx + 1}`,
              displayNumber: it.displayNumber ?? idx + 1,
              passageText: it.passageText || it.passage_text,
              itemType: it.itemType || it.item_type,
              options: Array.isArray(it.options)
                ? it.options
                : (typeof it.options_json === 'string' ? JSON.parse(it.options_json) : []),
              correctAnswer: it.correctAnswer ?? (typeof it.correct_answer_json === 'string' ? JSON.parse(it.correct_answer_json) : '')
            }))
          );
          const drawnPackTokens = new Set(
            loadedItems
              .map(it => {
                const m = String(it.passageId || it.groupId || it.id || '').match(/_p(\d+)_|_s\d+_([a-z])|mock_0?(\d+)/i);
                return m ? (m[1] || m[2] || m[3]) : it.lessonId;
              })
              .filter(Boolean)
          );
          const spansMultiplePacks =
            pkgData.poolScope === 'all' ||
            drawnPackTokens.size > 1 ||
            Boolean(pkgData.seed);
          loadedLessonInfo = {
            id: pkgData.id || targetPkgId,
            title: language === 'id' ? (pkgData.titleId || pkgData.titleEn) : (pkgData.titleEn || pkgData.titleId),
            estimatedMinutes: pkgData.totalDurationMinutes || 60,
            isRandomizedSet: spansMultiplePacks
          };
          resolvedSeed = pkgData.seed || activeSeed;
          loadedGroupIds = pkgData.selectedGroupIds || [];
          loadedFallbackUsed = Boolean(pkgData.excludedFallbackUsed);
        }
      } else if (isJlptMockPack) {
        const packMatch = idToLoad.match(/(?:pack_0?|mock_0?)(\d+)/);
        const packNum = Math.min(5, Math.max(1, packMatch ? parseInt(packMatch[1], 10) : selectedPackNumber)) as 1 | 2 | 3 | 4 | 5;
        setSelectedPackNumber(packNum);

        const pkgRes = await fetchExamPackageById(idToLoad, {
          seed: activeSeed,
          excludeGroupIds,
          shuffleOptions: true,
          poolScope: 'all',
          randomize: true
        });
        const pkgData = pkgRes?.package || pkgRes;
        if (pkgData && Array.isArray(pkgData.questions) && pkgData.questions.length > 0) {
          loadedItems = pkgData.questions.map((it: any, idx: number) => ({
            ...it,
            id: it.id || `${idToLoad}_q${idx + 1}`,
            displayNumber: it.displayNumber ?? idx + 1,
            passageText: it.passageText || it.passage_text,
            itemType: it.itemType || it.item_type,
            options: Array.isArray(it.options) ? it.options : [],
            correctAnswer: it.correctAnswer ?? ''
          }));
          loadedLessonInfo = {
            id: pkgData.id || idToLoad,
            title: language === 'id' ? (pkgData.titleId || pkgData.titleEn) : (pkgData.titleEn || pkgData.titleId),
            estimatedMinutes: pkgData.totalDurationMinutes || 25
          };
          resolvedSeed = pkgData.seed || activeSeed;
          loadedGroupIds = pkgData.selectedGroupIds || [];
          loadedFallbackUsed = Boolean(pkgData.excludedFallbackUsed);
        }
      } else {
        try {
          const lessonData = await fetchLesson(idToLoad);
          loadedLessonInfo = lessonData.lesson;
          if (lessonData.items && lessonData.items.length > 0) {
            loadedItems = (lessonData.items || []).map((it: any, idx: number) => ({
              ...it,
              displayNumber: it.displayNumber ?? idx + 1,
              passageText: it.passageText || it.passage_text,
              itemType: it.itemType || it.item_type,
              options: it.options || (typeof it.options_json === 'string' ? JSON.parse(it.options_json) : it.options_json),
              correctAnswer: it.correctAnswer || (typeof it.correct_answer_json === 'string' ? JSON.parse(it.correct_answer_json) : it.correct_answer_json)
            }));
          }
        } catch {
          loadedItems = [];
        }
        if (!loadedItems || loadedItems.length === 0) {
          const fallbackId = isJapaneseTrack
            ? `${activeTrack}_mock_pack_0${selectedPackNumber}`
            : (activeTrack === 'ielts_general' ? `ielts_gen_mock_0${selectedPackNumber}` : `ielts_acad_mock_0${selectedPackNumber}`);
          const pkgRes = await fetchExamPackageById(fallbackId, {
            seed: activeSeed,
            excludeGroupIds,
            shuffleOptions: true,
            poolScope: 'all',
            randomize: true
          });
          const pkgData = pkgRes?.package || pkgRes;
          if (pkgData && Array.isArray(pkgData.questions)) {
            const rawFallbackItems = pkgData.questions.map((it: any, idx: number) => ({
              ...it,
              displayNumber: it.displayNumber ?? idx + 1
            }));
            loadedItems = isJapaneseTrack
              ? rawFallbackItems
              : normalizeIeltsQuestionsByPart(rawFallbackItems);
            loadedLessonInfo = {
              id: pkgData.id || fallbackId,
              title: language === 'id' ? (pkgData.titleId || pkgData.titleEn) : (pkgData.titleEn || pkgData.titleId),
              estimatedMinutes: pkgData.totalDurationMinutes || 60,
              isRandomizedSet: !isJapaneseTrack
            };
            resolvedSeed = pkgData.seed || activeSeed;
            loadedGroupIds = pkgData.selectedGroupIds || [];
            loadedFallbackUsed = Boolean(pkgData.excludedFallbackUsed);
          }
        }
      }

      if (!isJapaneseTrack && loadedItems.length > 0) {
        loadedItems = normalizeIeltsQuestionsByPart(loadedItems);
      }

      if (loadedGroupIds.length === 0) {
        loadedGroupIds = Array.from(
          new Set(loadedItems.map(it => it.groupId).filter((g): g is string => Boolean(g)))
        );
      }
      setAttemptSeed(resolvedSeed);
      if (loadedGroupIds.length > 0) {
        recordSeenGroupIds(activeTrack || 'ielts_academic', loadedGroupIds, loadedFallbackUsed);
      }

      setLessonInfo(loadedLessonInfo);
      setItems(loadedItems);

      const duration = (idToLoad.includes('mock') || loadedItems.length >= 12)
        ? (loadedLessonInfo?.estimatedMinutes || 60) * 60
        : (loadedLessonInfo?.estimatedMinutes || 25) * 60;
      setTimeRemaining(duration);
      setInitialDuration(duration);

      const isJLPT = idToLoad.includes('n5') || idToLoad.includes('n4') || idToLoad.includes('n3') || idToLoad.includes('n2') || idToLoad.includes('n1') || isJapaneseTrack;
      const trackCode = isJLPT ? 'jlpt' : 'ielts';
      const levelCode = isJLPT
        ? (idToLoad.includes('n5') ? 'n5' : idToLoad.includes('n4') ? 'n4' : idToLoad.includes('n3') ? 'n3' : idToLoad.includes('n2') ? 'n2' : 'n1')
        : (activeTrack === 'ielts_general' || idToLoad.includes('gt') || idToLoad.includes('gen') ? 'general' : 'academic');

      try {
        const session = await startSession({
          userId: 'user_001',
          trackCode,
          levelCode,
          sessionType: loadedItems.length >= 12 ? 'official_mock_exam' : 'exam_simulation'
        });
        setSessionId(session.sessionId);
      } catch {
        setSessionId(`local_session_${Date.now()}`);
      }
      setLoading(false);
    } catch (err) {
      console.error('Failed to init exam session', err);
      setLoading(false);
    }
  };

  // Timer countdown & Auto-submit
  useEffect(() => {
    if (!hasStarted || loading || result || timeRemaining <= 0) return;
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(false); // auto-submit on time expiry
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [hasStarted, loading, result, timeRemaining]);

  const handleSelectAnswer = (itemId: string, opt: string) => {
    if (result) return;
    setAnswers(prev => ({ ...prev, [itemId]: opt }));
  };

  const handleToggleFlag = (itemId: string) => {
    setFlaggedItems(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const handleSubmit = async (isAbandoned = false, explicitSummary?: StrictExamSummary) => {
    if (result) return;
    strictLock.exitFullscreenSafely();
    const strictSummary = explicitSummary || (examMode === 'strict' ? strictLock.getSummary() : null);
    try {
      const timeSpent = Math.max(1, initialDuration - timeRemaining);
      const totalCount = items.length || 1;
      const questionIds = items.map(it => it.id);

      const computeCorrectLocal = () => {
        if (isAbandoned) return 0;
        return items.filter(it =>
          matchCanonicalOptionAnswer(
            answers[it.id] || '',
            String(it.correctAnswer || ''),
            it.canonicalAnswer,
            it.options
          )
        ).length;
      };

      const computeBand = (correct: number, total: number) => {
        if (isAbandoned) return 0;
        if (!isJapaneseTrack) {
          const scaled40 = total > 0 && total !== 40 ? Math.round((correct / total) * 40) : correct;
          if (scaled40 >= 39) return 9.0;
          if (scaled40 >= 37) return 8.5;
          if (scaled40 >= 35) return 8.0;
          if (scaled40 >= 32) return 7.5;
          if (scaled40 >= 30) return 7.0;
          if (scaled40 >= 26) return 6.5;
          if (scaled40 >= 23) return 6.0;
          if (scaled40 >= 19) return 5.5;
          if (scaled40 >= 15) return 5.0;
          return 4.5;
        }
        return total > 0 ? Math.round((correct / total) * 180) : 0;
      };

      let submissionResult: any = null;
      if (sessionId && !sessionId.startsWith('local_') && !currentLessonId.includes('mock')) {
        try {
          submissionResult = await submitSession(sessionId, answers, timeSpent, isAbandoned);
        } catch (e) {
          console.warn('Backend submitSession failed, computing fallback', e);
        }
      }

      const activeList = packages.length > 0 ? packages : (DEFAULT_EXAM_PACKAGES[activeTrack] || DEFAULT_EXAM_PACKAGES.ielts_academic);
      const currentPkg = activeList.find(p => p.packNumber === selectedPackNumber) || activeList[0];

      const localCorrect = computeCorrectLocal();
      const localPct = Math.round((localCorrect / totalCount) * 100);
      const localBand = computeBand(localCorrect, totalCount);
      const threshold = currentPkg?.passThresholdScore || (isJapaneseTrack ? 80 : 6.5);

      const resolvedRaw = submissionResult?.rawScore ?? submissionResult?.correctCount ?? localCorrect;
      const resolvedTotal = submissionResult?.totalQuestions ?? totalCount;
      const resolvedPct = submissionResult?.accuracyPct ?? submissionResult?.percentage ?? localPct;
      const resolvedScaled = submissionResult?.scaledScore ?? submissionResult?.estimatedScore ?? submissionResult?.bandEstimate ?? submissionResult?.band ?? localBand;
      const resolvedPassed = isAbandoned ? false : Boolean(submissionResult?.passed ?? (resolvedScaled >= threshold));

      const finalResult: any = {
        sessionId: sessionId || `session_${Date.now()}`,
        disqualified: isAbandoned,
        rawScore: isAbandoned ? 0 : resolvedRaw,
        correctCount: isAbandoned ? 0 : resolvedRaw,
        totalQuestions: resolvedTotal,
        percentage: isAbandoned ? 0 : resolvedPct,
        accuracyPct: isAbandoned ? 0 : resolvedPct,
        estimatedScore: isAbandoned ? 0 : resolvedScaled,
        scaledScore: isAbandoned ? 0 : resolvedScaled,
        bandEstimate: isAbandoned ? '0.0' : (isJapaneseTrack ? String(resolvedScaled) : Number(resolvedScaled).toFixed(1)),
        band: isAbandoned ? 0 : resolvedScaled,
        passed: resolvedPassed,
        verdict: isAbandoned ? 'DISQUALIFIED' : (resolvedPassed ? 'PASSED' : 'NEEDS_REVIEW'),
        answers,
        itemAnalyses: items.map(it => ({
          itemId: it.id,
          userAnswer: answers[it.id] || '',
          correctAnswer: it.correctAnswer,
          isCorrect: !isAbandoned && matchCanonicalOptionAnswer(
            answers[it.id] || '',
            String(it.correctAnswer || ''),
            it.canonicalAnswer,
            it.options
          ),
          explanation: it.explanation
        }))
      };

      // Update daily streak and enqueue missed/weak questions locally for static/CF mode
      if (!isAbandoned) {
        const wrongItems = items.filter(it => {
          const ans = answers[it.id];
          return ans !== undefined && String(ans).trim() !== '' &&
            !matchCanonicalOptionAnswer(String(ans), String(it.correctAnswer || ''), it.canonicalAnswer, it.options);
        });
        const weakToQueue = wrongItems.length > 0
          ? wrongItems.slice(0, 10)
          : items.filter(it => !answers[it.id] || String(answers[it.id]).trim() === '').slice(0, 3);
        if (weakToQueue.length > 0) {
          enqueueLocalWeakSrsItems(
            weakToQueue.map(it => ({
              prompt: stripFurigana(String(it.prompt || '')).slice(0, 220),
              itemType: 'vocab',
              referenceId: it.id,
              meaning: String(it.canonicalAnswer || it.correctAnswer || ''),
              explanation: it.explanation || ''
            })),
            activeTrack || (isJapaneseTrack ? 'jlpt_n5' : 'ielts_academic')
          );
        }
        recordLocalStudyActivity();
      }

      // Record to multi-mock exam attempt store WITH seed + questionIds + ID-keyed answers
      try {
        const attemptResp = await submitExamAttempt({
          packageId: currentPkg?.id || currentLessonId,
          levelCode: activeTrack || 'ielts_academic',
          packNumber: selectedPackNumber,
          rawScore: finalResult.rawScore,
          totalQuestions: finalResult.totalQuestions,
          scaledScore: finalResult.scaledScore,
          passed: finalResult.passed,
          sectionalBreakdown: {
            reading: { correct: finalResult.rawScore, total: finalResult.totalQuestions, percentage: finalResult.accuracyPct }
          },
          timeSpentSeconds: timeSpent,
          seed: attemptSeed,
          questionIds,
          answers
        });
        if (!isAbandoned && attemptResp && typeof attemptResp.rawScore === 'number' && typeof attemptResp.scaledScore === 'number') {
          finalResult.rawScore = attemptResp.rawScore;
          finalResult.correctCount = attemptResp.rawScore;
          finalResult.totalQuestions = attemptResp.totalQuestions || finalResult.totalQuestions;
          finalResult.scaledScore = attemptResp.scaledScore;
          finalResult.bandEstimate = isJapaneseTrack ? String(attemptResp.scaledScore) : Number(attemptResp.scaledScore).toFixed(1);
          finalResult.accuracyPct = attemptResp.accuracyPct ?? Math.round((attemptResp.rawScore / Math.max(1, finalResult.totalQuestions)) * 100);
          finalResult.passed = Boolean(attemptResp.passed);
        }
        loadPackages();
      } catch (err) {
        console.warn('Failed to record exam attempt for trajectory', err);
      }

      if (strictSummary) {
        finalResult.strictSummary = strictSummary;
      }
      setResult(finalResult);
      setShowFinishConfirmModal(false);
      setShowExitConfirmModal(false);
    } catch (err) {
      console.error('Failed to submit exam', err);
    }
  };
  handleSubmitRef.current = handleSubmit;

  const handleConfirmDisqualificationExit = () => {
    handleSubmit(true); // Abandon test -> Score 0, Band 0.0
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentItem = items[currentIdx];

  // Dynamically derive parts/sections from actual items (no hardcoded 13/26/40 assumptions)
  const dynamicParts = useMemo(() => {
    const map = new Map<number, { part: number; startIdx: number; endIdx: number }>();
    items.forEach((it, idx) => {
      const partNum = Number(it.passagePart || it.sectionNumber || 1);
      const existing = map.get(partNum);
      if (!existing) {
        map.set(partNum, { part: partNum, startIdx: idx, endIdx: idx });
      } else {
        existing.endIdx = idx;
      }
    });
    return Array.from(map.values()).sort((a, b) => a.part - b.part);
  }, [items]);

  const currentPart = Number(currentItem?.passagePart || currentItem?.sectionNumber || 1);
  const totalPartsCount = Math.max(1, dynamicParts.length);

  // Build plain-language linked-set / passage group ranges using displayNumber
  const groupRangeMap = useMemo(() => {
    const map = new Map<string, { start: number; end: number; count: number; part: number }>();
    items.forEach((it, idx) => {
      if (!it.groupId) return;
      const num = it.displayNumber ?? idx + 1;
      const part = Number(it.passagePart || it.sectionNumber || 1);
      const existing = map.get(it.groupId);
      if (!existing) {
        map.set(it.groupId, { start: num, end: num, count: 1, part });
      } else {
        existing.start = Math.min(existing.start, num);
        existing.end = Math.max(existing.end, num);
        existing.count += 1;
      }
    });
    return map;
  }, [items]);

  const currentLinkedBadge = useMemo(() => {
    if (!currentItem?.groupId) return null;
    const info = groupRangeMap.get(currentItem.groupId);
    if (!info || info.count < 2) return null;
    const range = `${info.start}–${info.end}`;
    return language === 'id'
      ? `Bagian ${info.part} · Soal ${range}`
      : `Passage ${info.part} · Q${range}`;
  }, [currentItem, groupRangeMap, language]);

  const formattedTrackBadge = formatTrackBadge(trackKey);

  const getCompactPackTitle = (pkg: MasterExamPackageSummary): string => {
    const level = String(pkg.levelCode || trackKey || '').toLowerCase();
    const num = pkg.packNumber;
    if (level.includes('general')) {
      return language === 'id' ? `Paket General ${num}` : `General Set ${num}`;
    }
    if (level.includes('academic') || level.includes('ielts')) {
      return language === 'id' ? `Paket Akademik ${num}` : `Academic Set ${num}`;
    }
    if (level.startsWith('jlpt_')) {
      const tier = level.replace('jlpt_', '').toUpperCase();
      return language === 'id' ? `Paket JLPT ${tier} ${num}` : `JLPT ${tier} Set ${num}`;
    }
    return language === 'id' ? (pkg.titleId || `Paket ${num}`) : (pkg.titleEn || `Set ${num}`);
  };

  const answeredCount = items.filter(it => answers[it.id] !== undefined && String(answers[it.id]).trim() !== '').length;
  const unansweredCount = items.length - answeredCount;
  const flaggedCount = items.filter(it => flaggedItems[it.id]).length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 animate-fadeIn">
      <StrictViolationModal
        open={strictLock.violationModalOpen}
        strikes={strictLock.strikes}
        maxStrikes={strictLock.maxStrikes}
        reason={strictLock.lastReason}
        navLabel={strictLock.lastNavLabel}
        autoSubmitting={strictLock.autoSubmitting}
        language={language === 'id' ? 'id' : 'en'}
        onDismiss={strictLock.dismissWarning}
      />
      <StrictLockToast message={strictLock.inlineToast} />

      {/* Disqualification / Abandon Exit Confirmation Modal */}
      {showExitConfirmModal && !result && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-sumi-900 border-2 border-red-500 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-scaleUp">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-9 h-9 shrink-0" />
              <div>
                <h3 className="font-bold text-base text-stone-900 dark:text-stone-100">
                  {language === 'id' ? 'PERINGATAN DISKUALIFIKASI UJIAN RESMI' : 'OFFICIAL EXAM DISQUALIFICATION WARNING'}
                </h3>
                <span className="text-xs font-mono font-bold text-red-600">
                  {language === 'id' ? 'Konsekuensi: Skor Band 0.0' : 'Consequence: Band Score 0.0'}
                </span>
              </div>
            </div>
            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900">
              {language === 'id'
                ? 'Pada tes IELTS resmi, seorang peserta ujian TIDAK BISA meninggalkan ruang ujian sesuka hati. Jika Anda keluar sekarang sebelum menyelesaikan 40 soal, sesi ini akan dianggap GUGUR / DITINGGALKAN dan dicatat dengan nilai SKOR 0 / BAND 0.0.'
                : 'Under official IELTS test regulations, a candidate cannot freely abandon an active test session. Exiting now will mark this session as ABANDONED/DISQUALIFIED with a recorded Band Score of 0.0.'}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowExitConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl bg-washi-200 dark:bg-sumi-800 text-stone-800 dark:text-stone-200 font-bold text-xs hover:bg-washi-300 transition-all"
              >
                {language === 'id' ? 'Batalkan & Lanjutkan Ujian' : 'Cancel & Continue Exam'}
              </button>
              <button
                onClick={handleConfirmDisqualificationExit}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm transition-all"
              >
                {language === 'id' ? 'Keluar & Terima Skor 0.0' : 'Exit & Forfeit (Band 0.0)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Finish Test Confirmation Modal */}
      {showFinishConfirmModal && !result && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-scaleUp">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-vermilion-500 shrink-0" />
              <div>
                <h3 className="font-bold text-base text-stone-900 dark:text-stone-100">
                  {language === 'id' ? 'Kumpulkan Lembar Jawaban Ujian?' : 'Submit Examination Responses?'}
                </h3>
                <span className="text-xs text-stone-500">
                  {language === 'id' ? 'Ringkasan Pengerjaan Soal' : 'Response Battery Summary'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-washi-100 dark:bg-sumi-850 p-3 rounded-xl text-center text-xs">
              <div>
                <span className="text-[10px] text-stone-400 block">{language === 'id' ? 'Dijawab' : 'Answered'}</span>
                <span className="font-bold font-mono text-emerald-600 text-sm">{answeredCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 block">{language === 'id' ? 'Kosong' : 'Unanswered'}</span>
                <span className="font-bold font-mono text-stone-500 text-sm">{unansweredCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 block">{language === 'id' ? 'Ditandai' : 'Flagged'}</span>
                <span className="font-bold font-mono text-amber-500 text-sm">{flaggedCount}</span>
              </div>
            </div>

            {unansweredCount > 0 && (
              <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200 dark:border-amber-900">
                {language === 'id'
                  ? `Perhatian: Masih terdapat ${unansweredCount} soal yang belum dijawab. Soal kosong akan dihitung bernilai 0.`
                  : `Notice: There are ${unansweredCount} unanswered questions remaining which will receive zero points.`}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowFinishConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl bg-washi-200 dark:bg-sumi-800 text-stone-800 dark:text-stone-200 font-bold text-xs hover:bg-washi-300 transition-all"
              >
                {language === 'id' ? 'Periksa Kembali' : 'Review Again'}
              </button>
              <button
                onClick={() => handleSubmit(false)}
                className="px-4 py-2.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-xs shadow-sm transition-all"
              >
                {language === 'id' ? 'Ya, Kumpulkan Final' : 'Confirm Submission'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Master Mock Battery Selector Hub (Screen 4) */}
      <div className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        {/* Hub Header & Mode Toggle Ribbon */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-washi-200 dark:border-sumi-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-vermilion-600 dark:text-vermilion-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4" />
              <span>{t('exam.hub_title')}</span>
            </div>
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              {language === 'id' ? 'Pusat Baterai Simulasi Ujian Resmi (Paket 1–5)' : 'Official Standardized Mock Batteries (Packs 1–5)'}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {t('exam.hub_subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Switcher Toggle */}
            <div className="flex items-center rounded-xl bg-washi-200 dark:bg-sumi-800 p-1 border border-washi-300 dark:border-sumi-700">
              <button
                type="button"
                onClick={() => setExamMode('strict')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  examMode === 'strict'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{t('exam.strict_mode')}</span>
              </button>
              <button
                type="button"
                onClick={() => setExamMode('practice')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  examMode === 'practice'
                    ? 'bg-vermilion-500 text-white shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t('exam.practice_mode')}</span>
              </button>
            </div>

            <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-400 border border-vermilion-500/20">
              {formattedTrackBadge}
            </span>

            {onNavigateBack && (
              <button
                type="button"
                onClick={() => {
                  if (hasStarted && !result && items.length > 0 && answeredCount > 0) {
                    setShowExitConfirmModal(true);
                  } else if (hasStarted && isIELTSTrack) {
                    resetToPreTestGate();
                  } else {
                    onNavigateBack();
                  }
                }}
                className="text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 font-semibold px-2 py-1"
              >
                {hasStarted && isIELTSTrack ? t('exam.back_to_gate') : t('exam.back_curriculum')}
              </button>
            )}
          </div>
        </div>

        {/* 5-Pack Carousel / Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          {(packages.length > 0 ? packages : (DEFAULT_EXAM_PACKAGES[activeTrack] || DEFAULT_EXAM_PACKAGES.ielts_academic)).map(pkg => {
            const isSelected = pkg.packNumber === selectedPackNumber;
            const tierColors: Record<string, string> = {
    diagnostic_baseline: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    core_competence: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    advanced_academic: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    high_density: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    final_readiness: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
              diagnostic: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
              standard: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
              challenging: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
              advanced: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
              mastery: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
            };
            const difficultyKey = (pkg.difficultyTier || '').toLowerCase();
            const tierMap: Record<string, string> = {
              diagnostic: language === 'id' ? 'Diagnostik Awal' : 'Diagnostic Baseline',
              diagnostic_baseline: language === 'id' ? 'Diagnostik Awal' : 'Diagnostic Baseline',
              standard: language === 'id' ? 'Kompetensi Inti' : 'Core Competence',
              core_competence: language === 'id' ? 'Kompetensi Inti' : 'Core Competence',
              challenging: language === 'id' ? 'Wacana Khusus' : 'Specialized Discourse',
              advanced_academic: language === 'id' ? 'Akademik Lanjut' : 'Advanced Academic',
              advanced: language === 'id' ? 'Kepadatan Tinggi' : 'High Density',
              high_density: language === 'id' ? 'Kepadatan Tinggi' : 'High Density',
              mastery: language === 'id' ? 'Kinerja Puncak' : 'Peak Mastery',
              final_readiness: language === 'id' ? 'Kesiapan Akhir' : 'Final Readiness'
            };
            const tierLabel = tierMap[difficultyKey] || t(`exam.difficulty_${difficultyKey}`) || pkg.difficultyTier;

            return (
              <button
                key={pkg.id || pkg.packNumber}
                type="button"
                onClick={() => {
                  if (hasStarted && !result && items.length > 0 && answeredCount > 0 && pkg.packNumber !== selectedPackNumber) {
                    setShowExitConfirmModal(true);
                    return;
                  }
                  setSelectedPackNumber(pkg.packNumber);
                  const newId = pkg.id || (isJapaneseTrack ? `jlpt_n5_mock_0${pkg.packNumber}` : `ielts_acad_mock_0${pkg.packNumber}`);
                  setCurrentLessonId(newId);
                  if (onSelectExam) onSelectExam(newId);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between relative group ${
                  isSelected
                    ? 'bg-white dark:bg-sumi-850 border-vermilion-500 shadow-md ring-2 ring-vermilion-500/20'
                    : 'bg-white dark:bg-sumi-850 border-washi-200 dark:border-sumi-800 hover:border-vermilion-500/40'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="font-mono font-black text-xs text-stone-900 dark:text-stone-100 flex items-center gap-1">
                      <span>{language === 'id' ? `Paket ${pkg.packNumber}` : `Pack ${pkg.packNumber}`}</span>
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-vermilion-500 animate-ping" />
                      )}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${tierColors[pkg.difficultyTier] || tierColors.standard}`}>
                      {tierLabel}
                    </span>
                  </div>

                  <h4 className="font-bold text-xs text-stone-900 dark:text-stone-100 truncate">
                    {getCompactPackTitle(pkg)}
                  </h4>

                  <p className="text-[10px] text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed">
                    {language === 'id' ? pkg.thematicFocusId : pkg.thematicFocusEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-washi-200 dark:border-sumi-800 mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono">
                    <span>{pkg.totalDurationMinutes} {language === 'id' ? 'mnt' : 'min'}</span>
                    <span>{pkg.totalQuestions ?? pkg.questionCount ?? 0} {language === 'id' ? 'soal' : 'items'}</span>
                  </div>

                  {/* Past Attempt Status Badge */}
                  <div className="flex items-center justify-between">
                    {pkg.completed ? (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{language === 'id' ? `Selesai: ${pkg.bestScore || pkg.bestBand}` : `Done: ${pkg.bestScore || pkg.bestBand}`}</span>
                      </span>
                    ) : isSelected && answeredCount > 0 ? (
                      <span className="text-[10px] font-bold text-amber-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 animate-spin" />
                        <span>{t('exam.status_in_progress')}</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-stone-400">
                        {t('exam.status_unattempted')}
                      </span>
                    )}

                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap ${
                      isSelected
                        ? 'bg-vermilion-500 text-white'
                        : 'bg-washi-100 dark:bg-sumi-800 text-stone-600 dark:text-stone-400'
                    }`}>
                      {isSelected
                        ? (!hasStarted
                          ? t('exam.selected_pack_badge')
                          : (language === 'id' ? 'Aktif' : 'Active'))
                        : (language === 'id' ? 'Pilih' : 'Select')}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pre-Test Start Gate (Matches JLPT "Mulai Simulasi" Flow) */}
      {!hasStarted ? (() => {
        const activeList = packages.length > 0 ? packages : (DEFAULT_EXAM_PACKAGES[activeTrack] || DEFAULT_EXAM_PACKAGES.ielts_academic);
        const selectedPkg = activeList.find(p => p.packNumber === selectedPackNumber) || activeList[0];
        const trackLabel = formattedTrackBadge;
        const durationMin = selectedPkg?.totalDurationMinutes || 60;
        const qCount = selectedPkg?.totalQuestions ?? selectedPkg?.questionCount ?? (trackKey === 'ielts_general' ? 12 : 40);
        return (
          <div className="bg-washi-50 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-400 text-xs font-bold tracking-wide">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>{trackLabel} • {selectedPkg ? getCompactPackTitle(selectedPkg) : (language === 'id' ? `Paket ${selectedPackNumber}` : `Set ${selectedPackNumber}`)}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight">
                {selectedPkg
                  ? `${trackLabel} — ${getCompactPackTitle(selectedPkg)}`
                  : t('exam.pretest_title')}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-3xl">
                {selectedPkg ? (language === 'id' ? selectedPkg.thematicFocusId : selectedPkg.thematicFocusEn) : t('exam.pretest_subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white dark:bg-sumi-850 rounded-xl p-3.5 border border-washi-200 dark:border-sumi-800 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-washi-100 dark:bg-sumi-800 text-vermilion-500 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-stone-400 block">{t('exam.pretest_duration')}</span>
                  <span className="text-sm font-bold text-stone-900 dark:text-stone-100 font-mono">
                    {durationMin} {language === 'id' ? 'Menit' : 'Minutes'}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-sumi-850 rounded-xl p-3.5 border border-washi-200 dark:border-sumi-800 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-washi-100 dark:bg-sumi-800 text-vermilion-500 shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-stone-400 block">{t('exam.pretest_questions')}</span>
                  <span className="text-sm font-bold text-stone-900 dark:text-stone-100 font-mono">
                    {qCount} {language === 'id' ? 'Soal' : 'Items'}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-sumi-850 rounded-xl p-3.5 border border-washi-200 dark:border-sumi-800 flex items-center gap-3">
                <div className={`p-2 rounded-lg shrink-0 ${
                  examMode === 'strict'
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                }`}>
                  {examMode === 'strict' ? <Timer className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-stone-400 block">{t('exam.pretest_mode')}</span>
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {examMode === 'strict' ? t('exam.strict_mode') : t('exam.practice_mode')}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-washi-100 dark:bg-sumi-850 rounded-xl p-3.5 border border-washi-200 dark:border-sumi-800 flex items-start gap-2.5 text-xs text-stone-600 dark:text-stone-300">
              <ShieldAlert className={`w-4 h-4 shrink-0 mt-0.5 ${examMode === 'strict' ? 'text-amber-500' : 'text-emerald-500'}`} />
              <div className="space-y-1 leading-relaxed">
                <p className="font-semibold text-stone-800 dark:text-stone-100">
                  {t('exam.pretest_subtitle')}
                </p>
                <p className="text-stone-500 dark:text-stone-400">
                  {examMode === 'strict' ? t('exam.pretest_strict_note') : t('exam.pretest_practice_note')}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                data-testid="ielts-start-simulation-btn"
                onClick={() => {
                  if (examMode === 'strict') requestBrowserFullscreen();
                  setPendingSeedOverride(generateSeedString());
                  setHasStarted(true);
                }}
                className="flex-1 min-h-[48px] py-3.5 px-5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>
                  {t('exam.launch_btn')} ({trackLabel} • {language === 'id' ? 'Paket' : 'Pack'} {selectedPackNumber})
                </span>
              </button>
              <button
                type="button"
                data-testid="ielts-new-random-set-btn"
                onClick={() => {
                  if (examMode === 'strict') requestBrowserFullscreen();
                  setPendingSeedOverride(generateSeedString());
                  setHasStarted(true);
                }}
                className="min-h-[48px] py-3.5 px-4 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
              >
                <Shuffle className="w-4 h-4 shrink-0" />
                <span>{language === 'id' ? 'Acak Paket Baru' : 'New Random Set'}</span>
              </button>
              {onNavigateBack && (
                <button
                  type="button"
                  onClick={onNavigateBack}
                  className="min-h-[48px] py-3.5 px-5 rounded-xl bg-washi-200 dark:bg-sumi-800 hover:bg-washi-300 dark:hover:bg-sumi-700 text-stone-700 dark:text-stone-200 font-bold text-xs sm:text-sm transition-colors"
                >
                  {t('exam.back_curriculum')}
                </button>
              )}
            </div>
          </div>
        );
      })() : loading ? (
        <div className="py-20 text-center space-y-3 bg-white dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-8">
          <div className="w-8 h-8 border-2 border-vermilion-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-stone-500">{language === 'id' ? 'Memuat sistem Computer-Delivered IELTS...' : 'Loading Computer-Delivered IELTS environment...'}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-8 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
          <h3 className="text-sm font-bold">{t('exam.no_items')}</h3>
          <p className="text-xs text-stone-500">{t('exam.no_items_desc')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Top Bar: Official CD-IELTS Header */}
          <div className="bg-stone-900 text-white rounded-2xl p-3.5 sm:p-4 shadow-md flex flex-wrap items-center justify-between gap-3 border border-stone-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase block">
                  {language === 'id'
                    ? isFullMockExam
                      ? 'Simulasi Computer-Delivered IELTS Resmi'
                      : 'Baterai Ujian Terstandarisasi'
                    : isFullMockExam
                    ? 'Official Computer-Delivered IELTS Simulation'
                    : 'Standardized Exam Battery'}
                </span>
                <h2 className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">
                  {isIELTSTrack && lessonInfo?.isRandomizedSet
                    ? `${formattedTrackBadge} · ${language === 'id' ? 'Paket Acak' : 'Randomized Set'}`
                    : localizeExamTitle(lessonInfo?.title || '', language)}
                </h2>
                {isIELTSTrack && lessonInfo?.isRandomizedSet && currentItem?.passageTitle && (
                  <p className="text-[11px] text-stone-300 truncate max-w-xl mt-0.5">
                    {renderWithFuriganaIfJapanese(currentItem.passageTitle)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* New Random Set CTA in Runner / Results Header */}
              <button
                type="button"
                data-testid="ielts-runner-new-random-set-btn"
                onClick={() => initExam(currentLessonId, generateSeedString())}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-200 border border-indigo-400/40 font-bold text-xs transition-all flex items-center gap-1.5"
              >
                <Shuffle className="w-3.5 h-3.5 shrink-0" />
                <span>{language === 'id' ? 'Acak Paket Baru' : 'New Random Set'}</span>
              </button>

              {/* Strict Proctoring Pill */}
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-800 border border-stone-700 text-stone-300 text-[11px] font-mono">
                <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language === 'id' ? 'Pengawasan Aktif' : 'Proctored'}</span>
              </div>

              {/* Countdown Timer */}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-bold border transition-colors ${
                timeRemaining <= 300
                  ? 'bg-red-500/20 border-red-500 text-red-300 animate-pulse'
                  : timeRemaining <= 600
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-stone-800 border-stone-700 text-white'
              }`}>
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTime(timeRemaining)}</span>
              </div>

              {/* Exit with Penalty Button */}
              {!result && (
                <button
                  onClick={() => setShowExitConfirmModal(true)}
                  className="px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-red-400 text-xs font-semibold border border-stone-700 transition-all flex items-center gap-1"
                  title={language === 'id' ? 'Keluar dari ujian (Skor 0.0)' : 'Abandon exam (Score 0.0)'}
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'id' ? 'Batal Ujian' : 'Abandon'}</span>
                </button>
              )}

              {/* Finish Test Button */}
              {!result && (
                <button
                  onClick={() => setShowFinishConfirmModal(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'id' ? 'Selesaikan Ujian' : 'Finish Test'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Dynamic Section Part Selector for IELTS */}
          {isIELTSTrack && dynamicParts.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-washi-100 dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-xl p-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {dynamicParts.map(dp => (
                  <button
                    key={dp.part}
                    onClick={() => setCurrentIdx(dp.startIdx)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                      currentPart === dp.part
                        ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-900 shadow-sm'
                        : 'bg-washi-200 dark:bg-sumi-800 text-stone-600 dark:text-stone-400 hover:bg-washi-300'
                    }`}
                  >
                    {language === 'id'
                      ? (dp.startIdx === dp.endIdx
                          ? `Bagian ${dp.part} (Soal ${dp.startIdx + 1})`
                          : `Bagian ${dp.part} (Soal ${dp.startIdx + 1}–${dp.endIdx + 1})`)
                      : (dp.startIdx === dp.endIdx
                          ? `Part ${dp.part} (Q${dp.startIdx + 1})`
                          : `Part ${dp.part} (Q${dp.startIdx + 1}–${dp.endIdx + 1})`)}
                  </button>
                ))}
              </div>

              {/* Font Resizer */}
              <div className="flex items-center gap-1 text-stone-500">
                <button
                  onClick={() => setFontSizeLevel('sm')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${fontSizeLevel === 'sm' ? 'bg-vermilion-500 text-white' : 'bg-washi-200 dark:bg-sumi-800'}`}
                >
                  A-
                </button>
                <button
                  onClick={() => setFontSizeLevel('base')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${fontSizeLevel === 'base' ? 'bg-vermilion-500 text-white' : 'bg-washi-200 dark:bg-sumi-800'}`}
                >
                  A
                </button>
                <button
                  onClick={() => setFontSizeLevel('lg')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${fontSizeLevel === 'lg' ? 'bg-vermilion-500 text-white' : 'bg-washi-200 dark:bg-sumi-800'}`}
                >
                  A+
                </button>
              </div>
            </div>
          )}

          {/* Two-Pane Reading + Question Layout for IELTS CD-Test */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left Pane: Reading Passage / Stimulus */}
            {Boolean(currentItem?.passageText || currentItem?.passage_text) && (
              <div className="lg:col-span-6 bg-white dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3 h-[560px] flex flex-col">
                <div className="flex items-center justify-between border-b border-washi-200 dark:border-sumi-800 pb-2.5 shrink-0">
                  <div className="flex items-center gap-2 text-stone-600 dark:text-stone-400 text-xs font-bold uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-vermilion-500" />
                    <span>{currentItem.passageTitle ? renderWithFuriganaIfJapanese(currentItem.passageTitle) : t('exam.reference_title')}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-washi-100 dark:bg-sumi-800 text-stone-500">
                    {language === 'id' ? `Bagian ${currentPart} dari ${totalPartsCount}` : `Part ${currentPart} of ${totalPartsCount}`}
                  </span>
                </div>

                <div
                  ref={passageScrollRef}
                  className={`overflow-y-auto pr-2 space-y-3.5 text-stone-800 dark:text-stone-200 leading-relaxed font-sans flex-1 ${
                    fontSizeLevel === 'sm' ? 'text-xs leading-normal' : fontSizeLevel === 'lg' ? 'text-base leading-relaxed' : 'text-sm leading-relaxed'
                  }`}
                >
                  {renderWithFuriganaIfJapanese(currentItem.passageText || currentItem.passage_text || "")}
                </div>
              </div>
            )}

            {/* Right Pane: Question Item & Interactive Input */}
            <div className={`${(currentItem?.passageText || currentItem?.passage_text) ? 'lg:col-span-6' : 'lg:col-span-12'} bg-white dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5 h-[560px] flex flex-col justify-between`}>
              <div className="space-y-4 overflow-y-auto pr-1">
                {/* Question Top Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-washi-200 dark:border-sumi-800 pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-stone-100 dark:bg-sumi-850 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800">
                      {language === 'id'
                        ? `Soal ${currentItem.displayNumber ?? currentIdx + 1} dari ${items.length}`
                        : `Question ${currentItem.displayNumber ?? currentIdx + 1} of ${items.length}`}
                    </span>
                    {currentLinkedBadge && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
                        <Link2 className="w-3 h-3 shrink-0" />
                        <span>{currentLinkedBadge}</span>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleToggleFlag(currentItem.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      flaggedItems[currentItem.id]
                        ? 'bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400'
                        : 'text-stone-400 hover:text-stone-600 dark:hover:text-stone-200'
                    }`}
                  >
                    <Flag className={`w-3.5 h-3.5 ${flaggedItems[currentItem.id] ? 'fill-amber-500 text-amber-500' : ''}`} />
                    <span>{language === 'id' ? 'Tandai untuk Ditinjau' : 'Review'}</span>
                  </button>
                </div>

                {/* Question Prompt */}
                <p className="text-sm sm:text-base font-semibold text-stone-900 dark:text-stone-100 leading-relaxed whitespace-pre-line">
                  {renderWithFuriganaIfJapanese(localizePromptText(currentItem.prompt, language))}
                </p>

                {/* Input Fields: Multi-choice, Dropdown, or Sentence Completion */}
                <div className="space-y-2.5 pt-2">
                  {(() => {
                    let opts: string[] = [];
                    try {
                      opts = typeof currentItem.options_json === 'string'
                        ? JSON.parse(currentItem.options_json)
                        : currentItem.options || [];
                    } catch {
                      opts = currentItem.options || [];
                    }

                    // Sentence / Summary completion text input if options is empty
                    if (opts.length === 0 || currentItem.itemType === 'sentence_completion' && opts.length <= 1) {
                      return (
                        <div className="space-y-2">
                          <label className="text-xs text-stone-500 font-bold block">
                            {language === 'id' ? 'Ketik Jawaban Anda (Sesuai Batas Kata di Teks):' : 'Type Your Answer (Observe Word Count Limits):'}
                          </label>
                          <input
                            type="text"
                            value={answers[currentItem.id] || ''}
                            onChange={(e) => handleSelectAnswer(currentItem.id, e.target.value)}
                            disabled={!!result}
                            placeholder={language === 'id' ? 'Ketik jawaban di sini...' : 'Type answer here...'}
                            className="w-full p-3 rounded-xl border border-washi-300 dark:border-sumi-800 bg-washi-50 dark:bg-sumi-850 text-stone-900 dark:text-stone-100 text-sm focus:ring-2 focus:ring-vermilion-500 outline-none"
                          />
                        </div>
                      );
                    }

                    return opts.map((opt: string, oIdx: number) => {
                      const isSelected = answers[currentItem.id] === opt;
                      let optStyle = isSelected
                        ? 'bg-vermilion-500/10 border-vermilion-500 text-vermilion-700 dark:text-vermilion-300 font-semibold ring-1 ring-vermilion-500/20'
                        : 'bg-washi-50 dark:bg-sumi-850 border-washi-200 dark:border-sumi-800 text-stone-800 dark:text-stone-200 hover:bg-washi-100 dark:hover:bg-sumi-800';

                      if (result) {
                        const rawKey = currentItem.correct_answer_json
                          ? JSON.parse(currentItem.correct_answer_json)
                          : currentItem.correctAnswer;
                        const isCorrect = matchCanonicalOptionAnswer(
                          opt,
                          String(rawKey || ''),
                          currentItem.canonicalAnswer,
                          opts
                        );
                        if (isCorrect) {
                          optStyle = 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-400 font-bold';
                        } else if (isSelected) {
                          optStyle = 'bg-red-500/10 border-red-500 text-red-700 dark:text-red-400';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleSelectAnswer(currentItem.id, opt)}
                          className={`w-full min-h-[48px] p-3 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center gap-3 ${optStyle}`}
                        >
                          <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] shrink-0 font-mono">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span className="flex-1">{renderWithFuriganaIfJapanese(opt)}</span>
                          {isSelected && <Check className="w-4 h-4 shrink-0 text-vermilion-600" />}
                        </button>
                      );
                    });
                  })()}
                </div>

                {/* Explanation when submitted */}
                {result && currentItem.explanation && (
                  <div className="bg-washi-100 dark:bg-sumi-850 p-4 rounded-xl border border-washi-200 dark:border-sumi-800 space-y-1.5 text-xs text-stone-700 dark:text-stone-300 animate-fadeIn">
                    <span className="font-bold text-vermilion-600 dark:text-vermilion-400 block">
                      {language === 'id' ? 'Penjelasan & Kutipan Teks:' : 'Explanation & Text Evidence:'}
                    </span>
                    <p className="leading-relaxed whitespace-pre-line">
                      {renderWithFuriganaIfJapanese(currentItem.explanation)}
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Step Arrows within Right Pane */}
              <div className="flex items-center justify-between pt-3 border-t border-washi-200 dark:border-sumi-800 shrink-0">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                  className="px-3 py-1.5 rounded-lg border border-washi-300 dark:border-sumi-800 text-xs font-semibold disabled:opacity-40 hover:bg-washi-100 dark:hover:bg-sumi-850 transition-all flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{t('exam.previous')}</span>
                </button>

                <div className="text-xs font-mono font-bold text-stone-500">
                  {currentIdx + 1} / {items.length}
                </div>

                <button
                  disabled={currentIdx === items.length - 1}
                  onClick={() => setCurrentIdx(prev => Math.min(items.length - 1, prev + 1))}
                  className="px-3 py-1.5 rounded-lg border border-washi-300 dark:border-sumi-800 text-xs font-semibold disabled:opacity-40 hover:bg-washi-100 dark:hover:bg-sumi-850 transition-all flex items-center gap-1"
                >
                  <span>{t('exam.next')}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Dynamic Question Navigator Ribbon */}
          <div className="bg-white dark:bg-sumi-900 border border-washi-300 dark:border-sumi-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-b border-washi-200 dark:border-sumi-800 pb-2">
              <span className="font-bold text-stone-800 dark:text-stone-200">
                {language === 'id'
                  ? `Navigasi Nomor Soal Ujian (1–${items.length}):`
                  : `Question Number Navigation (1–${items.length}):`}
              </span>

              <div className="flex items-center gap-4 text-[11px] text-stone-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-stone-900 dark:bg-white inline-block" />
                  <span>{language === 'id' ? 'Dijawab' : 'Answered'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-washi-100 dark:bg-sumi-800 border border-stone-300 dark:border-stone-700 inline-block" />
                  <span>{language === 'id' ? 'Belum Dijawab' : 'Unanswered'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-400 inline-block" />
                  <span>{language === 'id' ? 'Ditandai (Review)' : 'Flagged'}</span>
                </div>
              </div>
            </div>

            {/* Grid of Number Pills */}
            <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-1.5">
              {items.map((item, qIdx) => {
                const isSelected = qIdx === currentIdx;
                const isAnswered = answers[item.id] !== undefined && String(answers[item.id]).trim() !== '';
                const isFlagged = flaggedItems[item.id];
                const shownNum = item.displayNumber ?? qIdx + 1;

                let pillStyle = 'bg-washi-100 dark:bg-sumi-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-750';
                if (isAnswered) {
                  pillStyle = 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold border-stone-900';
                }
                if (isSelected) {
                  pillStyle += ' ring-2 ring-vermilion-500 scale-105 z-10';
                }

                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentIdx(qIdx)}
                    className={`relative min-h-[40px] h-10 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center ${pillStyle}`}
                    title={language === 'id' ? `Soal ${shownNum}` : `Question ${shownNum}`}
                  >
                    <span>{shownNum}</span>
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full ring-1 ring-white" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Official Diagnostic Result Card (Score & Band Report) */}
          {result && (
            <div className={`rounded-2xl p-6 sm:p-8 text-center space-y-6 shadow-lg border-2 animate-fadeIn ${
              result.disqualified
                ? 'bg-red-50 dark:bg-sumi-900 border-red-500/40'
                : 'bg-emerald-50 dark:bg-sumi-900 border-emerald-500/30'
            }`}>
              <div className="space-y-2">
                {result.disqualified ? (
                  <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
                ) : (
                  <Award className="w-12 h-12 text-emerald-500 mx-auto" />
                )}
                <h3 className="text-lg sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
                  {result.disqualified
                    ? (language === 'id' ? 'UJIAN DIDISKUALIFIKASI / DITINGGALKAN' : 'EXAMINATION DISQUALIFIED / ABANDONED')
                    : (language === 'id' ? 'HASIL SIMULASI KOMPUTER RESMI TELAH KELUAR' : 'OFFICIAL CD-IELTS SIMULATION SCORE REPORT')}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto">
                  {result.disqualified
                    ? (language === 'id' ? 'Sesi ujian ini dibatalkan secara prematur sebelum batas waktu berakhir. Skor dicatat sebagai Band 0.0.' : 'Test session was prematurely exited before conclusion. Recorded as Band 0.0.')
                    : (language === 'id' ? 'Skor Band dihitung menggunakan matriks konversi resmi Cambridge IELTS Academic (Skala 1.0 – 9.0).' : 'Band Score derived using the official Cambridge IELTS Academic conversion matrix (Scale 1.0 – 9.0).')}
                </p>
                {result.strictSummary && (
                  <div className="pt-1">
                    <span
                      data-testid="exam-scorecard-proctoring-badge"
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                        result.strictSummary.autoSubmittedReason === 'strict_max_strikes'
                          ? 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-400/50'
                          : result.strictSummary.strikes > 0
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/50'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/50'
                      }`}
                    >
                      {result.strictSummary.autoSubmittedReason === 'strict_max_strikes'
                        ? language === 'id'
                          ? `Dikumpulkan otomatis: ${result.strictSummary.strikes}/${result.strictSummary.maxStrikes} peringatan Mode Ketat`
                          : `Auto-submitted: ${result.strictSummary.strikes}/${result.strictSummary.maxStrikes} strict-mode warnings`
                        : result.strictSummary.strikes > 0
                        ? language === 'id'
                          ? `${result.strictSummary.strikes}/${result.strictSummary.maxStrikes} peringatan Mode Ketat`
                          : `${result.strictSummary.strikes}/${result.strictSummary.maxStrikes} strict-mode warnings`
                        : language === 'id'
                        ? 'Bersih · 0 peringatan'
                        : 'Clean · 0 warnings'}
                    </span>
                  </div>
                )}
              </div>

              {/* Band Score & Metrics Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
                <div className="bg-white dark:bg-sumi-850 p-4 rounded-xl border border-washi-200 dark:border-sumi-800">
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                    {isJapaneseTrack
                      ? (language === 'id' ? 'SKOR JLPT (0–180)' : 'JLPT SCORE (0–180)')
                      : (language === 'id' ? 'SKOR BAND IELTS' : 'IELTS BAND SCORE')}
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-vermilion-600 dark:text-vermilion-400 font-mono mt-0.5 block">
                    {result.disqualified
                      ? '0.0'
                      : isJapaneseTrack
                        ? `${result.bandEstimate || '0'}`
                        : `Band ${result.bandEstimate || '4.5'}`}
                  </span>
                </div>

                <div className="bg-white dark:bg-sumi-850 p-4 rounded-xl border border-washi-200 dark:border-sumi-800">
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                    {language === 'id' ? 'JAWABAN BENAR' : 'RAW SCORE'}
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-mono mt-0.5 block">
                    {result.correctCount ?? result.score ?? 0} / {result.totalQuestions ?? result.maxScore ?? items.length}
                  </span>
                </div>

                <div className="bg-white dark:bg-sumi-850 p-4 rounded-xl border border-washi-200 dark:border-sumi-800">
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                    {language === 'id' ? 'AKURASI SOAL' : 'ACCURACY'}
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-mono mt-0.5 block">
                    {result.accuracyPct ?? 0}%
                  </span>
                </div>

                <div className="bg-white dark:bg-sumi-850 p-4 rounded-xl border border-washi-200 dark:border-sumi-800">
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                    {language === 'id' ? 'STATUS KELULUSAN' : 'TARGET VERDICT'}
                  </span>
                  <span className={`text-xs sm:text-sm font-bold mt-2 block ${
                    result.disqualified
                      ? 'text-red-600'
                      : result.passed
                      ? 'text-emerald-600'
                      : 'text-amber-600'
                  }`}>
                    {result.disqualified
                      ? (language === 'id' ? 'GUGUR (0.0)' : 'FORFEITED (0.0)')
                      : result.passed
                      ? (language === 'id' ? 'LULUS TARGET (7.5+)' : 'TARGET MET (7.5+)')
                      : (language === 'id' ? 'PERLU LATIHAN' : 'NEEDS PRACTICE')}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => initExam(currentLessonId, generateSeedString())}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-bold text-xs hover:bg-indigo-100 transition-all flex items-center gap-1.5"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{language === 'id' ? 'Acak Paket Baru' : 'New Random Set'}</span>
                </button>
                <button
                  onClick={() => initExam(currentLessonId, attemptSeed)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-washi-200 dark:bg-sumi-800 text-stone-700 dark:text-stone-300 font-bold text-xs hover:bg-washi-300 transition-all flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{language === 'id' ? 'Ulangi Ujian Ini' : 'Retake Test'}</span>
                </button>
                {onNavigateBack && (
                  <button
                    onClick={onNavigateBack}
                    className="px-5 py-2.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <span>{language === 'id' ? 'Kembali ke Kurikulum' : 'Back to Curriculum'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
