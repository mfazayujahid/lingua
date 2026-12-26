// IELTS Listening Studio Master Seed (Set A + Set B = 80 unique authentic questions)
// Web Speech TTS-native: full multi-speaker dialogue transcripts stored inline (NO missing .opus dependencies).
// Set A preserves ALL 40 questions and ALL 73 SECTION_AUDIO_SCRIPTS dialogue lines verbatim from ListeningStudioView.tsx.
// Set B adds 40 completely distinct questions and full multi-speaker dialogue scripts.

import { IeltsListeningPackage } from '../../types';
import { LISTENING_SET_A_QUESTIONS, LISTENING_SET_A_SCRIPTS } from './listeningSetA';
import { LISTENING_SET_B_QUESTIONS, LISTENING_SET_B_SCRIPTS } from './listeningSetB';

const pkgSetA: IeltsListeningPackage = {
  id: 'pkg_listening_01',
  title: 'Cambridge Standard Listening Battery A',
  description: 'Authentic 4-Section IELTS Listening Set A (Lakeview Eco-Lodge, Riverside Arts Complex, Hydrogen Storage Colloquium, Cetacean Bioacoustics). Full inline multi-speaker Web Speech scripts.',
  levelCode: 'ielts_academic',
  totalDurationSeconds: 1920,
  totalQuestions: LISTENING_SET_A_QUESTIONS.length,
  sections: [
    {
      sectionNumber: 1,
      title: 'Section 1: Lakeview Eco-Lodge Reservation',
      contextDescription: 'Telephone conversation between lodge receptionist Clara (British RP) and customer David Heathcote (Australian) arranging a group booking.',
      audioUrl: '',
      durationSeconds: 390,
      speakers: [
        { speakerId: 'spk_a_clara', name: 'Clara (Receptionist)', accent: 'british_rp', gender: 'female', role: 'receptionist' },
        { speakerId: 'spk_a_david', name: 'David Heathcote', accent: 'australian', gender: 'male', role: 'customer' }
      ],
      audioScript: LISTENING_SET_A_SCRIPTS[1],
      questions: LISTENING_SET_A_QUESTIONS.filter(q => q.sectionNumber === 1) as any
    },
    {
      sectionNumber: 2,
      title: 'Section 2: Riverside Community Arts Complex Orientation',
      contextDescription: 'Guided orientation monologue by Operations Director Fiona MacLeod (Scottish) covering map layout and visitor policies.',
      audioUrl: '',
      durationSeconds: 410,
      speakers: [
        { speakerId: 'spk_a_fiona', name: 'Fiona MacLeod (Director)', accent: 'scottish', gender: 'female', role: 'director' }
      ],
      spatialMapConfig: {
        mapImageUri: '/assets/ielts/maps/riverside_arts_complex.svg',
        viewBox: '0 0 1000 750',
        hotspots: [
          { letter: 'A', label: 'West Lawn', x: 180, y: 220, radius: 45 },
          { letter: 'B', label: 'Ceramics Workshop', x: 340, y: 510, radius: 45 },
          { letter: 'C', label: 'River Promenade', x: 520, y: 160, radius: 45 },
          { letter: 'D', label: 'Main Amphitheater', x: 670, y: 380, radius: 45 },
          { letter: 'E', label: 'East Wing Pavilion', x: 820, y: 290, radius: 45 },
          { letter: 'F', label: 'Central Lower Atrium', x: 410, y: 680, radius: 45 },
          { letter: 'G', label: 'Emergency Assembly Lawn', x: 890, y: 600, radius: 45 }
        ]
      },
      audioScript: LISTENING_SET_A_SCRIPTS[2],
      questions: LISTENING_SET_A_QUESTIONS.filter(q => q.sectionNumber === 2) as any
    },
    {
      sectionNumber: 3,
      title: 'Section 3: Subterranean Hydrogen Storage Colloquium',
      contextDescription: 'Academic tutorial between tutor Dr. Henderson (British RP) and postgraduate students Marcus (British RP) and Chloe (General American).',
      audioUrl: '',
      durationSeconds: 440,
      speakers: [
        { speakerId: 'spk_a_henderson', name: 'Dr. Henderson', accent: 'british_rp', gender: 'male', role: 'tutor' },
        { speakerId: 'spk_a_marcus', name: 'Marcus', accent: 'british_rp', gender: 'male', role: 'student' },
        { speakerId: 'spk_a_chloe', name: 'Chloe', accent: 'general_american', gender: 'female', role: 'student' }
      ],
      voiceAttributionItems: [21, 22, 23, 24, 25],
      audioScript: LISTENING_SET_A_SCRIPTS[3],
      questions: LISTENING_SET_A_QUESTIONS.filter(q => q.sectionNumber === 3) as any
    },
    {
      sectionNumber: 4,
      title: 'Section 4: Cetacean Bioacoustics & Orca Dialects',
      contextDescription: 'University lecture by Prof. Eleanor Vance (British RP) covering echolocation, acoustic masking, and marine protection.',
      audioUrl: '',
      durationSeconds: 480,
      speakers: [
        { speakerId: 'spk_a_vance', name: 'Prof. Eleanor Vance', accent: 'british_rp', gender: 'female', role: 'professor' }
      ],
      uninterruptedLecture: true,
      noteCompletionRange: [31, 40],
      audioScript: LISTENING_SET_A_SCRIPTS[4],
      questions: LISTENING_SET_A_QUESTIONS.filter(q => q.sectionNumber === 4) as any
    }
  ]
};

