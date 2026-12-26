// Master Inventory: 5 Official IELTS General Training Mock Batteries (Packs 1-5)
// Expanded Pool: 9 distinct authentic GT passages (3x S1, 3x S2, 3x S3) + 36 unique passage-specific Qs (4 per passage)
// Fixes Audit Bug 2: totalQuestions ALWAYS equals actual delivered question count (12, never hardcoded 40).

import { ExamPackageContent, ExamQuestionItem } from '../../types';
import { assembleRandomizedExam } from '../../lib/examRandomizer';

// ============================================================================
// 9 DISTINCT AUTHENTIC GENERAL TRAINING PASSAGES
// ============================================================================
// Section 1: Everyday Social Survival (Notices, Ads, Schedules)
const GT_S1_TEXT_A = `COMMUNITY SERVICES & RECREATION FACILITIES GUIDE
Welcome to the Borough of Westgate Community Recreation Hub. Our multipurpose sports center provides state-of-the-art facilities for residents. Aquatic facilities comprise an Olympic-sized 50-meter heated lap pool, a zero-depth children's splash pool, and a hydrotherapy spa reserved for rehabilitation patients during weekday mornings from 08:00 to 11:30. Casual swim admission is $6.50 for adults and $4.00 for concession cardholders.

Gymnasium induction sessions are mandatory for all new gym members. Certified fitness trainers conduct 45-minute biomechanical orientations covering equipment operation, emergency stop cords, and free-weight etiquette. Lockers operate with rechargeable RFID wristbands available at reception for a refundable $5.00 deposit. Personal belongings must not be left overnight; security staff clear and audit all uncollected locker contents daily at 22:30.`;

const GT_S1_TEXT_B = `METROLINE SMART CARD FARE & REFUND REGULATIONS
Commuters using the MetroLine bus and light-rail network must tap on and tap off with an active MetroCard. Single-zone peak fares (07:00–09:30 and 16:30–19:00 weekdays) cost $3.20; off-peak and weekend fares are capped at $2.10 per journey. Daily fares automatically cap at $9.60 across all metropolitan zones once three paid trips are recorded.

Students enrolled full-time at accredited institutions qualify for a 40% fare discount after verifying their student ID at Central Station Booth 4. Lost registered cards can be frozen immediately via the MetroLine mobile app; remaining balances transfer to a replacement card ($6.00 issuing fee) within two business days. Unregistered cards cannot be refunded if lost or damaged.`;

const GT_S1_TEXT_C = `HARBORSIDE RESIDENTIAL TENANCY & BOND GUIDE
When leasing a private apartment through Harborside Property Group, tenants must lodge a security bond equal to four weeks' rent with the State Rental Authority prior to key collection. A detailed Property Condition Report documenting existing marks or appliance wear must be signed and returned within seven calendar days of move-in.

Routine inspections occur twice per year with a minimum of fourteen days' written notice. Emergency maintenance requests—such as burst water pipes, gas leaks, or inoperable front locks—must be telephoned to the 24-hour dispatch line (0800-555-0192). Non-urgent repairs (dripping taps, loose cabinet hinges) are submitted through the resident portal and scheduled within five working days.`;

// Section 2: Workplace Policies, Handbooks & Memos
const GT_S2_TEXT_A = `WORKPLACE HEALTH & ERGONOMIC GUIDELINES FOR HYBRID WORKERS
As part of our commitment to occupational well-being, Apex Global Logistics requires all remote and hybrid personnel to complete an annual Workstation Self-Assessment. Prolonged seated computer tasks impose sustained biomechanical stress on the lumbar spine and cervical vertebrae. To minimize repetitive strain injuries (RSI) and musculoskeletal disorders, workstations must adhere to the following ergonomic standards:

1. Display Monitor Alignment: Position the primary display directly in front of your visual midline at arm's length (50–70 cm). The top border of the monitor casing must align horizontally with eye level when seated upright. Dual-monitor setups must be angled symmetrically at 15 degrees inward to avert neck rotation fatigue.
2. Chair and Lumbar Support: Adjust pneumatic seat height so feet rest flat on the floor with knees flexed at a 90-degree angle. If feet dangle, an adjustable non-slip footrest must be requisitioned via the IT hardware portal.
3. Micro-Breaks and Movement: Strictly follow the 20-20-20 rule. Every 20 minutes, focus gaze on an object at least 20 feet away for 20 seconds. Stand, stretch, and change posture every 45 minutes.`;

const GT_S2_TEXT_B = `ANNUAL LEAVE, SICK PAY & FLEXIBLE HOURS POLICY
Full-time permanent staff at Northbridge Engineering accrue twenty-four paid annual leave days per calendar year, calculated on a pro-rata basis for part-time colleagues. Employees wishing to take five or more consecutive leave days must submit requests via the HR Leave Desk at least three weeks in advance; peak December closures require applications before 15 October.

Paid sick leave provides up to ten days annually without penalty. Absences exceeding two consecutive working days require a signed medical certificate uploaded within 48 hours of returning to duty. Under core-hours flexibility, staff must be reachable between 10:00 and 15:30 Tuesday through Thursday, while start times may vary between 07:30 and 09:30 upon line-manager approval.`;

const GT_S2_TEXT_C = `COMMERCIAL KITCHEN HYGIENE & CHEMICAL STORAGE MEMO
All hospitality staff operating in Oakwood Catering kitchens must strictly enforce color-coded chopping board separation to eliminate cross-contamination: red boards for raw meat, blue for seafood, green for salad produce, and yellow for cooked poultry. Refrigerated walk-in units must maintain temperatures between 1°C and 4°C, logged twice daily at 06:30 and 15:00 on the clipboard beside the compressor door.

Concentrated sanitizers, caustic oven degreasers, and bleach solutions must never be stored on open food-preparation racks. All chemical containers require intact manufacturer labels and remain locked inside the ventilated utility cabinet in Corridor B. Any chemical spill must be isolated with absorbent spill mats and reported immediately to the Duty Shift Supervisor.`;

// Section 3: General-Interest Feature Articles
const GT_S3_TEXT_A = `THE EVOLUTION OF APPRENTICESHIP SYSTEMS IN CONTEMPORARY VOCATIONAL TRAINING
For centuries, European guild apprenticeships represented the premier pathway for transferring technical mastery across generations. A master craftsman inducted young novices into trade secrets through decades of direct observation, hands-on tool manipulation, and incremental practice. However, the Industrial Revolution and twentieth-century mechanized mass production marginalized vocational craft, prioritizing narrow assembly-line specialization and academic credentialism over manual craftsmanship.

In the twenty-first century, facing acute deficits of skilled technicians in renewable energy, precision manufacturing, and infrastructure engineering, global economies are rediscovering the power of modern dual-track apprenticeship systems. Leading models in Germany, Switzerland, and Australia integrate classroom theoretical pedagogy with paid on-the-job industrial placement. Apprentices spend three days per week embedded within advanced industrial enterprises and two days mastering CAD design, materials science, and robotics at vocational technical colleges.

Longitudinal economic analyses demonstrate that modern apprenticeships generate extraordinary returns on investment for both enterprises and national treasuries. Participating corporations report substantially reduced recruitment churn and bespoke technical competencies, while apprentices graduate with zero student debt and immediate full-time employment contracts. The contemporary apprenticeship has thus transformed from an archaic historical relic into an agile driver of modern industrial innovation.`;

