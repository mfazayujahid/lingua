// Authentic IELTS Listening Set B (40 brand-new questions + full multi-speaker TTS-native dialogue scripts)
// Completely distinct scenarios, facts, numbers, and speakers from Set A (zero overlap, zero .opus dependency).

export interface ListeningScriptLine {
  speaker: string;
  role: string;
  text: string;
  lang: string;
  accent: 'british_rp' | 'australian' | 'scottish' | 'general_american' | 'canadian' | string;
  timestampSec: number;
  questionRef?: number;
}

export const LISTENING_SET_B_SCRIPTS: Record<number, ListeningScriptLine[]> = {
  1: [
    { speaker: 'Announcer', role: 'Examiner', text: 'Section 1. You will hear a telephone conversation between a coastal bicycle-hire manager and a visitor arranging a weekend group rental. First, you have some time to look at questions 1 to 5.', lang: 'en-GB', accent: 'british_rp', timestampSec: 0 },
    { speaker: 'Tom', role: 'Manager', text: 'Good afternoon, Harbourview Cycle Hire. Tom speaking. How can I help you today?', lang: 'en-GB', accent: 'british_rp', timestampSec: 18 },
    { speaker: 'Priya', role: 'Customer', text: "Hi Tom! I'm calling to reserve bikes for a coastal ride next month. My name is Priya Subramanian.", lang: 'en-CA', accent: 'canadian', timestampSec: 26 },
    { speaker: 'Tom', role: 'Manager', text: 'Lovely to hear from you, Priya. Could you spell your surname for the booking sheet, please?', lang: 'en-GB', accent: 'british_rp', timestampSec: 34 },
    { speaker: 'Priya', role: 'Customer', text: 'Sure, it is S - U - B - R - A - M - A - N - I - A - N. Just one N in the middle, not double N.', lang: 'en-CA', accent: 'canadian', timestampSec: 42, questionRef: 1 },
    { speaker: 'Tom', role: 'Manager', text: 'Got it, single N. Which date in November would you like to collect the bicycles?', lang: 'en-GB', accent: 'british_rp', timestampSec: 52 },
    { speaker: 'Priya', role: 'Customer', text: 'We thought about Friday the 7th, actually no, our train arrives late on Friday, so Saturday the 8th of November works best.', lang: 'en-CA', accent: 'canadian', timestampSec: 60, questionRef: 2 },
    { speaker: 'Tom', role: 'Manager', text: 'Saturday the 8th it is. Which cycle package are you interested in?', lang: 'en-GB', accent: 'british_rp', timestampSec: 70 },
    { speaker: 'Priya', role: 'Customer', text: 'Do you still have the tandem cruisers available?', lang: 'en-CA', accent: 'canadian', timestampSec: 76 },
    { speaker: 'Tom', role: 'Manager', text: 'Both tandem cruisers are booked out for a wedding party, but our electric touring bikes are ready and ideal for the headland hills.', lang: 'en-GB', accent: 'british_rp', timestampSec: 82, questionRef: 3 },
    { speaker: 'Priya', role: 'Customer', text: 'Electric touring sounds even better! Let us book those instead.', lang: 'en-CA', accent: 'canadian', timestampSec: 92, questionRef: 3 },
    { speaker: 'Tom', role: 'Manager', text: 'Excellent. How many riders will be taking part?', lang: 'en-GB', accent: 'british_rp', timestampSec: 98 },
    { speaker: 'Priya', role: 'Customer', text: 'Originally eight friends signed up, but three caught a cold this week, so we are down to five riders.', lang: 'en-CA', accent: 'canadian', timestampSec: 105, questionRef: 4 },
    { speaker: 'Tom', role: 'Manager', text: 'Five riders noted. And what about frame sizing or special accessories? Do you need a child seat?', lang: 'en-GB', accent: 'british_rp', timestampSec: 115 },
    { speaker: 'Priya', role: 'Customer', text: 'My cousin usually needs a child seat, though she is staying in town. We all definitely need rear pannier bags for our picnic gear.', lang: 'en-CA', accent: 'canadian', timestampSec: 124, questionRef: 5 },
    { speaker: 'Announcer', role: 'Examiner', text: 'Before you hear the rest of the conversation, you have some time to look at questions 6 to 10.', lang: 'en-GB', accent: 'british_rp', timestampSec: 145 },
    { speaker: 'Tom', role: 'Manager', text: 'Your equipment locker beside the wharf is accessed by an alphanumeric PIN. Write down B R - 4 1 8. Remember the last digit is eight, not nine.', lang: 'en-GB', accent: 'british_rp', timestampSec: 165, questionRef: 6 },
    { speaker: 'Priya', role: 'Customer', text: 'BR-418, clear. Which afternoon coastal route do you recommend?', lang: 'en-CA', accent: 'canadian', timestampSec: 176 },
    { speaker: 'Tom', role: 'Manager', text: 'Most beginners avoid the steep Quarry Ridge Loop and pick the flat Lighthouse Trail instead.', lang: 'en-GB', accent: 'british_rp', timestampSec: 184, questionRef: 7 },
    { speaker: 'Priya', role: 'Customer', text: 'Lighthouse Trail sounds perfect. Should we bring safety locks?', lang: 'en-CA', accent: 'canadian', timestampSec: 194 },
    { speaker: 'Tom', role: 'Manager', text: 'We supply locks free of charge, though if you want a spare battery charger for the return trip, that is available for a small hire fee.', lang: 'en-GB', accent: 'british_rp', timestampSec: 202, questionRef: 8 },
    { speaker: 'Priya', role: 'Customer', text: 'Yes, let us hire a spare charger just in case. What is the deposit today?', lang: 'en-CA', accent: 'canadian', timestampSec: 214 },
    { speaker: 'Tom', role: 'Manager', text: 'The total weekend hire comes to 180 pounds, and we only take a third upfront, so 60 pounds today.', lang: 'en-GB', accent: 'british_rp', timestampSec: 222, questionRef: 9 },
    { speaker: 'Priya', role: 'Customer', text: 'Sixty pounds is very reasonable. May I have the booking confirmation number?', lang: 'en-CA', accent: 'canadian', timestampSec: 232 },
    { speaker: 'Tom', role: 'Manager', text: 'Certainly, it is HVC-7356. Careful, that ends in 56, not 65.', lang: 'en-GB', accent: 'british_rp', timestampSec: 240, questionRef: 10 },
    { speaker: 'Priya', role: 'Customer', text: 'HVC-7356. Thank you so much, Tom!', lang: 'en-CA', accent: 'canadian', timestampSec: 250 },
    { speaker: 'Announcer', role: 'Examiner', text: 'That is the end of Section 1.', lang: 'en-GB', accent: 'british_rp', timestampSec: 260 }
  ],
  2: [
    { speaker: 'Announcer', role: 'Examiner', text: 'Section 2. You will hear Ewan Campbell, Head Curator of the Kelvin Botanic Glasshouse and Arboretum, introducing the grounds to new visitors. First, look at questions 11 to 15.', lang: 'en-GB', accent: 'british_rp', timestampSec: 0 },
    { speaker: 'Ewan', role: 'Curator', text: 'Welcome aboard at the Kelvin Botanic Glasshouse. You are standing at the South Ticket Gate right now.', lang: 'en-GB', accent: 'scottish', timestampSec: 20 },
    { speaker: 'Ewan', role: 'Curator', text: 'Walk straight north across the stone plaza and you will enter Location C, the Palm Conservatory dome.', lang: 'en-GB', accent: 'scottish', timestampSec: 32, questionRef: 11 },
    { speaker: 'Ewan', role: 'Curator', text: 'Rather than heading east toward the duck pond, turn sharply west behind the stone wall to reach Location A, our Alpine Rockery.', lang: 'en-GB', accent: 'scottish', timestampSec: 46, questionRef: 12 },
    { speaker: 'Ewan', role: 'Curator', text: 'Directly opposite the conservatory exit on the far eastern edge lies Location E, the Heritage Seed Library.', lang: 'en-GB', accent: 'scottish', timestampSec: 60, questionRef: 13 },
    { speaker: 'Ewan', role: 'Curator', text: 'Just south of the seed library, shaded by ancient weeping willows, you will find Location D, the Tea Pavilion.', lang: 'en-GB', accent: 'scottish', timestampSec: 74, questionRef: 14 },
    { speaker: 'Ewan', role: 'Curator', text: 'Finally, perched in the quiet northwest corner beside the bamboo fence is Location B, the Orchid Research Annex.', lang: 'en-GB', accent: 'scottish', timestampSec: 88, questionRef: 15 },
    { speaker: 'Announcer', role: 'Examiner', text: 'Now listen and answer questions 16 to 20.', lang: 'en-GB', accent: 'british_rp', timestampSec: 105 },
    { speaker: 'Ewan', role: 'Curator', text: 'On winter weekdays, last entry into the heated glasshouses moves forward from 17:00 to 16:15 sharp.', lang: 'en-GB', accent: 'scottish', timestampSec: 120, questionRef: 16 },
    { speaker: 'Ewan', role: 'Curator', text: 'Guided botanical sketching sessions run exclusively on the second Saturday of every month, not every weekend.', lang: 'en-GB', accent: 'scottish', timestampSec: 136, questionRef: 17 },
    { speaker: 'Ewan', role: 'Curator', text: 'Although annual family passes cover parking, day-ticket visitors must scan a QR voucher at the exit kiosk.', lang: 'en-GB', accent: 'scottish', timestampSec: 152, questionRef: 18 },
    { speaker: 'Ewan', role: 'Curator', text: 'Before stepping into the Orchid Annex, visitors must wipe their shoe soles on the disinfectant mat at the threshold.', lang: 'en-GB', accent: 'scottish', timestampSec: 168, questionRef: 19 },
    { speaker: 'Ewan', role: 'Curator', text: 'All rainwater collected from the conservatory roof gutters is channeled straight into our underground cisterns for irrigation.', lang: 'en-GB', accent: 'scottish', timestampSec: 184, questionRef: 20 },
    { speaker: 'Announcer', role: 'Examiner', text: 'That is the end of Section 2.', lang: 'en-GB', accent: 'british_rp', timestampSec: 200 }
  ],
  3: [
    { speaker: 'Announcer', role: 'Examiner', text: 'Section 3. You will hear Professor Helen Brooks discussing an urban acoustics dissertation with two civil engineering students, Liam and Maya. First, look at questions 21 to 25.', lang: 'en-GB', accent: 'british_rp', timestampSec: 0 },
    { speaker: 'Prof. Brooks', role: 'Tutor', text: 'Good morning, Liam and Maya. Let us confirm who owns each part of your quiet-pavement trial before submission.', lang: 'en-GB', accent: 'british_rp', timestampSec: 20 },
    { speaker: 'Maya', role: 'Student', text: 'Liam initially proposed using rubberized bitumen, but I ran the laboratory tire-roll decibel scans across all six mixes.', lang: 'en-US', accent: 'general_american', timestampSec: 32, questionRef: 21 },
    { speaker: 'Liam', role: 'Student', text: 'And while Maya looked skeptical at first, I compiled the nighttime municipal traffic-speed datasets from the highway agency.', lang: 'en-AU', accent: 'australian', timestampSec: 46, questionRef: 22 },
    { speaker: 'Prof. Brooks', role: 'Tutor', text: 'I personally negotiated the overnight lane-closure permits with the city transport office so your field recordings could proceed safely.', lang: 'en-GB', accent: 'british_rp', timestampSec: 60, questionRef: 23 },
    { speaker: 'Maya', role: 'Student', text: 'Liam handled the initial spreadsheet layout, yet I coded the spectral frequency filter script that stripped out wind interference.', lang: 'en-US', accent: 'general_american', timestampSec: 74, questionRef: 24 },
    { speaker: 'Liam', role: 'Student', text: 'Then I modeled the long-term freeze-thaw drainage lifecycle costs across a twenty-year maintenance horizon.', lang: 'en-AU', accent: 'australian', timestampSec: 88, questionRef: 25 },
    { speaker: 'Announcer', role: 'Examiner', text: 'Now listen and answer questions 26 to 30.', lang: 'en-GB', accent: 'british_rp', timestampSec: 105 },
    { speaker: 'Prof. Brooks', role: 'Tutor', text: 'What was the main unexpected limitation you encountered in porous asphalt?', lang: 'en-GB', accent: 'british_rp', timestampSec: 120 },
    { speaker: 'Liam', role: 'Student', text: 'Everyone worried about structural cracking, yet our real hurdle was fine leaf debris clogging the surface pores after autumn storms.', lang: 'en-AU', accent: 'australian', timestampSec: 132, questionRef: 26 },
    { speaker: 'Maya', role: 'Student', text: 'For the concluding chapter, Prof. Brooks recommended focusing more on hospital-zone noise benchmarks rather than motorway barriers.', lang: 'en-US', accent: 'general_american', timestampSec: 148, questionRef: 27 },
    { speaker: 'Liam', role: 'Student', text: 'And unexpectedly, local cyclists—not taxi unions—raised the sharpest objections regarding wet-weather grip on coarse test strips.', lang: 'en-AU', accent: 'australian', timestampSec: 164, questionRef: 28 },
    { speaker: 'Maya', role: 'Student', text: 'We recommend bi-annual maintenance using vacuum sweepers to restore pore acoustics without resurfacing.', lang: 'en-US', accent: 'general_american', timestampSec: 180, questionRef: 29 },
    { speaker: 'Prof. Brooks', role: 'Tutor', text: 'Excellent. Note that the final poster showcase moved from Hall B to Atrium 214.', lang: 'en-GB', accent: 'british_rp', timestampSec: 196, questionRef: 30 },
    { speaker: 'Announcer', role: 'Examiner', text: 'That is the end of Section 3.', lang: 'en-GB', accent: 'british_rp', timestampSec: 210 }
  ],
  4: [
    { speaker: 'Announcer', role: 'Examiner', text: 'Section 4. You will hear a university lecture by Professor Julian Mercer on ancient Silk Road hydraulic networks and qanat engineering. First, look at questions 31 to 40.', lang: 'en-GB', accent: 'british_rp', timestampSec: 0 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Today we examine qanats—underground gently sloping aqueducts perfected across arid plateaus to deliver mountain groundwater without pumps.', lang: 'en-GB', accent: 'british_rp', timestampSec: 22 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Rather than digging open canals exposed to desert heat, builders tapped deep upland reserves by sinking a primary vertical bore called the mother well.', lang: 'en-GB', accent: 'british_rp', timestampSec: 36, questionRef: 31 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'By keeping water completely subterranean inside cool gravel channels, qanats prevented losses through surface evaporation.', lang: 'en-GB', accent: 'british_rp', timestampSec: 52, questionRef: 32 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Every twenty to thirty meters along the tunnel line, crews carved access shafts that simultaneously supplied vital ventilation and spoil removal.', lang: 'en-GB', accent: 'british_rp', timestampSec: 68, questionRef: 33 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Master surveyors maintained a remarkably subtle downward gradient, rarely steeper than one meter per thousand, preventing erosion of the clay walls.', lang: 'en-GB', accent: 'british_rp', timestampSec: 84, questionRef: 34 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Unlike surface rivers, qanats rely exclusively on passive gravity, ensuring aquifers cannot be over-pumped beyond natural seasonal recharge.', lang: 'en-GB', accent: 'british_rp', timestampSec: 100, questionRef: 35 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'In loose sandy strata, engineers reinforced weak tunnel ceilings using interlocking fired rings of terracotta known simply as hoops.', lang: 'en-GB', accent: 'british_rp', timestampSec: 116, questionRef: 36 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Equitable water distribution across oasis farms depended on a calibrated copper bowl clock—a floating clepsydra—measuring share duration.', lang: 'en-GB', accent: 'british_rp', timestampSec: 132, questionRef: 37 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'As subterranean flows neared historic towns, they descended into domed subterranean reservoirs called cisterns paired with passive windcatchers.', lang: 'en-GB', accent: 'british_rp', timestampSec: 148, questionRef: 38 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Sadly, rapid modern adoption of deep electric boreholes caused widespread groundwater drawdown, drying out centuries-old qanat outlets.', lang: 'en-GB', accent: 'british_rp', timestampSec: 164, questionRef: 39 },
    { speaker: 'Prof. Mercer', role: 'Professor', text: 'Contemporary hydrologists therefore study qanat maintenance guilds as models for sustainable community stewardship in dryland basins.', lang: 'en-GB', accent: 'british_rp', timestampSec: 180, questionRef: 40 },
    { speaker: 'Announcer', role: 'Examiner', text: 'That is the end of the listening test.', lang: 'en-GB', accent: 'british_rp', timestampSec: 196 }
  ]
};

export const LISTENING_SET_B_QUESTIONS = [
  // Section 1: Harbourview Cycle Hire (Q1-Q10)
  {
    id: 'lsn_b_q01', questionNumber: 1, sectionNumber: 1, groupId: 's1_setB_q1_5', groupOrder: 1, groupTitle: 'Harbourview Cycle Hire: Booking Details',
    type: 'form_completion', prompt: 'Surname of lead cyclist:', instruction: 'Write ONE WORD ONLY.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'SUBRAMANIAN', acceptedAnswers: ['SUBRAMANIAN', 'Subramanian', 'subramanian'], audioTimestampSeconds: 42, targetAccent: 'canadian',
    distractorAnalysis: { trapType: 'spelling', deceptiveTrapToken: 'Subramannian', linguisticPivotMarker: 'Just one N in the middle, not double N', correctExplanation: 'Clarified single N in the middle of the surname.', explanationId: 'Ejaan dikonfirmasi hanya satu huruf N di tengah.' }
  },
  {
    id: 'lsn_b_q02', questionNumber: 2, sectionNumber: 1, groupId: 's1_setB_q1_5', groupOrder: 2, groupTitle: 'Harbourview Cycle Hire: Booking Details',
    type: 'form_completion', prompt: 'Confirmed bicycle collection date in November:', instruction: 'Write ONE WORD AND/OR A NUMBER.', wordLimit: 'ONE WORD AND/OR A NUMBER',
    correctAnswer: '8th', acceptedAnswers: ['8th', '8', '8th November', 'November 8', 'Saturday 8th'], audioTimestampSeconds: 60, targetAccent: 'canadian',
    distractorAnalysis: { trapType: 'date_shift', deceptiveTrapToken: '7th', linguisticPivotMarker: 'our train arrives late on Friday, so Saturday the 8th of November works best', correctExplanation: 'Shifted from Friday 7th to Saturday 8th.', explanationId: 'Jadwal bergeser dari Jumat tanggal 7 menjadi Sabtu tanggal 8.' }
  },
  {
    id: 'lsn_b_q03', questionNumber: 3, sectionNumber: 1, groupId: 's1_setB_q1_5', groupOrder: 3, groupTitle: 'Harbourview Cycle Hire: Booking Details',
    type: 'form_completion', prompt: 'Selected bicycle rental package:', instruction: 'Write NO MORE THAN TWO WORDS.', wordLimit: 'NO MORE THAN TWO WORDS',
    correctAnswer: 'electric touring', acceptedAnswers: ['electric touring', 'Electric touring', 'electric touring bikes'], audioTimestampSeconds: 82, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'tandem cruisers', linguisticPivotMarker: 'Both tandem cruisers are booked out... our electric touring bikes are ready', correctExplanation: 'Tandems unavailable; selected electric touring.', explanationId: 'Tandem sudah penuh sehingga memilih electric touring.' }
  },
  {
    id: 'lsn_b_q04', questionNumber: 4, sectionNumber: 1, groupId: 's1_setB_q1_5', groupOrder: 4, groupTitle: 'Harbourview Cycle Hire: Booking Details',
    type: 'form_completion', prompt: 'Final confirmed number of riders:', instruction: 'Write ONE NUMBER ONLY.', wordLimit: 'ONE NUMBER ONLY',
    correctAnswer: '5', acceptedAnswers: ['5', 'five', 'Five'], audioTimestampSeconds: 105, targetAccent: 'canadian',
    distractorAnalysis: { trapType: 'subtraction', deceptiveTrapToken: '8', linguisticPivotMarker: 'Originally eight friends signed up, but three caught a cold... down to five', correctExplanation: '8 minus 3 equals 5 riders.', explanationId: '8 dikurangi 3 orang yang sakit menjadi 5 peserta.' }
  },
  {
    id: 'lsn_b_q05', questionNumber: 5, sectionNumber: 1, groupId: 's1_setB_q1_5', groupOrder: 5, groupTitle: 'Harbourview Cycle Hire: Booking Details',
    type: 'form_completion', prompt: 'Requested accessory for picnic gear:', instruction: 'Write NO MORE THAN TWO WORDS.', wordLimit: 'NO MORE THAN TWO WORDS',
    correctAnswer: 'pannier bags', acceptedAnswers: ['pannier bags', 'rear pannier bags', 'Pannier bags'], audioTimestampSeconds: 124, targetAccent: 'canadian',
    distractorAnalysis: { trapType: 'negation', deceptiveTrapToken: 'child seat', linguisticPivotMarker: 'she is staying in town. We all definitely need rear pannier bags', correctExplanation: 'Child seat not needed; pannier bags requested.', explanationId: 'Kursi anak tidak diperlukan; yang diminta adalah pannier bags.' }
  },
  {
    id: 'lsn_b_q06', questionNumber: 6, sectionNumber: 1, groupId: 's1_setB_q6_10', groupOrder: 1, groupTitle: 'Harbourview Cycle Hire: Logistics & Payment',
    type: 'form_completion', prompt: 'Wharf equipment locker access PIN:', instruction: 'Write ONE WORD AND/OR A NUMBER.', wordLimit: 'ONE WORD AND/OR A NUMBER',
    correctAnswer: 'BR-418', acceptedAnswers: ['BR-418', 'BR418', 'br-418'], audioTimestampSeconds: 165, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'spelling', deceptiveTrapToken: 'BR-419', linguisticPivotMarker: 'last digit is eight, not nine', correctExplanation: 'Corrected ending digit to 8.', explanationId: 'Digit terakhir dikonfirmasi angka 8, bukan 9.' }
  },
  {
    id: 'lsn_b_q07', questionNumber: 7, sectionNumber: 1, groupId: 's1_setB_q6_10', groupOrder: 2, groupTitle: 'Harbourview Cycle Hire: Logistics & Payment',
    type: 'form_completion', prompt: 'Recommended flat coastal route:', instruction: 'Write NO MORE THAN TWO WORDS.', wordLimit: 'NO MORE THAN TWO WORDS',
    correctAnswer: 'Lighthouse Trail', acceptedAnswers: ['Lighthouse Trail', 'lighthouse trail'], audioTimestampSeconds: 184, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'Quarry Ridge Loop', linguisticPivotMarker: 'avoid the steep Quarry Ridge Loop and pick the flat Lighthouse Trail', correctExplanation: 'Chose Lighthouse Trail over Quarry Ridge Loop.', explanationId: 'Memilih rute datar Lighthouse Trail.' }
  },
  {
    id: 'lsn_b_q08', questionNumber: 8, sectionNumber: 1, groupId: 's1_setB_q6_10', groupOrder: 3, groupTitle: 'Harbourview Cycle Hire: Logistics & Payment',
    type: 'form_completion', prompt: 'Additional item rented for a small fee:', instruction: 'Write NO MORE THAN TWO WORDS.', wordLimit: 'NO MORE THAN TWO WORDS',
    correctAnswer: 'spare charger', acceptedAnswers: ['spare charger', 'battery charger', 'Spare charger'], audioTimestampSeconds: 202, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'safety locks', linguisticPivotMarker: 'supply locks free of charge... spare battery charger... hire fee', correctExplanation: 'Locks are free; spare charger is hired.', explanationId: 'Kunci gratis; yang disewa adalah spare charger.' }
  },
  {
    id: 'lsn_b_q09', questionNumber: 9, sectionNumber: 1, groupId: 's1_setB_q6_10', groupOrder: 4, groupTitle: 'Harbourview Cycle Hire: Logistics & Payment',
    type: 'form_completion', prompt: 'Upfront deposit payable today (£):', instruction: 'Write ONE NUMBER ONLY.', wordLimit: 'ONE NUMBER ONLY',
    correctAnswer: '60', acceptedAnswers: ['60', '£60', '60 pounds'], audioTimestampSeconds: 222, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'currency', deceptiveTrapToken: '180', linguisticPivotMarker: 'total weekend hire comes to 180 pounds, and we only take a third upfront, so 60', correctExplanation: 'One third of £180 equals £60.', explanationId: 'Sepertiga dari total £180 adalah £60.' }
  },
  {
    id: 'lsn_b_q10', questionNumber: 10, sectionNumber: 1, groupId: 's1_setB_q6_10', groupOrder: 5, groupTitle: 'Harbourview Cycle Hire: Logistics & Payment',
    type: 'form_completion', prompt: 'Booking confirmation code:', instruction: 'Write ONE WORD AND/OR A NUMBER.', wordLimit: 'ONE WORD AND/OR A NUMBER',
    correctAnswer: 'HVC-7356', acceptedAnswers: ['HVC-7356', 'HVC7356', 'hvc-7356'], audioTimestampSeconds: 240, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'spelling', deceptiveTrapToken: 'HVC-7365', linguisticPivotMarker: 'Careful, that ends in 56, not 65', correctExplanation: 'Confirmed ending digits 56.', explanationId: 'Kode berakhir 56, bukan 65.' }
  },

  // Section 2: Kelvin Botanic Glasshouse (Q11-Q20)
  {
    id: 'lsn_b_q11', questionNumber: 11, sectionNumber: 2, groupId: 's2_setB_q11_15', groupOrder: 1, groupTitle: 'Kelvin Botanic Map Orientation',
    type: 'map_labelling', prompt: 'Palm Conservatory dome:', instruction: 'Choose the correct letter A–G.', options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    correctAnswer: 'C', acceptedAnswers: ['C', 'c'], audioTimestampSeconds: 32, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'cardinal_direction', deceptiveTrapToken: 'D', linguisticPivotMarker: 'Walk straight north across the stone plaza and you will enter Location C', correctExplanation: 'Due north of South Ticket Gate.', explanationId: 'Berada tepat di utara gerbang selatan (Lokasi C).' }
  },
  {
    id: 'lsn_b_q12', questionNumber: 12, sectionNumber: 2, groupId: 's2_setB_q11_15', groupOrder: 2, groupTitle: 'Kelvin Botanic Map Orientation',
    type: 'map_labelling', prompt: 'Alpine Rockery:', instruction: 'Choose the correct letter A–G.', options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    correctAnswer: 'A', acceptedAnswers: ['A', 'a'], audioTimestampSeconds: 46, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'cardinal_direction', deceptiveTrapToken: 'E', linguisticPivotMarker: 'turn sharply west behind the stone wall to reach Location A', correctExplanation: 'West behind the stone wall.', explanationId: 'Di sebelah barat di balik dinding batu (Lokasi A).' }
  },
  {
    id: 'lsn_b_q13', questionNumber: 13, sectionNumber: 2, groupId: 's2_setB_q11_15', groupOrder: 3, groupTitle: 'Kelvin Botanic Map Orientation',
    type: 'map_labelling', prompt: 'Heritage Seed Library:', instruction: 'Choose the correct letter A–G.', options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    correctAnswer: 'E', acceptedAnswers: ['E', 'e'], audioTimestampSeconds: 60, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'cardinal_direction', deceptiveTrapToken: 'B', linguisticPivotMarker: 'far eastern edge lies Location E', correctExplanation: 'Far eastern boundary.', explanationId: 'Di tepi paling timur kompleks (Lokasi E).' }
  },
  {
    id: 'lsn_b_q14', questionNumber: 14, sectionNumber: 2, groupId: 's2_setB_q11_15', groupOrder: 4, groupTitle: 'Kelvin Botanic Map Orientation',
    type: 'map_labelling', prompt: 'Tea Pavilion:', instruction: 'Choose the correct letter A–G.', options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    correctAnswer: 'D', acceptedAnswers: ['D', 'd'], audioTimestampSeconds: 74, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'cardinal_direction', deceptiveTrapToken: 'E', linguisticPivotMarker: 'Just south of the seed library, shaded by ancient weeping willows', correctExplanation: 'South of Location E.', explanationId: 'Tepat di selatan perpustakaan benih (Lokasi D).' }
  },
  {
    id: 'lsn_b_q15', questionNumber: 15, sectionNumber: 2, groupId: 's2_setB_q11_15', groupOrder: 5, groupTitle: 'Kelvin Botanic Map Orientation',
    type: 'map_labelling', prompt: 'Orchid Research Annex:', instruction: 'Choose the correct letter A–G.', options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    correctAnswer: 'B', acceptedAnswers: ['B', 'b'], audioTimestampSeconds: 88, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'cardinal_direction', deceptiveTrapToken: 'A', linguisticPivotMarker: 'northwest corner beside the bamboo fence is Location B', correctExplanation: 'Northwest corner.', explanationId: 'Di sudut barat laut dekat pagar bambu (Lokasi B).' }
  },
  {
    id: 'lsn_b_q16', questionNumber: 16, sectionNumber: 2, groupId: 's2_setB_q16_20', groupOrder: 1, groupTitle: 'Kelvin Botanic Visitor Policies',
    type: 'multiple_choice', prompt: 'On winter weekdays, what time is last entry into the heated glasshouses?',
    options: ['A. 17:00', 'B. 16:15', 'C. 15:30'], correctAnswer: 'B', acceptedAnswers: ['B', 'b', '16:15'], audioTimestampSeconds: 120, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'date_shift', deceptiveTrapToken: 'A', linguisticPivotMarker: 'moves forward from 17:00 to 16:15 sharp', correctExplanation: 'Winter last entry is 16:15.', explanationId: 'Jam masuk terakhir musim dingin dimajukan menjadi 16:15.' }
  },
  {
    id: 'lsn_b_q17', questionNumber: 17, sectionNumber: 2, groupId: 's2_setB_q16_20', groupOrder: 2, groupTitle: 'Kelvin Botanic Visitor Policies',
    type: 'multiple_choice', prompt: 'How often are guided botanical sketching sessions held?',
    options: ['A. Every weekend', 'B. Second Saturday of each month', 'C. First Monday of each season'], correctAnswer: 'B', acceptedAnswers: ['B', 'b'], audioTimestampSeconds: 136, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'A', linguisticPivotMarker: 'second Saturday of every month, not every weekend', correctExplanation: 'Monthly on second Saturday.', explanationId: 'Hanya setiap hari Sabtu kedua setiap bulan.' }
  },
  {
    id: 'lsn_b_q18', questionNumber: 18, sectionNumber: 2, groupId: 's2_setB_q16_20', groupOrder: 3, groupTitle: 'Kelvin Botanic Visitor Policies',
    type: 'note_completion', prompt: 'Day-ticket visitors validate parking by scanning a _______ at the exit kiosk.', wordLimit: 'NO MORE THAN TWO WORDS',
    correctAnswer: 'QR voucher', acceptedAnswers: ['QR voucher', 'qr voucher', 'QR code'], audioTimestampSeconds: 152, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'technical_term', deceptiveTrapToken: 'annual pass', linguisticPivotMarker: 'day-ticket visitors must scan a QR voucher', correctExplanation: 'Day visitors require a QR voucher.', explanationId: 'Pengunjung harian memindai QR voucher.' }
  },
  {
    id: 'lsn_b_q19', questionNumber: 19, sectionNumber: 2, groupId: 's2_setB_q16_20', groupOrder: 4, groupTitle: 'Kelvin Botanic Visitor Policies',
    type: 'note_completion', prompt: 'Before entering the Orchid Annex, visitors must wipe shoe soles on the _______ mat.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'disinfectant', acceptedAnswers: ['disinfectant', 'Disinfectant'], audioTimestampSeconds: 168, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'spelling', deceptiveTrapToken: 'welcome', linguisticPivotMarker: 'disinfectant mat at the threshold', correctExplanation: 'Biosecurity disinfectant mat.', explanationId: 'Keset disinfektan di ambang pintu.' }
  },
  {
    id: 'lsn_b_q20', questionNumber: 20, sectionNumber: 2, groupId: 's2_setB_q16_20', groupOrder: 5, groupTitle: 'Kelvin Botanic Visitor Policies',
    type: 'note_completion', prompt: 'Roof rainwater is stored in underground _______ for irrigation.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'cisterns', acceptedAnswers: ['cisterns', 'Cisterns', 'cistern'], audioTimestampSeconds: 184, targetAccent: 'scottish',
    distractorAnalysis: { trapType: 'plural_morphology', deceptiveTrapToken: 'gutters', linguisticPivotMarker: 'channeled straight into our underground cisterns', correctExplanation: 'Stored in cisterns (plural).', explanationId: 'Air disimpan dalam tangki bawah tanah (cisterns).' }
  },

  // Section 3: Quiet Pavement Research Tutorial (Q21-Q30)
  {
    id: 'lsn_b_q21', questionNumber: 21, sectionNumber: 3, groupId: 's3_setB_q21_25', groupOrder: 1, groupTitle: 'Quiet Pavement Voice Attribution',
    type: 'voice_attribution', prompt: 'Executed the laboratory tire-roll decibel scans across six asphalt mixes:', options: ['A. Prof. Brooks', 'B. Liam', 'C. Maya'],
    correctAnswer: 'C', acceptedAnswers: ['C', 'Maya', 'c'], audioTimestampSeconds: 32, targetAccent: 'general_american',
    distractorAnalysis: { trapType: 'voice_attribution', deceptiveTrapToken: 'B', linguisticPivotMarker: 'Liam initially proposed... but I ran the laboratory tire-roll decibel scans', correctExplanation: 'Maya ran the lab scans.', explanationId: 'Maya yang menjalankan pemindaian desibel laboratorium.' }
  },
  {
    id: 'lsn_b_q22', questionNumber: 22, sectionNumber: 3, groupId: 's3_setB_q21_25', groupOrder: 2, groupTitle: 'Quiet Pavement Voice Attribution',
    type: 'voice_attribution', prompt: 'Compiled nighttime municipal traffic-speed datasets:', options: ['A. Prof. Brooks', 'B. Liam', 'C. Maya'],
    correctAnswer: 'B', acceptedAnswers: ['B', 'Liam', 'b'], audioTimestampSeconds: 46, targetAccent: 'australian',
    distractorAnalysis: { trapType: 'voice_attribution', deceptiveTrapToken: 'C', linguisticPivotMarker: 'while Maya looked skeptical at first, I compiled the nighttime municipal traffic-speed datasets', correctExplanation: 'Liam compiled traffic datasets.', explanationId: 'Liam yang menyusun data kecepatan lalu lintas malam.' }
  },
  {
    id: 'lsn_b_q23', questionNumber: 23, sectionNumber: 3, groupId: 's3_setB_q21_25', groupOrder: 3, groupTitle: 'Quiet Pavement Voice Attribution',
    type: 'voice_attribution', prompt: 'Negotiated overnight lane-closure permits with the city transport office:', options: ['A. Prof. Brooks', 'B. Liam', 'C. Maya'],
    correctAnswer: 'A', acceptedAnswers: ['A', 'Prof. Brooks', 'Brooks', 'a'], audioTimestampSeconds: 60, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'voice_attribution', deceptiveTrapToken: 'B', linguisticPivotMarker: 'I personally negotiated the overnight lane-closure permits', correctExplanation: 'Tutor secured the permits.', explanationId: 'Prof. Brooks sendiri yang mengurus izin penutupan lajur.' }
  },
  {
    id: 'lsn_b_q24', questionNumber: 24, sectionNumber: 3, groupId: 's3_setB_q21_25', groupOrder: 4, groupTitle: 'Quiet Pavement Voice Attribution',
    type: 'voice_attribution', prompt: 'Programmed the spectral frequency filter script removing wind noise:', options: ['A. Prof. Brooks', 'B. Liam', 'C. Maya'],
    correctAnswer: 'C', acceptedAnswers: ['C', 'Maya', 'c'], audioTimestampSeconds: 74, targetAccent: 'general_american',
    distractorAnalysis: { trapType: 'voice_attribution', deceptiveTrapToken: 'B', linguisticPivotMarker: 'Liam handled the initial spreadsheet layout, yet I coded the spectral frequency filter script', correctExplanation: 'Maya coded the filter script.', explanationId: 'Maya yang menulis skrip filter frekuensi spektral.' }
  },
  {
    id: 'lsn_b_q25', questionNumber: 25, sectionNumber: 3, groupId: 's3_setB_q21_25', groupOrder: 5, groupTitle: 'Quiet Pavement Voice Attribution',
    type: 'voice_attribution', prompt: 'Modeled twenty-year freeze-thaw drainage lifecycle costs:', options: ['A. Prof. Brooks', 'B. Liam', 'C. Maya'],
    correctAnswer: 'B', acceptedAnswers: ['B', 'Liam', 'b'], audioTimestampSeconds: 88, targetAccent: 'australian',
    distractorAnalysis: { trapType: 'voice_attribution', deceptiveTrapToken: 'A', linguisticPivotMarker: 'Then I modeled the long-term freeze-thaw drainage lifecycle costs', correctExplanation: 'Liam modeled lifecycle costs.', explanationId: 'Liam yang memodelkan biaya siklus 20 tahun.' }
  },
  {
    id: 'lsn_b_q26', questionNumber: 26, sectionNumber: 3, groupId: 's3_setB_q26_30', groupOrder: 1, groupTitle: 'Quiet Pavement Findings & Logistics',
    type: 'multiple_choice', prompt: 'What proved to be the main unexpected obstacle in testing porous asphalt?',
    options: ['A. Structural concrete cracking', 'B. Fine leaf debris clogging surface pores', 'C. Overnight freezing of acoustic microphones'],
    correctAnswer: 'B', acceptedAnswers: ['B', 'b'], audioTimestampSeconds: 132, targetAccent: 'australian',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'A', linguisticPivotMarker: 'Everyone worried about structural cracking, yet our real hurdle was fine leaf debris clogging', correctExplanation: 'Leaf debris pore clogging.', explanationId: 'Kendala utama adalah serpihan daun menyumbat pori-pori aspal.' }
  },
  {
    id: 'lsn_b_q27', questionNumber: 27, sectionNumber: 3, groupId: 's3_setB_q26_30', groupOrder: 2, groupTitle: 'Quiet Pavement Findings & Logistics',
    type: 'multiple_choice', prompt: 'Which area did Prof. Brooks advise expanding in the concluding chapter?',
    options: ['A. Motorway sound-wall heights', 'B. Hospital-zone noise benchmarks', 'C. Underground subway tunnel vibration'],
    correctAnswer: 'B', acceptedAnswers: ['B', 'b'], audioTimestampSeconds: 148, targetAccent: 'general_american',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'A', linguisticPivotMarker: 'focusing more on hospital-zone noise benchmarks rather than motorway barriers', correctExplanation: 'Hospital-zone benchmarks.', explanationId: 'Prioritas adalah tolok ukur kebisingan zona rumah sakit.' }
  },
  {
    id: 'lsn_b_q28', questionNumber: 28, sectionNumber: 3, groupId: 's3_setB_q26_30', groupOrder: 3, groupTitle: 'Quiet Pavement Findings & Logistics',
    type: 'multiple_choice', prompt: 'Which stakeholder group voiced the sharpest objections regarding wet-weather grip?',
    options: ['A. Local cyclists', 'B. Taxi driver unions', 'C. Municipal street cleaners'],
    correctAnswer: 'A', acceptedAnswers: ['A', 'a'], audioTimestampSeconds: 164, targetAccent: 'australian',
    distractorAnalysis: { trapType: 'negation', deceptiveTrapToken: 'B', linguisticPivotMarker: 'local cyclists—not taxi unions—raised the sharpest objections', correctExplanation: 'Local cyclists objected.', explanationId: 'Penolakan utama datang dari pesepeda lokal.' }
  },
  {
    id: 'lsn_b_q29', questionNumber: 29, sectionNumber: 3, groupId: 's3_setB_q26_30', groupOrder: 4, groupTitle: 'Quiet Pavement Findings & Logistics',
    type: 'note_completion', prompt: 'Recommended bi-annual cleaning equipment to restore pore acoustics:', wordLimit: 'NO MORE THAN TWO WORDS',
    correctAnswer: 'vacuum sweepers', acceptedAnswers: ['vacuum sweepers', 'vacuum sweeper', 'Vacuum sweepers'], audioTimestampSeconds: 180, targetAccent: 'general_american',
    distractorAnalysis: { trapType: 'plural_morphology', deceptiveTrapToken: 'resurfacing', linguisticPivotMarker: 'maintenance using vacuum sweepers to restore pore acoustics', correctExplanation: 'Vacuum sweepers restore porosity.', explanationId: 'Menggunakan mesin vacuum sweepers dua kali setahun.' }
  },
  {
    id: 'lsn_b_q30', questionNumber: 30, sectionNumber: 3, groupId: 's3_setB_q26_30', groupOrder: 5, groupTitle: 'Quiet Pavement Findings & Logistics',
    type: 'note_completion', prompt: 'Relocated venue for the final poster showcase:', wordLimit: 'NO MORE THAN TWO WORDS AND/OR A NUMBER',
    correctAnswer: 'Atrium 214', acceptedAnswers: ['Atrium 214', '214', 'atrium 214'], audioTimestampSeconds: 196, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'Hall B', linguisticPivotMarker: 'moved from Hall B to Atrium 214', correctExplanation: 'Moved to Atrium 214.', explanationId: 'Dipindahkan dari Hall B ke Atrium 214.' }
  },

  // Section 4: Ancient Silk Road Qanat Engineering (Q31-Q40)
  {
    id: 'lsn_b_q31', questionNumber: 31, sectionNumber: 4, groupId: 's4_setB_q31_35', groupOrder: 1, groupTitle: 'Qanat Design & Hydrology',
    type: 'summary_completion', prompt: 'Primary vertical bore sunk to tap upland groundwater reserves: the _______ well.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'mother', acceptedAnswers: ['mother', 'Mother'], audioTimestampSeconds: 36, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'technical_term', deceptiveTrapToken: 'access', linguisticPivotMarker: 'primary vertical bore called the mother well', correctExplanation: 'Mother well taps the source aquifer.', explanationId: 'Sumur utama disebut mother well.' }
  },
  {
    id: 'lsn_b_q32', questionNumber: 32, sectionNumber: 4, groupId: 's4_setB_q31_35', groupOrder: 2, groupTitle: 'Qanat Design & Hydrology',
    type: 'summary_completion', prompt: 'Keeping flows subterranean minimizes desert water loss caused by surface _______.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'evaporation', acceptedAnswers: ['evaporation', 'Evaporation'], audioTimestampSeconds: 52, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'technical_term', deceptiveTrapToken: 'pollution', linguisticPivotMarker: 'prevented losses through surface evaporation', correctExplanation: 'Evaporation is prevented underground.', explanationId: 'Mencegah kehilangan air akibat penguapan (evaporation).' }
  },
  {
    id: 'lsn_b_q33', questionNumber: 33, sectionNumber: 4, groupId: 's4_setB_q31_35', groupOrder: 3, groupTitle: 'Qanat Design & Hydrology',
    type: 'summary_completion', prompt: 'Access shafts carved every 20–30 meters supplied spoil removal and _______.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'ventilation', acceptedAnswers: ['ventilation', 'Ventilation'], audioTimestampSeconds: 68, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'spelling', deceptiveTrapToken: 'irrigation', linguisticPivotMarker: 'simultaneously supplied vital ventilation and spoil removal', correctExplanation: 'Provided underground ventilation.', explanationId: 'Menyediakan ventilasi udara (ventilation).' }
  },
  {
    id: 'lsn_b_q34', questionNumber: 34, sectionNumber: 4, groupId: 's4_setB_q31_35', groupOrder: 4, groupTitle: 'Qanat Design & Hydrology',
    type: 'summary_completion', prompt: 'Subtle downward tunnel slope prevents _______ of the clay conduit walls.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'erosion', acceptedAnswers: ['erosion', 'Erosion'], audioTimestampSeconds: 84, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'technical_term', deceptiveTrapToken: 'freezing', linguisticPivotMarker: 'preventing erosion of the clay walls', correctExplanation: 'Gentle slope prevents clay erosion.', explanationId: 'Kemiringan landai mencegah erosi dinding tanah liat.' }
  },
  {
    id: 'lsn_b_q35', questionNumber: 35, sectionNumber: 4, groupId: 's4_setB_q31_35', groupOrder: 5, groupTitle: 'Qanat Design & Hydrology',
    type: 'summary_completion', prompt: 'Qanats rely purely on passive _______ so aquifers are not over-pumped.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'gravity', acceptedAnswers: ['gravity', 'Gravity'], audioTimestampSeconds: 100, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'rejection', deceptiveTrapToken: 'pumps', linguisticPivotMarker: 'rely exclusively on passive gravity', correctExplanation: 'Gravity-only conveyance.', explanationId: 'Mengandalkan gravitasi pasif sepenuhnya.' }
  },
  {
    id: 'lsn_b_q36', questionNumber: 36, sectionNumber: 4, groupId: 's4_setB_q36_40', groupOrder: 1, groupTitle: 'Qanat Construction & Modern Challenges',
    type: 'summary_completion', prompt: 'Weak sandy tunnel ceilings are reinforced with interlocking terracotta rings called _______.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'hoops', acceptedAnswers: ['hoops', 'Hoops', 'hoop'], audioTimestampSeconds: 116, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'plural_morphology', deceptiveTrapToken: 'bricks', linguisticPivotMarker: 'known simply as hoops', correctExplanation: 'Interlocking terracotta hoops.', explanationId: 'Cincin penguat terakota disebut hoops.' }
  },
  {
    id: 'lsn_b_q37', questionNumber: 37, sectionNumber: 4, groupId: 's4_setB_q36_40', groupOrder: 2, groupTitle: 'Qanat Construction & Modern Challenges',
    type: 'summary_completion', prompt: 'Irrigation share times were regulated using a calibrated copper bowl clock known as a floating _______.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'clepsydra', acceptedAnswers: ['clepsydra', 'Clepsydra'], audioTimestampSeconds: 132, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'spelling', deceptiveTrapToken: 'pendulum', linguisticPivotMarker: 'a floating clepsydra—measuring share duration', correctExplanation: 'Ancient water clock (clepsydra).', explanationId: 'Jam air kuno disebut clepsydra.' }
  },
  {
    id: 'lsn_b_q38', questionNumber: 38, sectionNumber: 4, groupId: 's4_setB_q36_40', groupOrder: 3, groupTitle: 'Qanat Construction & Modern Challenges',
    type: 'summary_completion', prompt: 'Domed underground town water tanks paired with windcatchers are called _______.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'cisterns', acceptedAnswers: ['cisterns', 'Cisterns', 'cistern'], audioTimestampSeconds: 148, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'plural_morphology', deceptiveTrapToken: 'basins', linguisticPivotMarker: 'domed subterranean reservoirs called cisterns', correctExplanation: 'Domed cisterns keep water cool.', explanationId: 'Penampung air berkubah disebut cisterns.' }
  },
  {
    id: 'lsn_b_q39', questionNumber: 39, sectionNumber: 4, groupId: 's4_setB_q36_40', groupOrder: 4, groupTitle: 'Qanat Construction & Modern Challenges',
    type: 'summary_completion', prompt: 'Modern deep electric boreholes triggered widespread groundwater _______ drying qanat outlets.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'drawdown', acceptedAnswers: ['drawdown', 'Drawdown'], audioTimestampSeconds: 164, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'technical_term', deceptiveTrapToken: 'flooding', linguisticPivotMarker: 'caused widespread groundwater drawdown', correctExplanation: 'Drawdown lowers the water table.', explanationId: 'Penurunan muka air tanah disebut drawdown.' }
  },
  {
    id: 'lsn_b_q40', questionNumber: 40, sectionNumber: 4, groupId: 's4_setB_q36_40', groupOrder: 5, groupTitle: 'Qanat Construction & Modern Challenges',
    type: 'summary_completion', prompt: 'Contemporary hydrologists treat qanat guilds as models of sustainable community _______.', wordLimit: 'ONE WORD ONLY',
    correctAnswer: 'stewardship', acceptedAnswers: ['stewardship', 'Stewardship'], audioTimestampSeconds: 180, targetAccent: 'british_rp',
    distractorAnalysis: { trapType: 'spelling', deceptiveTrapToken: 'ownership', linguisticPivotMarker: 'models for sustainable community stewardship', correctExplanation: 'Community stewardship sustains shared water.', explanationId: 'Tata kelola bersama berkelanjutan disebut stewardship.' }
  }
];