const pkgSetB: IeltsListeningPackage = {
  id: 'pkg_listening_02',
  title: 'Cambridge Standard Listening Battery B',
  description: 'Authentic 4-Section IELTS Listening Set B (Harbourview Cycle Hire, Kelvin Botanic Glasshouse, Quiet Pavement Tutorial, Silk Road Qanat Engineering). Full inline multi-speaker Web Speech scripts.',
  levelCode: 'ielts_academic',
  totalDurationSeconds: 1860,
  totalQuestions: LISTENING_SET_B_QUESTIONS.length,
  sections: [
    {
      sectionNumber: 1,
      title: 'Section 1: Harbourview Cycle Hire & Coastal Tour',
      contextDescription: 'Telephone conversation between rental manager Tom (British RP) and visitor Priya Subramanian (Canadian).',
      audioUrl: '',
      durationSeconds: 260,
      speakers: [
        { speakerId: 'spk_b_tom', name: 'Tom (Manager)', accent: 'british_rp', gender: 'male', role: 'manager' },
        { speakerId: 'spk_b_priya', name: 'Priya Subramanian', accent: 'canadian', gender: 'female', role: 'customer' }
      ],
      audioScript: LISTENING_SET_B_SCRIPTS[1],
      questions: LISTENING_SET_B_QUESTIONS.filter(q => q.sectionNumber === 1) as any
    },
    {
      sectionNumber: 2,
      title: 'Section 2: Kelvin Botanic Glasshouse & Arboretum Orientation',
      contextDescription: 'Orientation talk by Head Curator Ewan Campbell (Scottish) detailing glasshouse layout and visitor policies.',
      audioUrl: '',
      durationSeconds: 200,
      speakers: [
        { speakerId: 'spk_b_ewan', name: 'Ewan Campbell (Curator)', accent: 'scottish', gender: 'male', role: 'curator' }
      ],
      spatialMapConfig: {
        mapImageUri: '/assets/ielts/maps/kelvin_botanic_glasshouse.svg',
        viewBox: '0 0 1000 750',
        hotspots: [
          { letter: 'A', label: 'Alpine Rockery', x: 200, y: 400, radius: 45 },
          { letter: 'B', label: 'Orchid Research Annex', x: 220, y: 180, radius: 45 },
          { letter: 'C', label: 'Palm Conservatory Dome', x: 500, y: 260, radius: 45 },
          { letter: 'D', label: 'Tea Pavilion', x: 800, y: 460, radius: 45 },
          { letter: 'E', label: 'Heritage Seed Library', x: 820, y: 240, radius: 45 },
          { letter: 'F', label: 'Duck Pond Boardwalk', x: 640, y: 580, radius: 45 },
          { letter: 'G', label: 'South Ticket Gate', x: 500, y: 660, radius: 45 }
        ]
      },
      audioScript: LISTENING_SET_B_SCRIPTS[2],
      questions: LISTENING_SET_B_QUESTIONS.filter(q => q.sectionNumber === 2) as any
    },
    {
      sectionNumber: 3,
      title: 'Section 3: Urban Acoustics & Quiet Pavement Research Tutorial',
      contextDescription: 'Dissertation review with Prof. Helen Brooks (British RP), Liam (Australian), and Maya (General American).',
      audioUrl: '',
      durationSeconds: 210,
      speakers: [
        { speakerId: 'spk_b_brooks', name: 'Prof. Helen Brooks', accent: 'british_rp', gender: 'female', role: 'tutor' },
        { speakerId: 'spk_b_liam', name: 'Liam', accent: 'australian', gender: 'male', role: 'student' },
        { speakerId: 'spk_b_maya', name: 'Maya', accent: 'general_american', gender: 'female', role: 'student' }
      ],
      voiceAttributionItems: [21, 22, 23, 24, 25],
      audioScript: LISTENING_SET_B_SCRIPTS[3],
      questions: LISTENING_SET_B_QUESTIONS.filter(q => q.sectionNumber === 3) as any
    },
    {
      sectionNumber: 4,
      title: 'Section 4: Ancient Silk Road Qanat Hydraulic Engineering',
      contextDescription: 'Academic lecture by Prof. Julian Mercer (British RP) covering subterranean gravity aqueducts and oasis governance.',
      audioUrl: '',
      durationSeconds: 196,
      speakers: [
        { speakerId: 'spk_b_mercer', name: 'Prof. Julian Mercer', accent: 'british_rp', gender: 'male', role: 'professor' }
      ],
      uninterruptedLecture: true,
      noteCompletionRange: [31, 40],
      audioScript: LISTENING_SET_B_SCRIPTS[4],
      questions: LISTENING_SET_B_QUESTIONS.filter(q => q.sectionNumber === 4) as any
    }
  ]
};

export const LISTENING_PACKAGES_SEED: IeltsListeningPackage[] = [pkgSetA, pkgSetB];

export const ALL_LISTENING_QUESTIONS = [
  ...LISTENING_SET_A_QUESTIONS,
  ...LISTENING_SET_B_QUESTIONS
];
