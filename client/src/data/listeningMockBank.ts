// Client Offline-Safe Listening Mock Bank (Set A + Set B = 80 unique authentic questions)
// Mirrors server/src/db/seeds/listeningSeeds.ts verbatim — Web Speech TTS-native (no .opus dependencies).
// Preserves ALL 40 Set A questions & ALL 73 SECTION_AUDIO_SCRIPTS dialogue lines + ALL 40 Set B questions & scripts.

export interface ListeningScriptLine {
  speaker: string;
  role: string;
  text: string;
  lang: string;
  accent: string;
  timestampSec?: number;
  questionRef?: number;
}

export interface ListeningBankQuestion {
  id: string;
  questionNumber: number;
  displayNumber?: number;
  sectionNumber: number;
  groupId: string;
  groupOrder: number;
  groupTitle: string;
  type: string;
  prompt: string;
  promptId?: string;
  instruction?: string;
  wordLimit?: string;
  wordLimitId?: string;
  options?: Array<string | { key?: string; id?: string; text?: string; labelEn?: string; labelId?: string; label?: string }>;
  attributionSpeakers?: string[];
  correctAnswer: string;
  acceptedAnswers: string[];
  audioTimestampSeconds?: number;
  targetAccent?: string;
  distractorAnalysis?: {
    trapType?: string;
    deceptiveTrapToken?: string;
    linguisticPivotMarker?: string;
    correctExplanation?: string;
    explanationId?: string;
  };
}

export interface ListeningBankPackage {
  id: string;
  title: string;
  description: string;
  levelCode: string;
  totalDurationSeconds: number;
  totalQuestions: number;
  sections: Array<{
    sectionNumber: number;
    title: string;
    contextDescription: string;
    audioUrl: string;
    durationSeconds: number;
    speakers: Array<{ speakerId: string; name: string; accent: string; gender?: string; role?: string }>;
    spatialMapConfig?: Record<string, unknown>;
    voiceAttributionItems?: number[];
    uninterruptedLecture?: boolean;
    noteCompletionRange?: [number, number];
    audioScript: ListeningScriptLine[];
    questions: ListeningBankQuestion[];
  }>;
}