const GT_S3_TEXT_B = `THE RISE OF URBAN TOOL LIBRARIES & REPAIR CAFÉS
Across densely populated neighborhoods from Rotterdam to Melbourne, a quiet civic movement is challenging disposable consumerism: the urban tool library. Much like public book libraries, tool libraries lend rarely used hardware—from rotary hammer drills and laser levels to sewing machines and camping stoves—for a modest annual membership fee of around $40. Surveys conducted by municipal sustainability offices indicate that an average privately owned electric drill is used for fewer than thirteen minutes over its entire lifetime before ending up in storage or landfill.

Operating alongside these lending hubs are monthly Repair Cafés, where volunteer electricians, seamstresses, and bicycle mechanics coach residents through fixing broken household items free of charge. Rather than dropping off an appliance for invisible backroom service, visitors sit beside mentors holding screwdrivers and soldering irons, gaining practical repair confidence. Early civic evaluations suggest participating districts divert up to 18% of small electrical waste away from incineration streams while strengthening neighborhood social cohesion across age groups.`;

const GT_S3_TEXT_C = `URBAN BEEKEEPING & POLLINATOR CORRIDORS
As suburban sprawl and intensive agriculture squeeze wildflower meadows, urban rooftops and railway embankments have emerged as unexpected sanctuaries for honeybees and solitary native pollinators. Surprisingly, multi-year hive monitoring studies in London, Tokyo, and Toronto reveal that city colonies frequently yield more honey per hive and exhibit lower overwintering mortality than neighboring rural apiaries. Urban microclimates stay several degrees warmer during frost spells, while diverse parks, balcony planters, and ornamental avenue trees supply staggered pollen blooms from early spring through late autumn.

Yet urban ecologists caution that unchecked honeybee hive density can backfire if municipal gardens lack floral abundance. Managed honeybees compete aggressively with wild bumblebees and solitary mason bees for limited nectar resources. Leading city planners now prioritize 'pollinator corridors'—continuous strips of pesticide-free native clover, lavender, and thyme linking public parks to rooftop meadows—ensuring both domestic hives and wild insect species thrive in ecological balance.`;

// ============================================================================
// 36 UNIQUE PASSAGE-SPECIFIC GT QUESTIONS (4 per passage)
// ============================================================================
const GT_SET_1_QUESTIONS: ExamQuestionItem[] = [
  // S1-A: Westgate Community Hub
  {
    id: 'ielts_gen_s1a_q1', questionNumber: 1, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_a',
    groupId: 'gt_s1_a_grp', groupOrder: 1, groupTitle: 'Westgate Recreation Hub',
    itemType: 'tfng', passageTitle: 'Westgate Community Recreation Hub', passageText: GT_S1_TEXT_A,
    prompt: 'Rehabilitation patients have exclusive access to the hydrotherapy spa every afternoon.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'FALSE',
    explanation: 'The notice states the spa is reserved for rehabilitation patients during weekday mornings (08:00 to 11:30), not afternoons.',
    explanationId: 'Pemberitahuan menyatakan spa dikhususkan untuk pasien rehabilitasi pada pagi hari kerja (08:00–11:30), bukan sore hari.',
    distractorAnalysis: { deceptiveTrapToken: 'TRUE', linguisticPivotMarker: 'reserved for rehabilitation patients during weekday mornings from 08:00 to 11:30', correctExplanation: 'Morning reservation contradicts afternoon access.', explanationId: 'Jadwal pagi bertentangan dengan sore.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s1a_q2', questionNumber: 2, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_a',
    groupId: 'gt_s1_a_grp', groupOrder: 2, groupTitle: 'Westgate Recreation Hub',
    itemType: 'tfng', passageTitle: 'Westgate Community Recreation Hub', passageText: GT_S1_TEXT_A,
    prompt: 'A refundable deposit of $5.00 is required to obtain an RFID locker wristband.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'TRUE',
    explanation: 'The guide confirms RFID wristbands require a refundable $5.00 deposit at reception.',
    explanationId: 'Panduan mengonfirmasi gelang RFID memerlukan deposit $5.00 yang dapat dikembalikan.',
    distractorAnalysis: { deceptiveTrapToken: 'FALSE', linguisticPivotMarker: 'available at reception for a refundable $5.00 deposit', correctExplanation: 'Directly confirmed by the text.', explanationId: 'Didukung langsung oleh teks.', trapType: 'currency' }
  },
  {
    id: 'ielts_gen_s1a_q3', questionNumber: 3, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_a',
    groupId: 'gt_s1_a_grp', groupOrder: 3, groupTitle: 'Westgate Recreation Hub',
    itemType: 'sentence_completion', passageTitle: 'Westgate Community Recreation Hub', passageText: GT_S1_TEXT_A,
    prompt: 'Personal locker contents are cleared and audited daily by security staff at _______.',
    options: ['22:30', '11:30', '08:00', '18:00'], correctAnswer: '22:30',
    explanation: 'Security staff clear and audit all uncollected locker contents daily at 22:30.',
    explanationId: 'Staf keamanan mengosongkan dan memeriksa loker setiap hari pukul 22:30.',
    distractorAnalysis: { deceptiveTrapToken: '11:30', linguisticPivotMarker: 'clear and audit all uncollected locker contents daily at 22:30', correctExplanation: '22:30 is the exact audit time.', explanationId: '22:30 adalah waktu audit.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s1a_q4', questionNumber: 4, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_a',
    groupId: 'gt_s1_a_grp', groupOrder: 4, groupTitle: 'Westgate Recreation Hub',
    itemType: 'mcq', passageTitle: 'Westgate Community Recreation Hub', passageText: GT_S1_TEXT_A,
    prompt: 'How long is the mandatory gymnasium induction orientation conducted for new members?',
    options: ['45 minutes', '15 minutes', '60 minutes', '90 minutes'], correctAnswer: '45 minutes',
    explanation: 'Certified trainers conduct 45-minute biomechanical orientations for all new gym members.',
    explanationId: 'Pelatih bersertifikat memberikan orientasi biomekanika selama 45 menit.',
    distractorAnalysis: { deceptiveTrapToken: '60 minutes', linguisticPivotMarker: '45-minute biomechanical orientations', correctExplanation: 'Exact duration stated is 45 minutes.', explanationId: 'Durasi resmi adalah 45 menit.', trapType: 'date_shift' }
  },

  // S2-A: Apex Ergonomics
  {
    id: 'ielts_gen_s2a_q1', questionNumber: 5, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_a',
    groupId: 'gt_s2_a_grp', groupOrder: 1, groupTitle: 'Hybrid Ergonomic Guidelines',
    itemType: 'tfng', passageTitle: 'Workplace Health & Ergonomic Guidelines', passageText: GT_S2_TEXT_A,
    prompt: 'The top edge of the computer screen casing should be positioned level with the user\'s eyes.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'TRUE',
    explanation: 'Item 1 confirms the top border of the monitor casing must align horizontally with eye level.',
    explanationId: 'Poin 1 memastikan tepi atas bingkai monitor sejajar secara horizontal dengan tinggi mata.',
    distractorAnalysis: { deceptiveTrapToken: 'FALSE', linguisticPivotMarker: 'top border of the monitor casing must align horizontally with eye level', correctExplanation: 'Matches guideline directly.', explanationId: 'Sesuai dengan arahan panduan.', trapType: 'rejection' }
  },
  {
    id: 'ielts_gen_s2a_q2', questionNumber: 6, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_a',
    groupId: 'gt_s2_a_grp', groupOrder: 2, groupTitle: 'Hybrid Ergonomic Guidelines',
    itemType: 'sentence_completion', passageTitle: 'Workplace Health & Ergonomic Guidelines', passageText: GT_S2_TEXT_A,
    prompt: 'Under the 20-20-20 rule, workers must rest their gaze on an object at least 20 feet away for _______ seconds.',
    options: ['20', '45', '15', '30'], correctAnswer: '20',
    explanation: 'Every 20 minutes, focus 20 feet away for 20 seconds.',
    explanationId: 'Aturan 20-20-20 menganjurkan menatap sejauh 20 kaki selama 20 detik.',
    distractorAnalysis: { deceptiveTrapToken: '45', linguisticPivotMarker: 'focus gaze on an object at least 20 feet away for 20 seconds', correctExplanation: 'Duration is 20 seconds.', explanationId: 'Durasi istirahat mata adalah 20 detik.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s2a_q3', questionNumber: 7, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_a',
    groupId: 'gt_s2_a_grp', groupOrder: 3, groupTitle: 'Hybrid Ergonomic Guidelines',
    itemType: 'mcq', passageTitle: 'Workplace Health & Ergonomic Guidelines', passageText: GT_S2_TEXT_A,
    prompt: 'At what inward angle should dual-monitor setups be positioned to prevent neck rotation strain?',
    options: ['15 degrees inward', '45 degrees inward', '90 degrees inward', 'Flat parallel with zero angle'], correctAnswer: '15 degrees inward',
    explanation: 'Item 1 specifies dual-monitor setups must be angled symmetrically at 15 degrees inward.',
    explanationId: 'Poin 1 menetapkan sudut simetris 15 derajat ke dalam untuk dua monitor.',
    distractorAnalysis: { deceptiveTrapToken: '45 degrees inward', linguisticPivotMarker: 'angled symmetrically at 15 degrees inward', correctExplanation: '15 degrees is the exact ergonomic angle.', explanationId: 'Sudut yang benar adalah 15 derajat.', trapType: 'spelling' }
  },
  {
    id: 'ielts_gen_s2a_q4', questionNumber: 8, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_a',
    groupId: 'gt_s2_a_grp', groupOrder: 4, groupTitle: 'Hybrid Ergonomic Guidelines',
    itemType: 'mcq', passageTitle: 'Workplace Health & Ergonomic Guidelines', passageText: GT_S2_TEXT_A,
    prompt: 'Where should remote employees request an adjustable footrest if their feet do not reach the floor?',
    options: ['The IT hardware portal', 'The building security desk', 'Local municipal council', 'Private retail stationery store'], correctAnswer: 'The IT hardware portal',
    explanation: 'Item 2 directs staff to requisition an adjustable non-slip footrest via the IT hardware portal.',
    explanationId: 'Poin 2 mengarahkan pengajuan sandaran kaki melalui portal perangkat keras TI.',
    distractorAnalysis: { deceptiveTrapToken: 'The building security desk', linguisticPivotMarker: 'requisitioned via the IT hardware portal', correctExplanation: 'IT hardware portal handles ergonomic accessories.', explanationId: 'Portal TI menangani pengadaan sandaran kaki.', trapType: 'out_of_scope' }
  },

  // S3-A: Apprenticeships
  {
    id: 'ielts_gen_s3a_q1', questionNumber: 9, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_a',
    groupId: 'gt_s3_a_grp', groupOrder: 1, groupTitle: 'Contemporary Apprenticeship Systems',
    itemType: 'mcq', passageTitle: 'Evolution of Apprenticeship Systems', passageText: GT_S3_TEXT_A,
    prompt: 'What caused the decline of historical craft apprenticeships during the nineteenth and twentieth centuries?',
    options: [
      'Mechanized mass production and assembly-line specialization.',
      'High government taxation on master craftsmen.',
      'Widespread health pandemics in European workshops.',
      'Legal prohibitions on technical trade secrets.'
    ],
    correctAnswer: 'Mechanized mass production and assembly-line specialization.',
    explanation: 'Paragraph 1 notes mechanized mass production marginalized vocational craft in favor of assembly-line specialization.',
    explanationId: 'Paragraf 1 menjelaskan produksi massal mekanis meminggirkan pemagangan kriya.',
    distractorAnalysis: { deceptiveTrapToken: 'High government taxation on master craftsmen.', linguisticPivotMarker: 'mechanized mass production marginalized vocational craft', correctExplanation: 'Mass production caused the decline.', explanationId: 'Produksi massal adalah penyebab utama.', trapType: 'out_of_scope' }
  },
  {
    id: 'ielts_gen_s3a_q2', questionNumber: 10, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_a',
    groupId: 'gt_s3_a_grp', groupOrder: 2, groupTitle: 'Contemporary Apprenticeship Systems',
    itemType: 'mcq', passageTitle: 'Evolution of Apprenticeship Systems', passageText: GT_S3_TEXT_A,
    prompt: 'According to economic analyses, what key advantage do modern apprentices gain upon graduation?',
    options: [
      'Zero student debt and immediate full-time employment contracts.',
      'Guaranteed ownership stakes in multinational corporations.',
      'Immediate lifetime immunity from corporate layoffs.',
      'Tax-free status for the first ten years of their career.'
    ],
    correctAnswer: 'Zero student debt and immediate full-time employment contracts.',
    explanation: 'Paragraph 3 notes apprentices graduate debt-free with immediate full-time contracts.',
    explanationId: 'Paragraf 3 menyatakan lulusan bebas utang studi dan langsung memperoleh kontrak kerja penuh waktu.',
    distractorAnalysis: { deceptiveTrapToken: 'Immediate lifetime immunity from corporate layoffs.', linguisticPivotMarker: 'zero student debt and immediate full-time employment contracts', correctExplanation: 'Debt-free status and immediate contracts are stated.', explanationId: 'Bebas utang dan kontrak penuh waktu adalah keunggulannya.', trapType: 'unwarranted_generalization' }
  },
  {
    id: 'ielts_gen_s3a_q3', questionNumber: 11, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_a',
    groupId: 'gt_s3_a_grp', groupOrder: 3, groupTitle: 'Contemporary Apprenticeship Systems',
    itemType: 'sentence_completion', passageTitle: 'Evolution of Apprenticeship Systems', passageText: GT_S3_TEXT_A,
    prompt: 'In modern dual-track models, apprentices spend _______ days per week embedded within industrial enterprises.',
    options: ['three', 'two', 'four', 'five'], correctAnswer: 'three',
    explanation: 'Paragraph 2 explains apprentices spend three days in enterprises and two days at vocational colleges.',
    explanationId: 'Paragraf 2 menyebutkan magang bekerja tiga hari di industri dan dua hari di kampus vokasi.',
    distractorAnalysis: { deceptiveTrapToken: 'two', linguisticPivotMarker: 'three days per week embedded within advanced industrial enterprises', correctExplanation: 'Two days are spent at college; three inside enterprises.', explanationId: 'Dua hari di kampus; tiga hari di perusahaan.', trapType: 'opposite_meaning' }
  },
  {
    id: 'ielts_gen_s3a_q4', questionNumber: 12, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_a',
    groupId: 'gt_s3_a_grp', groupOrder: 4, groupTitle: 'Contemporary Apprenticeship Systems',
    itemType: 'tfng', passageTitle: 'Evolution of Apprenticeship Systems', passageText: GT_S3_TEXT_A,
    prompt: 'Participating companies in dual-track programs experience substantially higher employee recruitment churn.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'FALSE',
    explanation: 'Paragraph 3 states participating corporations report substantially reduced recruitment churn.',
    explanationId: 'Paragraf 3 melaporkan tingkat pergantian rekrutmen justru menurun secara signifikan.',
    distractorAnalysis: { deceptiveTrapToken: 'TRUE', linguisticPivotMarker: 'substantially reduced recruitment churn', correctExplanation: 'Churn is reduced, not increased.', explanationId: 'Churn berkurang drastis.', trapType: 'opposite_meaning' }
  }
];

const GT_SET_2_QUESTIONS: ExamQuestionItem[] = [
  // S1-B: MetroLine Smart Card
  {
    id: 'ielts_gen_s1b_q1', questionNumber: 1, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_b',
    groupId: 'gt_s1_b_grp', groupOrder: 1, groupTitle: 'MetroLine Smart Card Rules',
    itemType: 'sentence_completion', passageTitle: 'MetroLine Smart Card Regulations', passageText: GT_S1_TEXT_B,
    prompt: 'Single-zone weekday fares automatically cap at $_______ per day across all metropolitan zones after three paid trips.',
    options: ['9.60', '3.20', '2.10', '6.00'], correctAnswer: '9.60',
    explanation: 'The notice states daily fares cap at $9.60 once three paid trips are recorded.',
    explanationId: 'Batas tarif harian otomatis adalah $9.60 setelah tiga perjalanan berbayar.',
    distractorAnalysis: { deceptiveTrapToken: '3.20', linguisticPivotMarker: 'Daily fares automatically cap at $9.60', correctExplanation: '$3.20 is one peak trip; $9.60 is the daily cap.', explanationId: '$3.20 tarif sekali jalan; $9.60 batas harian.', trapType: 'currency' }
  },
  {
    id: 'ielts_gen_s1b_q2', questionNumber: 2, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_b',
    groupId: 'gt_s1_b_grp', groupOrder: 2, groupTitle: 'MetroLine Smart Card Rules',
    itemType: 'tfng', passageTitle: 'MetroLine Smart Card Regulations', passageText: GT_S1_TEXT_B,
    prompt: 'Commuters who lose an unregistered MetroCard can request a full balance refund via the mobile app.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'FALSE',
    explanation: 'The regulation states unregistered cards cannot be refunded if lost or damaged.',
    explanationId: 'Kartu tidak terdaftar tidak dapat dikembalikan dananya jika hilang atau rusak.',
    distractorAnalysis: { deceptiveTrapToken: 'TRUE', linguisticPivotMarker: 'Unregistered cards cannot be refunded if lost or damaged', correctExplanation: 'Only registered cards transfer balances.', explanationId: 'Hanya kartu terdaftar yang bisa dipindahkan saldonya.', trapType: 'negation' }
  },
  {
    id: 'ielts_gen_s1b_q3', questionNumber: 3, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_b',
    groupId: 'gt_s1_b_grp', groupOrder: 3, groupTitle: 'MetroLine Smart Card Rules',
    itemType: 'mcq', passageTitle: 'MetroLine Smart Card Regulations', passageText: GT_S1_TEXT_B,
    prompt: 'What discount percentage do verified full-time students receive on MetroLine fares?',
    options: ['40%', '20%', '50%', '15%'], correctAnswer: '40%',
    explanation: 'Verified full-time students qualify for a 40% fare discount at Central Station Booth 4.',
    explanationId: 'Mahasiswa penuh waktu yang terverifikasi memperoleh diskon tarif 40%.',
    distractorAnalysis: { deceptiveTrapToken: '50%', linguisticPivotMarker: 'qualify for a 40% fare discount', correctExplanation: '40% is the exact concession rate.', explanationId: 'Tarif diskon resmi adalah 40%.', trapType: 'currency' }
  },
  {
    id: 'ielts_gen_s1b_q4', questionNumber: 4, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_b',
    groupId: 'gt_s1_b_grp', groupOrder: 4, groupTitle: 'MetroLine Smart Card Rules',
    itemType: 'mcq', passageTitle: 'MetroLine Smart Card Regulations', passageText: GT_S1_TEXT_B,
    prompt: 'How much does a replacement card cost when transferring the balance of a lost registered MetroCard?',
    options: ['$6.00', '$3.20', '$2.10', 'Free of charge'], correctAnswer: '$6.00',
    explanation: 'The text states there is a $6.00 issuing fee for a replacement card.',
    explanationId: 'Biaya penerbitan kartu pengganti adalah $6.00.',
    distractorAnalysis: { deceptiveTrapToken: 'Free of charge', linguisticPivotMarker: 'replacement card ($6.00 issuing fee)', correctExplanation: 'A $6.00 fee applies to replacements.', explanationId: 'Dikenakan biaya penerbitan sebesar $6.00.', trapType: 'currency' }
  },

  // S2-B: Leave & Flexible Hours
  {
    id: 'ielts_gen_s2b_q1', questionNumber: 5, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_b',
    groupId: 'gt_s2_b_grp', groupOrder: 1, groupTitle: 'Leave & Flexible Hours Policy',
    itemType: 'sentence_completion', passageTitle: 'Annual Leave & Flexible Hours Policy', passageText: GT_S2_TEXT_B,
    prompt: 'Staff requesting five or more consecutive annual leave days must apply at least _______ weeks in advance.',
    options: ['three', 'two', 'four', 'six'], correctAnswer: 'three',
    explanation: 'Policy requires three weeks advance notice via the HR Leave Desk.',
    explanationId: 'Cuti lima hari berurutan atau lebih wajib diajukan minimal tiga minggu sebelumnya.',
    distractorAnalysis: { deceptiveTrapToken: 'two', linguisticPivotMarker: 'at least three weeks in advance', correctExplanation: 'Three weeks is the stated threshold.', explanationId: 'Tiga minggu adalah batas minimal.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s2b_q2', questionNumber: 6, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_b',
    groupId: 'gt_s2_b_grp', groupOrder: 2, groupTitle: 'Leave & Flexible Hours Policy',
    itemType: 'tfng', passageTitle: 'Annual Leave & Flexible Hours Policy', passageText: GT_S2_TEXT_B,
    prompt: 'A signed medical certificate is required for every single-day sick absence at Northbridge Engineering.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'FALSE',
    explanation: 'Medical certificates are required only for absences exceeding two consecutive working days.',
    explanationId: 'Surat keterangan dokter hanya diwajibkan jika absen lebih dari dua hari kerja berturut-turut.',
    distractorAnalysis: { deceptiveTrapToken: 'TRUE', linguisticPivotMarker: 'Absences exceeding two consecutive working days require a signed medical certificate', correctExplanation: 'One- or two-day absences do not require a certificate.', explanationId: 'Absen satu atau dua hari tidak wajib surat dokter.', trapType: 'opposite_meaning' }
  },
  {
    id: 'ielts_gen_s2b_q3', questionNumber: 7, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_b',
    groupId: 'gt_s2_b_grp', groupOrder: 3, groupTitle: 'Leave & Flexible Hours Policy',
    itemType: 'mcq', passageTitle: 'Annual Leave & Flexible Hours Policy', passageText: GT_S2_TEXT_B,
    prompt: 'What is the deadline for submitting leave requests during peak December closures?',
    options: ['15 October', '1 December', '15 November', '30 September'], correctAnswer: '15 October',
    explanation: 'The handbook explicitly sets 15 October as the December peak closure application deadline.',
    explanationId: 'Pengajuan cuti periode libur Desember ditutup pada tanggal 15 Oktober.',
    distractorAnalysis: { deceptiveTrapToken: '15 November', linguisticPivotMarker: 'peak December closures require applications before 15 October', correctExplanation: '15 October is the exact cutoff.', explanationId: 'Batas akhirnya adalah 15 Oktober.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s2b_q4', questionNumber: 8, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_b',
    groupId: 'gt_s2_b_grp', groupOrder: 4, groupTitle: 'Leave & Flexible Hours Policy',
    itemType: 'mcq', passageTitle: 'Annual Leave & Flexible Hours Policy', passageText: GT_S2_TEXT_B,
    prompt: 'During which core hours must staff be reachable Tuesday through Thursday?',
    options: ['10:00 to 15:30', '07:30 to 09:30', '09:00 to 17:00', '12:00 to 18:00'], correctAnswer: '10:00 to 15:30',
    explanation: 'Under core-hours flexibility, staff must be reachable between 10:00 and 15:30 Tuesday–Thursday.',
    explanationId: 'Jam inti kewajiban aktif adalah pukul 10:00 hingga 15:30 pada Selasa hingga Kamis.',
    distractorAnalysis: { deceptiveTrapToken: '07:30 to 09:30', linguisticPivotMarker: 'reachable between 10:00 and 15:30 Tuesday through Thursday', correctExplanation: '07:30–09:30 is the flexible start window.', explanationId: '07:30–09:30 adalah rentang jam mulai fleksibel.', trapType: 'date_shift' }
  },

  // S3-B: Tool Libraries & Repair Cafes
  {
    id: 'ielts_gen_s3b_q1', questionNumber: 9, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_b',
    groupId: 'gt_s3_b_grp', groupOrder: 1, groupTitle: 'Tool Libraries & Repair Cafes',
    itemType: 'sentence_completion', passageTitle: 'Urban Tool Libraries & Repair Cafés', passageText: GT_S3_TEXT_B,
    prompt: 'Municipal surveys estimate the average privately owned electric drill runs for fewer than _______ minutes in its lifetime.',
    options: ['thirteen', 'thirty', 'sixty', 'ninety'], correctAnswer: 'thirteen',
    explanation: 'Paragraph 1 cites surveys finding drills are used for fewer than thirteen minutes over their entire life.',
    explanationId: 'Survei menunjukkan bor listrik pribadi rata-rata dipakai kurang dari tiga belas menit seumur hidupnya.',
    distractorAnalysis: { deceptiveTrapToken: 'thirty', linguisticPivotMarker: 'fewer than thirteen minutes over its entire lifetime', correctExplanation: 'Thirteen minutes highlights underutilization.', explanationId: 'Angka tepatnya adalah tiga belas menit.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s3b_q2', questionNumber: 10, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_b',
    groupId: 'gt_s3_b_grp', groupOrder: 2, groupTitle: 'Tool Libraries & Repair Cafes',
    itemType: 'tfng', passageTitle: 'Urban Tool Libraries & Repair Cafés', passageText: GT_S3_TEXT_B,
    prompt: 'At Repair Cafés, visitors drop off appliances at a counter and wait outside while technicians repair them privately.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'FALSE',
    explanation: 'Paragraph 2 states visitors sit beside mentors holding tools rather than leaving items for invisible backroom service.',
    explanationId: 'Pengunjung duduk langsung bersama relawan untuk belajar memperbaiki barangnya sendiri.',
    distractorAnalysis: { deceptiveTrapToken: 'TRUE', linguisticPivotMarker: 'Rather than dropping off an appliance for invisible backroom service, visitors sit beside mentors', correctExplanation: 'Repair Cafés coach visitors hands-on.', explanationId: 'Konsepnya adalah pendampingan langsung, bukan servis ruang belakang.', trapType: 'opposite_meaning' }
  },
  {
    id: 'ielts_gen_s3b_q3', questionNumber: 11, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_b',
    groupId: 'gt_s3_b_grp', groupOrder: 3, groupTitle: 'Tool Libraries & Repair Cafes',
    itemType: 'mcq', passageTitle: 'Urban Tool Libraries & Repair Cafés', passageText: GT_S3_TEXT_B,
    prompt: 'How much small electrical waste do participating districts divert from incineration streams?',
    options: ['Up to 18%', 'Roughly 5%', 'Over 60%', 'Exactly 40%'], correctAnswer: 'Up to 18%',
    explanation: 'Early civic evaluations report up to 18% of small electrical waste is diverted.',
    explanationId: 'Evaluasi awal menunjukkan hingga 18% limbah listrik kecil berhasil dialihkan dari insinerasi.',
    distractorAnalysis: { deceptiveTrapToken: 'Over 60%', linguisticPivotMarker: 'divert up to 18% of small electrical waste', correctExplanation: '18% is the exact figure given.', explanationId: 'Persentase resminya mencapai 18%.', trapType: 'currency' }
  },
  {
    id: 'ielts_gen_s3b_q4', questionNumber: 12, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_b',
    groupId: 'gt_s3_b_grp', groupOrder: 4, groupTitle: 'Tool Libraries & Repair Cafes',
    itemType: 'mcq', passageTitle: 'Urban Tool Libraries & Repair Cafés', passageText: GT_S3_TEXT_B,
    prompt: 'Approximately how much is the annual membership fee at an urban tool library?',
    options: ['$40', '$120', '$10', '$250'], correctAnswer: '$40',
    explanation: 'Paragraph 1 notes a modest annual membership fee of around $40.',
    explanationId: 'Biaya keanggotaan tahunan berkisar sekitar $40.',
    distractorAnalysis: { deceptiveTrapToken: '$120', linguisticPivotMarker: 'modest annual membership fee of around $40', correctExplanation: '$40 is the stated estimate.', explanationId: 'Biaya tahunan sekitar $40.', trapType: 'currency' }
  }
];

const GT_SET_3_QUESTIONS: ExamQuestionItem[] = [
  // S1-C: Residential Tenancy
  {
    id: 'ielts_gen_s1c_q1', questionNumber: 1, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_c',
    groupId: 'gt_s1_c_grp', groupOrder: 1, groupTitle: 'Harborside Tenancy & Bond Guide',
    itemType: 'sentence_completion', passageTitle: 'Harborside Tenancy & Bond Guide', passageText: GT_S1_TEXT_C,
    prompt: 'Tenants must return the signed Property Condition Report within _______ calendar days of moving in.',
    options: ['seven', 'fourteen', 'five', 'thirty'], correctAnswer: 'seven',
    explanation: 'The guide specifies seven calendar days to sign and return the condition report.',
    explanationId: 'Laporan kondisi properti wajib dikembalikan dalam tujuh hari kalender setelah masuk.',
    distractorAnalysis: { deceptiveTrapToken: 'fourteen', linguisticPivotMarker: 'signed and returned within seven calendar days of move-in', correctExplanation: 'Fourteen days is the notice for routine inspections.', explanationId: '14 hari adalah pemberitahuan inspeksi rutin.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s1c_q2', questionNumber: 2, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_c',
    groupId: 'gt_s1_c_grp', groupOrder: 2, groupTitle: 'Harborside Tenancy & Bond Guide',
    itemType: 'mcq', passageTitle: 'Harborside Tenancy & Bond Guide', passageText: GT_S1_TEXT_C,
    prompt: 'Which issue qualifies as an emergency requiring a call to the 24-hour dispatch line?',
    options: ['Burst water pipe', 'Loose cabinet hinge', 'Dripping bathroom tap', 'Scuffed hallway paint'], correctAnswer: 'Burst water pipe',
    explanation: 'Burst pipes, gas leaks, and inoperable front locks are emergencies; dripping taps and hinges go through the portal.',
    explanationId: 'Pipa air pecah termasuk keadaan darurat yang wajib dilaporkan ke saluran 24 jam.',
    distractorAnalysis: { deceptiveTrapToken: 'Dripping bathroom tap', linguisticPivotMarker: 'burst water pipes, gas leaks, or inoperable front locks', correctExplanation: 'Dripping taps are explicitly listed as non-urgent.', explanationId: 'Keran menetes adalah perbaikan non-darurat.', trapType: 'rejection' }
  },
  {
    id: 'ielts_gen_s1c_q3', questionNumber: 3, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_c',
    groupId: 'gt_s1_c_grp', groupOrder: 3, groupTitle: 'Harborside Tenancy & Bond Guide',
    itemType: 'tfng', passageTitle: 'Harborside Tenancy & Bond Guide', passageText: GT_S1_TEXT_C,
    prompt: 'Property agents may conduct routine inspections without giving tenants any prior written notice.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'FALSE',
    explanation: 'Routine inspections require a minimum of fourteen days\' written notice.',
    explanationId: 'Inspeksi rutin wajib disertai pemberitahuan tertulis minimal empat belas hari sebelumnya.',
    distractorAnalysis: { deceptiveTrapToken: 'TRUE', linguisticPivotMarker: 'minimum of fourteen days\' written notice', correctExplanation: 'Written notice is strictly mandated.', explanationId: 'Pemberitahuan tertulis bersifat wajib.', trapType: 'opposite_meaning' }
  },
  {
    id: 'ielts_gen_s1c_q4', questionNumber: 4, sectionNumber: 1, passagePart: 1, passageId: 'gt_s1_c',
    groupId: 'gt_s1_c_grp', groupOrder: 4, groupTitle: 'Harborside Tenancy & Bond Guide',
    itemType: 'mcq', passageTitle: 'Harborside Tenancy & Bond Guide', passageText: GT_S1_TEXT_C,
    prompt: 'How many weeks\' rent equals the required security bond lodged with the State Rental Authority?',
    options: ['Four weeks', 'Two weeks', 'Six weeks', 'One week'], correctAnswer: 'Four weeks',
    explanation: 'The bond equals four weeks\' rent, lodged prior to key collection.',
    explanationId: 'Uang jaminan sewa setara dengan empat minggu biaya sewa.',
    distractorAnalysis: { deceptiveTrapToken: 'Two weeks', linguisticPivotMarker: 'security bond equal to four weeks\' rent', correctExplanation: 'Four weeks is explicitly required.', explanationId: 'Nilai resminya empat minggu sewa.', trapType: 'currency' }
  },

  // S2-C: Commercial Kitchen Hygiene
  {
    id: 'ielts_gen_s2c_q1', questionNumber: 5, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_c',
    groupId: 'gt_s2_c_grp', groupOrder: 1, groupTitle: 'Commercial Kitchen Hygiene Memo',
    itemType: 'mcq', passageTitle: 'Commercial Kitchen Hygiene Memo', passageText: GT_S2_TEXT_C,
    prompt: 'Which chopping board color is reserved exclusively for raw seafood preparation?',
    options: ['Blue', 'Red', 'Green', 'Yellow'], correctAnswer: 'Blue',
    explanation: 'The memo specifies blue boards for seafood (red=raw meat, green=salad, yellow=cooked poultry).',
    explanationId: 'Talenan biru dikhususkan untuk makanan laut (seafood).',
    distractorAnalysis: { deceptiveTrapToken: 'Red', linguisticPivotMarker: 'blue for seafood', correctExplanation: 'Red is for raw meat; blue is for seafood.', explanationId: 'Merah untuk daging mentah; biru untuk seafood.', trapType: 'rejection' }
  },
  {
    id: 'ielts_gen_s2c_q2', questionNumber: 6, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_c',
    groupId: 'gt_s2_c_grp', groupOrder: 2, groupTitle: 'Commercial Kitchen Hygiene Memo',
    itemType: 'sentence_completion', passageTitle: 'Commercial Kitchen Hygiene Memo', passageText: GT_S2_TEXT_C,
    prompt: 'Walk-in refrigerator temperatures must stay between 1°C and _______°C and be recorded twice daily.',
    options: ['4', '8', '10', '0'], correctAnswer: '4',
    explanation: 'Walk-in units must stay between 1°C and 4°C, logged at 06:30 and 15:00.',
    explanationId: 'Suhu ruang pendingin wajib dijaga antara 1°C hingga 4°C.',
    distractorAnalysis: { deceptiveTrapToken: '8', linguisticPivotMarker: 'between 1°C and 4°C', correctExplanation: '4°C is the maximum safe refrigeration limit.', explanationId: 'Batas maksimal adalah 4°C.', trapType: 'date_shift' }
  },
  {
    id: 'ielts_gen_s2c_q3', questionNumber: 7, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_c',
    groupId: 'gt_s2_c_grp', groupOrder: 3, groupTitle: 'Commercial Kitchen Hygiene Memo',
    itemType: 'tfng', passageTitle: 'Commercial Kitchen Hygiene Memo', passageText: GT_S2_TEXT_C,
    prompt: 'Unlabeled bleach solutions may be placed temporarily on open food-preparation racks during busy dinner services.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'FALSE',
    explanation: 'Chemicals must never sit on food-prep racks and always require intact labels inside locked Corridor B cabinets.',
    explanationId: 'Bahan kimia dilarang diletakkan di rak persiapan makanan dan wajib berlabel utuh di lemari terkunci.',
    distractorAnalysis: { deceptiveTrapToken: 'TRUE', linguisticPivotMarker: 'must never be stored on open food-preparation racks', correctExplanation: 'Strictly prohibited regardless of service rush.', explanationId: 'Sangat dilarang dalam kondisi apa pun.', trapType: 'negation' }
  },
  {
    id: 'ielts_gen_s2c_q4', questionNumber: 8, sectionNumber: 2, passagePart: 2, passageId: 'gt_s2_c',
    groupId: 'gt_s2_c_grp', groupOrder: 4, groupTitle: 'Commercial Kitchen Hygiene Memo',
    itemType: 'mcq', passageTitle: 'Commercial Kitchen Hygiene Memo', passageText: GT_S2_TEXT_C,
    prompt: 'Who must be notified immediately whenever a concentrated chemical spill occurs?',
    options: ['Duty Shift Supervisor', 'Municipal health inspector', 'External supplier hotline', 'Night security auditor'], correctAnswer: 'Duty Shift Supervisor',
    explanation: 'The memo requires isolating spills with absorbent mats and reporting immediately to the Duty Shift Supervisor.',
    explanationId: 'Setiap tumpahan bahan kimia harus segera dilaporkan kepada Duty Shift Supervisor.',
    distractorAnalysis: { deceptiveTrapToken: 'Municipal health inspector', linguisticPivotMarker: 'reported immediately to the Duty Shift Supervisor', correctExplanation: 'Internal supervisor is first responder.', explanationId: 'Pengawas shift bertugas menangani laporan pertama.', trapType: 'out_of_scope' }
  },

  // S3-C: Urban Beekeeping
  {
    id: 'ielts_gen_s3c_q1', questionNumber: 9, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_c',
    groupId: 'gt_s3_c_grp', groupOrder: 1, groupTitle: 'Urban Beekeeping & Pollinators',
    itemType: 'tfng', passageTitle: 'Urban Beekeeping & Pollinator Corridors', passageText: GT_S3_TEXT_C,
    prompt: 'Hive studies in London, Tokyo, and Toronto show urban bee colonies often survive winters better than rural apiaries.',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctAnswer: 'TRUE',
    explanation: 'Paragraph 1 notes city colonies frequently yield more honey and show lower overwintering mortality.',
    explanationId: 'Studi multi-tahun menunjukkan koloni lebah kota memiliki tingkat kematian musim dingin lebih rendah dibanding pedesaan.',
    distractorAnalysis: { deceptiveTrapToken: 'FALSE', linguisticPivotMarker: 'exhibit lower overwintering mortality than neighboring rural apiaries', correctExplanation: 'Warmer microclimates help urban winter survival.', explanationId: 'Mikroklimat kota lebih hangat saat embun beku.', trapType: 'rejection' }
  },
  {
    id: 'ielts_gen_s3c_q2', questionNumber: 10, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_c',
    groupId: 'gt_s3_c_grp', groupOrder: 2, groupTitle: 'Urban Beekeeping & Pollinators',
    itemType: 'mcq', passageTitle: 'Urban Beekeeping & Pollinator Corridors', passageText: GT_S3_TEXT_C,
    prompt: 'What ecological risk arises if urban honeybee hive density expands without sufficient floral resources?',
    options: [
      'Aggressive competition with wild bumblebees and solitary mason bees for limited nectar.',
      'Complete eradication of ornamental avenue trees in city parks.',
      'Rapid cooling of downtown urban microclimates.',
      'Elimination of spring pollen across rural farms.'
    ],
    correctAnswer: 'Aggressive competition with wild bumblebees and solitary mason bees for limited nectar.',
    explanation: 'Paragraph 2 warns managed honeybees can outcompete native wild bees for scarce nectar.',
    explanationId: 'Paragraf 2 memperingatkan lebah madu peliharaan bersaing ketat dengan lebah liar asli memperebutkan nektar.',
    distractorAnalysis: { deceptiveTrapToken: 'Complete eradication of ornamental avenue trees in city parks.', linguisticPivotMarker: 'compete aggressively with wild bumblebees and solitary mason bees', correctExplanation: 'Wild bee nectar competition is the primary warning.', explanationId: 'Kompetisi sumber pakan bagi lebah liar adalah risikonya.', trapType: 'out_of_scope' }
  },
  {
    id: 'ielts_gen_s3c_q3', questionNumber: 11, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_c',
    groupId: 'gt_s3_c_grp', groupOrder: 3, groupTitle: 'Urban Beekeeping & Pollinators',
    itemType: 'sentence_completion', passageTitle: 'Urban Beekeeping & Pollinator Corridors', passageText: GT_S3_TEXT_C,
    prompt: 'City planners create continuous pesticide-free strips of native clover, lavender, and thyme called _______ corridors.',
    options: ['pollinator', 'thermal', 'transit', 'drainage'], correctAnswer: 'pollinator',
    explanation: 'Paragraph 2 defines these connecting floral strips as "pollinator corridors".',
    explanationId: 'Jalur tanaman bebas pestisida penghubung taman disebut koridor penyerbuk (pollinator corridors).',
    distractorAnalysis: { deceptiveTrapToken: 'thermal', linguisticPivotMarker: 'prioritize \'pollinator corridors\'', correctExplanation: 'Pollinator corridors link parks to rooftop meadows.', explanationId: 'Istilah tepatnya adalah pollinator corridors.', trapType: 'spelling' }
  },
  {
    id: 'ielts_gen_s3c_q4', questionNumber: 12, sectionNumber: 3, passagePart: 3, passageId: 'gt_s3_c',
    groupId: 'gt_s3_c_grp', groupOrder: 4, groupTitle: 'Urban Beekeeping & Pollinators',
    itemType: 'mcq', passageTitle: 'Urban Beekeeping & Pollinator Corridors', passageText: GT_S3_TEXT_C,
    prompt: 'Why do city microclimates extend foraging opportunities for urban honeybees?',
    options: [
      'Warmer winter temperatures and staggered ornamental blooms from early spring through late autumn.',
      'Artificial ultraviolet spotlights installed across railway embankments.',
      'Year-round pesticide spraying eliminating floral competition.',
      'Zero seasonal variation inside downtown skyscraper roofs.'
    ],
    correctAnswer: 'Warmer winter temperatures and staggered ornamental blooms from early spring through late autumn.',
    explanation: 'Paragraph 1 cites warmer frost spells and diverse staggered blooms across parks and balconies.',
    explanationId: 'Suhu kota yang lebih hangat serta bunga beragam yang mekar bergantian dari semi hingga gugur mendukung lebah.',
    distractorAnalysis: { deceptiveTrapToken: 'Year-round pesticide spraying eliminating floral competition.', linguisticPivotMarker: 'stay several degrees warmer during frost spells, while diverse parks... supply staggered pollen blooms', correctExplanation: 'Staggered blooms and milder frosts sustain urban hives.', explanationId: 'Bunga bergantian dan suhu hangat adalah faktor utamanya.', trapType: 'opposite_meaning' }
  }
];

export const IELTS_GENERAL_QUESTION_POOL: ExamQuestionItem[] = [
  ...GT_SET_1_QUESTIONS,
  ...GT_SET_2_QUESTIONS,
  ...GT_SET_3_QUESTIONS
];

function buildSeededGTPackQuestions(packNum: number): ExamQuestionItem[] {
  const assembled = assembleRandomizedExam(IELTS_GENERAL_QUESTION_POOL, {
    seed: `ielts_gen_pack_${packNum}_v1`,
    sectionDrawCounts: { 1: 4, 2: 4, 3: 4 },
    preserveSectionOrder: true,
    shuffleOptions: true
  });
  return assembled.questions.map((q, idx) => ({
    ...q,
    questionNumber: idx + 1,
    displayNumber: idx + 1
  }));
}

function derivePassagesFromQuestions(questions: ExamQuestionItem[]) {
  const seen = new Map<string, { partNumber: number; title: string; titleId: string; wordCount: number; text: string }>();
  for (const q of questions) {
    const key = q.passageId || `part_${q.passagePart || q.sectionNumber || 1}`;
    if (!seen.has(key) && q.passageText) {
      seen.set(key, {
        partNumber: q.passagePart || q.sectionNumber || 1,
        title: q.passageTitle || key,
        titleId: q.passageTitle || key,
        wordCount: q.passageText.trim().split(/\s+/).length,
        text: q.passageText
      });
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.partNumber - b.partNumber);
}

const GT_PACK_4_QUESTIONS = buildSeededGTPackQuestions(4);
const GT_PACK_5_QUESTIONS = buildSeededGTPackQuestions(5);

export const IELTS_GENERAL_PACKS_SEED: ExamPackageContent[] = [
  {
    id: 'ielts_gen_mock_01',
    levelCode: 'ielts_general',
    packNumber: 1,
    titleEn: 'IELTS General Training Official Simulation Pack 1',
    titleId: 'Simulasi Resmi IELTS General Training Paket 1',
    thematicFocusEn: 'Community Recreation, Hybrid Ergonomics & Apprenticeships',
    thematicFocusId: 'Rekreasi Warga, Ergonomi Hibrida & Sistem Pemagangan',
    difficultyTier: 'diagnostic_baseline',
    totalDurationMinutes: 60,
    passThresholdScore: 6.5,
    totalQuestions: GT_SET_1_QUESTIONS.length,
    passages: [
      { partNumber: 1, title: 'Westgate Community Recreation Hub', titleId: 'Panduan Fasilitas Rekreasi Westgate', wordCount: 145, text: GT_S1_TEXT_A },
      { partNumber: 2, title: 'Workplace Health & Ergonomic Guidelines', titleId: 'Panduan Ergonomi Pekerja Hibrida', wordCount: 175, text: GT_S2_TEXT_A },
      { partNumber: 3, title: 'Evolution of Apprenticeship Systems', titleId: 'Evolusi Sistem Pemagangan Vokasi', wordCount: 210, text: GT_S3_TEXT_A }
    ],
    questions: GT_SET_1_QUESTIONS
  },
  {
    id: 'ielts_gen_mock_02',
    levelCode: 'ielts_general',
    packNumber: 2,
    titleEn: 'IELTS General Training Official Simulation Pack 2',
    titleId: 'Simulasi Resmi IELTS General Training Paket 2',
    thematicFocusEn: 'Public Transit Cards, Leave Policies & Urban Tool Libraries',
    thematicFocusId: 'Kartu Transit Publik, Kebijakan Cuti & Perpustakaan Perkakas',
    difficultyTier: 'core_competence',
    totalDurationMinutes: 60,
    passThresholdScore: 6.5,
    totalQuestions: GT_SET_2_QUESTIONS.length,
    passages: [
      { partNumber: 1, title: 'MetroLine Smart Card Regulations', titleId: 'Aturan Kartu Pintar MetroLine', wordCount: 135, text: GT_S1_TEXT_B },
      { partNumber: 2, title: 'Annual Leave & Flexible Hours Policy', titleId: 'Kebijakan Cuti Tahunan & Jam Fleksibel', wordCount: 140, text: GT_S2_TEXT_B },
      { partNumber: 3, title: 'Urban Tool Libraries & Repair Cafés', titleId: 'Perpustakaan Perkakas & Kafe Perbaikan', wordCount: 185, text: GT_S3_TEXT_B }
    ],
    questions: GT_SET_2_QUESTIONS
  },
  {
    id: 'ielts_gen_mock_03',
    levelCode: 'ielts_general',
    packNumber: 3,
    titleEn: 'IELTS General Training Official Simulation Pack 3',
    titleId: 'Simulasi Resmi IELTS General Training Paket 3',
    thematicFocusEn: 'Residential Tenancy, Kitchen Hygiene & Urban Beekeeping',
    thematicFocusId: 'Sewa Hunian, Higienitas Dapur & Pemeliharaan Lebah Kota',
    difficultyTier: 'advanced_academic',
    totalDurationMinutes: 60,
    passThresholdScore: 6.5,
    totalQuestions: GT_SET_3_QUESTIONS.length,
    passages: [
      { partNumber: 1, title: 'Harborside Tenancy & Bond Guide', titleId: 'Panduan Sewa Hunian & Jaminan Harborside', wordCount: 135, text: GT_S1_TEXT_C },
      { partNumber: 2, title: 'Commercial Kitchen Hygiene Memo', titleId: 'Memo Higienitas Dapur Komersial', wordCount: 140, text: GT_S2_TEXT_C },
      { partNumber: 3, title: 'Urban Beekeeping & Pollinator Corridors', titleId: 'Lebah Kota & Koridor Penyerbuk', wordCount: 175, text: GT_S3_TEXT_C }
    ],
    questions: GT_SET_3_QUESTIONS
  },
  {
    id: 'ielts_gen_mock_04',
    levelCode: 'ielts_general',
    packNumber: 4,
    titleEn: 'IELTS General Training Official Simulation Pack 4',
    titleId: 'Simulasi Resmi IELTS General Training Paket 4',
    thematicFocusEn: 'Mixed Randomized GT Battery (All 9 Passages Pool)',
    thematicFocusId: 'Baterai Acak Campuran GT (Bank 9 Teks)',
    difficultyTier: 'high_density',
    totalDurationMinutes: 60,
    passThresholdScore: 6.5,
    totalQuestions: GT_PACK_4_QUESTIONS.length,
    passages: derivePassagesFromQuestions(GT_PACK_4_QUESTIONS),
    questions: GT_PACK_4_QUESTIONS
  },
  {
    id: 'ielts_gen_mock_05',
    levelCode: 'ielts_general',
    packNumber: 5,
    titleEn: 'IELTS General Training Official Simulation Pack 5',
    titleId: 'Simulasi Resmi IELTS General Training Paket 5',
    thematicFocusEn: 'Comprehensive Randomized GT Readiness Battery',
    thematicFocusId: 'Baterai Kesiapan Acak Komprehensif GT',
    difficultyTier: 'final_readiness',
    totalDurationMinutes: 60,
    passThresholdScore: 6.5,
    totalQuestions: GT_PACK_5_QUESTIONS.length,
    passages: derivePassagesFromQuestions(GT_PACK_5_QUESTIONS),
    questions: GT_PACK_5_QUESTIONS
  }
];