export const LISTENING_MOCK_PACKAGES: ListeningBankPackage[] = [
  {
    "id": "pkg_listening_01",
    "title": "Cambridge Standard Listening Battery A",
    "description": "Authentic 4-Section IELTS Listening Set A (Lakeview Eco-Lodge, Riverside Arts Complex, Hydrogen Storage Colloquium, Cetacean Bioacoustics). Full inline multi-speaker Web Speech scripts.",
    "levelCode": "ielts_academic",
    "totalDurationSeconds": 1920,
    "totalQuestions": 40,
    "sections": [
      {
        "sectionNumber": 1,
        "title": "Section 1: Lakeview Eco-Lodge Reservation",
        "contextDescription": "Telephone conversation between lodge receptionist Clara (British RP) and customer David Heathcote (Australian) arranging a group booking.",
        "audioUrl": "",
        "durationSeconds": 390,
        "speakers": [
          {
            "speakerId": "spk_a_clara",
            "name": "Clara (Receptionist)",
            "accent": "british_rp",
            "gender": "female",
            "role": "receptionist"
          },
          {
            "speakerId": "spk_a_david",
            "name": "David Heathcote",
            "accent": "australian",
            "gender": "male",
            "role": "customer"
          }
        ],
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 1. You will hear a telephone conversation between a lodge receptionist and a customer making an accommodation booking. First, you have some time to look at questions 1 to 5.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Good morning and thank you for calling Lakeview Eco-Lodge. My name is Clara. How can I assist you with your booking today?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "G'day Clara! I'm calling to arrange a holiday booking for our group excursion. My name is David Heathcote.",
            "lang": "en-AU",
            "accent": "australian"
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Certainly, Mr. Heathcote. Could you spell your surname for the register, please? Is that Heathcote with a double T?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "No, just one T in the middle: that is H - E - A - T - H - C - O - T - E.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 1
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Thank you, David. And what date in October will your party be arriving?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "Well, we initially looked at leaving on the 12th of October, but actually our domestic flight lands on the 14th, so please make our arrival the fourteenth of October.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 2
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Understood, 14th of October. Which accommodation tier would you like to reserve for your party?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "We really loved the sound of the Lakeside Villa with the mountain terrace.",
            "lang": "en-AU",
            "accent": "australian"
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Ah, unfortunately the Lakeside Villa is completely booked for those dates. But our Riverside Cabin has just become available, right along the water.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 3
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "The Riverside Cabin sounds wonderful, we will take that. Put us down for the Riverside Cabin.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 3
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Wonderful. And how many guests will be in your group?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "We originally planned for six people, but two of our colleagues had to drop out due to urgent work commitments, leaving just the four of us.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 4
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Right, so four guests in total. Now, are there any dietary requirements for your breakfast hampers?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "My partner is gluten-free, but she is not coming with us on this trip; the rest of us strictly require vegetarian catering.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 5
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Before you hear the rest of the conversation, you have some time to look at questions 6 to 10.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Now David, could you provide the vehicle license plate registration you will be driving up in?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "Yes, the vehicle registration is WA72 KLU. That's Whiskey Alpha 72, Kilo Lima Uniform. Make sure that's a U at the end, not a V.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 6
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Recorded, WA72 KLU. And which outdoor excursion activity would your group like to sign up for?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "We considered the mountain cycling tour, but we ruled that out in favour of the guided kayaking adventure on the upper lake.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 7
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Guided kayaking is excellent. Do you require any equipment hire from our shed?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "We brought our own trekking poles, but we urgently need to hire waterproof boots for all four of us.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 8
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Waterproof boots, got it. The full booking balance is 250 pounds, but to confirm the dates today we only ask for an advance deposit of exactly half, which is 125 pounds.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 9
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "That suits me fine, I will pay the 125 pounds deposit now.",
            "lang": "en-AU",
            "accent": "australian",
            "questionRef": 9
          },
          {
            "speaker": "Clara",
            "role": "Receptionist",
            "text": "Brilliant. Your confirmation booking code is ECH-9042. That is Echo Charlie Hotel 9042, not 9040.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 10
          },
          {
            "speaker": "David Heathcote",
            "role": "Customer",
            "text": "ECH-9042, noted. Thanks very much Clara!",
            "lang": "en-AU",
            "accent": "australian"
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of Section 1. You now have half a minute to check your answers.",
            "lang": "en-GB",
            "accent": "british_rp"
          }
        ],
        "questions": [
          {
            "id": "lsn_a_q01",
            "questionNumber": 1,
            "sectionNumber": 1,
            "groupId": "s1_setA_q1_5",
            "groupOrder": 1,
            "groupTitle": "Lakeview Eco-Lodge: Reservation Details",
            "type": "form_completion",
            "prompt": "Customer Surname:",
            "promptId": "Nama Keluarga Tamu:",
            "wordLimit": "ONE WORD AND/OR A NUMBER",
            "wordLimitId": "MAKSIMAL SATU KATA DAN/ATAU ANGKA",
            "correctAnswer": "HEATHCOTE",
            "acceptedAnswers": [
              "HEATHCOTE"
            ],
            "audioTimestampSeconds": 62,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Spelled with double T initially, but corrected to single T: H-E-A-T-H-C-O-T-E",
              "correctExplanation": "Spelling correction trap tests listening to the end of the letter sequence without rushing.",
              "explanationId": "Jebakan ralat ejaan menguji ketelitian mendengar urutan huruf hingga akhir tanpa terburu-buru."
            }
          },
          {
            "id": "lsn_a_q02",
            "questionNumber": 2,
            "sectionNumber": 1,
            "groupId": "s1_setA_q1_5",
            "groupOrder": 2,
            "groupTitle": "Lakeview Eco-Lodge: Reservation Details",
            "type": "form_completion",
            "prompt": "Date of Arrival in October:",
            "promptId": "Tanggal Kedatangan di Bulan Oktober:",
            "wordLimit": "ONE WORD AND/OR A NUMBER",
            "wordLimitId": "MAKSIMAL SATU KATA DAN/ATAU ANGKA",
            "correctAnswer": "14th",
            "acceptedAnswers": [
              "14th",
              "14",
              "14th October",
              "October 14"
            ],
            "audioTimestampSeconds": 94,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Speaker mentioned departure on the 12th, but corrected arrival flight lands on the 14th.",
              "correctExplanation": "Date shift pivot overrules initial departure discussion.",
              "explanationId": "Peralihan tanggal kedatangan menggantikan jadwal keberangkatan awal."
            }
          },
          {
            "id": "lsn_a_q03",
            "questionNumber": 3,
            "sectionNumber": 1,
            "groupId": "s1_setA_q1_5",
            "groupOrder": 3,
            "groupTitle": "Lakeview Eco-Lodge: Reservation Details",
            "type": "form_completion",
            "prompt": "Booked Accommodation Tier:",
            "promptId": "Tipe Akomodasi yang Dipesan:",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "wordLimitId": "MAKSIMAL DUA KATA",
            "correctAnswer": "Riverside Cabin",
            "acceptedAnswers": [
              "Riverside Cabin",
              "riverside cabin",
              "Cabin"
            ],
            "audioTimestampSeconds": 125,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Lakeside Villa was fully booked; receptionist offered Riverside Cabin instead.",
              "correctExplanation": "Unavailability distractor forces fallback to the alternative tier.",
              "explanationId": "Jebakan kamar tidak tersedia mengarahkan jawaban ke opsi alternatif yang disetujui."
            }
          },
          {
            "id": "lsn_a_q04",
            "questionNumber": 4,
            "sectionNumber": 1,
            "groupId": "s1_setA_q1_5",
            "groupOrder": 4,
            "groupTitle": "Lakeview Eco-Lodge: Reservation Details",
            "type": "form_completion",
            "prompt": "Total Number of Confirmed Guests:",
            "promptId": "Jumlah Total Tamu yang Dikonfirmasi:",
            "wordLimit": "ONE NUMBER ONLY",
            "wordLimitId": "HANYA SATU ANGKA",
            "correctAnswer": "4",
            "acceptedAnswers": [
              "4",
              "four",
              "4 guests"
            ],
            "audioTimestampSeconds": 156,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Started with 6 guests, but 2 dropped out due to work commitments.",
              "correctExplanation": "Subtraction arithmetic pivot alters final group count.",
              "explanationId": "Operasi pengurangan lisan mengubah jumlah akhir rombongan."
            }
          },
          {
            "id": "lsn_a_q05",
            "questionNumber": 5,
            "sectionNumber": 1,
            "groupId": "s1_setA_q1_5",
            "groupOrder": 5,
            "groupTitle": "Lakeview Eco-Lodge: Reservation Details",
            "type": "form_completion",
            "prompt": "Group Dietary Requirement:",
            "promptId": "Kebutuhan Menu Khusus Rombongan:",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "vegetarian",
            "acceptedAnswers": [
              "vegetarian",
              "Vegetarian"
            ],
            "audioTimestampSeconds": 188,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Caller mentioned non-attending partner is gluten-free, but actual group strictly requires vegetarian.",
              "correctExplanation": "Third-party distractor: non-attendee dietary need must be disregarded.",
              "explanationId": "Jebakan pihak ketiga: kebutuhan orang yang tidak jadi ikut harus diabaikan."
            }
          },
          {
            "id": "lsn_a_q06",
            "questionNumber": 6,
            "sectionNumber": 1,
            "groupId": "s1_setA_q6_10",
            "groupOrder": 1,
            "groupTitle": "Lakeview Eco-Lodge: Activities & Payment",
            "type": "form_completion",
            "prompt": "Vehicle License Plate Registration:",
            "promptId": "Nomor Registrasi Plat Kendaraan:",
            "wordLimit": "ONE WORD AND/OR A NUMBER",
            "wordLimitId": "MAKSIMAL SATU KATA DAN/ATAU ANGKA",
            "correctAnswer": "WA72 KLU",
            "acceptedAnswers": [
              "WA72 KLU",
              "WA72KLU"
            ],
            "audioTimestampSeconds": 252,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Speaker clarified ending character is \"U\" rather than \"V\".",
              "correctExplanation": "Phonetic alphabet clarity test under Australian vocal cadence.",
              "explanationId": "Uji kejelasan alfabet fonetik dalam pelafalan aksen Australia."
            }
          },
          {
            "id": "lsn_a_q07",
            "questionNumber": 7,
            "sectionNumber": 1,
            "groupId": "s1_setA_q6_10",
            "groupOrder": 2,
            "groupTitle": "Lakeview Eco-Lodge: Activities & Payment",
            "type": "form_completion",
            "prompt": "Selected Excursion Activity:",
            "promptId": "Pilihan Aktivitas Tur Luar Ruangan:",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "wordLimitId": "MAKSIMAL DUA KATA",
            "correctAnswer": "guided kayaking",
            "acceptedAnswers": [
              "guided kayaking",
              "kayaking",
              "Guided Kayaking"
            ],
            "audioTimestampSeconds": 285,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Ruled out mountain cycling in favor of guided kayaking.",
              "correctExplanation": "Rejection phrase (\"ruled out... in favour of\") determines valid selection.",
              "explanationId": "Frasa penolakan menandai aktivitas yang disepakati."
            }
          },
          {
            "id": "lsn_a_q08",
            "questionNumber": 8,
            "sectionNumber": 1,
            "groupId": "s1_setA_q6_10",
            "groupOrder": 3,
            "groupTitle": "Lakeview Eco-Lodge: Activities & Payment",
            "type": "form_completion",
            "prompt": "Equipment Required for Rental:",
            "promptId": "Perlengkapan yang Perlu Disewa:",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "wordLimitId": "MAKSIMAL DUA KATA",
            "correctAnswer": "waterproof boots",
            "acceptedAnswers": [
              "waterproof boots",
              "boots",
              "Waterproof Boots"
            ],
            "audioTimestampSeconds": 312,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "They already own trekking poles, so they only hire waterproof boots.",
              "correctExplanation": "Distinguishes owned gear from gear requiring paid rental.",
              "explanationId": "Membedakan barang milik pribadi dengan barang yang perlu disewa."
            }
          },
          {
            "id": "lsn_a_q09",
            "questionNumber": 9,
            "sectionNumber": 1,
            "groupId": "s1_setA_q6_10",
            "groupOrder": 4,
            "groupTitle": "Lakeview Eco-Lodge: Activities & Payment",
            "type": "form_completion",
            "prompt": "Advance Deposit Amount (£):",
            "promptId": "Jumlah Uang Muka yang Wajib Dibayar (£):",
            "wordLimit": "ONE NUMBER ONLY",
            "wordLimitId": "HANYA SATU ANGKA",
            "correctAnswer": "125",
            "acceptedAnswers": [
              "125",
              "£125",
              "125 pounds"
            ],
            "audioTimestampSeconds": 340,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Full balance is £250, but deposit is exactly half that (£125).",
              "correctExplanation": "Total balance vs deposit arithmetic distractor.",
              "explanationId": "Jebakan total saldo penuh versus uang muka setengah harga."
            }
          },
          {
            "id": "lsn_a_q10",
            "questionNumber": 10,
            "sectionNumber": 1,
            "groupId": "s1_setA_q6_10",
            "groupOrder": 5,
            "groupTitle": "Lakeview Eco-Lodge: Activities & Payment",
            "type": "form_completion",
            "prompt": "Booking Confirmation Reference Code:",
            "promptId": "Kode Referensi Konfirmasi Pemesanan:",
            "wordLimit": "ONE WORD AND/OR A NUMBER",
            "wordLimitId": "MAKSIMAL SATU KATA DAN/ATAU ANGKA",
            "correctAnswer": "ECH-9042",
            "acceptedAnswers": [
              "ECH-9042",
              "ECH9042"
            ],
            "audioTimestampSeconds": 368,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Receptionist corrected final digits from 9040 to 9042.",
              "correctExplanation": "Terminal numeric digit correction trap.",
              "explanationId": "Jebakan ralat digit angka terakhir pada kode alfanumerik."
            }
          }
        ]
      },
      {
        "sectionNumber": 2,
        "title": "Section 2: Riverside Community Arts Complex Orientation",
        "contextDescription": "Guided orientation monologue by Operations Director Fiona MacLeod (Scottish) covering map layout and visitor policies.",
        "audioUrl": "",
        "durationSeconds": 410,
        "speakers": [
          {
            "speakerId": "spk_a_fiona",
            "name": "Fiona MacLeod (Director)",
            "accent": "scottish",
            "gender": "female",
            "role": "director"
          }
        ],
        "spatialMapConfig": {
          "mapImageUri": "/assets/ielts/maps/riverside_arts_complex.svg",
          "viewBox": "0 0 1000 750",
          "hotspots": [
            {
              "letter": "A",
              "label": "West Lawn",
              "x": 180,
              "y": 220,
              "radius": 45
            },
            {
              "letter": "B",
              "label": "Ceramics Workshop",
              "x": 340,
              "y": 510,
              "radius": 45
            },
            {
              "letter": "C",
              "label": "River Promenade",
              "x": 520,
              "y": 160,
              "radius": 45
            },
            {
              "letter": "D",
              "label": "Main Amphitheater",
              "x": 670,
              "y": 380,
              "radius": 45
            },
            {
              "letter": "E",
              "label": "East Wing Pavilion",
              "x": 820,
              "y": 290,
              "radius": 45
            },
            {
              "letter": "F",
              "label": "Central Lower Atrium",
              "x": 410,
              "y": 680,
              "radius": 45
            },
            {
              "letter": "G",
              "label": "Emergency Assembly Lawn",
              "x": 890,
              "y": 600,
              "radius": 45
            }
          ]
        },
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 2. You will hear Fiona MacLeod, Operations Director of Riverside Heritage Park, giving an orientation tour of the Riverside Community Arts Complex. First, look at questions 11 to 15.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Good morning, everyone, and a warm Scottish welcome to the Riverside Community Arts Complex. Please take a look at the architectural layout plan on your screens.",
            "lang": "en-GB",
            "accent": "scottish"
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "As you can see, the River Waterway flows right along the northern boundary of the grounds. We are standing right here at the Main Entrance on the south side.",
            "lang": "en-GB",
            "accent": "scottish"
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Directly through the entrance doors is Location F, the Central Lower Atrium, which acts as the main hub connecting all our facilities.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 11
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "If you look to your immediate left down the west corridor, tucked directly behind the West Gallery, is Location B, our famous Ceramics Workshop.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 12
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "If you head out through the double doors at the northwest corner of the building, you will step out onto Location A, the West Lawn, ideal for relaxation.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 13
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Now, heading diagonally across the atrium towards the northeast side, opposite the courtyard gate, is Location D, our Main Amphitheater, where live outdoor theatre performances are held.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 14
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Directly behind the amphitheater to the north, right along the water's edge, is Location C, the River Promenade, featuring scenic riverside walking paths.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 15
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Finally, over in the southeast wing of the complex is Location E, the East Wing Pavilion, used for visiting fine art exhibitions.",
            "lang": "en-GB",
            "accent": "scottish"
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Now listen and answer questions 16 to 20.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Regarding membership fees, many visitors inquire about concessions. Please note that the discounted membership rate does not apply to people over sixty, but is strictly reserved for full-time students and those aged sixty-five and over.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 16
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "For our weekend pottery workshops, advance online registration must be completed no later than forty-eight hours prior to the session.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 17
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "In case of fire alarms, all visitors must assemble immediately on the North Courtyard lawn.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 18
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Lockers are available free of charge in the basement cloakroom for all registered visitors.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 19
          },
          {
            "speaker": "Fiona MacLeod",
            "role": "Director",
            "text": "Volunteers who commit more than ten hours per month receive complimentary passes to all premier concerts.",
            "lang": "en-GB",
            "accent": "scottish",
            "questionRef": 20
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of Section 2.",
            "lang": "en-GB",
            "accent": "british_rp"
          }
        ],
        "questions": [
          {
            "id": "lsn_a_q11",
            "questionNumber": 11,
            "sectionNumber": 2,
            "groupId": "s2_setA_q11_15",
            "groupOrder": 1,
            "groupTitle": "Riverside Arts Complex: Map Orientation",
            "type": "map_labelling",
            "prompt": "Main Open-Air Amphitheater (Location Pin):",
            "promptId": "Amfiteater Terbuka Utama (Pin Lokasi):",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "D",
            "acceptedAnswers": [
              "D"
            ],
            "audioTimestampSeconds": 420,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Speaker positioned it north of the central fountain, past the courtyard lawn.",
              "correctExplanation": "Cardinal orientation (North/South) and landmark sequencing.",
              "explanationId": "Navigasi arah mata angin utara dan urutan letak bangunan."
            }
          },
          {
            "id": "lsn_a_q12",
            "questionNumber": 12,
            "sectionNumber": 2,
            "groupId": "s2_setA_q11_15",
            "groupOrder": 2,
            "groupTitle": "Riverside Arts Complex: Map Orientation",
            "type": "map_labelling",
            "prompt": "Ceramics & Pottery Workshop (Location Pin):",
            "promptId": "Bengkel Keramik & Tembikar (Pin Lokasi):",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B"
            ],
            "audioTimestampSeconds": 450,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Tucked behind the West Gallery, accessible via the narrow brick breezeway.",
              "correctExplanation": "Left-hand spatial tracking under Scottish accent cadence.",
              "explanationId": "Pelacakan spasial lorong barat dengan intonasi aksen Skotlandia."
            }
          },
          {
            "id": "lsn_a_q13",
            "questionNumber": 13,
            "sectionNumber": 2,
            "groupId": "s2_setA_q11_15",
            "groupOrder": 3,
            "groupTitle": "Riverside Arts Complex: Map Orientation",
            "type": "map_labelling",
            "prompt": "Riverside Sculpture Garden (Location Pin):",
            "promptId": "Taman Patung Tepi Sungai (Pin Lokasi):",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "C",
            "acceptedAnswers": [
              "C"
            ],
            "audioTimestampSeconds": 485,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Bordering the northern water promenade, adjacent to the footbridge.",
              "correctExplanation": "Water boundary landmark proximity tracking.",
              "explanationId": "Penanda geografis tepi batas sungai di utara denah."
            }
          },
          {
            "id": "lsn_a_q14",
            "questionNumber": 14,
            "sectionNumber": 2,
            "groupId": "s2_setA_q11_15",
            "groupOrder": 4,
            "groupTitle": "Riverside Arts Complex: Map Orientation",
            "type": "map_labelling",
            "prompt": "Printmaking & Lithography Studio (Location Pin):",
            "promptId": "Studio Seni Cetak & Litografi (Pin Lokasi):",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "E",
            "acceptedAnswers": [
              "E"
            ],
            "audioTimestampSeconds": 515,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Situated in the East Wing pavilion, directly opposite the car park exit.",
              "correctExplanation": "East-wing spatial landmark matching.",
              "explanationId": "Pencocokan arah sayap timur terhadap pintu keluar."
            }
          },
          {
            "id": "lsn_a_q15",
            "questionNumber": 15,
            "sectionNumber": 2,
            "groupId": "s2_setA_q11_15",
            "groupOrder": 5,
            "groupTitle": "Riverside Arts Complex: Map Orientation",
            "type": "map_labelling",
            "prompt": "Audio-Visual Sound Archive (Location Pin):",
            "promptId": "Arsip Suara & Audio-Visual (Pin Lokasi):",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "F",
            "acceptedAnswers": [
              "F"
            ],
            "audioTimestampSeconds": 545,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Lower basement corridor beneath the central atrium.",
              "correctExplanation": "Elevation/subterranean spatial orientation in two-dimensional maps.",
              "explanationId": "Orientasi lantai bawah tanah pada peta tata ruang 2 dimensi."
            }
          },
          {
            "id": "lsn_a_q16",
            "questionNumber": 16,
            "sectionNumber": 2,
            "groupId": "s2_setA_q16_20",
            "groupOrder": 1,
            "groupTitle": "Riverside Arts Complex: Visitor Policies",
            "type": "multiple_choice",
            "prompt": "Who is eligible for the annual community concession membership discount?",
            "promptId": "Siapa yang berhak menerima potongan harga keanggotaan tahunan komunitas?",
            "options": [
              {
                "key": "A",
                "labelEn": "All local residents residing within 5 miles",
                "labelId": "Seluruh warga lokal yang tinggal dalam radius 5 mil",
                "text": "All local residents residing within 5 miles"
              },
              {
                "key": "B",
                "labelEn": "Full-time students and senior citizens over 65",
                "labelId": "Mahasiswa aktif dan lansia berusia di atas 65 tahun",
                "text": "Full-time students and senior citizens over 65"
              },
              {
                "key": "C",
                "labelEn": "Anyone holding a municipal library card",
                "labelId": "Semua pemegang kartu perpustakaan kota",
                "text": "Anyone holding a municipal library card"
              }
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B"
            ],
            "audioTimestampSeconds": 580,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Mentioned seniors over 60, but corrected that the concession threshold is strictly 65.",
              "correctExplanation": "Age threshold distractor (60 vs 65) combined with student qualification.",
              "explanationId": "Jebakan batas usia diskon (60 vs 65 tahun) untuk pelajar dan lansia."
            }
          },
          {
            "id": "lsn_a_q17",
            "questionNumber": 17,
            "sectionNumber": 2,
            "groupId": "s2_setA_q16_20",
            "groupOrder": 2,
            "groupTitle": "Riverside Arts Complex: Visitor Policies",
            "type": "multiple_choice",
            "prompt": "What are the complex opening hours during public holidays?",
            "promptId": "Berapa jam operasional kompleks seni selama hari libur nasional?",
            "options": [
              {
                "key": "A",
                "labelEn": "Closed entirely for scheduled maintenance",
                "labelId": "Tutup sepenuhnya untuk pemeliharaan rutin",
                "text": "Closed entirely for scheduled maintenance"
              },
              {
                "key": "B",
                "labelEn": "08:00 to 22:00 (Standard weekend hours)",
                "labelId": "08:00 hingga 22:00 (Jam standar akhir pekan)",
                "text": "08:00 to 22:00 (Standard weekend hours)"
              },
              {
                "key": "C",
                "labelEn": "10:00 to 17:00 (Reduced holiday schedule)",
                "labelId": "10:00 hingga 17:00 (Jadwal khusus libur nasional)",
                "text": "10:00 to 17:00 (Reduced holiday schedule)"
              }
            ],
            "correctAnswer": "C",
            "acceptedAnswers": [
              "C"
            ],
            "audioTimestampSeconds": 615,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Option B is standard hours; public holidays adopt reduced 10am to 5pm hours.",
              "correctExplanation": "Standard vs holiday timetable distractor.",
              "explanationId": "Membedakan jam operasional hari kerja biasa dengan hari libur resmi."
            }
          },
          {
            "id": "lsn_a_q18",
            "questionNumber": 18,
            "sectionNumber": 2,
            "groupId": "s2_setA_q16_20",
            "groupOrder": 3,
            "groupTitle": "Riverside Arts Complex: Visitor Policies",
            "type": "multiple_choice",
            "prompt": "What is the parking validation policy for gallery visitors?",
            "promptId": "Bagaimana ketentuan validasi tiket parkir bagi pengunjung galeri?",
            "options": [
              {
                "key": "A",
                "labelEn": "Free for the first two hours upon ticket stamp",
                "labelId": "Gratis 2 jam pertama dengan stempel tiket galeri",
                "text": "Free for the first two hours upon ticket stamp"
              },
              {
                "key": "B",
                "labelEn": "Fixed flat rate of £5 for all-day parking",
                "labelId": "Tarif tetap £5 untuk parkir seharian penuh",
                "text": "Fixed flat rate of £5 for all-day parking"
              },
              {
                "key": "C",
                "labelEn": "Reserved strictly for staff and exhibiting artists",
                "labelId": "Khusus staf dan seniman pameran saja",
                "text": "Reserved strictly for staff and exhibiting artists"
              }
            ],
            "correctAnswer": "A",
            "acceptedAnswers": [
              "A"
            ],
            "audioTimestampSeconds": 650,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Mentioned flat rate for overnight parking, but daytime visitors receive 2 hours free validation.",
              "correctExplanation": "Conditional pricing rules and validation requirements.",
              "explanationId": "Aturan validasi diskon parkir harian vs tarif menginap."
            }
          },
          {
            "id": "lsn_a_q19",
            "questionNumber": 19,
            "sectionNumber": 2,
            "groupId": "s2_setA_q16_20",
            "groupOrder": 4,
            "groupTitle": "Riverside Arts Complex: Visitor Policies",
            "type": "multiple_choice",
            "prompt": "What is the official rule regarding photography inside the exhibition halls?",
            "promptId": "Apa aturan resmi mengenai pengambilan foto di dalam ruang pameran?",
            "options": [
              {
                "key": "A",
                "labelEn": "Photography is strictly prohibited under copyright law",
                "labelId": "Dilarang keras memotret demi hak cipta karya",
                "text": "Photography is strictly prohibited under copyright law"
              },
              {
                "key": "B",
                "labelEn": "Permitted without flash or tripods for personal study",
                "labelId": "Diizinkan tanpa lampu kilat (flash) atau tripod untuk studi pribadi",
                "text": "Permitted without flash or tripods for personal study"
              },
              {
                "key": "C",
                "labelEn": "Requires advance written consent from the curator",
                "labelId": "Memerlukan izin tertulis dari kurator",
                "text": "Requires advance written consent from the curator"
              }
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B"
            ],
            "audioTimestampSeconds": 685,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Special exhibits prohibit photography, but general collection permits non-flash photography.",
              "correctExplanation": "General policy versus temporary exhibit exceptions.",
              "explanationId": "Menangkap aturan umum galeri dibandingkan pengecualian ruang khusus."
            }
          },
          {
            "id": "lsn_a_q20",
            "questionNumber": 20,
            "sectionNumber": 2,
            "groupId": "s2_setA_q16_20",
            "groupOrder": 5,
            "groupTitle": "Riverside Arts Complex: Visitor Policies",
            "type": "multiple_choice",
            "prompt": "Who operates the catering service at the Riverside Café?",
            "promptId": "Siapa yang mengelola layanan makanan dan minuman di Riverside Café?",
            "options": [
              {
                "key": "A",
                "labelEn": "A local independent organic farm cooperative",
                "labelId": "Koperasi pertanian organik independen setempat",
                "text": "A local independent organic farm cooperative"
              },
              {
                "key": "B",
                "labelEn": "An international franchise contract caterer",
                "labelId": "Jaringan katering waralaba multinasional",
                "text": "An international franchise contract caterer"
              },
              {
                "key": "C",
                "labelEn": "Voluntary student intern culinary apprentices",
                "labelId": "Mahasiswa magang jurusan tata boga",
                "text": "Voluntary student intern culinary apprentices"
              }
            ],
            "correctAnswer": "A",
            "acceptedAnswers": [
              "A"
            ],
            "audioTimestampSeconds": 715,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Previously considered a national chain, but awarded contract to local organic cooperative.",
              "correctExplanation": "Past consideration versus final awarded decision.",
              "explanationId": "Membedakan wacana awal dengan keputusan kontrak akhir pembicara."
            }
          }
        ]
      },
      {
        "sectionNumber": 3,
        "title": "Section 3: Subterranean Hydrogen Storage Colloquium",
        "contextDescription": "Academic tutorial between tutor Dr. Henderson (British RP) and postgraduate students Marcus (British RP) and Chloe (General American).",
        "audioUrl": "",
        "durationSeconds": 440,
        "speakers": [
          {
            "speakerId": "spk_a_henderson",
            "name": "Dr. Henderson",
            "accent": "british_rp",
            "gender": "male",
            "role": "tutor"
          },
          {
            "speakerId": "spk_a_marcus",
            "name": "Marcus",
            "accent": "british_rp",
            "gender": "male",
            "role": "student"
          },
          {
            "speakerId": "spk_a_chloe",
            "name": "Chloe",
            "accent": "general_american",
            "gender": "female",
            "role": "student"
          }
        ],
        "voiceAttributionItems": [
          21,
          22,
          23,
          24,
          25
        ],
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 3. You will hear an academic tutorial between a university tutor, Dr. Henderson, and two postgraduate engineering students, Marcus and Chloe. First, look at questions 21 to 25.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Dr. Henderson",
            "role": "Tutor",
            "text": "Good afternoon, Marcus, Chloe. Let us review your joint thesis on subterranean hydrogen gas storage.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Chloe",
            "role": "Student",
            "text": "Thanks Dr. Henderson. When examining geological formations, I originally had strong doubts about salt cavern porosity.",
            "lang": "en-US",
            "accent": "general_american"
          },
          {
            "speaker": "Marcus",
            "role": "Student",
            "text": "Yes, but I collected empirical permeability data demonstrating that bedded halite salt formations maintain zero gas leakage.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 21
          },
          {
            "speaker": "Dr. Henderson",
            "role": "Tutor",
            "text": "Excellent work Marcus. And who conducted the hydrodynamic computational modeling?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Chloe",
            "role": "Student",
            "text": "I took charge of simulating the pressure cyclic loading using finite element algorithms.",
            "lang": "en-US",
            "accent": "general_american",
            "questionRef": 22
          },
          {
            "speaker": "Marcus",
            "role": "Student",
            "text": "And regarding safety contingency protocols, Chloe and I co-authored the emergency depressurization chapter together.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 23
          },
          {
            "speaker": "Dr. Henderson",
            "role": "Tutor",
            "text": "I was initially very hesitant about taking core drill samples from depleted North Sea gas fields, but Chloe convinced the university safety committee.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 24
          },
          {
            "speaker": "Marcus",
            "role": "Student",
            "text": "I then compiled the final seismic risk assessment based on European geological surveys.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 25
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Now listen and answer questions 26 to 30.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Dr. Henderson",
            "role": "Tutor",
            "text": "What do you consider the primary obstacle to commercial scaling?",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Chloe",
            "role": "Student",
            "text": "In our analysis, the most prohibitive factor is the capital expenditure of cushion gas.",
            "lang": "en-US",
            "accent": "general_american",
            "questionRef": 26
          },
          {
            "speaker": "Marcus",
            "role": "Student",
            "text": "We recommend utilizing inert nitrogen as an alternative cushion gas to reduce costs by thirty percent.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 27
          },
          {
            "speaker": "Chloe",
            "role": "Student",
            "text": "Our field testing indicates injection efficiency peaks at fifty bars of pressure.",
            "lang": "en-US",
            "accent": "general_american",
            "questionRef": 28
          },
          {
            "speaker": "Marcus",
            "role": "Student",
            "text": "Microbial consumption of hydrogen by methanogenic archaea remains an area requiring biosensor monitoring.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 29
          },
          {
            "speaker": "Dr. Henderson",
            "role": "Tutor",
            "text": "Very thorough analysis. Submit your final revisions by Friday afternoon.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 30
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of Section 3.",
            "lang": "en-GB",
            "accent": "british_rp"
          }
        ],
        "questions": [
          {
            "id": "lsn_a_q21",
            "questionNumber": 21,
            "sectionNumber": 3,
            "groupId": "s3_setA_q21_25",
            "groupOrder": 1,
            "groupTitle": "Hydrogen Storage: Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Investigated rock salt cavern porosity and sealing integrity under pressure:",
            "promptId": "Menganalisis porositas dan kerapatan garam bawah tanah di bawah tekanan:",
            "options": [
              {
                "key": "A",
                "labelEn": "Marcus",
                "labelId": "Marcus",
                "text": "Marcus"
              },
              {
                "key": "B",
                "labelEn": "Chloe",
                "labelId": "Chloe",
                "text": "Chloe"
              },
              {
                "key": "C",
                "labelEn": "Dr. Henderson",
                "labelId": "Dr. Henderson",
                "text": "Dr. Henderson"
              }
            ],
            "attributionSpeakers": [
              "Marcus",
              "Chloe",
              "Dr. Henderson"
            ],
            "correctAnswer": "Marcus",
            "acceptedAnswers": [
              "Marcus"
            ],
            "audioTimestampSeconds": 790,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Chloe originally doubted salt cavern permeability, but Marcus presented laboratory findings.",
              "correctExplanation": "Voice attribution: separating skeptic from data investigator.",
              "explanationId": "Atribusi pembicara: memisahkan pihak yang meragukan dari peneliti data."
            }
          },
          {
            "id": "lsn_a_q22",
            "questionNumber": 22,
            "sectionNumber": 3,
            "groupId": "s3_setA_q21_25",
            "groupOrder": 2,
            "groupTitle": "Hydrogen Storage: Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Advocated using depleted offshore oil and gas fields for seasonal storage:",
            "promptId": "Mengusulkan penggunaan ladang minyak dan gas lepas pantai untuk penyimpanan musiman:",
            "options": [
              {
                "key": "A",
                "labelEn": "Marcus",
                "labelId": "Marcus",
                "text": "Marcus"
              },
              {
                "key": "B",
                "labelEn": "Chloe",
                "labelId": "Chloe",
                "text": "Chloe"
              },
              {
                "key": "C",
                "labelEn": "Dr. Henderson",
                "labelId": "Dr. Henderson",
                "text": "Dr. Henderson"
              }
            ],
            "attributionSpeakers": [
              "Marcus",
              "Chloe",
              "Dr. Henderson"
            ],
            "correctAnswer": "Chloe",
            "acceptedAnswers": [
              "Chloe"
            ],
            "audioTimestampSeconds": 825,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Marcus preferred onshore aquifers, but Chloe defended offshore geological field utilization.",
              "correctExplanation": "Discourse defense attribution between two collaborating peers.",
              "explanationId": "Membedakan argumen mahasiswa pendukung dari pandangan rekan diskusinya."
            }
          },
          {
            "id": "lsn_a_q23",
            "questionNumber": 23,
            "sectionNumber": 3,
            "groupId": "s3_setA_q21_25",
            "groupOrder": 3,
            "groupTitle": "Hydrogen Storage: Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Warned against subsurface microbial methanogenesis and hydrogen loss:",
            "promptId": "Memperingatkan risiko mikroba metanogenesis yang mengonsumsi gas hidrogen:",
            "options": [
              {
                "key": "A",
                "labelEn": "Marcus",
                "labelId": "Marcus",
                "text": "Marcus"
              },
              {
                "key": "B",
                "labelEn": "Chloe",
                "labelId": "Chloe",
                "text": "Chloe"
              },
              {
                "key": "C",
                "labelEn": "Dr. Henderson",
                "labelId": "Dr. Henderson",
                "text": "Dr. Henderson"
              }
            ],
            "attributionSpeakers": [
              "Marcus",
              "Chloe",
              "Dr. Henderson"
            ],
            "correctAnswer": "Dr. Henderson",
            "acceptedAnswers": [
              "Dr. Henderson"
            ],
            "audioTimestampSeconds": 865,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Students focused on physics; tutor raised biochemical bacterial risks.",
              "correctExplanation": "Tutor intervention highlighting geochemical vulnerability.",
              "explanationId": "Identifikasi intervensi dosen pembimbing terhadap risiko geokimia."
            }
          },
          {
            "id": "lsn_a_q24",
            "questionNumber": 24,
            "sectionNumber": 3,
            "groupId": "s3_setA_q21_25",
            "groupOrder": 4,
            "groupTitle": "Hydrogen Storage: Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Convinced the funding committee regarding North Sea drill core sampling:",
            "promptId": "Meyakinkan komite pendanaan terkait pengambilan sampel inti bor Laut Utara:",
            "options": [
              {
                "key": "A",
                "labelEn": "Marcus",
                "labelId": "Marcus",
                "text": "Marcus"
              },
              {
                "key": "B",
                "labelEn": "Chloe",
                "labelId": "Chloe",
                "text": "Chloe"
              },
              {
                "key": "C",
                "labelEn": "Dr. Henderson",
                "labelId": "Dr. Henderson",
                "text": "Dr. Henderson"
              }
            ],
            "attributionSpeakers": [
              "Marcus",
              "Chloe",
              "Dr. Henderson"
            ],
            "correctAnswer": "Chloe",
            "acceptedAnswers": [
              "Chloe"
            ],
            "audioTimestampSeconds": 900,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Dr. Henderson was hesitant about offshore logistics, but Chloe persuaded the committee.",
              "correctExplanation": "Distinguishing senior advisor hesitancy from successful student proposal.",
              "explanationId": "Membedakan keraguan awal pembimbing dari presentasi proposal mahasiswa."
            }
          },
          {
            "id": "lsn_a_q25",
            "questionNumber": 25,
            "sectionNumber": 3,
            "groupId": "s3_setA_q21_25",
            "groupOrder": 5,
            "groupTitle": "Hydrogen Storage: Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Formulated the thermodynamic compression cycle algorithm for injection:",
            "promptId": "Merumuskan algoritma siklus kompresi termodinamika untuk injeksi hidrogen:",
            "options": [
              {
                "key": "A",
                "labelEn": "Marcus",
                "labelId": "Marcus",
                "text": "Marcus"
              },
              {
                "key": "B",
                "labelEn": "Chloe",
                "labelId": "Chloe",
                "text": "Chloe"
              },
              {
                "key": "C",
                "labelEn": "Dr. Henderson",
                "labelId": "Dr. Henderson",
                "text": "Dr. Henderson"
              }
            ],
            "attributionSpeakers": [
              "Marcus",
              "Chloe",
              "Dr. Henderson"
            ],
            "correctAnswer": "Marcus",
            "acceptedAnswers": [
              "Marcus"
            ],
            "audioTimestampSeconds": 935,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Marcus wrote mathematical simulation code based on Dr. Henderson’s formulas.",
              "correctExplanation": "Attribution of computational implementation vs theoretical framework.",
              "explanationId": "Atribusi implementasi kode komputasi versus teori dasar dosen."
            }
          },
          {
            "id": "lsn_a_q26",
            "questionNumber": 26,
            "sectionNumber": 3,
            "groupId": "s3_setA_q26_30",
            "groupOrder": 1,
            "groupTitle": "Hydrogen Storage: Technical Seminar",
            "type": "multiple_choice",
            "prompt": "Why are engineered salt caverns preferred over depleted gas fields for rapid withdrawal?",
            "promptId": "Mengapa gua garam buatan lebih disukai dibanding ladang gas tua untuk penarikan cepat?",
            "options": [
              {
                "key": "A",
                "labelEn": "They possess negligible residual gas contamination risk",
                "labelId": "Risiko kontaminasi sisa gas hidrokarbon sangat minim",
                "text": "They possess negligible residual gas contamination risk"
              },
              {
                "key": "B",
                "labelEn": "Construction costs are less than a tenth of offshore drilling",
                "labelId": "Biaya pembuatan kurang dari sepersepuluh pengeboran laut",
                "text": "Construction costs are less than a tenth of offshore drilling"
              },
              {
                "key": "C",
                "labelEn": "They naturally regenerate internal volume after injection",
                "labelId": "Volume bagian dalamnya pulih secara alami setelah diinjeksi",
                "text": "They naturally regenerate internal volume after injection"
              }
            ],
            "correctAnswer": "A",
            "acceptedAnswers": [
              "A"
            ],
            "audioTimestampSeconds": 975,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Cost was discussed as higher; chemical purity was the key determining factor.",
              "correctExplanation": "Technical parameter differentiation over colloquial cost assumptions.",
              "explanationId": "Kriteria keunggulan teknis kemurnian gas di atas pertimbangan biaya."
            }
          },
          {
            "id": "lsn_a_q27",
            "questionNumber": 27,
            "sectionNumber": 3,
            "groupId": "s3_setA_q26_30",
            "groupOrder": 2,
            "groupTitle": "Hydrogen Storage: Technical Seminar",
            "type": "multiple_choice",
            "prompt": "What primary physical hazard did Chloe identify in sandstone aquifer reservoirs?",
            "promptId": "Bahaya fisik utama apa yang diidentifikasi Chloe pada reservoir akuifer batu pasir?",
            "options": [
              {
                "key": "A",
                "labelEn": "Mineral dissolution leading to catastrophic roof collapse",
                "labelId": "Pelarutan mineral batuan yang memicu keruntuhan kubah",
                "text": "Mineral dissolution leading to catastrophic roof collapse"
              },
              {
                "key": "B",
                "labelEn": "Caprock micro-fracturing under rapid pressure cycles",
                "labelId": "Retakan mikro pada batuan penutup akibat siklus tekanan cepat",
                "text": "Caprock micro-fracturing under rapid pressure cycles"
              },
              {
                "key": "C",
                "labelEn": "Excessive geothermal heat evaporating the cushion gas",
                "labelId": "Panas panas bumi yang menguapkan gas bantalan penahan",
                "text": "Excessive geothermal heat evaporating the cushion gas"
              }
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B"
            ],
            "audioTimestampSeconds": 1015,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Roof collapse occurs in mines, not aquifers; micro-fracturing in caprock is the verified hazard.",
              "correctExplanation": "Geological terminology distinction between caprock fracture and mine collapse.",
              "explanationId": "Pembedaan istilah geologi retakan mikro penutup versus keruntuhan tambang."
            }
          },
          {
            "id": "lsn_a_q28",
            "questionNumber": 28,
            "sectionNumber": 3,
            "groupId": "s3_setA_q26_30",
            "groupOrder": 3,
            "groupTitle": "Hydrogen Storage: Technical Seminar",
            "type": "multiple_choice",
            "prompt": "How will the team conduct laboratory verification of rock core permeability?",
            "promptId": "Bagaimana tim akan melakukan pengujian laboratorium terhadap permeabilitas batuan?",
            "options": [
              {
                "key": "A",
                "labelEn": "Computer-generated finite element fluid simulations only",
                "labelId": "Hanya melalui simulasi fluida elemen hingga komputer",
                "text": "Computer-generated finite element fluid simulations only"
              },
              {
                "key": "B",
                "labelEn": "Full-scale borehole injection at an active commercial test well",
                "labelId": "Injeksi sumur uji komersial aktif berskala penuh",
                "text": "Full-scale borehole injection at an active commercial test well"
              },
              {
                "key": "C",
                "labelEn": "Pressurized triaxial autoclave testing with synthetic brine",
                "labelId": "Pengujian autoklaf triaksial bertekanan dengan larutan garam sintetis",
                "text": "Pressurized triaxial autoclave testing with synthetic brine"
              }
            ],
            "correctAnswer": "C",
            "acceptedAnswers": [
              "C"
            ],
            "audioTimestampSeconds": 1055,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Simulations precede tests; commercial borehole is phase 4. Laboratory autoclave is current step.",
              "correctExplanation": "Methodological stage verification (Phase 1 lab autoclave vs Phase 4 commercial well).",
              "explanationId": "Penentuan metode tahap laboratorium aktual versus rencana uji lapangan."
            }
          },
          {
            "id": "lsn_a_q29",
            "questionNumber": 29,
            "sectionNumber": 3,
            "groupId": "s3_setA_q26_30",
            "groupOrder": 4,
            "groupTitle": "Hydrogen Storage: Technical Seminar",
            "type": "multiple_choice",
            "prompt": "Which public agency granted secondary matched funding for the research project?",
            "promptId": "Lembaga publik mana yang menyetujui hibah dana pendamping untuk riset ini?",
            "options": [
              {
                "key": "A",
                "labelEn": "National Clean Energy Transition Council",
                "labelId": "Dewan Transisi Energi Bersih Nasional",
                "text": "National Clean Energy Transition Council"
              },
              {
                "key": "B",
                "labelEn": "International Petroleum Geologists Association",
                "labelId": "Asosiasi Ahli Geologi Perminyakan Internasional",
                "text": "International Petroleum Geologists Association"
              },
              {
                "key": "C",
                "labelEn": "Municipal Department of Urban Water Utilities",
                "labelId": "Dinas Pengelolaan Air Bersih Perkotaan",
                "text": "Municipal Department of Urban Water Utilities"
              }
            ],
            "correctAnswer": "A",
            "acceptedAnswers": [
              "A"
            ],
            "audioTimestampSeconds": 1095,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Petroleum association provided raw core samples, not the research funding grant.",
              "correctExplanation": "Distinguishing material donor from financial grant agency.",
              "explanationId": "Membedakan penyedia sampel fisik dari lembaga penyandang dana riset."
            }
          },
          {
            "id": "lsn_a_q30",
            "questionNumber": 30,
            "sectionNumber": 3,
            "groupId": "s3_setA_q26_30",
            "groupOrder": 5,
            "groupTitle": "Hydrogen Storage: Technical Seminar",
            "type": "multiple_choice",
            "prompt": "What is the revised deadline for the peer-reviewed conference draft?",
            "promptId": "Kapan batas waktu penyerahan draf artikel seminar internasional yang telah direvisi?",
            "options": [
              {
                "key": "A",
                "labelEn": "Last Friday of October",
                "labelId": "Hari Jumat terakhir bulan Oktober",
                "text": "Last Friday of October"
              },
              {
                "key": "B",
                "labelEn": "First Friday of November",
                "labelId": "Hari Jumat pertama bulan November",
                "text": "First Friday of November"
              },
              {
                "key": "C",
                "labelEn": "Mid-December prior to university recess",
                "labelId": "Pertengahan Desember sebelum libur semester",
                "text": "Mid-December prior to university recess"
              }
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B"
            ],
            "audioTimestampSeconds": 1130,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "October was the initial internal draft; November first Friday is the conference submission deadline.",
              "correctExplanation": "Internal milestone vs official conference deadline distinction.",
              "explanationId": "Membedakan batas waktu draf internal dari batas waktu pengiriman seminar luar."
            }
          }
        ]
      },
      {
        "sectionNumber": 4,
        "title": "Section 4: Cetacean Bioacoustics & Orca Dialects",
        "contextDescription": "University lecture by Prof. Eleanor Vance (British RP) covering echolocation, acoustic masking, and marine protection.",
        "audioUrl": "",
        "durationSeconds": 480,
        "speakers": [
          {
            "speakerId": "spk_a_vance",
            "name": "Prof. Eleanor Vance",
            "accent": "british_rp",
            "gender": "female",
            "role": "professor"
          }
        ],
        "uninterruptedLecture": true,
        "noteCompletionRange": [
          31,
          40
        ],
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 4. You will hear a university academic lecture delivered by Professor Eleanor Vance on cetacean bioacoustics and anthropogenic marine disturbance. First, look at questions 31 to 40.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "Good morning. Todays lecture examines acoustic communication in marine cetaceans, specifically killer whales or Orcinus orca.",
            "lang": "en-GB",
            "accent": "british_rp"
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "Contrary to popular belief, cetaceans possess no vocal cords whatsoever. Instead, high-frequency sound pulses originate within specialized muscular nasal structures termed phonic lips.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 31
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "Furthermore, far from being genetically inherited, the distinct acoustic dialects of different pods rely entirely on cultural transmission across generations.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 32
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "These sonic bursts are focused through the melon, a lipid-dense organ in the forehead that acts as an acoustic lens.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 33
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "Echolocation clicks enable orcas to detect prey at depths where sunlight cannot penetrate.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 34
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "However, expanding maritime shipping lanes generate low-frequency ambient noise, causing what marine biologists call acoustic masking, which impairs their echolocation range.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 35
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "In response, resident pods have been observed raising the volume of their vocalizations, an auditory phenomenon known as the Lombard effect.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 36
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "Naval tactical sonar exercises represent an even graver threat, as extreme sound pressure triggers rapid panic-diving in deep-diving beaked whales.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 37
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "This rapid ascent precipitates fatal decompression sickness, identical to the bends in human scuba divers.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 38
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "To mitigate these hazards, conservationists advocate establishing acoustic marine sanctuaries free from commercial traffic.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 39
          },
          {
            "speaker": "Prof. Eleanor Vance",
            "role": "Professor",
            "text": "Ultimately, preservation of marine biodiversity requires international enforcement of underwater acoustic noise ceilings.",
            "lang": "en-GB",
            "accent": "british_rp",
            "questionRef": 40
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of the listening examination. You now have ten minutes to check all your answers.",
            "lang": "en-GB",
            "accent": "british_rp"
          }
        ],
        "questions": [
          {
            "id": "lsn_a_q31",
            "questionNumber": 31,
            "sectionNumber": 4,
            "groupId": "s4_setA_q31_35",
            "groupOrder": 1,
            "groupTitle": "Cetacean Bioacoustics: Anatomy & Noise",
            "type": "note_completion",
            "prompt": "Anatomical origin of echolocation clicks: phonic",
            "promptId": "Asal anatomis bunyi klik ekolokasi: phonic",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "lips",
            "acceptedAnswers": [
              "lips",
              "Lips"
            ],
            "audioTimestampSeconds": 1215,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Speaker noted whales have no vocal cords; clicks originate in the phonic lips.",
              "correctExplanation": "Negative statement repudiates intuitive anatomy distractor.",
              "explanationId": "Pernyataan negasi membantah praduga biologis pita suara konvensional."
            }
          },
          {
            "id": "lsn_a_q32",
            "questionNumber": 32,
            "sectionNumber": 4,
            "groupId": "s4_setA_q31_35",
            "groupOrder": 2,
            "groupTitle": "Cetacean Bioacoustics: Anatomy & Noise",
            "type": "note_completion",
            "prompt": "Mechanism preserving distinct pod dialects: ________ transmission",
            "promptId": "Mekanisme yang mempertahankan dialek kawanan: transmisi",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "cultural",
            "acceptedAnswers": [
              "cultural",
              "Cultural"
            ],
            "audioTimestampSeconds": 1260,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Dialects are not genetically inherited, but maintained through cultural transmission.",
              "correctExplanation": "Concessive contrast (\"far from genetic...\") confirms cultural learning.",
              "explanationId": "Kontras perbandingan menolak faktor genetik dan menetapkan transmisi budaya."
            }
          },
          {
            "id": "lsn_a_q33",
            "questionNumber": 33,
            "sectionNumber": 4,
            "groupId": "s4_setA_q31_35",
            "groupOrder": 3,
            "groupTitle": "Cetacean Bioacoustics: Anatomy & Noise",
            "type": "note_completion",
            "prompt": "Primary behavioral function of low-frequency sound bursts:",
            "promptId": "Fungsi perilaku utama pancaran suara frekuensi rendah:",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "navigation",
            "acceptedAnswers": [
              "navigation",
              "Navigation"
            ],
            "audioTimestampSeconds": 1300,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "High frequencies are used for prey targeting; low frequencies serve long-distance navigation.",
              "correctExplanation": "High vs low frequency functional distinction.",
              "explanationId": "Membedakan fungsi frekuensi tinggi untuk berburu dari frekuensi rendah untuk navigasi."
            }
          },
          {
            "id": "lsn_a_q34",
            "questionNumber": 34,
            "sectionNumber": 4,
            "groupId": "s4_setA_q31_35",
            "groupOrder": 4,
            "groupTitle": "Cetacean Bioacoustics: Anatomy & Noise",
            "type": "note_completion",
            "prompt": "Acoustic marker identifying specific matrilineal units: group",
            "promptId": "Penanda akustik unik yang mengidentifikasi kawanan induk: group",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "call",
            "acceptedAnswers": [
              "call",
              "Call",
              "calls"
            ],
            "audioTimestampSeconds": 1345,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Matrilineal pods share group calls, distinct from individual whistles.",
              "correctExplanation": "Group call vs individual signature whistle hierarchy.",
              "explanationId": "Hierarki penanda panggilan kelompok versus siulan tanda tangan personal."
            }
          },
          {
            "id": "lsn_a_q35",
            "questionNumber": 35,
            "sectionNumber": 4,
            "groupId": "s4_setA_q31_35",
            "groupOrder": 5,
            "groupTitle": "Cetacean Bioacoustics: Anatomy & Noise",
            "type": "note_completion",
            "prompt": "Commercial shipping interference phenomenon: acoustic",
            "promptId": "Fenomena gangguan suara kapal kargo komersial: acoustic",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "masking",
            "acceptedAnswers": [
              "masking",
              "Masking"
            ],
            "audioTimestampSeconds": 1385,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Colloquially called noise pollution, scientists term this acoustic masking.",
              "correctExplanation": "Scientific terminology priority over informal conversational phrasing.",
              "explanationId": "Keutamaan istilah teknis ilmiah akustik atas frasa bahasa sehari-hari."
            }
          },
          {
            "id": "lsn_a_q36",
            "questionNumber": 36,
            "sectionNumber": 4,
            "groupId": "s4_setA_q36_40",
            "groupOrder": 1,
            "groupTitle": "Cetacean Bioacoustics: Impacts & Policy",
            "type": "note_completion",
            "prompt": "Anthropogenic sound diminishes cooperative hunting",
            "promptId": "Kebisingan manusia menurunkan efisiensi berburu bersama:",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "efficiency",
            "acceptedAnswers": [
              "efficiency",
              "Efficiency"
            ],
            "audioTimestampSeconds": 1425,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Noise does not decrease prey numbers, but drastically drops hunting efficiency.",
              "correctExplanation": "Cause-and-effect parameter precision (prey abundance vs hunting efficiency).",
              "explanationId": "Ketepatan dampak: jumlah mangsa tetap ada namun efisiensi perburuan menurun."
            }
          },
          {
            "id": "lsn_a_q37",
            "questionNumber": 37,
            "sectionNumber": 4,
            "groupId": "s4_setA_q36_40",
            "groupOrder": 2,
            "groupTitle": "Cetacean Bioacoustics: Impacts & Policy",
            "type": "note_completion",
            "prompt": "Tactical naval sonar triggers deep-diving cetaceans to",
            "promptId": "Sonar taktis militer memicu kepanikan paus penyelam dalam hingga:",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "panic",
            "acceptedAnswers": [
              "panic",
              "Panic"
            ],
            "audioTimestampSeconds": 1465,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Sonar does not deafen instantly, but causes animals to panic and surface rapidly.",
              "correctExplanation": "Behavioral reaction trigger identification.",
              "explanationId": "Identifikasi reaksi perilaku psikologis utama mamalia laut."
            }
          },
          {
            "id": "lsn_a_q38",
            "questionNumber": 38,
            "sectionNumber": 4,
            "groupId": "s4_setA_q36_40",
            "groupOrder": 3,
            "groupTitle": "Cetacean Bioacoustics: Impacts & Policy",
            "type": "note_completion",
            "prompt": "Rapid ascents precipitate fatal tissue pathology: ________ sickness",
            "promptId": "Kenaikan mendadak ke permukaan memicu penyakit dekompresi fatal: ________ sickness",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "decompression",
            "acceptedAnswers": [
              "decompression",
              "Decompression"
            ],
            "audioTimestampSeconds": 1505,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Not heart attacks or organ rupture, but severe decompression sickness.",
              "correctExplanation": "Medical pathology terminology precision.",
              "explanationId": "Ketepatan istilah patologi medis gelembung gas dekompresi jaringan."
            }
          },
          {
            "id": "lsn_a_q39",
            "questionNumber": 39,
            "sectionNumber": 4,
            "groupId": "s4_setA_q36_40",
            "groupOrder": 4,
            "groupTitle": "Cetacean Bioacoustics: Impacts & Policy",
            "type": "note_completion",
            "prompt": "Policy recommendation: establish marine acoustic exclusion",
            "promptId": "Rekomendasi kebijakan: penetapan zona eksklusi akustik laut:",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "zones",
            "acceptedAnswers": [
              "zones",
              "Zones",
              "zone"
            ],
            "audioTimestampSeconds": 1545,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Speed limits are insufficient; mandatory geographic exclusion zones are recommended.",
              "correctExplanation": "Regulatory spatial policy recommendation.",
              "explanationId": "Rekomendasi kebijakan spasial zonasi pelindungan satwa."
            }
          },
          {
            "id": "lsn_a_q40",
            "questionNumber": 40,
            "sectionNumber": 4,
            "groupId": "s4_setA_q36_40",
            "groupOrder": 5,
            "groupTitle": "Cetacean Bioacoustics: Impacts & Policy",
            "type": "note_completion",
            "prompt": "Next-generation acoustic tracking technology: autonomous hydrophone",
            "promptId": "Teknologi pemantau akustik masa depan: wahana peluncur hidrofon otonom:",
            "wordLimit": "ONE WORD ONLY",
            "wordLimitId": "HANYA SATU KATA",
            "correctAnswer": "gliders",
            "acceptedAnswers": [
              "gliders",
              "Gliders",
              "glider"
            ],
            "audioTimestampSeconds": 1585,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "listening_distractor",
              "deceptiveTrapToken": "",
              "linguisticPivotMarker": "Fixed buoys lack mobility; autonomous underwater gliders provide continuous tracking.",
              "correctExplanation": "Future technological apparatus noun identification.",
              "explanationId": "Identifikasi kata benda perangkat wahana luncur hidrofon otonom."
            }
          }
        ]
      }
    ]
  },
  {
    "id": "pkg_listening_02",
    "title": "Cambridge Standard Listening Battery B",
    "description": "Authentic 4-Section IELTS Listening Set B (Harbourview Cycle Hire, Kelvin Botanic Glasshouse, Quiet Pavement Tutorial, Silk Road Qanat Engineering). Full inline multi-speaker Web Speech scripts.",
    "levelCode": "ielts_academic",
    "totalDurationSeconds": 1860,
    "totalQuestions": 40,
    "sections": [
      {
        "sectionNumber": 1,
        "title": "Section 1: Harbourview Cycle Hire & Coastal Tour",
        "contextDescription": "Telephone conversation between rental manager Tom (British RP) and visitor Priya Subramanian (Canadian).",
        "audioUrl": "",
        "durationSeconds": 260,
        "speakers": [
          {
            "speakerId": "spk_b_tom",
            "name": "Tom (Manager)",
            "accent": "british_rp",
            "gender": "male",
            "role": "manager"
          },
          {
            "speakerId": "spk_b_priya",
            "name": "Priya Subramanian",
            "accent": "canadian",
            "gender": "female",
            "role": "customer"
          }
        ],
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 1. You will hear a telephone conversation between a coastal bicycle-hire manager and a visitor arranging a weekend group rental. First, you have some time to look at questions 1 to 5.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 0
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Good afternoon, Harbourview Cycle Hire. Tom speaking. How can I help you today?",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 18
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Hi Tom! I'm calling to reserve bikes for a coastal ride next month. My name is Priya Subramanian.",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 26
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Lovely to hear from you, Priya. Could you spell your surname for the booking sheet, please?",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 34
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Sure, it is S - U - B - R - A - M - A - N - I - A - N. Just one N in the middle, not double N.",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 42,
            "questionRef": 1
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Got it, single N. Which date in November would you like to collect the bicycles?",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 52
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "We thought about Friday the 7th, actually no, our train arrives late on Friday, so Saturday the 8th of November works best.",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 60,
            "questionRef": 2
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Saturday the 8th it is. Which cycle package are you interested in?",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 70
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Do you still have the tandem cruisers available?",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 76
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Both tandem cruisers are booked out for a wedding party, but our electric touring bikes are ready and ideal for the headland hills.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 82,
            "questionRef": 3
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Electric touring sounds even better! Let us book those instead.",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 92,
            "questionRef": 3
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Excellent. How many riders will be taking part?",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 98
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Originally eight friends signed up, but three caught a cold this week, so we are down to five riders.",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 105,
            "questionRef": 4
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Five riders noted. And what about frame sizing or special accessories? Do you need a child seat?",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 115
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "My cousin usually needs a child seat, though she is staying in town. We all definitely need rear pannier bags for our picnic gear.",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 124,
            "questionRef": 5
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Before you hear the rest of the conversation, you have some time to look at questions 6 to 10.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 145
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Your equipment locker beside the wharf is accessed by an alphanumeric PIN. Write down B R - 4 1 8. Remember the last digit is eight, not nine.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 165,
            "questionRef": 6
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "BR-418, clear. Which afternoon coastal route do you recommend?",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 176
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Most beginners avoid the steep Quarry Ridge Loop and pick the flat Lighthouse Trail instead.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 184,
            "questionRef": 7
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Lighthouse Trail sounds perfect. Should we bring safety locks?",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 194
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "We supply locks free of charge, though if you want a spare battery charger for the return trip, that is available for a small hire fee.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 202,
            "questionRef": 8
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Yes, let us hire a spare charger just in case. What is the deposit today?",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 214
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "The total weekend hire comes to 180 pounds, and we only take a third upfront, so 60 pounds today.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 222,
            "questionRef": 9
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "Sixty pounds is very reasonable. May I have the booking confirmation number?",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 232
          },
          {
            "speaker": "Tom",
            "role": "Manager",
            "text": "Certainly, it is HVC-7356. Careful, that ends in 56, not 65.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 240,
            "questionRef": 10
          },
          {
            "speaker": "Priya",
            "role": "Customer",
            "text": "HVC-7356. Thank you so much, Tom!",
            "lang": "en-CA",
            "accent": "canadian",
            "timestampSec": 250
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of Section 1.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 260
          }
        ],
        "questions": [
          {
            "id": "lsn_b_q01",
            "questionNumber": 1,
            "sectionNumber": 1,
            "groupId": "s1_setB_q1_5",
            "groupOrder": 1,
            "groupTitle": "Harbourview Cycle Hire: Booking Details",
            "type": "form_completion",
            "prompt": "Surname of lead cyclist:",
            "instruction": "Write ONE WORD ONLY.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "SUBRAMANIAN",
            "acceptedAnswers": [
              "SUBRAMANIAN",
              "Subramanian",
              "subramanian"
            ],
            "audioTimestampSeconds": 42,
            "targetAccent": "canadian",
            "distractorAnalysis": {
              "trapType": "spelling",
              "deceptiveTrapToken": "Subramannian",
              "linguisticPivotMarker": "Just one N in the middle, not double N",
              "correctExplanation": "Clarified single N in the middle of the surname.",
              "explanationId": "Ejaan dikonfirmasi hanya satu huruf N di tengah."
            }
          },
          {
            "id": "lsn_b_q02",
            "questionNumber": 2,
            "sectionNumber": 1,
            "groupId": "s1_setB_q1_5",
            "groupOrder": 2,
            "groupTitle": "Harbourview Cycle Hire: Booking Details",
            "type": "form_completion",
            "prompt": "Confirmed bicycle collection date in November:",
            "instruction": "Write ONE WORD AND/OR A NUMBER.",
            "wordLimit": "ONE WORD AND/OR A NUMBER",
            "correctAnswer": "8th",
            "acceptedAnswers": [
              "8th",
              "8",
              "8th November",
              "November 8",
              "Saturday 8th"
            ],
            "audioTimestampSeconds": 60,
            "targetAccent": "canadian",
            "distractorAnalysis": {
              "trapType": "date_shift",
              "deceptiveTrapToken": "7th",
              "linguisticPivotMarker": "our train arrives late on Friday, so Saturday the 8th of November works best",
              "correctExplanation": "Shifted from Friday 7th to Saturday 8th.",
              "explanationId": "Jadwal bergeser dari Jumat tanggal 7 menjadi Sabtu tanggal 8."
            }
          },
          {
            "id": "lsn_b_q03",
            "questionNumber": 3,
            "sectionNumber": 1,
            "groupId": "s1_setB_q1_5",
            "groupOrder": 3,
            "groupTitle": "Harbourview Cycle Hire: Booking Details",
            "type": "form_completion",
            "prompt": "Selected bicycle rental package:",
            "instruction": "Write NO MORE THAN TWO WORDS.",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "correctAnswer": "electric touring",
            "acceptedAnswers": [
              "electric touring",
              "Electric touring",
              "electric touring bikes"
            ],
            "audioTimestampSeconds": 82,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "tandem cruisers",
              "linguisticPivotMarker": "Both tandem cruisers are booked out... our electric touring bikes are ready",
              "correctExplanation": "Tandems unavailable; selected electric touring.",
              "explanationId": "Tandem sudah penuh sehingga memilih electric touring."
            }
          },
          {
            "id": "lsn_b_q04",
            "questionNumber": 4,
            "sectionNumber": 1,
            "groupId": "s1_setB_q1_5",
            "groupOrder": 4,
            "groupTitle": "Harbourview Cycle Hire: Booking Details",
            "type": "form_completion",
            "prompt": "Final confirmed number of riders:",
            "instruction": "Write ONE NUMBER ONLY.",
            "wordLimit": "ONE NUMBER ONLY",
            "correctAnswer": "5",
            "acceptedAnswers": [
              "5",
              "five",
              "Five"
            ],
            "audioTimestampSeconds": 105,
            "targetAccent": "canadian",
            "distractorAnalysis": {
              "trapType": "subtraction",
              "deceptiveTrapToken": "8",
              "linguisticPivotMarker": "Originally eight friends signed up, but three caught a cold... down to five",
              "correctExplanation": "8 minus 3 equals 5 riders.",
              "explanationId": "8 dikurangi 3 orang yang sakit menjadi 5 peserta."
            }
          },
          {
            "id": "lsn_b_q05",
            "questionNumber": 5,
            "sectionNumber": 1,
            "groupId": "s1_setB_q1_5",
            "groupOrder": 5,
            "groupTitle": "Harbourview Cycle Hire: Booking Details",
            "type": "form_completion",
            "prompt": "Requested accessory for picnic gear:",
            "instruction": "Write NO MORE THAN TWO WORDS.",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "correctAnswer": "pannier bags",
            "acceptedAnswers": [
              "pannier bags",
              "rear pannier bags",
              "Pannier bags"
            ],
            "audioTimestampSeconds": 124,
            "targetAccent": "canadian",
            "distractorAnalysis": {
              "trapType": "negation",
              "deceptiveTrapToken": "child seat",
              "linguisticPivotMarker": "she is staying in town. We all definitely need rear pannier bags",
              "correctExplanation": "Child seat not needed; pannier bags requested.",
              "explanationId": "Kursi anak tidak diperlukan; yang diminta adalah pannier bags."
            }
          },
          {
            "id": "lsn_b_q06",
            "questionNumber": 6,
            "sectionNumber": 1,
            "groupId": "s1_setB_q6_10",
            "groupOrder": 1,
            "groupTitle": "Harbourview Cycle Hire: Logistics & Payment",
            "type": "form_completion",
            "prompt": "Wharf equipment locker access PIN:",
            "instruction": "Write ONE WORD AND/OR A NUMBER.",
            "wordLimit": "ONE WORD AND/OR A NUMBER",
            "correctAnswer": "BR-418",
            "acceptedAnswers": [
              "BR-418",
              "BR418",
              "br-418"
            ],
            "audioTimestampSeconds": 165,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "spelling",
              "deceptiveTrapToken": "BR-419",
              "linguisticPivotMarker": "last digit is eight, not nine",
              "correctExplanation": "Corrected ending digit to 8.",
              "explanationId": "Digit terakhir dikonfirmasi angka 8, bukan 9."
            }
          },
          {
            "id": "lsn_b_q07",
            "questionNumber": 7,
            "sectionNumber": 1,
            "groupId": "s1_setB_q6_10",
            "groupOrder": 2,
            "groupTitle": "Harbourview Cycle Hire: Logistics & Payment",
            "type": "form_completion",
            "prompt": "Recommended flat coastal route:",
            "instruction": "Write NO MORE THAN TWO WORDS.",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "correctAnswer": "Lighthouse Trail",
            "acceptedAnswers": [
              "Lighthouse Trail",
              "lighthouse trail"
            ],
            "audioTimestampSeconds": 184,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "Quarry Ridge Loop",
              "linguisticPivotMarker": "avoid the steep Quarry Ridge Loop and pick the flat Lighthouse Trail",
              "correctExplanation": "Chose Lighthouse Trail over Quarry Ridge Loop.",
              "explanationId": "Memilih rute datar Lighthouse Trail."
            }
          },
          {
            "id": "lsn_b_q08",
            "questionNumber": 8,
            "sectionNumber": 1,
            "groupId": "s1_setB_q6_10",
            "groupOrder": 3,
            "groupTitle": "Harbourview Cycle Hire: Logistics & Payment",
            "type": "form_completion",
            "prompt": "Additional item rented for a small fee:",
            "instruction": "Write NO MORE THAN TWO WORDS.",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "correctAnswer": "spare charger",
            "acceptedAnswers": [
              "spare charger",
              "battery charger",
              "Spare charger"
            ],
            "audioTimestampSeconds": 202,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "safety locks",
              "linguisticPivotMarker": "supply locks free of charge... spare battery charger... hire fee",
              "correctExplanation": "Locks are free; spare charger is hired.",
              "explanationId": "Kunci gratis; yang disewa adalah spare charger."
            }
          },
          {
            "id": "lsn_b_q09",
            "questionNumber": 9,
            "sectionNumber": 1,
            "groupId": "s1_setB_q6_10",
            "groupOrder": 4,
            "groupTitle": "Harbourview Cycle Hire: Logistics & Payment",
            "type": "form_completion",
            "prompt": "Upfront deposit payable today (£):",
            "instruction": "Write ONE NUMBER ONLY.",
            "wordLimit": "ONE NUMBER ONLY",
            "correctAnswer": "60",
            "acceptedAnswers": [
              "60",
              "£60",
              "60 pounds"
            ],
            "audioTimestampSeconds": 222,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "currency",
              "deceptiveTrapToken": "180",
              "linguisticPivotMarker": "total weekend hire comes to 180 pounds, and we only take a third upfront, so 60",
              "correctExplanation": "One third of £180 equals £60.",
              "explanationId": "Sepertiga dari total £180 adalah £60."
            }
          },
          {
            "id": "lsn_b_q10",
            "questionNumber": 10,
            "sectionNumber": 1,
            "groupId": "s1_setB_q6_10",
            "groupOrder": 5,
            "groupTitle": "Harbourview Cycle Hire: Logistics & Payment",
            "type": "form_completion",
            "prompt": "Booking confirmation code:",
            "instruction": "Write ONE WORD AND/OR A NUMBER.",
            "wordLimit": "ONE WORD AND/OR A NUMBER",
            "correctAnswer": "HVC-7356",
            "acceptedAnswers": [
              "HVC-7356",
              "HVC7356",
              "hvc-7356"
            ],
            "audioTimestampSeconds": 240,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "spelling",
              "deceptiveTrapToken": "HVC-7365",
              "linguisticPivotMarker": "Careful, that ends in 56, not 65",
              "correctExplanation": "Confirmed ending digits 56.",
              "explanationId": "Kode berakhir 56, bukan 65."
            }
          }
        ]
      },
      {
        "sectionNumber": 2,
        "title": "Section 2: Kelvin Botanic Glasshouse & Arboretum Orientation",
        "contextDescription": "Orientation talk by Head Curator Ewan Campbell (Scottish) detailing glasshouse layout and visitor policies.",
        "audioUrl": "",
        "durationSeconds": 200,
        "speakers": [
          {
            "speakerId": "spk_b_ewan",
            "name": "Ewan Campbell (Curator)",
            "accent": "scottish",
            "gender": "male",
            "role": "curator"
          }
        ],
        "spatialMapConfig": {
          "mapImageUri": "/assets/ielts/maps/kelvin_botanic_glasshouse.svg",
          "viewBox": "0 0 1000 750",
          "hotspots": [
            {
              "letter": "A",
              "label": "Alpine Rockery",
              "x": 200,
              "y": 400,
              "radius": 45
            },
            {
              "letter": "B",
              "label": "Orchid Research Annex",
              "x": 220,
              "y": 180,
              "radius": 45
            },
            {
              "letter": "C",
              "label": "Palm Conservatory Dome",
              "x": 500,
              "y": 260,
              "radius": 45
            },
            {
              "letter": "D",
              "label": "Tea Pavilion",
              "x": 800,
              "y": 460,
              "radius": 45
            },
            {
              "letter": "E",
              "label": "Heritage Seed Library",
              "x": 820,
              "y": 240,
              "radius": 45
            },
            {
              "letter": "F",
              "label": "Duck Pond Boardwalk",
              "x": 640,
              "y": 580,
              "radius": 45
            },
            {
              "letter": "G",
              "label": "South Ticket Gate",
              "x": 500,
              "y": 660,
              "radius": 45
            }
          ]
        },
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 2. You will hear Ewan Campbell, Head Curator of the Kelvin Botanic Glasshouse and Arboretum, introducing the grounds to new visitors. First, look at questions 11 to 15.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 0
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Welcome aboard at the Kelvin Botanic Glasshouse. You are standing at the South Ticket Gate right now.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 20
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Walk straight north across the stone plaza and you will enter Location C, the Palm Conservatory dome.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 32,
            "questionRef": 11
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Rather than heading east toward the duck pond, turn sharply west behind the stone wall to reach Location A, our Alpine Rockery.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 46,
            "questionRef": 12
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Directly opposite the conservatory exit on the far eastern edge lies Location E, the Heritage Seed Library.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 60,
            "questionRef": 13
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Just south of the seed library, shaded by ancient weeping willows, you will find Location D, the Tea Pavilion.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 74,
            "questionRef": 14
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Finally, perched in the quiet northwest corner beside the bamboo fence is Location B, the Orchid Research Annex.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 88,
            "questionRef": 15
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Now listen and answer questions 16 to 20.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 105
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "On winter weekdays, last entry into the heated glasshouses moves forward from 17:00 to 16:15 sharp.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 120,
            "questionRef": 16
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Guided botanical sketching sessions run exclusively on the second Saturday of every month, not every weekend.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 136,
            "questionRef": 17
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Although annual family passes cover parking, day-ticket visitors must scan a QR voucher at the exit kiosk.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 152,
            "questionRef": 18
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "Before stepping into the Orchid Annex, visitors must wipe their shoe soles on the disinfectant mat at the threshold.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 168,
            "questionRef": 19
          },
          {
            "speaker": "Ewan",
            "role": "Curator",
            "text": "All rainwater collected from the conservatory roof gutters is channeled straight into our underground cisterns for irrigation.",
            "lang": "en-GB",
            "accent": "scottish",
            "timestampSec": 184,
            "questionRef": 20
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of Section 2.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 200
          }
        ],
        "questions": [
          {
            "id": "lsn_b_q11",
            "questionNumber": 11,
            "sectionNumber": 2,
            "groupId": "s2_setB_q11_15",
            "groupOrder": 1,
            "groupTitle": "Kelvin Botanic Map Orientation",
            "type": "map_labelling",
            "prompt": "Palm Conservatory dome:",
            "instruction": "Choose the correct letter A–G.",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "C",
            "acceptedAnswers": [
              "C",
              "c"
            ],
            "audioTimestampSeconds": 32,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "D",
              "linguisticPivotMarker": "Walk straight north across the stone plaza and you will enter Location C",
              "correctExplanation": "Due north of South Ticket Gate.",
              "explanationId": "Berada tepat di utara gerbang selatan (Lokasi C)."
            }
          },
          {
            "id": "lsn_b_q12",
            "questionNumber": 12,
            "sectionNumber": 2,
            "groupId": "s2_setB_q11_15",
            "groupOrder": 2,
            "groupTitle": "Kelvin Botanic Map Orientation",
            "type": "map_labelling",
            "prompt": "Alpine Rockery:",
            "instruction": "Choose the correct letter A–G.",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "A",
            "acceptedAnswers": [
              "A",
              "a"
            ],
            "audioTimestampSeconds": 46,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "E",
              "linguisticPivotMarker": "turn sharply west behind the stone wall to reach Location A",
              "correctExplanation": "West behind the stone wall.",
              "explanationId": "Di sebelah barat di balik dinding batu (Lokasi A)."
            }
          },
          {
            "id": "lsn_b_q13",
            "questionNumber": 13,
            "sectionNumber": 2,
            "groupId": "s2_setB_q11_15",
            "groupOrder": 3,
            "groupTitle": "Kelvin Botanic Map Orientation",
            "type": "map_labelling",
            "prompt": "Heritage Seed Library:",
            "instruction": "Choose the correct letter A–G.",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "E",
            "acceptedAnswers": [
              "E",
              "e"
            ],
            "audioTimestampSeconds": 60,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "B",
              "linguisticPivotMarker": "far eastern edge lies Location E",
              "correctExplanation": "Far eastern boundary.",
              "explanationId": "Di tepi paling timur kompleks (Lokasi E)."
            }
          },
          {
            "id": "lsn_b_q14",
            "questionNumber": 14,
            "sectionNumber": 2,
            "groupId": "s2_setB_q11_15",
            "groupOrder": 4,
            "groupTitle": "Kelvin Botanic Map Orientation",
            "type": "map_labelling",
            "prompt": "Tea Pavilion:",
            "instruction": "Choose the correct letter A–G.",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "D",
            "acceptedAnswers": [
              "D",
              "d"
            ],
            "audioTimestampSeconds": 74,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "E",
              "linguisticPivotMarker": "Just south of the seed library, shaded by ancient weeping willows",
              "correctExplanation": "South of Location E.",
              "explanationId": "Tepat di selatan perpustakaan benih (Lokasi D)."
            }
          },
          {
            "id": "lsn_b_q15",
            "questionNumber": 15,
            "sectionNumber": 2,
            "groupId": "s2_setB_q11_15",
            "groupOrder": 5,
            "groupTitle": "Kelvin Botanic Map Orientation",
            "type": "map_labelling",
            "prompt": "Orchid Research Annex:",
            "instruction": "Choose the correct letter A–G.",
            "options": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B",
              "b"
            ],
            "audioTimestampSeconds": 88,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "cardinal_direction",
              "deceptiveTrapToken": "A",
              "linguisticPivotMarker": "northwest corner beside the bamboo fence is Location B",
              "correctExplanation": "Northwest corner.",
              "explanationId": "Di sudut barat laut dekat pagar bambu (Lokasi B)."
            }
          },
          {
            "id": "lsn_b_q16",
            "questionNumber": 16,
            "sectionNumber": 2,
            "groupId": "s2_setB_q16_20",
            "groupOrder": 1,
            "groupTitle": "Kelvin Botanic Visitor Policies",
            "type": "multiple_choice",
            "prompt": "On winter weekdays, what time is last entry into the heated glasshouses?",
            "options": [
              "A. 17:00",
              "B. 16:15",
              "C. 15:30"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B",
              "b",
              "16:15"
            ],
            "audioTimestampSeconds": 120,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "date_shift",
              "deceptiveTrapToken": "A",
              "linguisticPivotMarker": "moves forward from 17:00 to 16:15 sharp",
              "correctExplanation": "Winter last entry is 16:15.",
              "explanationId": "Jam masuk terakhir musim dingin dimajukan menjadi 16:15."
            }
          },
          {
            "id": "lsn_b_q17",
            "questionNumber": 17,
            "sectionNumber": 2,
            "groupId": "s2_setB_q16_20",
            "groupOrder": 2,
            "groupTitle": "Kelvin Botanic Visitor Policies",
            "type": "multiple_choice",
            "prompt": "How often are guided botanical sketching sessions held?",
            "options": [
              "A. Every weekend",
              "B. Second Saturday of each month",
              "C. First Monday of each season"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B",
              "b"
            ],
            "audioTimestampSeconds": 136,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "A",
              "linguisticPivotMarker": "second Saturday of every month, not every weekend",
              "correctExplanation": "Monthly on second Saturday.",
              "explanationId": "Hanya setiap hari Sabtu kedua setiap bulan."
            }
          },
          {
            "id": "lsn_b_q18",
            "questionNumber": 18,
            "sectionNumber": 2,
            "groupId": "s2_setB_q16_20",
            "groupOrder": 3,
            "groupTitle": "Kelvin Botanic Visitor Policies",
            "type": "note_completion",
            "prompt": "Day-ticket visitors validate parking by scanning a _______ at the exit kiosk.",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "correctAnswer": "QR voucher",
            "acceptedAnswers": [
              "QR voucher",
              "qr voucher",
              "QR code"
            ],
            "audioTimestampSeconds": 152,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "technical_term",
              "deceptiveTrapToken": "annual pass",
              "linguisticPivotMarker": "day-ticket visitors must scan a QR voucher",
              "correctExplanation": "Day visitors require a QR voucher.",
              "explanationId": "Pengunjung harian memindai QR voucher."
            }
          },
          {
            "id": "lsn_b_q19",
            "questionNumber": 19,
            "sectionNumber": 2,
            "groupId": "s2_setB_q16_20",
            "groupOrder": 4,
            "groupTitle": "Kelvin Botanic Visitor Policies",
            "type": "note_completion",
            "prompt": "Before entering the Orchid Annex, visitors must wipe shoe soles on the _______ mat.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "disinfectant",
            "acceptedAnswers": [
              "disinfectant",
              "Disinfectant"
            ],
            "audioTimestampSeconds": 168,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "spelling",
              "deceptiveTrapToken": "welcome",
              "linguisticPivotMarker": "disinfectant mat at the threshold",
              "correctExplanation": "Biosecurity disinfectant mat.",
              "explanationId": "Keset disinfektan di ambang pintu."
            }
          },
          {
            "id": "lsn_b_q20",
            "questionNumber": 20,
            "sectionNumber": 2,
            "groupId": "s2_setB_q16_20",
            "groupOrder": 5,
            "groupTitle": "Kelvin Botanic Visitor Policies",
            "type": "note_completion",
            "prompt": "Roof rainwater is stored in underground _______ for irrigation.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "cisterns",
            "acceptedAnswers": [
              "cisterns",
              "Cisterns",
              "cistern"
            ],
            "audioTimestampSeconds": 184,
            "targetAccent": "scottish",
            "distractorAnalysis": {
              "trapType": "plural_morphology",
              "deceptiveTrapToken": "gutters",
              "linguisticPivotMarker": "channeled straight into our underground cisterns",
              "correctExplanation": "Stored in cisterns (plural).",
              "explanationId": "Air disimpan dalam tangki bawah tanah (cisterns)."
            }
          }
        ]
      },
      {
        "sectionNumber": 3,
        "title": "Section 3: Urban Acoustics & Quiet Pavement Research Tutorial",
        "contextDescription": "Dissertation review with Prof. Helen Brooks (British RP), Liam (Australian), and Maya (General American).",
        "audioUrl": "",
        "durationSeconds": 210,
        "speakers": [
          {
            "speakerId": "spk_b_brooks",
            "name": "Prof. Helen Brooks",
            "accent": "british_rp",
            "gender": "female",
            "role": "tutor"
          },
          {
            "speakerId": "spk_b_liam",
            "name": "Liam",
            "accent": "australian",
            "gender": "male",
            "role": "student"
          },
          {
            "speakerId": "spk_b_maya",
            "name": "Maya",
            "accent": "general_american",
            "gender": "female",
            "role": "student"
          }
        ],
        "voiceAttributionItems": [
          21,
          22,
          23,
          24,
          25
        ],
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 3. You will hear Professor Helen Brooks discussing an urban acoustics dissertation with two civil engineering students, Liam and Maya. First, look at questions 21 to 25.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 0
          },
          {
            "speaker": "Prof. Brooks",
            "role": "Tutor",
            "text": "Good morning, Liam and Maya. Let us confirm who owns each part of your quiet-pavement trial before submission.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 20
          },
          {
            "speaker": "Maya",
            "role": "Student",
            "text": "Liam initially proposed using rubberized bitumen, but I ran the laboratory tire-roll decibel scans across all six mixes.",
            "lang": "en-US",
            "accent": "general_american",
            "timestampSec": 32,
            "questionRef": 21
          },
          {
            "speaker": "Liam",
            "role": "Student",
            "text": "And while Maya looked skeptical at first, I compiled the nighttime municipal traffic-speed datasets from the highway agency.",
            "lang": "en-AU",
            "accent": "australian",
            "timestampSec": 46,
            "questionRef": 22
          },
          {
            "speaker": "Prof. Brooks",
            "role": "Tutor",
            "text": "I personally negotiated the overnight lane-closure permits with the city transport office so your field recordings could proceed safely.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 60,
            "questionRef": 23
          },
          {
            "speaker": "Maya",
            "role": "Student",
            "text": "Liam handled the initial spreadsheet layout, yet I coded the spectral frequency filter script that stripped out wind interference.",
            "lang": "en-US",
            "accent": "general_american",
            "timestampSec": 74,
            "questionRef": 24
          },
          {
            "speaker": "Liam",
            "role": "Student",
            "text": "Then I modeled the long-term freeze-thaw drainage lifecycle costs across a twenty-year maintenance horizon.",
            "lang": "en-AU",
            "accent": "australian",
            "timestampSec": 88,
            "questionRef": 25
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Now listen and answer questions 26 to 30.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 105
          },
          {
            "speaker": "Prof. Brooks",
            "role": "Tutor",
            "text": "What was the main unexpected limitation you encountered in porous asphalt?",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 120
          },
          {
            "speaker": "Liam",
            "role": "Student",
            "text": "Everyone worried about structural cracking, yet our real hurdle was fine leaf debris clogging the surface pores after autumn storms.",
            "lang": "en-AU",
            "accent": "australian",
            "timestampSec": 132,
            "questionRef": 26
          },
          {
            "speaker": "Maya",
            "role": "Student",
            "text": "For the concluding chapter, Prof. Brooks recommended focusing more on hospital-zone noise benchmarks rather than motorway barriers.",
            "lang": "en-US",
            "accent": "general_american",
            "timestampSec": 148,
            "questionRef": 27
          },
          {
            "speaker": "Liam",
            "role": "Student",
            "text": "And unexpectedly, local cyclists—not taxi unions—raised the sharpest objections regarding wet-weather grip on coarse test strips.",
            "lang": "en-AU",
            "accent": "australian",
            "timestampSec": 164,
            "questionRef": 28
          },
          {
            "speaker": "Maya",
            "role": "Student",
            "text": "We recommend bi-annual maintenance using vacuum sweepers to restore pore acoustics without resurfacing.",
            "lang": "en-US",
            "accent": "general_american",
            "timestampSec": 180,
            "questionRef": 29
          },
          {
            "speaker": "Prof. Brooks",
            "role": "Tutor",
            "text": "Excellent. Note that the final poster showcase moved from Hall B to Atrium 214.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 196,
            "questionRef": 30
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of Section 3.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 210
          }
        ],
        "questions": [
          {
            "id": "lsn_b_q21",
            "questionNumber": 21,
            "sectionNumber": 3,
            "groupId": "s3_setB_q21_25",
            "groupOrder": 1,
            "groupTitle": "Quiet Pavement Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Executed the laboratory tire-roll decibel scans across six asphalt mixes:",
            "options": [
              "A. Prof. Brooks",
              "B. Liam",
              "C. Maya"
            ],
            "correctAnswer": "C",
            "acceptedAnswers": [
              "C",
              "Maya",
              "c"
            ],
            "audioTimestampSeconds": 32,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "B",
              "linguisticPivotMarker": "Liam initially proposed... but I ran the laboratory tire-roll decibel scans",
              "correctExplanation": "Maya ran the lab scans.",
              "explanationId": "Maya yang menjalankan pemindaian desibel laboratorium."
            }
          },
          {
            "id": "lsn_b_q22",
            "questionNumber": 22,
            "sectionNumber": 3,
            "groupId": "s3_setB_q21_25",
            "groupOrder": 2,
            "groupTitle": "Quiet Pavement Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Compiled nighttime municipal traffic-speed datasets:",
            "options": [
              "A. Prof. Brooks",
              "B. Liam",
              "C. Maya"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B",
              "Liam",
              "b"
            ],
            "audioTimestampSeconds": 46,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "C",
              "linguisticPivotMarker": "while Maya looked skeptical at first, I compiled the nighttime municipal traffic-speed datasets",
              "correctExplanation": "Liam compiled traffic datasets.",
              "explanationId": "Liam yang menyusun data kecepatan lalu lintas malam."
            }
          },
          {
            "id": "lsn_b_q23",
            "questionNumber": 23,
            "sectionNumber": 3,
            "groupId": "s3_setB_q21_25",
            "groupOrder": 3,
            "groupTitle": "Quiet Pavement Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Negotiated overnight lane-closure permits with the city transport office:",
            "options": [
              "A. Prof. Brooks",
              "B. Liam",
              "C. Maya"
            ],
            "correctAnswer": "A",
            "acceptedAnswers": [
              "A",
              "Prof. Brooks",
              "Brooks",
              "a"
            ],
            "audioTimestampSeconds": 60,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "B",
              "linguisticPivotMarker": "I personally negotiated the overnight lane-closure permits",
              "correctExplanation": "Tutor secured the permits.",
              "explanationId": "Prof. Brooks sendiri yang mengurus izin penutupan lajur."
            }
          },
          {
            "id": "lsn_b_q24",
            "questionNumber": 24,
            "sectionNumber": 3,
            "groupId": "s3_setB_q21_25",
            "groupOrder": 4,
            "groupTitle": "Quiet Pavement Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Programmed the spectral frequency filter script removing wind noise:",
            "options": [
              "A. Prof. Brooks",
              "B. Liam",
              "C. Maya"
            ],
            "correctAnswer": "C",
            "acceptedAnswers": [
              "C",
              "Maya",
              "c"
            ],
            "audioTimestampSeconds": 74,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "B",
              "linguisticPivotMarker": "Liam handled the initial spreadsheet layout, yet I coded the spectral frequency filter script",
              "correctExplanation": "Maya coded the filter script.",
              "explanationId": "Maya yang menulis skrip filter frekuensi spektral."
            }
          },
          {
            "id": "lsn_b_q25",
            "questionNumber": 25,
            "sectionNumber": 3,
            "groupId": "s3_setB_q21_25",
            "groupOrder": 5,
            "groupTitle": "Quiet Pavement Voice Attribution",
            "type": "voice_attribution",
            "prompt": "Modeled twenty-year freeze-thaw drainage lifecycle costs:",
            "options": [
              "A. Prof. Brooks",
              "B. Liam",
              "C. Maya"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B",
              "Liam",
              "b"
            ],
            "audioTimestampSeconds": 88,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "voice_attribution",
              "deceptiveTrapToken": "A",
              "linguisticPivotMarker": "Then I modeled the long-term freeze-thaw drainage lifecycle costs",
              "correctExplanation": "Liam modeled lifecycle costs.",
              "explanationId": "Liam yang memodelkan biaya siklus 20 tahun."
            }
          },
          {
            "id": "lsn_b_q26",
            "questionNumber": 26,
            "sectionNumber": 3,
            "groupId": "s3_setB_q26_30",
            "groupOrder": 1,
            "groupTitle": "Quiet Pavement Findings & Logistics",
            "type": "multiple_choice",
            "prompt": "What proved to be the main unexpected obstacle in testing porous asphalt?",
            "options": [
              "A. Structural concrete cracking",
              "B. Fine leaf debris clogging surface pores",
              "C. Overnight freezing of acoustic microphones"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B",
              "b"
            ],
            "audioTimestampSeconds": 132,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "A",
              "linguisticPivotMarker": "Everyone worried about structural cracking, yet our real hurdle was fine leaf debris clogging",
              "correctExplanation": "Leaf debris pore clogging.",
              "explanationId": "Kendala utama adalah serpihan daun menyumbat pori-pori aspal."
            }
          },
          {
            "id": "lsn_b_q27",
            "questionNumber": 27,
            "sectionNumber": 3,
            "groupId": "s3_setB_q26_30",
            "groupOrder": 2,
            "groupTitle": "Quiet Pavement Findings & Logistics",
            "type": "multiple_choice",
            "prompt": "Which area did Prof. Brooks advise expanding in the concluding chapter?",
            "options": [
              "A. Motorway sound-wall heights",
              "B. Hospital-zone noise benchmarks",
              "C. Underground subway tunnel vibration"
            ],
            "correctAnswer": "B",
            "acceptedAnswers": [
              "B",
              "b"
            ],
            "audioTimestampSeconds": 148,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "A",
              "linguisticPivotMarker": "focusing more on hospital-zone noise benchmarks rather than motorway barriers",
              "correctExplanation": "Hospital-zone benchmarks.",
              "explanationId": "Prioritas adalah tolok ukur kebisingan zona rumah sakit."
            }
          },
          {
            "id": "lsn_b_q28",
            "questionNumber": 28,
            "sectionNumber": 3,
            "groupId": "s3_setB_q26_30",
            "groupOrder": 3,
            "groupTitle": "Quiet Pavement Findings & Logistics",
            "type": "multiple_choice",
            "prompt": "Which stakeholder group voiced the sharpest objections regarding wet-weather grip?",
            "options": [
              "A. Local cyclists",
              "B. Taxi driver unions",
              "C. Municipal street cleaners"
            ],
            "correctAnswer": "A",
            "acceptedAnswers": [
              "A",
              "a"
            ],
            "audioTimestampSeconds": 164,
            "targetAccent": "australian",
            "distractorAnalysis": {
              "trapType": "negation",
              "deceptiveTrapToken": "B",
              "linguisticPivotMarker": "local cyclists—not taxi unions—raised the sharpest objections",
              "correctExplanation": "Local cyclists objected.",
              "explanationId": "Penolakan utama datang dari pesepeda lokal."
            }
          },
          {
            "id": "lsn_b_q29",
            "questionNumber": 29,
            "sectionNumber": 3,
            "groupId": "s3_setB_q26_30",
            "groupOrder": 4,
            "groupTitle": "Quiet Pavement Findings & Logistics",
            "type": "note_completion",
            "prompt": "Recommended bi-annual cleaning equipment to restore pore acoustics:",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "correctAnswer": "vacuum sweepers",
            "acceptedAnswers": [
              "vacuum sweepers",
              "vacuum sweeper",
              "Vacuum sweepers"
            ],
            "audioTimestampSeconds": 180,
            "targetAccent": "general_american",
            "distractorAnalysis": {
              "trapType": "plural_morphology",
              "deceptiveTrapToken": "resurfacing",
              "linguisticPivotMarker": "maintenance using vacuum sweepers to restore pore acoustics",
              "correctExplanation": "Vacuum sweepers restore porosity.",
              "explanationId": "Menggunakan mesin vacuum sweepers dua kali setahun."
            }
          },
          {
            "id": "lsn_b_q30",
            "questionNumber": 30,
            "sectionNumber": 3,
            "groupId": "s3_setB_q26_30",
            "groupOrder": 5,
            "groupTitle": "Quiet Pavement Findings & Logistics",
            "type": "note_completion",
            "prompt": "Relocated venue for the final poster showcase:",
            "wordLimit": "NO MORE THAN TWO WORDS AND/OR A NUMBER",
            "correctAnswer": "Atrium 214",
            "acceptedAnswers": [
              "Atrium 214",
              "214",
              "atrium 214"
            ],
            "audioTimestampSeconds": 196,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "Hall B",
              "linguisticPivotMarker": "moved from Hall B to Atrium 214",
              "correctExplanation": "Moved to Atrium 214.",
              "explanationId": "Dipindahkan dari Hall B ke Atrium 214."
            }
          }
        ]
      },
      {
        "sectionNumber": 4,
        "title": "Section 4: Ancient Silk Road Qanat Hydraulic Engineering",
        "contextDescription": "Academic lecture by Prof. Julian Mercer (British RP) covering subterranean gravity aqueducts and oasis governance.",
        "audioUrl": "",
        "durationSeconds": 196,
        "speakers": [
          {
            "speakerId": "spk_b_mercer",
            "name": "Prof. Julian Mercer",
            "accent": "british_rp",
            "gender": "male",
            "role": "professor"
          }
        ],
        "uninterruptedLecture": true,
        "noteCompletionRange": [
          31,
          40
        ],
        "audioScript": [
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "Section 4. You will hear a university lecture by Professor Julian Mercer on ancient Silk Road hydraulic networks and qanat engineering. First, look at questions 31 to 40.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 0
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Today we examine qanats—underground gently sloping aqueducts perfected across arid plateaus to deliver mountain groundwater without pumps.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 22
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Rather than digging open canals exposed to desert heat, builders tapped deep upland reserves by sinking a primary vertical bore called the mother well.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 36,
            "questionRef": 31
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "By keeping water completely subterranean inside cool gravel channels, qanats prevented losses through surface evaporation.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 52,
            "questionRef": 32
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Every twenty to thirty meters along the tunnel line, crews carved access shafts that simultaneously supplied vital ventilation and spoil removal.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 68,
            "questionRef": 33
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Master surveyors maintained a remarkably subtle downward gradient, rarely steeper than one meter per thousand, preventing erosion of the clay walls.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 84,
            "questionRef": 34
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Unlike surface rivers, qanats rely exclusively on passive gravity, ensuring aquifers cannot be over-pumped beyond natural seasonal recharge.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 100,
            "questionRef": 35
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "In loose sandy strata, engineers reinforced weak tunnel ceilings using interlocking fired rings of terracotta known simply as hoops.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 116,
            "questionRef": 36
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Equitable water distribution across oasis farms depended on a calibrated copper bowl clock—a floating clepsydra—measuring share duration.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 132,
            "questionRef": 37
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "As subterranean flows neared historic towns, they descended into domed subterranean reservoirs called cisterns paired with passive windcatchers.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 148,
            "questionRef": 38
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Sadly, rapid modern adoption of deep electric boreholes caused widespread groundwater drawdown, drying out centuries-old qanat outlets.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 164,
            "questionRef": 39
          },
          {
            "speaker": "Prof. Mercer",
            "role": "Professor",
            "text": "Contemporary hydrologists therefore study qanat maintenance guilds as models for sustainable community stewardship in dryland basins.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 180,
            "questionRef": 40
          },
          {
            "speaker": "Announcer",
            "role": "Examiner",
            "text": "That is the end of the listening test.",
            "lang": "en-GB",
            "accent": "british_rp",
            "timestampSec": 196
          }
        ],
        "questions": [
          {
            "id": "lsn_b_q31",
            "questionNumber": 31,
            "sectionNumber": 4,
            "groupId": "s4_setB_q31_35",
            "groupOrder": 1,
            "groupTitle": "Qanat Design & Hydrology",
            "type": "summary_completion",
            "prompt": "Primary vertical bore sunk to tap upland groundwater reserves: the _______ well.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "mother",
            "acceptedAnswers": [
              "mother",
              "Mother"
            ],
            "audioTimestampSeconds": 36,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "technical_term",
              "deceptiveTrapToken": "access",
              "linguisticPivotMarker": "primary vertical bore called the mother well",
              "correctExplanation": "Mother well taps the source aquifer.",
              "explanationId": "Sumur utama disebut mother well."
            }
          },
          {
            "id": "lsn_b_q32",
            "questionNumber": 32,
            "sectionNumber": 4,
            "groupId": "s4_setB_q31_35",
            "groupOrder": 2,
            "groupTitle": "Qanat Design & Hydrology",
            "type": "summary_completion",
            "prompt": "Keeping flows subterranean minimizes desert water loss caused by surface _______.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "evaporation",
            "acceptedAnswers": [
              "evaporation",
              "Evaporation"
            ],
            "audioTimestampSeconds": 52,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "technical_term",
              "deceptiveTrapToken": "pollution",
              "linguisticPivotMarker": "prevented losses through surface evaporation",
              "correctExplanation": "Evaporation is prevented underground.",
              "explanationId": "Mencegah kehilangan air akibat penguapan (evaporation)."
            }
          },
          {
            "id": "lsn_b_q33",
            "questionNumber": 33,
            "sectionNumber": 4,
            "groupId": "s4_setB_q31_35",
            "groupOrder": 3,
            "groupTitle": "Qanat Design & Hydrology",
            "type": "summary_completion",
            "prompt": "Access shafts carved every 20–30 meters supplied spoil removal and _______.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "ventilation",
            "acceptedAnswers": [
              "ventilation",
              "Ventilation"
            ],
            "audioTimestampSeconds": 68,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "spelling",
              "deceptiveTrapToken": "irrigation",
              "linguisticPivotMarker": "simultaneously supplied vital ventilation and spoil removal",
              "correctExplanation": "Provided underground ventilation.",
              "explanationId": "Menyediakan ventilasi udara (ventilation)."
            }
          },
          {
            "id": "lsn_b_q34",
            "questionNumber": 34,
            "sectionNumber": 4,
            "groupId": "s4_setB_q31_35",
            "groupOrder": 4,
            "groupTitle": "Qanat Design & Hydrology",
            "type": "summary_completion",
            "prompt": "Subtle downward tunnel slope prevents _______ of the clay conduit walls.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "erosion",
            "acceptedAnswers": [
              "erosion",
              "Erosion"
            ],
            "audioTimestampSeconds": 84,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "technical_term",
              "deceptiveTrapToken": "freezing",
              "linguisticPivotMarker": "preventing erosion of the clay walls",
              "correctExplanation": "Gentle slope prevents clay erosion.",
              "explanationId": "Kemiringan landai mencegah erosi dinding tanah liat."
            }
          },
          {
            "id": "lsn_b_q35",
            "questionNumber": 35,
            "sectionNumber": 4,
            "groupId": "s4_setB_q31_35",
            "groupOrder": 5,
            "groupTitle": "Qanat Design & Hydrology",
            "type": "summary_completion",
            "prompt": "Qanats rely purely on passive _______ so aquifers are not over-pumped.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "gravity",
            "acceptedAnswers": [
              "gravity",
              "Gravity"
            ],
            "audioTimestampSeconds": 100,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "rejection",
              "deceptiveTrapToken": "pumps",
              "linguisticPivotMarker": "rely exclusively on passive gravity",
              "correctExplanation": "Gravity-only conveyance.",
              "explanationId": "Mengandalkan gravitasi pasif sepenuhnya."
            }
          },
          {
            "id": "lsn_b_q36",
            "questionNumber": 36,
            "sectionNumber": 4,
            "groupId": "s4_setB_q36_40",
            "groupOrder": 1,
            "groupTitle": "Qanat Construction & Modern Challenges",
            "type": "summary_completion",
            "prompt": "Weak sandy tunnel ceilings are reinforced with interlocking terracotta rings called _______.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "hoops",
            "acceptedAnswers": [
              "hoops",
              "Hoops",
              "hoop"
            ],
            "audioTimestampSeconds": 116,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "plural_morphology",
              "deceptiveTrapToken": "bricks",
              "linguisticPivotMarker": "known simply as hoops",
              "correctExplanation": "Interlocking terracotta hoops.",
              "explanationId": "Cincin penguat terakota disebut hoops."
            }
          },
          {
            "id": "lsn_b_q37",
            "questionNumber": 37,
            "sectionNumber": 4,
            "groupId": "s4_setB_q36_40",
            "groupOrder": 2,
            "groupTitle": "Qanat Construction & Modern Challenges",
            "type": "summary_completion",
            "prompt": "Irrigation share times were regulated using a calibrated copper bowl clock known as a floating _______.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "clepsydra",
            "acceptedAnswers": [
              "clepsydra",
              "Clepsydra"
            ],
            "audioTimestampSeconds": 132,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "spelling",
              "deceptiveTrapToken": "pendulum",
              "linguisticPivotMarker": "a floating clepsydra—measuring share duration",
              "correctExplanation": "Ancient water clock (clepsydra).",
              "explanationId": "Jam air kuno disebut clepsydra."
            }
          },
          {
            "id": "lsn_b_q38",
            "questionNumber": 38,
            "sectionNumber": 4,
            "groupId": "s4_setB_q36_40",
            "groupOrder": 3,
            "groupTitle": "Qanat Construction & Modern Challenges",
            "type": "summary_completion",
            "prompt": "Domed underground town water tanks paired with windcatchers are called _______.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "cisterns",
            "acceptedAnswers": [
              "cisterns",
              "Cisterns",
              "cistern"
            ],
            "audioTimestampSeconds": 148,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "plural_morphology",
              "deceptiveTrapToken": "basins",
              "linguisticPivotMarker": "domed subterranean reservoirs called cisterns",
              "correctExplanation": "Domed cisterns keep water cool.",
              "explanationId": "Penampung air berkubah disebut cisterns."
            }
          },
          {
            "id": "lsn_b_q39",
            "questionNumber": 39,
            "sectionNumber": 4,
            "groupId": "s4_setB_q36_40",
            "groupOrder": 4,
            "groupTitle": "Qanat Construction & Modern Challenges",
            "type": "summary_completion",
            "prompt": "Modern deep electric boreholes triggered widespread groundwater _______ drying qanat outlets.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "drawdown",
            "acceptedAnswers": [
              "drawdown",
              "Drawdown"
            ],
            "audioTimestampSeconds": 164,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "technical_term",
              "deceptiveTrapToken": "flooding",
              "linguisticPivotMarker": "caused widespread groundwater drawdown",
              "correctExplanation": "Drawdown lowers the water table.",
              "explanationId": "Penurunan muka air tanah disebut drawdown."
            }
          },
          {
            "id": "lsn_b_q40",
            "questionNumber": 40,
            "sectionNumber": 4,
            "groupId": "s4_setB_q36_40",
            "groupOrder": 5,
            "groupTitle": "Qanat Construction & Modern Challenges",
            "type": "summary_completion",
            "prompt": "Contemporary hydrologists treat qanat guilds as models of sustainable community _______.",
            "wordLimit": "ONE WORD ONLY",
            "correctAnswer": "stewardship",
            "acceptedAnswers": [
              "stewardship",
              "Stewardship"
            ],
            "audioTimestampSeconds": 180,
            "targetAccent": "british_rp",
            "distractorAnalysis": {
              "trapType": "spelling",
              "deceptiveTrapToken": "ownership",
              "linguisticPivotMarker": "models for sustainable community stewardship",
              "correctExplanation": "Community stewardship sustains shared water.",
              "explanationId": "Tata kelola bersama berkelanjutan disebut stewardship."
            }
          }
        ]
      }
    ]
  }
];

export const ALL_LISTENING_BANK_QUESTIONS: ListeningBankQuestion[] = LISTENING_MOCK_PACKAGES.flatMap(
  pkg => pkg.sections.flatMap(sec => sec.questions)
);

export function getListeningMockPackageById(packageId: string): ListeningBankPackage | undefined {
  return LISTENING_MOCK_PACKAGES.find(p => p.id === packageId);
}
