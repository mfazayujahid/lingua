// Authentic Passage-Specific IELTS Academic Questions for Packs 2-5
// 12 distinct passages x 8 genuine questions each = 96 unique questions (ZERO templated reuse)
// Combined with Pack 1's 40 authentic questions => 136 unique passage-specific IELTS Academic items.

import { ExamQuestionItem } from '../../types';

type QSeed = Omit<ExamQuestionItem, 'passageTitle' | 'passageText'>;

function hydrate(
  items: QSeed[],
  titles: [string, string, string],
  texts: [string, string, string]
): ExamQuestionItem[] {
  return items.map(item => {
    const idx = Math.max(0, Math.min(2, (item.passagePart || item.sectionNumber || 1) - 1));
    return {
      ...item,
      passageTitle: `Reading Passage ${idx + 1}: ${titles[idx]}`,
      passageText: texts[idx]
    };
  });
}

// ============================================================================
// PACK 2: DTSS (P1), Oceanic Paleoclimatology (P2), High-Frequency Trading (P3)
// ============================================================================
export function buildPack2Questions(
  titles: [string, string, string],
  texts: [string, string, string]
): ExamQuestionItem[] {
  const raw: QSeed[] = [
    // Passage 1: Deep Tunnel Sewerage Systems
    {
      id: 'ielts_acad_p2_q01', questionNumber: 1, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_mh', groupOrder: 1, groupTitle: 'DTSS Matching Headings',
      itemType: 'matching_headings',
      prompt: 'Which paragraph explains how helical drop shafts dissipate kinetic energy in deep sewer conduits?',
      options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
      correctAnswer: 'Paragraph C',
      explanation: 'Paragraph C describes hydraulic drop shafts engineered with vortex drops that induce rotational flow to dissipate kinetic energy.',
      explanationId: 'Paragraf C menjelaskan poros jatuh heliks (vortex drops) yang meredam energi kinetik air.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph B',
        linguisticPivotMarker: 'engineered with vortex drops',
        correctExplanation: 'Paragraph C focuses on the gravity hydraulic drop-shaft architecture.',
        explanationId: 'Paragraf C membahas arsitektur hidraulik berbasis gravitasi.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p2_q02', questionNumber: 2, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_mh', groupOrder: 2, groupTitle: 'DTSS Matching Headings',
      itemType: 'matching_headings',
      prompt: 'Which paragraph describes the satellite and fiber-optic monitoring used to protect surface monuments during tunneling?',
      options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
      correctAnswer: 'Paragraph D',
      explanation: 'Paragraph D details real-time InSAR satellite monitoring and optical fiber strain sensors embedded in tunnel linings.',
      explanationId: 'Paragraf D membahas pemantauan satelit InSAR dan sensor serat optik untuk mencegah penurunan tanah.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph A',
        linguisticPivotMarker: 'Real-time satellite interferometric synthetic aperture radar (InSAR)',
        correctExplanation: 'Geotechnical subsidence monitoring appears specifically in Paragraph D.',
        explanationId: 'Pemantauan penurunan tanah berada di Paragraf D.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p2_q03', questionNumber: 3, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_tfng', groupOrder: 1, groupTitle: 'DTSS True/False/Not Given',
      itemType: 'tfng',
      prompt: 'Deep tunnel sewerage systems require hundreds of intermediate surface pumping stations to move wastewater.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph A states traditional networks need hundreds of pumping stations, whereas DTSS moves water entirely by gravity, eliminating them.',
      explanationId: 'Paragraf A menyatakan DTSS mengalirkan air limbah sepenuhnya dengan gravitasi tanpa stasiun pompa permukaan.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'eliminating the need for surface pumping stations',
        correctExplanation: 'DTSS eliminates intermediate pumping stations rather than requiring them.',
        explanationId: 'DTSS justru menghilangkan kebutuhan pompa perantara.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p2_q04', questionNumber: 4, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_tfng', groupOrder: 2, groupTitle: 'DTSS True/False/Not Given',
      itemType: 'tfng',
      prompt: 'Tunnel boring machines used for DTSS operate at depths between 30 and 70 meters below surface grade.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph B explicitly specifies EPB and Slurry Shield TBMs operating between 30 and 70 meters deep.',
      explanationId: 'Paragraf B secara eksplisit menyebutkan kedalaman operasi TBM antara 30 hingga 70 meter.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'operating at depths between 30 and 70 meters below surface grade',
        correctExplanation: 'Exact depth range matches Paragraph B.',
        explanationId: 'Rentang kedalaman sesuai persis dengan teks.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p2_q05', questionNumber: 5, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_tfng', groupOrder: 3, groupTitle: 'DTSS True/False/Not Given',
      itemType: 'tfng',
      prompt: 'Singapore completed Phase 1 of its DTSS network using funding exclusively from private European banks.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanation: 'Singapore is cited as an example of deep tunnel construction, but financing sources are never discussed.',
      explanationId: 'Singapura disebut sebagai contoh kota pengguna DTSS, namun sumber pendanaannya tidak dibahas.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'Singapore, Tokyo, and London have constructed',
        correctExplanation: 'Private European banking finance is absent from the passage.',
        explanationId: 'Informasi pembiayaan bank Eropa tidak ada dalam teks.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p2_q06', questionNumber: 6, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_comp', groupOrder: 1, groupTitle: 'DTSS Completion & MCQ',
      itemType: 'sentence_completion',
      prompt: 'To resist biogenic sulfuric acid corrosion, the interior tunnel circumference is lined with _______ sheets. (ONE ACRONYM)',
      options: ['HDPE', 'SCADA', 'InSAR', 'ADCP'],
      correctAnswer: 'HDPE',
      explanation: 'Paragraph B states the interior is lined with high-density polyethylene (HDPE) sheets for a 100-year life.',
      explanationId: 'Paragraf B menyebutkan pelapis dalam berupa lembaran HDPE tahan korosi asam sulfat.',
      distractorAnalysis: {
        deceptiveTrapToken: 'SCADA',
        linguisticPivotMarker: 'lined with high-density polyethylene (HDPE) sheets',
        correctExplanation: 'HDPE is the corrosion-resistant lining material.',
        explanationId: 'HDPE adalah material pelapis antikarat yang tepat.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p2_q07', questionNumber: 7, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_comp', groupOrder: 2, groupTitle: 'DTSS Completion & MCQ',
      itemType: 'sentence_completion',
      prompt: 'Once inside the main conduit, wastewater travels along a continuous downward gradient of _______ over distances exceeding 50 kilometers.',
      options: ['1:1000', '1:100', '1:5000', '1:50'],
      correctAnswer: '1:1000',
      explanation: 'Paragraph C confirms a continuous downward gradient of 1:1000 over more than 50 kilometers.',
      explanationId: 'Paragraf C memastikan kemiringan gravitasi konstan sebesar 1:1000.',
      distractorAnalysis: {
        deceptiveTrapToken: '1:100',
        linguisticPivotMarker: 'continuous downward gradient of 1:1000',
        correctExplanation: '1:1000 is the exact hydraulic slope reported.',
        explanationId: '1:1000 adalah rasio kemiringan yang tepat.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p2_q08', questionNumber: 8, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p2_pas1',
      groupId: 'ielts_ac_p2_s1_comp', groupOrder: 3, groupTitle: 'DTSS Completion & MCQ',
      itemType: 'mcq',
      prompt: 'Why are decompression surge chambers installed along deep sewer alignments?',
      options: [
        'To safely exhaust compressed air and prevent pneumatic shockwaves during sudden storms.',
        'To increase methane extraction for commercial electricity generation.',
        'To artificially raise tidal crests near coastal discharge points.',
        'To replace concrete tunnel segments in soft marine clay zones.'
      ],
      correctAnswer: 'To safely exhaust compressed air and prevent pneumatic shockwaves during sudden storms.',
      explanation: 'Paragraph D2 explains surge chambers and air-release valves exhaust trapped air pockets to avoid water hammer shockwaves.',
      explanationId: 'Paragraf D2 menjelaskan ruang dekompresi melepaskan udara terkompresi agar tidak memicu gelombang kejut hidraulik.',
      distractorAnalysis: {
        deceptiveTrapToken: 'To increase methane extraction for commercial electricity generation.',
        linguisticPivotMarker: 'safely exhaust compressed air while maintaining continuous hydraulic laminar flow',
        correctExplanation: 'Surge chambers prevent hydraulic transient shocks.',
        explanationId: 'Fungsinya mencegah fenomena water hammer akibat udara terjebak.',
        trapType: 'out_of_scope'
      }
    },

    // Passage 2: Oceanic Paleoclimatology
    {
      id: 'ielts_acad_p2_q09', questionNumber: 9, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_mh', groupOrder: 1, groupTitle: 'Paleoclimatology Matching',
      itemType: 'matching_headings',
      prompt: 'Which paragraph links deep-sea sediment spectral variations to Milankovitch orbital oscillations?',
      options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
      correctAnswer: 'Paragraph C',
      explanation: 'Paragraph C cites Hays, Imbrie, and Shackleton (1976) confirming eccentricity, obliquity, and precession cycles.',
      explanationId: 'Paragraf C membahas bukti riset 1976 yang mengonfirmasi siklus orbit Milankovitch.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph B',
        linguisticPivotMarker: 'confirmed the astronomical hypothesis of paleoclimate proposed in the 1920s',
        correctExplanation: 'Orbital pacing is covered in Paragraph C.',
        explanationId: 'Siklus orbit dibahas pada Paragraf C.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p2_q10', questionNumber: 10, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_mh', groupOrder: 2, groupTitle: 'Paleoclimatology Matching',
      itemType: 'matching_headings',
      prompt: 'Which paragraph discusses Heinrich events and freshwater shutdown of North Atlantic ocean circulation?',
      options: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'],
      correctAnswer: 'Paragraph E',
      explanation: 'Paragraph E describes ice-rafted debris from the Laurentide ice sheet melting and halting the AMOC.',
      explanationId: 'Paragraf E membahas peristiwa Heinrich dan terhentinya sirkulasi AMOC akibat air tawar es.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph D',
        linguisticPivotMarker: 'Massive flotillas of icebergs calved from the Laurentide ice sheet',
        correctExplanation: 'Heinrich events appear in Paragraph E.',
        explanationId: 'Peristiwa Heinrich dibahas secara spesifik di Paragraf E.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p2_q11', questionNumber: 11, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_tfng', groupOrder: 1, groupTitle: 'Paleoclimatology TFNG',
      itemType: 'tfng',
      prompt: 'During glacial maxima, ocean water becomes proportionally enriched in light oxygen-16 isotopes.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph B explains light 16O is trapped in ice sheets, leaving ocean water enriched in heavy 18O.',
      explanationId: 'Paragraf B menyatakan 16O ringan terperangkap dalam es daratan sehingga laut menjadi kaya 18O berat.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'glacial periods leave global ocean waters enriched in heavy 18O',
        correctExplanation: 'Heavy 18O increases in seawater, contradicting the claim about 16O.',
        explanationId: 'Kandungan yang meningkat di laut adalah isotop berat 18O.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p2_q12', questionNumber: 12, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_tfng', groupOrder: 2, groupTitle: 'Paleoclimatology TFNG',
      itemType: 'tfng',
      prompt: 'Boron isotope ratios (delta-11B) help paleoclimatologists estimate ancient ocean pH and atmospheric CO2.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph D confirms delta-11B in planktonic foraminifera acts as a proxy for paleo ocean pH and CO2 levels.',
      explanationId: 'Paragraf D menegaskan rasio delta-11B digunakan sebagai proksi pH laut dan kadar CO2 purba.',
      distractorAnalysis: {
        deceptiveTrapToken: 'NOT GIVEN',
        linguisticPivotMarker: 'boron isotope ratios (delta-11B) in planktonic foraminifera provide an invaluable proxy for ancient ocean pH',
        correctExplanation: 'Directly confirmed by Paragraph D.',
        explanationId: 'Dikonfirmasi langsung pada Paragraf D.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p2_q13', questionNumber: 13, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_comp', groupOrder: 1, groupTitle: 'Paleoclimatology Completion & MCQ',
      itemType: 'sentence_completion',
      prompt: 'Permanent Antarctic ice sheets first formed during the Eocene-Oligocene transition when atmospheric CO2 fell below _______ ppm.',
      options: ['750', '450', '280', '1200'],
      correctAnswer: '750',
      explanation: 'Paragraph F notes the Eocene-Oligocene transition 34 million years ago occurred when CO2 dropped below 750 ppm.',
      explanationId: 'Paragraf F mencatat lapisan es Antartika permanen terbentuk saat CO2 turun di bawah 750 ppm.',
      distractorAnalysis: {
        deceptiveTrapToken: '450',
        linguisticPivotMarker: 'when atmospheric CO2 dropped below 750 ppm',
        correctExplanation: '450 ppm refers to the mid-Pliocene, not Eocene-Oligocene.',
        explanationId: '450 ppm merujuk ke zaman Pliosen tengah, bukan Eosen-Oligosen.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p2_q14', questionNumber: 14, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_comp', groupOrder: 2, groupTitle: 'Paleoclimatology Completion & MCQ',
      itemType: 'sentence_completion',
      prompt: 'Abyssal marine sediments accumulate uninterrupted at rates of 1 to 5 centimeters per _______.',
      options: ['millennium', 'decade', 'century', 'season'],
      correctAnswer: 'millennium',
      explanation: 'Paragraph A states abyssal sediments build up at 1 to 5 centimeters per millennium.',
      explanationId: 'Paragraf A menyebutkan laju sedimentasi laut dalam sebesar 1 sampai 5 cm per milenium.',
      distractorAnalysis: {
        deceptiveTrapToken: 'century',
        linguisticPivotMarker: 'at rates of 1 to 5 centimeters per millennium',
        correctExplanation: 'Millennium is the exact timeframe stated.',
        explanationId: 'Skala waktu yang tepat adalah milenium.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p2_q15', questionNumber: 15, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_comp', groupOrder: 3, groupTitle: 'Paleoclimatology Completion & MCQ',
      itemType: 'mcq',
      prompt: 'What physical proxy from subpolar drift deposits tracks the past velocity of North Atlantic Deep Water?',
      options: [
        'Mean grain size (sortable silt) winnowed by bottom currents.',
        'Macroscopic coral reef growth rings along continental shelves.',
        'Magnetic reversal stripes on mid-ocean basalt ridges.',
        'Air bubbles frozen inside equatorial volcanic ash layers.'
      ],
      correctAnswer: 'Mean grain size (sortable silt) winnowed by bottom currents.',
      explanation: 'Paragraph D2 explains bottom currents sort fine silt particles so sortable silt serves as a flow-speed proxy.',
      explanationId: 'Paragraf D2 menjelaskan ukuran butir lanau (sortable silt) menjadi indikator kecepatan arus dasar laut.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Magnetic reversal stripes on mid-ocean basalt ridges.',
        linguisticPivotMarker: 'sedimentary mean grain size (sortable silt) serves as a physical proxy',
        correctExplanation: 'Sortable silt grain size directly measures deep-water current speed.',
        explanationId: 'Sortable silt secara langsung mengukur kecepatan arus NADW.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p2_q16', questionNumber: 16, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p2_pas2',
      groupId: 'ielts_ac_p2_s2_comp', groupOrder: 4, groupTitle: 'Paleoclimatology Completion & MCQ',
      itemType: 'mcq',
      prompt: 'According to mid-Pliocene sediment analyses, how high were sea levels when CO2 matched modern 400–450 ppm baselines?',
      options: [
        'Up to twenty meters higher than present baselines.',
        'Roughly identical to twentieth-century averages.',
        'Fifty meters below modern coastal charts.',
        'Between one and two meters lower than today.'
      ],
      correctAnswer: 'Up to twenty meters higher than present baselines.',
      explanation: 'Paragraph F2 reports sea levels were up to twenty meters above present baselines with temperatures 2–3 °C higher.',
      explanationId: 'Paragraf F2 mencatat permukaan laut hingga dua puluh meter lebih tinggi dibanding kondisi saat ini.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Roughly identical to twentieth-century averages.',
        linguisticPivotMarker: 'sea levels were up to twenty meters above present baselines',
        correctExplanation: 'Mid-Pliocene sea levels were dramatically higher.',
        explanationId: 'Permukaan laut Pliosen tengah jauh lebih tinggi dari sekarang.',
        trapType: 'opposite_meaning'
      }
    },

    // Passage 3: High-Frequency Trading
    {
      id: 'ielts_acad_p2_q17', questionNumber: 17, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_tfng', groupOrder: 1, groupTitle: 'HFT Market Fragility TFNG',
      itemType: 'tfng',
      prompt: 'Spoofing involves submitting genuine buy orders intended to be held for several trading weeks.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph B defines spoofing as non-bona fide orders submitted to fake demand and canceled milliseconds before execution.',
      explanationId: 'Paragraf B menjelaskan spoofing adalah pesanan palsu yang dibatalkan dalam hitungan milidetik.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'submitting thousands of non-bona fide buy orders',
        correctExplanation: 'Spoofing orders are deceptive and canceled almost immediately.',
        explanationId: 'Pesanan spoofing bersifat manipulatif dan bukan pesanan sungguhan.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p2_q18', questionNumber: 18, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_tfng', groupOrder: 2, groupTitle: 'HFT Market Fragility TFNG',
      itemType: 'tfng',
      prompt: 'During the May 6, 2010 flash crash, algorithmic market makers expanded their buying quotas to stabilize falling prices.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph C notes HFT algorithms shut down market-making parameters and dumped toxic inventory simultaneously.',
      explanationId: 'Paragraf C menunjukkan algoritma justru menghentikan penyediaan likuiditas dan menjual aset secara serentak.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'automatically shut down their market-making parameters and dumped toxic inventory',
        correctExplanation: 'Algorithmic liquidity vanished during the crash.',
        explanationId: 'Likuiditas algoritmik menghilang tepat saat pasar goyah.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p2_q19', questionNumber: 19, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_tfng', groupOrder: 3, groupTitle: 'HFT Market Fragility TFNG',
      itemType: 'tfng',
      prompt: 'Major European pension funds have unanimously endorsed dark pool trading regulations proposed in 2024.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanation: 'Paragraph E notes predatory pinging imposes covert costs on pension funds, but cites no 2024 endorsement vote.',
      explanationId: 'Paragraf E hanya membahas biaya terselubung bagi dana pensiun, tanpa menyebut dukungan regulasi tahun 2024.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'imposing covert costs on pension funds and retirement savings',
        correctExplanation: 'No 2024 pension fund endorsement is mentioned.',
        explanationId: 'Tidak ada data mengenai dukungan resmi pada tahun 2024.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p2_q20', questionNumber: 20, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_comp', groupOrder: 1, groupTitle: 'HFT Technical Details',
      itemType: 'sentence_completion',
      prompt: 'The Dow Jones Industrial Average lost approximately _______ dollars in market capitalization during the May 6, 2010 flash crash.',
      options: ['one trillion', 'one billion', 'ten billion', 'fifty million'],
      correctAnswer: 'one trillion',
      explanation: 'Paragraph C states the crash erased roughly one trillion dollars in less than twenty minutes.',
      explanationId: 'Paragraf C menyebutkan kapitalisasi pasar yang lenyap mencapai sekitar satu triliun dolar.',
      distractorAnalysis: {
        deceptiveTrapToken: 'one billion',
        linguisticPivotMarker: 'erasing approximately one trillion dollars in market capitalization',
        correctExplanation: 'One trillion is the exact figure given.',
        explanationId: 'Satu triliun adalah angka yang tertulis di teks.',
        trapType: 'currency'
      }
    },
    {
      id: 'ielts_acad_p2_q21', questionNumber: 21, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_comp', groupOrder: 2, groupTitle: 'HFT Technical Details',
      itemType: 'sentence_completion',
      prompt: 'To cut software stack latency, trading firms run execution logic directly on custom silicon hardware known as FPGAs and _______.',
      options: ['ASICs', 'GNSS', 'TBMs', 'PETs'],
      correctAnswer: 'ASICs',
      explanation: 'Paragraph D2 specifies Field-Programmable Gate Arrays (FPGAs) and Application-Specific Integrated Circuits (ASICs).',
      explanationId: 'Paragraf D2 menyebutkan perangkat keras khusus FPGA dan ASIC.',
      distractorAnalysis: {
        deceptiveTrapToken: 'GNSS',
        linguisticPivotMarker: 'Field-Programmable Gate Arrays (FPGAs) and Application-Specific Integrated Circuits (ASICs)',
        correctExplanation: 'ASICs pair with FPGAs to reach sub-hundred nanosecond speeds.',
        explanationId: 'ASIC digunakan untuk memangkas latensi ke bawah seratus nanodetik.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p2_q22', questionNumber: 22, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_mcq', groupOrder: 1, groupTitle: 'HFT Reforms & Risks',
      itemType: 'mcq',
      prompt: 'How do discrete batch auctions held every 100 milliseconds aim to reform equity markets?',
      options: [
        'By eliminating the predatory microsecond speed advantage and refocusing efforts on price discovery.',
        'By banning institutional investors from executing block trades altogether.',
        'By replacing automated matching engines with human open-outcry trading pits.',
        'By guaranteeing fixed dividend yields for retail shareholders.'
      ],
      correctAnswer: 'By eliminating the predatory microsecond speed advantage and refocusing efforts on price discovery.',
      explanation: 'Paragraph F explains periodic discrete batch auctions neutralize microsecond front-running incentives.',
      explanationId: 'Paragraf F menyatakan lelang batch berkala tiap 100 milidetik menghilangkan keunggulan kecepatan mikrodetik.',
      distractorAnalysis: {
        deceptiveTrapToken: 'By replacing automated matching engines with human open-outcry trading pits.',
        linguisticPivotMarker: 'eliminating the predatory microsecond speed advantage',
        correctExplanation: 'Batch auctions keep automation while neutralizing the nanosecond race.',
        explanationId: 'Lelang batch tidak mengembalikan pialang teriakan manual.',
        trapType: 'unwarranted_generalization'
      }
    },
    {
      id: 'ielts_acad_p2_q23', questionNumber: 23, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_mcq', groupOrder: 2, groupTitle: 'HFT Reforms & Risks',
      itemType: 'mcq',
      prompt: 'Why do firms construct microwave transmission links between Chicago and New York?',
      options: [
        'To shave fractional microseconds off latency arbitrage transmission paths.',
        'To monitor deep-ocean seismic warnings for exchange servers.',
        'To broadcast live audio feeds of trading pits to retail viewers.',
        'To encrypt dark pool order books against quantum computers.'
      ],
      correctAnswer: 'To shave fractional microseconds off latency arbitrage transmission paths.',
      explanation: 'Paragraph B explains firms drill microwave towers through mountains to win microsecond speed races.',
      explanationId: 'Paragraf B menjelaskan menara gelombang mikro dibangun demi memangkas latensi fraksi mikrodetik.',
      distractorAnalysis: {
        deceptiveTrapToken: 'To encrypt dark pool order books against quantum computers.',
        linguisticPivotMarker: 'shave fractional microseconds off transmission paths between Chicago and New York',
        correctExplanation: 'Microwave links maximize speed for latency arbitrage.',
        explanationId: 'Tujuannya murni kecepatan arbitrase latensi.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p2_q24', questionNumber: 24, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p2_pas3',
      groupId: 'ielts_ac_p2_s3_mcq', groupOrder: 3, groupTitle: 'HFT Reforms & Risks',
      itemType: 'mcq',
      prompt: 'What safeguard do regulators propose specifically to stop rogue machine-learning trading models from spreading contagion?',
      options: [
        'Algorithmic stress testing, model explainability, and real-time kill-switches.',
        'Eliminating all computer screens from brokerage offices.',
        'Mandating 24-hour waiting periods before any stock can be sold.',
        'Transferring stock ownership verification exclusively to paper ledgers.'
      ],
      correctAnswer: 'Algorithmic stress testing, model explainability, and real-time kill-switches.',
      explanation: 'Paragraph H directly recommends stress testing, explainability, and real-time kill-switches.',
      explanationId: 'Paragraf H merekomendasikan uji stres algoritmik, keterjelasan model, dan sakelar pemutus darurat.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Mandating 24-hour waiting periods before any stock can be sold.',
        linguisticPivotMarker: 'mandate algorithmic stress testing, model explainability, and real-time kill-switches',
        correctExplanation: 'These three governance controls address AI market risks.',
        explanationId: 'Tiga kontrol tersebut dirinci langsung pada kalimat terakhir.',
        trapType: 'rejection'
      }
    }
  ];
  return hydrate(raw, titles, texts);
}

// ============================================================================
// PACK 3: Maize Domestication (P1), Linguistic Relativity (P2), Epigenetics (P3)
// ============================================================================
export function buildPack3Questions(
  titles: [string, string, string],
  texts: [string, string, string]
): ExamQuestionItem[] {
  const raw: QSeed[] = [
    // Passage 1: Maize Domestication
    {
      id: 'ielts_acad_p3_q01', questionNumber: 1, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_mh', groupOrder: 1, groupTitle: 'Maize Domestication Matching',
      itemType: 'matching_headings',
      prompt: 'Which paragraph describes the biochemical processing step that prevents niacin deficiency in maize diets?',
      options: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'],
      correctAnswer: 'Paragraph D',
      explanation: 'Paragraph D details nixtamalization—soaking maize in alkaline slaked lime or wood ash to liberate niacin.',
      explanationId: 'Paragraf D membahas teknik nikstamalisasi yang membebaskan vitamin B3 (niacin) dalam jagung.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph C',
        linguisticPivotMarker: 'biochemical technique of nixtamalization',
        correctExplanation: 'Food chemistry processing is described in Paragraph D.',
        explanationId: 'Pemrosesan kimiawi pangan dijelaskan di Paragraf D.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p3_q02', questionNumber: 2, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_mh', groupOrder: 2, groupTitle: 'Maize Domestication Matching',
      itemType: 'matching_headings',
      prompt: 'Which paragraph explains how ancient human bone collagen preserves evidence of rising maize consumption?',
      options: ['Paragraph E', 'Paragraph F', 'Paragraph D2', 'Paragraph E2'],
      correctAnswer: 'Paragraph E2',
      explanation: 'Paragraph E2 discusses stable carbon isotope analysis (delta-13C) in human skeletal collagen.',
      explanationId: 'Paragraf E2 membahas analisis isotop karbon-13 pada kolagen tulang manusia purba.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph D2',
        linguisticPivotMarker: 'Stable carbon isotope analysis (delta-13C) conducted on ancient human skeletal collagen',
        correctExplanation: 'Isotopic skeletal timelines are analyzed in Paragraph E2.',
        explanationId: 'Bukti isotop tulang berada di Paragraf E2.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p3_q03', questionNumber: 3, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_tfng', groupOrder: 1, groupTitle: 'Maize Domestication TFNG',
      itemType: 'tfng',
      prompt: 'Archaeobotanical phytoliths extracted from Balsas River metates pushed maize domestication back over 8,700 years.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph B states Dolores Piperno demonstrated maize domestication started over 8,700 years ago via Balsas River grinding stones.',
      explanationId: 'Paragraf B memastikan riset Dolores Piperno membuktikan domestikasi jagung dimulai lebih dari 8.700 tahun lalu.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'maize domestication commenced over 8,700 years ago',
        correctExplanation: 'Directly confirmed by Paragraph B.',
        explanationId: 'Sesuai persis dengan isi Paragraf B.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p3_q04', questionNumber: 4, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_tfng', groupOrder: 2, groupTitle: 'Maize Domestication TFNG',
      itemType: 'tfng',
      prompt: 'The wild grass teosinte naturally displays large upright stalks bearing soft, naked kernels.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraphs A and C explain teosinte had sprawling lateral branches and tiny rock-hard seeds inside impenetrable fruit cases.',
      explanationId: 'Paragraf A dan C menjelaskan teosinte memiliki cabang menyamping dan biji keras terbungkus kulit tebal.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'tiny, rock-hard seeds encased in impenetrable fruit cases',
        correctExplanation: 'Soft naked kernels emerged only after domestication mutations.',
        explanationId: 'Biji lunak tanpa cangkang hanya muncul pascamutasi domestikasi.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p3_q05', questionNumber: 5, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_comp', groupOrder: 1, groupTitle: 'Maize Genes & Polyculture',
      itemType: 'sentence_completion',
      prompt: 'The genetic locus responsible for dissolving the hard outer fruit cases around maize kernels is called _______.',
      options: ['tga1', 'tb1', 'IGF2', 'Olfr151'],
      correctAnswer: 'tga1',
      explanation: 'Paragraph C states teosinte glume architecture 1 (tga1) dissolved the hard outer fruit cases.',
      explanationId: 'Paragraf C menyebutkan gen tga1 melarutkan cangkang buah luar yang keras.',
      distractorAnalysis: {
        deceptiveTrapToken: 'tb1',
        linguisticPivotMarker: 'while tga1 dissolved the hard outer fruit cases',
        correctExplanation: 'tb1 altered branching; tga1 exposed the kernels.',
        explanationId: 'tb1 mengubah percabangan; tga1 membuka selubung biji.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p3_q06', questionNumber: 6, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_comp', groupOrder: 2, groupTitle: 'Maize Genes & Polyculture',
      itemType: 'sentence_completion',
      prompt: 'In the indigenous polyculture known as the Three Sisters, climbing _______ fixed atmospheric nitrogen into the soil.',
      options: ['beans', 'squash', 'manioc', 'millet'],
      correctAnswer: 'beans',
      explanation: 'Paragraph E notes maize stalks supported climbing beans, which fixed atmospheric nitrogen.',
      explanationId: 'Paragraf E menyebutkan kacang rambat (beans) mengikat nitrogen atmosfer ke dalam tanah.',
      distractorAnalysis: {
        deceptiveTrapToken: 'squash',
        linguisticPivotMarker: 'while beans fixed atmospheric nitrogen into the soil',
        correctExplanation: 'Squash provided ground cover; beans fixed nitrogen.',
        explanationId: 'Labu menutupi tanah; kacang mengikat nitrogen.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p3_q07', questionNumber: 7, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_mcq', groupOrder: 1, groupTitle: 'Maize Diffusion & Impact',
      itemType: 'mcq',
      prompt: 'Why are opaline silica phytoliths especially valuable for archaeologists studying humid prehistoric sites?',
      options: [
        'They resist soil decay for millennia after soft organic plant tissues rot away.',
        'They contain intact live pollen capable of germinating in laboratories.',
        'They reveal the exact color pigments dyed into ancient woven textiles.',
        'They emit measurable radioactive light used to date metal tools.'
      ],
      correctAnswer: 'They resist soil decay for millennia after soft organic plant tissues rot away.',
      explanation: 'Paragraph B states phytoliths are virtually indestructible in sediments, outlasting organic tissues.',
      explanationId: 'Paragraf B menjelaskan fitolit hampir tak dapat hancur di dalam tanah selama ribuan tahun.',
      distractorAnalysis: {
        deceptiveTrapToken: 'They contain intact live pollen capable of germinating in laboratories.',
        linguisticPivotMarker: 'virtually indestructible in soil sediments, surviving thousands of years',
        correctExplanation: 'Durability of silica bodies explains their archaeological utility.',
        explanationId: 'Ketahanan silika opal membuatnya awet melampaui jaringan organik.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p3_q08', questionNumber: 8, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p3_pas1',
      groupId: 'ielts_ac_p3_s1_mcq', groupOrder: 2, groupTitle: 'Maize Diffusion & Impact',
      itemType: 'mcq',
      prompt: 'By 2000 BCE, roughly what share of total caloric intake did maize provide in Mesoamerican human diets?',
      options: [
        'Over seventy percent of total calories.',
        'Less than ten percent, solely as a ceremonial drink.',
        'Approximately twenty-five percent during winter months.',
        'Exactly fifty percent alongside wheat and barley.'
      ],
      correctAnswer: 'Over seventy percent of total calories.',
      explanation: 'Paragraph E2 confirms isotopic data shows maize supplied over 70% of total caloric intake by 2000 BCE.',
      explanationId: 'Paragraf E2 memastikan jagung menyuplai lebih dari 70% total asupan kalori pada 2000 SM.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Less than ten percent, solely as a ceremonial drink.',
        linguisticPivotMarker: 'evolved by 2000 BCE into the dietary staple providing over seventy percent of total caloric intake',
        correctExplanation: 'Over 70% reflects its transformation into a primary staple.',
        explanationId: 'Jagung berkembang dari minuman seremonial menjadi makanan pokok >70%.',
        trapType: 'date_shift'
      }
    },

    // Passage 2: Linguistic Relativity
    {
      id: 'ielts_acad_p3_q09', questionNumber: 9, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_tfng', groupOrder: 1, groupTitle: 'Linguistic Relativity TFNG',
      itemType: 'tfng',
      prompt: 'The Guugu Yimithirr language uses everyday words corresponding to egocentric left and right to locate small objects.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph B states Guugu Yimithirr has no lexical terms for egocentric left, right, front, or behind.',
      explanationId: 'Paragraf B menegaskan bahasa Guugu Yimithirr tidak memiliki kata untuk kiri, kanan, depan, atau belakang egosentris.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'there are no lexical terms for egocentric \'left\', \'right\', \'front\', or \'behind\'',
        correctExplanation: 'All spatial relations use north, south, east, and west.',
        explanationId: 'Seluruh relasi ruang memakai empat mata angin absolut.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p3_q10', questionNumber: 10, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_tfng', groupOrder: 2, groupTitle: 'Linguistic Relativity TFNG',
      itemType: 'tfng',
      prompt: 'Russian speakers distinguish shades of light blue and dark blue faster than English speakers in ERP tests.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph E confirms faster pre-attentive discrimination between goluboy and siniy among Russian speakers.',
      explanationId: 'Paragraf E membuktikan penutur Rusia lebih cepat membedakan goluboy dan siniy dibanding penutur Inggris.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'faster pre-attentive visual discrimination at the boundary between goluboy and siniy',
        correctExplanation: 'Directly confirmed by Paragraph E.',
        explanationId: 'Didukung langsung oleh hasil studi ERP di Paragraf E.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p3_q11', questionNumber: 11, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_tfng', groupOrder: 3, groupTitle: 'Linguistic Relativity TFNG',
      itemType: 'tfng',
      prompt: 'Noam Chomsky eventually retracted his universal grammar theory after reviewing Guugu Yimithirr fieldwork.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanation: 'Paragraph A mentions Chomsky\'s argument for innate universal grammar, but never mentions any retraction.',
      explanationId: 'Paragraf A hanya menyebut pandangan tata bahasa universal Chomsky tanpa menyebut penarikan kembali.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'Noam Chomsky argued that human language is governed by a universal, innate grammar',
        correctExplanation: 'Any retraction by Chomsky is outside the passage.',
        explanationId: 'Tidak ada keterangan mengenai pencabutan teori Chomsky.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p3_q12', questionNumber: 12, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_comp', groupOrder: 1, groupTitle: 'Linguistic Framing Evidence',
      itemType: 'sentence_completion',
      prompt: 'When seated facing east, Pormpuraaw Aboriginal speakers conceptualize temporal sequences as flowing directly toward the _______.',
      options: ['body', 'horizon', 'sun', 'river'],
      correctAnswer: 'body',
      explanation: 'Paragraph D explains that if facing east, time flows east-to-west, directly toward the body.',
      explanationId: 'Paragraf D menyebutkan bila menghadap ke timur, waktu mengalir langsung menuju tubuh (body).',
      distractorAnalysis: {
        deceptiveTrapToken: 'horizon',
        linguisticPivotMarker: 'if facing east, time flows directly toward the body',
        correctExplanation: 'The exact word in Paragraph D is body.',
        explanationId: 'Kata yang tertulis persis di teks adalah body.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p3_q13', questionNumber: 13, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_comp', groupOrder: 2, groupTitle: 'Linguistic Framing Evidence',
      itemType: 'sentence_completion',
      prompt: 'In German, the word for bridge (die Brücke) carries _______ grammatical gender, prompting adjectives like slender and elegant.',
      options: ['feminine', 'masculine', 'neuter', 'plural'],
      correctAnswer: 'feminine',
      explanation: 'Paragraph D2 contrasts feminine die Brücke in German with masculine el puente in Spanish.',
      explanationId: 'Paragraf D2 menjelaskan die Brücke bergender gramatikal feminin dalam bahasa Jerman.',
      distractorAnalysis: {
        deceptiveTrapToken: 'masculine',
        linguisticPivotMarker: 'which is feminine in German, die Brücke, but masculine in Spanish',
        correctExplanation: 'Spanish is masculine; German is feminine.',
        explanationId: 'Maskulin adalah gender bahasa Spanyol, bukan Jerman.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p3_q14', questionNumber: 14, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_mcq', groupOrder: 1, groupTitle: 'Spatial Cognition Studies',
      itemType: 'mcq',
      prompt: 'In Stephen Levinson\'s 180-degree rotation experiment, how did geocentric speakers reconstruct the array of toy figures?',
      options: [
        'In identical absolute cardinal alignment rather than flipping relative to their gaze.',
        'In mirror-image sequence reversing left and right from the experimenter.',
        'Randomly, because windowless chambers eliminated spatial memory cues.',
        'According to the alphabetical order of the toy names.'
      ],
      correctAnswer: 'In identical absolute cardinal alignment rather than flipping relative to their gaze.',
      explanation: 'Paragraph C notes geocentric speakers maintain absolute cardinal alignment even after rotating 180 degrees.',
      explanationId: 'Paragraf C menunjukkan penutur geosentris tetap menjaga orientasi mata angin absolut.',
      distractorAnalysis: {
        deceptiveTrapToken: 'In mirror-image sequence reversing left and right from the experimenter.',
        linguisticPivotMarker: 'reconstruct the array in identical absolute cardinal alignment',
        correctExplanation: 'Absolute alignment distinguishes them from egocentric peers.',
        explanationId: 'Mereka mempertahankan arah kompas absolut tanpa membalik posisi.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p3_q15', questionNumber: 15, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_mcq', groupOrder: 2, groupTitle: 'Spatial Cognition Studies',
      itemType: 'mcq',
      prompt: 'Which brain regions show continuous activation in geocentric speakers even during non-spatial verbal tasks?',
      options: [
        'Retrosplenial cortex and parahippocampal gyrus.',
        'Primary visual cortex and cerebellum.',
        'Broca\'s area and auditory amygdala.',
        'Olfactory bulb and spinal thalamus.'
      ],
      correctAnswer: 'Retrosplenial cortex and parahippocampal gyrus.',
      explanation: 'Paragraph F2 names both regions as maintaining head-direction vectors and allocentric spatial maps.',
      explanationId: 'Paragraf F2 menyebutkan retrosplenial cortex dan parahippocampal gyrus tetap aktif.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Primary visual cortex and cerebellum.',
        linguisticPivotMarker: 'continuous activation in the retrosplenial cortex and parahippocampal gyrus',
        correctExplanation: 'Those exact two structures support allocentric mapping.',
        explanationId: 'Dua struktur tersebut memproses peta spasial alosentris.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p3_q16', questionNumber: 16, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p3_pas2',
      groupId: 'ielts_ac_p3_s2_mcq', groupOrder: 3, groupTitle: 'Spatial Cognition Studies',
      itemType: 'mcq',
      prompt: 'What happens when bilingual speakers switch between languages with conflicting grammatical gender assignments?',
      options: [
        'Their descriptive adjective preferences shift dynamically with the language of testing.',
        'They lose the ability to categorize inanimate objects entirely.',
        'They always retain the gender associations of their first language.',
        'Their retinal cone sensitivity changes at the blue color boundary.'
      ],
      correctAnswer: 'Their descriptive adjective preferences shift dynamically with the language of testing.',
      explanation: 'Paragraph E2 explains bilingual adjective choices move dynamically depending on the testing language.',
      explanationId: 'Paragraf E2 memastikan pilihan kata sifat penutur dwibahasa bergeser dinamis mengikuti bahasa pengujian.',
      distractorAnalysis: {
        deceptiveTrapToken: 'They always retain the gender associations of their first language.',
        linguisticPivotMarker: 'descriptive adjective preferences shift dynamically depending on the language of testing',
        correctExplanation: 'Associations are fluid, not rigidly locked to L1.',
        explanationId: 'Asosiasi semantik bersifat fleksibel sesuai bahasa yang dipakai.',
        trapType: 'opposite_meaning'
      }
    },

    // Passage 3: Epigenetic Inheritance
    {
      id: 'ielts_acad_p3_q17', questionNumber: 17, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_mh', groupOrder: 1, groupTitle: 'Epigenetics Evidence & Policy',
      itemType: 'matching_headings',
      prompt: 'Which paragraph presents the rodent fear-conditioning study involving acetophenone odor?',
      options: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'],
      correctAnswer: 'Paragraph D',
      explanation: 'Paragraph D reviews Dias and Ressler\'s experiments conditioning male mice to fear acetophenone.',
      explanationId: 'Paragraf D memaparkan eksperimen Dias dan Ressler tentang pengondisian aroma asetofenon pada tikus.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph C',
        linguisticPivotMarker: 'groundbreaking experiments by Dias and Ressler',
        correctExplanation: 'Paragraph C covers the Dutch Hunger Winter; Paragraph D covers acetophenone.',
        explanationId: 'Paragraf C membahas kelaparan Belanda; Paragraf D membahas eksperimen tikus.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p3_q18', questionNumber: 18, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_mh', groupOrder: 2, groupTitle: 'Epigenetics Evidence & Policy',
      itemType: 'matching_headings',
      prompt: 'Which paragraph explains how exosomes deliver small non-coding RNAs to maturing spermatozoa?',
      options: ['Paragraph F', 'Paragraph D2', 'Paragraph E2', 'Paragraph F2'],
      correctAnswer: 'Paragraph D2',
      explanation: 'Paragraph D2 describes epididymal exosomes carrying microRNA/sncRNA cargo into spermatozoa.',
      explanationId: 'Paragraf D2 menjelaskan peran eksosom dalam mengantar sncRNA ke sel sperma.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph E2',
        linguisticPivotMarker: 'extracellular vesicles (exosomes) and small non-coding RNAs (sncRNAs)',
        correctExplanation: 'Exosome vector signaling is detailed in Paragraph D2.',
        explanationId: 'Sinyal vektor eksosom berada di Paragraf D2.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p3_q19', questionNumber: 19, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_tfng', groupOrder: 1, groupTitle: 'Epigenetics TFNG',
      itemType: 'tfng',
      prompt: 'DNA methylation alters gene expression by mutating the underlying A-C-G-T nucleotide sequence.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraphs A and B emphasize molecular tags silence or activate genes without changing the base nucleotide sequence.',
      explanationId: 'Paragraf A dan B menegaskan metilasi mengubah ekspresi gen tanpa mengubah urutan nukleotida DNA.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'without changing the underlying genetic sequence',
        correctExplanation: 'No nucleotide mutation takes place in methylation.',
        explanationId: 'Tidak terjadi mutasi urutan basa DNA.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p3_q20', questionNumber: 20, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_tfng', groupOrder: 2, groupTitle: 'Epigenetics TFNG',
      itemType: 'tfng',
      prompt: 'Grandchildren (F2) of mothers starved during the Dutch Hunger Winter showed abnormal metabolic profiles.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph C explicitly reports even the F2 grandchildren exhibited abnormal metabolic profiles.',
      explanationId: 'Paragraf C memastikan bahkan cucu (generasi F2) menunjukkan profil metabolik yang tidak normal.',
      distractorAnalysis: {
        deceptiveTrapToken: 'NOT GIVEN',
        linguisticPivotMarker: 'even the grandchildren (the F2 generation) of starved mothers exhibited abnormal metabolic profiles',
        correctExplanation: 'Directly confirmed by Paragraph C.',
        explanationId: 'Didukung langsung oleh Paragraf C.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p3_q21', questionNumber: 21, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_comp', groupOrder: 1, groupTitle: 'Epigenetics Mechanisms',
      itemType: 'sentence_completion',
      prompt: 'Offspring gestated during the Dutch Hunger Winter exhibited persistent hypomethylation of the _______ gene.',
      options: ['IGF2', 'tga1', 'Olfr151', 'tb1'],
      correctAnswer: 'IGF2',
      explanation: 'Paragraph C identifies persistent hypomethylation of the IGF2 (insulin-like growth factor II) gene.',
      explanationId: 'Paragraf C menyebutkan hipometilasi persisten pada gen IGF2.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Olfr151',
        linguisticPivotMarker: 'persistent hypomethylation of the IGF2 (insulin-like growth factor II) gene',
        correctExplanation: 'Olfr151 belongs to the mouse odor study; IGF2 belongs to the Dutch famine study.',
        explanationId: 'Olfr151 berasal dari studi tikus, bukan kelaparan Belanda.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p3_q22', questionNumber: 22, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_comp', groupOrder: 2, groupTitle: 'Epigenetics Mechanisms',
      itemType: 'sentence_completion',
      prompt: 'In rodent toxicology studies, prenatal exposure to the fungicide vinclozolin induced heritable defects across generations F1 through _______.',
      options: ['F4', 'F2', 'F6', 'F10'],
      correctAnswer: 'F4',
      explanation: 'Paragraph E specifies defects persisted across generations F1 through F4.',
      explanationId: 'Paragraf E menyebutkan cacat epigenetik bertahan hingga generasi F4.',
      distractorAnalysis: {
        deceptiveTrapToken: 'F2',
        linguisticPivotMarker: 'across generations F1 through F4',
        correctExplanation: 'F4 is the exact fourth-generation span reported.',
        explanationId: 'Rentang yang disebutkan adalah F1 hingga F4.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p3_q23', questionNumber: 23, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_mcq', groupOrder: 1, groupTitle: 'Epigenetics Implications',
      itemType: 'mcq',
      prompt: 'How does tightly wound chromatin affect gene transcription compared with relaxed euchromatin?',
      options: [
        'Tightly wound chromatin prevents transcription, whereas relaxed euchromatin allows active reading.',
        'Tightly wound chromatin accelerates reading while euchromatin shuts genes off.',
        'Both chromatin states completely block RNA polymerase binding.',
        'Chromatin compaction only occurs inside plant chloroplasts.'
      ],
      correctAnswer: 'Tightly wound chromatin prevents transcription, whereas relaxed euchromatin allows active reading.',
      explanation: 'Paragraph B states condensed chromatin blocks transcription machinery while relaxed euchromatin permits active reading.',
      explanationId: 'Paragraf B menjelaskan kromatin rapat menghalangi transkripsi sedangkan eukromatin longgar memungkinkannya.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Tightly wound chromatin accelerates reading while euchromatin shuts genes off.',
        linguisticPivotMarker: 'tightly wound chromatin prevents gene transcription, whereas relaxed euchromatin allows active reading',
        correctExplanation: 'Compacted chromatin blocks reading access.',
        explanationId: 'Kromatin rapat justru menghentikan pembacaan gen.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p3_q24', questionNumber: 24, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p3_pas3',
      groupId: 'ielts_ac_p3_s3_mcq', groupOrder: 2, groupTitle: 'Epigenetics Implications',
      itemType: 'mcq',
      prompt: 'Why do public policy scholars urge expanding health frameworks beyond individual clinical care?',
      options: [
        'Because toxins and trauma endured by earlier generations can leave heritable molecular vulnerabilities in descendants.',
        'Because DNA sequence mutations can be reversed solely by hospital surgery.',
        'Because environmental pollutants never affect adult gametes.',
        'Because neo-Darwinian evolution prohibits public sanitation laws.'
      ],
      correctAnswer: 'Because toxins and trauma endured by earlier generations can leave heritable molecular vulnerabilities in descendants.',
      explanation: 'Paragraph F2 argues intergenerational environmental protection is essential when ancestral exposures scar descendant gametes.',
      explanationId: 'Paragraf F2 menekankan perlunya perlindungan lingkungan antargenerasi karena dampak paparan kimia terwariskan.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Because environmental pollutants never affect adult gametes.',
        linguisticPivotMarker: 'leave heritable molecular scars on descendant gametes',
        correctExplanation: 'Intergenerational transmission motivates broader environmental justice policies.',
        explanationId: 'Jejak molekuler lintas generasi menuntut kebijakan keadilan lingkungan.',
        trapType: 'opposite_meaning'
      }
    }
  ];
  return hydrate(raw, titles, texts);
}

// ============================================================================
// PACK 4: Gothic Cathedrals (P1), Atmospheric Microplastics (P2), Quantum Cryptography (P3)
// ============================================================================
export function buildPack4Questions(
  titles: [string, string, string],
  texts: [string, string, string]
): ExamQuestionItem[] {
  const raw: QSeed[] = [
    // Passage 1: Gothic Cathedrals
    {
      id: 'ielts_acad_p4_q01', questionNumber: 1, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_mh', groupOrder: 1, groupTitle: 'Gothic Architecture Structure',
      itemType: 'matching_headings',
      prompt: 'Which paragraph explains why stone pinnacles atop exterior piers prevent tipping?',
      options: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'],
      correctAnswer: 'Paragraph D',
      explanation: 'Paragraph D explains vertical weight from pinnacles redirects lateral thrust back into the middle third of the pier.',
      explanationId: 'Paragraf D menjelaskan beban vertikal puncak menara (pinnacles) menahan gaya dorong ke luar agar pilar tidak roboh.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph C',
        linguisticPivotMarker: 'By placing pinnacles—heavy stone pyramids—atop exterior buttress piers',
        correctExplanation: 'Finite element verification and pinnacles are in Paragraph D.',
        explanationId: 'Analisis FEM dan beban pinnacles dibahas pada Paragraf D.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p4_q02', questionNumber: 2, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_mh', groupOrder: 2, groupTitle: 'Gothic Architecture Structure',
      itemType: 'matching_headings',
      prompt: 'Which paragraph highlights how vault acoustics enhanced Gregorian chant and choral music?',
      options: ['Paragraph D2', 'Paragraph E2', 'Paragraph F2', 'Paragraph G2'],
      correctAnswer: 'Paragraph G2',
      explanation: 'Paragraph G2 notes reverberation times exceeding eight seconds were tuned to liturgical chant.',
      explanationId: 'Paragraf G2 membahas waktu dengung akustik lebih dari delapan detik yang mendukung paduan suara Gregorian.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph E2',
        linguisticPivotMarker: 'Long reverberation times exceeding eight seconds',
        correctExplanation: 'Psychoacoustics appears specifically in Paragraph G2.',
        explanationId: 'Aspek akustik dibahas secara khusus di Paragraf G2.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p4_q03', questionNumber: 3, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_tfng', groupOrder: 1, groupTitle: 'Gothic Engineering TFNG',
      itemType: 'tfng',
      prompt: 'Pointed Gothic arches generated greater outward lateral thrust than semicircular Romanesque barrel vaults.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph B states the steeper pointed arch directed gravity downward, drastically diminishing lateral outward thrust.',
      explanationId: 'Paragraf B menjelaskan lengkung runcing menurunkan gaya dorong lateral secara drastis.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'drastically diminishing lateral outward thrust',
        correctExplanation: 'Pointed arches reduced lateral thrust, not increased it.',
        explanationId: 'Lengkung runcing justru memperkecil gaya dorong menyamping.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p4_q04', questionNumber: 4, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_tfng', groupOrder: 2, groupTitle: 'Gothic Engineering TFNG',
      itemType: 'tfng',
      prompt: 'Gothic master masons had access to differential calculus textbooks when calculating vault thickness.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph D explicitly says medieval builders worked without differential calculus, statics equations, or testing labs.',
      explanationId: 'Paragraf D menegaskan tukang batu abad pertengahan tidak memiliki kalkulus diferensial maupun laboratorium uji.',
      distractorAnalysis: {
        deceptiveTrapToken: 'NOT GIVEN',
        linguisticPivotMarker: 'Without the benefit of differential calculus, statics equations, or materials testing laboratories',
        correctExplanation: 'They relied on proportional geometric rules instead.',
        explanationId: 'Mereka mengandalkan aturan geometri proporsional empiris.',
        trapType: 'negation'
      }
    },
    {
      id: 'ielts_acad_p4_q05', questionNumber: 5, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_comp', groupOrder: 1, groupTitle: 'Gothic Materials & Legacy',
      itemType: 'sentence_completion',
      prompt: 'To protect mortar joints from rain dissolution, projecting stone sculptures called _______ threw rainwater away from the walls.',
      options: ['gargoyles', 'pinnacles', 'clerestories', 'trusses'],
      correctAnswer: 'gargoyles',
      explanation: 'Paragraph D2 notes gargoyles and drip-courses acted as functional hydraulic conduits throwing rainwater clear of mortar.',
      explanationId: 'Paragraf D2 menjelaskan gargoyle berfungsi sebagai saluran pembuangan air hujan menjauh dari sambungan batu.',
      distractorAnalysis: {
        deceptiveTrapToken: 'pinnacles',
        linguisticPivotMarker: 'Intricate gargoyles and projecting drip-courses were not merely ornamental',
        correctExplanation: 'Gargoyles channeled rainwater; pinnacles stabilized lateral thrust.',
        explanationId: 'Gargoyle membuang air hujan; pinnacle menahan gaya lateral.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p4_q06', questionNumber: 6, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_comp', groupOrder: 2, groupTitle: 'Gothic Materials & Legacy',
      itemType: 'sentence_completion',
      prompt: 'Caen stone from Normandy and Portland stone from England were prized because their dense oolitic limestone resisted freeze-thaw _______.',
      options: ['spalling', 'rusting', 'buckling', 'melting'],
      correctAnswer: 'spalling',
      explanation: 'Paragraph D2 states their fine calcite grains resisted freeze-thaw spalling.',
      explanationId: 'Paragraf D2 mencatat batu kapur oolitik tersebut tahan terhadap pengelupasan beku-cair (spalling).',
      distractorAnalysis: {
        deceptiveTrapToken: 'buckling',
        linguisticPivotMarker: 'whose fine calcite grains resisted freeze-thaw spalling',
        correctExplanation: 'Spalling is the exact material failure avoided.',
        explanationId: 'Istilah yang dipakai di teks adalah spalling.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p4_q07', questionNumber: 7, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_mcq', groupOrder: 1, groupTitle: 'Gothic Structural Synthesis',
      itemType: 'mcq',
      prompt: 'What aesthetic transformation did external flying buttresses make possible inside Gothic naves?',
      options: [
        'Freeing perimeter walls from load-bearing duties so they could hold towering stained-glass clerestories.',
        'Doubling the thickness of ground-level fortress masonry walls.',
        'Eliminating the need for roof timber trusses above the ceiling.',
        'Replacing exterior buttress piers with hollow glass tubes.'
      ],
      correctAnswer: 'Freeing perimeter walls from load-bearing duties so they could hold towering stained-glass clerestories.',
      explanation: 'Paragraph C describes how structural offloading allowed master masons to dissolve walls into luminous stained glass.',
      explanationId: 'Paragraf C menjelaskan penopang terbang membebaskan dinding luar sehingga dapat diisi kaca patri tinggi.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Doubling the thickness of ground-level fortress masonry walls.',
        linguisticPivotMarker: 'emancipated exterior walls from their load-bearing function',
        correctExplanation: 'Flying buttresses lightened walls rather than thickening them.',
        explanationId: 'Flying buttress membuat dinding menjadi ringan dan terbuka.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p4_q08', questionNumber: 8, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p4_pas1',
      groupId: 'ielts_ac_p4_s1_mcq', groupOrder: 2, groupTitle: 'Gothic Structural Synthesis',
      itemType: 'mcq',
      prompt: 'Which modern design practice replicates the skeletal load efficiency of medieval ribbed vaults?',
      options: [
        'Computational topology optimization removing material from unstressed areas.',
        'Casting monolithic concrete cubes with zero internal voids.',
        'Disabling seismic dampeners in tall skyscrapers.',
        'Constructing flat roofs out of untreated sandstone.'
      ],
      correctAnswer: 'Computational topology optimization removing material from unstressed areas.',
      explanation: 'Paragraph F2 explicitly links Gothic ribbed efficiency to topology optimization software and 3D-printed titanium nodes.',
      explanationId: 'Paragraf F2 menghubungkan efisiensi kubah rusuk Gotik dengan perangkat lunak optimasi topologi modern.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Casting monolithic concrete cubes with zero internal voids.',
        linguisticPivotMarker: 'topology optimization software that removes material from unstressed areas',
        correctExplanation: 'Topology optimization trims excess mass just like Gothic ribs.',
        explanationId: 'Optimasi topologi membuang material dari area tanpa beban.',
        trapType: 'opposite_meaning'
      }
    },

    // Passage 2: Atmospheric Microplastics
    {
      id: 'ielts_acad_p4_q09', questionNumber: 9, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_tfng', groupOrder: 1, groupTitle: 'Microplastics TFNG',
      itemType: 'tfng',
      prompt: 'Microplastics are officially defined in the passage as synthetic polymer fragments larger than 50 millimeters.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph A defines microplastics as synthetic polymer fragments smaller than 5 millimeters.',
      explanationId: 'Paragraf A mendefinisikan mikroplastik sebagai fragmen polimer sintetis berukuran lebih kecil dari 5 milimeter.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'synthetic polymer fragments smaller than 5 millimeters',
        correctExplanation: 'Smaller than 5 mm, not larger than 50 mm.',
        explanationId: 'Ukurannya di bawah 5 mm, bukan di atas 50 mm.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p4_q10', questionNumber: 10, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_tfng', groupOrder: 2, groupTitle: 'Microplastics TFNG',
      itemType: 'tfng',
      prompt: 'Dark airborne microplastic particles deposited on snowfields accelerate melting by depressing surface albedo.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraphs C and F2 confirm dark particles lower albedo (up to 5% in Himalayan/Andean snow), absorbing heat and hastening melt.',
      explanationId: 'Paragraf C dan F2 memastikan partikel gelap menurunkan albedo sehingga mempercepat pencairan salju.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'depress surface albedo, absorbing solar irradiance and accelerating surface melting rates',
        correctExplanation: 'Directly confirmed by Paragraphs C and F2.',
        explanationId: 'Dikonfirmasi langsung pada Paragraf C dan F2.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p4_q11', questionNumber: 11, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_tfng', groupOrder: 3, groupTitle: 'Microplastics TFNG',
      itemType: 'tfng',
      prompt: 'The European Parliament has already enacted a universal ban on polyester clothing production starting in 2027.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanation: 'Paragraph F calls for washing-machine micro-filters and bio-benign polymers, but mentions no 2027 parliamentary ban.',
      explanationId: 'Paragraf F mengusulkan membran filtrasi dan biopolimer, tanpa menyebut larangan parlemen Eropa 2027.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'mandating micro-filtration membranes in domestic washing machines',
        correctExplanation: 'No 2027 legislative ban appears in the passage.',
        explanationId: 'Tidak ada informasi larangan legislatif tahun 2027.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p4_q12', questionNumber: 12, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_comp', groupOrder: 1, groupTitle: 'Microplastics Observations',
      itemType: 'sentence_completion',
      prompt: 'Quantitative sampling at the Pic du Midi observatory in the _______ detected hundreds of microplastic particles per square meter daily.',
      options: ['Pyrenees', 'Rockies', 'Carpathians', 'Urals'],
      correctAnswer: 'Pyrenees',
      explanation: 'Paragraph D cites Pic du Midi in the Pyrenees alongside Mauna Loa in Hawaii.',
      explanationId: 'Paragraf D menyebutkan observatorium Pic du Midi di pegunungan Pyrenees.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Rockies',
        linguisticPivotMarker: 'Pic du Midi in the Pyrenees and Mauna Loa in Hawaii',
        correctExplanation: 'Pyrenees is the exact mountain range named.',
        explanationId: 'Pyrenees adalah pegunungan yang tertulis di teks.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p4_q13', questionNumber: 13, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_comp', groupOrder: 2, groupTitle: 'Microplastics Observations',
      itemType: 'sentence_completion',
      prompt: 'GEOS-Chem simulations estimate synthetic airborne microplastics maintain atmospheric residence times exceeding _______ days.',
      options: ['thirty', 'three', 'seven', 'twelve'],
      correctAnswer: 'thirty',
      explanation: 'Paragraph G2 states simulations show atmospheric residence times exceeding thirty days.',
      explanationId: 'Paragraf G2 menyebutkan waktu tinggal mikroplastik di atmosfer melebihi tiga puluh hari.',
      distractorAnalysis: {
        deceptiveTrapToken: 'seven',
        linguisticPivotMarker: 'atmospheric residence times exceeding thirty days',
        correctExplanation: 'Thirty days allows particles to circle Earth repeatedly.',
        explanationId: 'Lebih dari 30 hari memungkinkan partikel mengelilingi bumi.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p4_q14', questionNumber: 14, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_mcq', groupOrder: 1, groupTitle: 'Microplastics Cloud & Health Effects',
      itemType: 'mcq',
      prompt: 'How do hydrophobic airborne microplastics perturb supercooled clouds between -20 and -38 degrees Celsius?',
      options: [
        'They catalyze heterogeneous ice crystal nucleation at warmer temperatures than natural baselines.',
        'They completely prevent water vapor from condensing into rain.',
        'They convert liquid raindrops into harmless carbon dioxide gas.',
        'They warm the stratosphere by blocking all outgoing infrared energy.'
      ],
      correctAnswer: 'They catalyze heterogeneous ice crystal nucleation at warmer temperatures than natural baselines.',
      explanation: 'Paragraph B explains microplastics act as INPs and CCN, catalyzing premature ice nucleation.',
      explanationId: 'Paragraf B menjelaskan mikroplastik bertindak sebagai inti pembentukan es (INP) yang mempercepat kristalisasi es.',
      distractorAnalysis: {
        deceptiveTrapToken: 'They completely prevent water vapor from condensing into rain.',
        linguisticPivotMarker: 'catalyze the heterogeneous nucleation of ice crystals at higher temperatures',
        correctExplanation: 'They accelerate nucleation rather than blocking condensation.',
        explanationId: 'Mereka justru memicu nukleasi lebih awal.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p4_q15', questionNumber: 15, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_mcq', groupOrder: 2, groupTitle: 'Microplastics Cloud & Health Effects',
      itemType: 'mcq',
      prompt: 'How does microscopic polyester lint from home laundry typically reach the upper troposphere?',
      options: [
        'It escapes sewage treatment into agricultural sludge spread on fields, where dry winds loft it upward.',
        'It evaporates directly into pure gas inside domestic dryers.',
        'It is intentionally sprayed by weather-control aircraft.',
        'It floats upward exclusively from deep ocean trenches.'
      ],
      correctAnswer: 'It escapes sewage treatment into agricultural sludge spread on fields, where dry winds loft it upward.',
      explanation: 'Paragraph D traces laundry lint through municipal sludge spread on farmland and lifted by dry winds.',
      explanationId: 'Paragraf D menelusuri serat pakaian dari lumpur limbah pertanian yang tertiup angin kering ke atmosfer.',
      distractorAnalysis: {
        deceptiveTrapToken: 'It is intentionally sprayed by weather-control aircraft.',
        linguisticPivotMarker: 'enters agricultural sludge spread on fields, where dry winds loft it',
        correctExplanation: 'Wind resuspension from sludge is the stated pathway.',
        explanationId: 'Angin kering mengangkat serat dari lumpur pertanian.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p4_q16', questionNumber: 16, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p4_pas2',
      groupId: 'ielts_ac_p4_s2_mcq', groupOrder: 3, groupTitle: 'Microplastics Cloud & Health Effects',
      itemType: 'mcq',
      prompt: 'Which aerial sensor pair is being deployed on aircraft and balloons to map synthetic aerosol plumes in 3D?',
      options: [
        'Laser-induced fluorescence (LIF) and Raman micro-spectroscopy.',
        'Radar sonar beacons and seismometer pendulums.',
        'Sextant sights and mercury barometers.',
        'Passive acoustic hydrophones and ultrasonic probes.'
      ],
      correctAnswer: 'Laser-induced fluorescence (LIF) and Raman micro-spectroscopy.',
      explanation: 'Paragraph E2 names automated LIF and Raman micro-spectroscopic sensors aboard aircraft and weather balloons.',
      explanationId: 'Paragraf E2 menyebutkan sensor LIF dan mikro-spektroskopi Raman.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Passive acoustic hydrophones and ultrasonic probes.',
        linguisticPivotMarker: 'automated laser-induced fluorescence (LIF) and Raman micro-spectroscopic sensors',
        correctExplanation: 'Optical laser spectroscopy maps microscopic atmospheric polymers.',
        explanationId: 'Sensor optik LIF dan Raman dipakai untuk memetakan aerosol polimer.',
        trapType: 'rejection'
      }
    },

    // Passage 3: Quantum Cryptography
    {
      id: 'ielts_acad_p4_q17', questionNumber: 17, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_tfng', groupOrder: 1, groupTitle: 'Quantum Cryptography TFNG',
      itemType: 'tfng',
      prompt: 'In the BB84 protocol, Alice and Bob continue generating keys even if the Quantum Bit Error Rate exceeds 11%.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph C states if QBER exceeds typically 11%, Alice and Bob immediately abort the communication.',
      explanationId: 'Paragraf C menegaskan jika QBER melampaui 11%, Alice dan Bob langsung membatalkan komunikasi.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'exceeds a strict threshold (typically 11%), Alice and Bob immediately abort',
        correctExplanation: 'Exceeding 11% signals eavesdropping and forces abort.',
        explanationId: 'QBER di atas 11% menandakan penyadapan sehingga kunci dibatalkan.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p4_q18', questionNumber: 18, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_tfng', groupOrder: 2, groupTitle: 'Quantum Cryptography TFNG',
      itemType: 'tfng',
      prompt: 'Conventional optical amplifiers cannot extend terrestrial fiber QKD because copying photons violates the No-Cloning Theorem.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph D explicitly confirms amplifiers cannot be used due to the No-Cloning Theorem.',
      explanationId: 'Paragraf D menegaskan penguat optik konvensional melanggar Teorema No-Cloning.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'cannot be used because copying the photon violates the No-Cloning Theorem',
        correctExplanation: 'Directly confirmed by Paragraph D.',
        explanationId: 'Didukung langsung oleh Paragraf D.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p4_q19', questionNumber: 19, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_comp', groupOrder: 1, groupTitle: 'Quantum Protocols & Hardware',
      itemType: 'sentence_completion',
      prompt: 'In 1994, mathematician _______ formulated a quantum algorithm capable of factoring prime integers in polynomial time.',
      options: ['Peter Shor', 'Charles Bennett', 'Gilles Brassard', 'Isaac Newton'],
      correctAnswer: 'Peter Shor',
      explanation: 'Paragraph B credits Peter Shor (1994) with discovering the polynomial-time factoring algorithm.',
      explanationId: 'Paragraf B menyebutkan Peter Shor merumuskan algoritma kuantum tersebut pada tahun 1994.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Charles Bennett',
        linguisticPivotMarker: 'In 1994, mathematician Peter Shor formulated a quantum algorithm',
        correctExplanation: 'Bennett and Brassard invented BB84; Shor created the factoring algorithm.',
        explanationId: 'Bennett dan Brassard merancang BB84; Shor merancang algoritma faktorisasi.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p4_q20', questionNumber: 20, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_comp', groupOrder: 2, groupTitle: 'Quantum Protocols & Hardware',
      itemType: 'sentence_completion',
      prompt: 'China\'s low-Earth orbit quantum satellite used to beam entangled photon pairs across thousands of kilometers is named _______.',
      options: ['Micius', 'Galileo', 'Cassini', 'Europa'],
      correctAnswer: 'Micius',
      explanation: 'Paragraph D cites China\'s Micius quantum spacecraft bridging intercontinental QKD links.',
      explanationId: 'Paragraf D menyebut satelit kuantum Tiongkok bernama Micius.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Cassini',
        linguisticPivotMarker: 'China\'s Micius spacecraft, which beam entangled photon pairs',
        correctExplanation: 'Micius is the quantum satellite; Cassini explored Saturn.',
        explanationId: 'Micius adalah satelit kuantum; Cassini adalah wahana Saturnus.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p4_q21', questionNumber: 21, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_comp', groupOrder: 3, groupTitle: 'Quantum Protocols & Hardware',
      itemType: 'sentence_completion',
      prompt: 'Exponential signal attenuation restricts single-photon silica fiber QKD links to terrestrial distances below _______ kilometers.',
      options: ['500', '50', '5000', '1200'],
      correctAnswer: '500',
      explanation: 'Paragraph D specifies terrestrial fiber QKD is limited below 500 kilometers.',
      explanationId: 'Paragraf D menyebutkan batas jarak serat optik silika di bawah 500 kilometer.',
      distractorAnalysis: {
        deceptiveTrapToken: '50',
        linguisticPivotMarker: 'limiting terrestrial fiber QKD to distances below 500 kilometers',
        correctExplanation: '500 kilometers is the stated fiber ceiling.',
        explanationId: '500 km adalah batas atas yang disebutkan teks.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p4_q22', questionNumber: 22, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_mcq', groupOrder: 1, groupTitle: 'Quantum Defense-in-Depth',
      itemType: 'mcq',
      prompt: 'How does MDI-QKD neutralize side-channel attacks targeting compromised photon detectors?',
      options: [
        'By moving the measurement step to an untrusted intermediate relay node.',
        'By transmitting keys solely through underground postal couriers.',
        'By replacing single photons with unencrypted radio broadcasts.',
        'By lowering the QBER threshold from 11% to zero.'
      ],
      correctAnswer: 'By moving the measurement step to an untrusted intermediate relay node.',
      explanation: 'Paragraph E explains measurement-device-independent QKD places detectors at an untrusted relay node.',
      explanationId: 'Paragraf E menjelaskan MDI-QKD memindahkan pengukuran ke simpul perantara yang tak perlu dipercaya.',
      distractorAnalysis: {
        deceptiveTrapToken: 'By lowering the QBER threshold from 11% to zero.',
        linguisticPivotMarker: 'transferring the measurement step to an untrusted intermediate relay node',
        correctExplanation: 'Relay measurement preserves secrecy even if detectors are hacked.',
        explanationId: 'Kerahasiaan kunci tetap terjaga meski detektor diretas.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p4_q23', questionNumber: 23, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_mcq', groupOrder: 2, groupTitle: 'Quantum Defense-in-Depth',
      itemType: 'mcq',
      prompt: 'Why does combining Post-Quantum Cryptography (PQC) with QKD matter against "harvest now, decrypt later" espionage?',
      options: [
        'PQC shields against immediate algorithmic attacks while QKD offers eternal forward secrecy grounded in physics.',
        'Together they guarantee zero power consumption across data centers.',
        'They allow conventional RSA-2048 keys to factor instantly on laptops.',
        'They eliminate the need for FPGA error-correction hardware.'
      ],
      correctAnswer: 'PQC shields against immediate algorithmic attacks while QKD offers eternal forward secrecy grounded in physics.',
      explanation: 'Paragraph E2 details this defense-in-depth synergy protecting archived secrets from future quantum computers.',
      explanationId: 'Paragraf E2 menjelaskan kombinasi PQC dan QKD memberi kerahasiaan masa depan yang kokoh.',
      distractorAnalysis: {
        deceptiveTrapToken: 'They eliminate the need for FPGA error-correction hardware.',
        linguisticPivotMarker: 'QKD guarantees eternal forward secrecy',
        correctExplanation: 'Defense-in-depth merges math hardness with physical laws.',
        explanationId: 'Pertahanan berlapis memadukan matematika pascakuantum dan hukum fisika.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p4_q24', questionNumber: 24, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p4_pas3',
      groupId: 'ielts_ac_p4_s3_mcq', groupOrder: 3, groupTitle: 'Quantum Defense-in-Depth',
      itemType: 'mcq',
      prompt: 'Which post-processing steps do dedicated FPGA units perform on raw single-photon QKD key streams?',
      options: [
        'Real-time error correction (such as Cascade/LDPC) and privacy amplification.',
        'Thermal annealing of silica fiber cores inside vacuum chambers.',
        'Satellite orbit recalculation for geostationary weather arrays.',
        'Compressing encrypted files into public social-media streams.'
      ],
      correctAnswer: 'Real-time error correction (such as Cascade/LDPC) and privacy amplification.',
      explanation: 'Paragraph F2 cites Cascade, Low-Density Parity-Check error correction, and privacy amplification.',
      explanationId: 'Paragraf F2 menyebutkan koreksi galat Cascade/LDPC dan amplifikasi privasi.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Thermal annealing of silica fiber cores inside vacuum chambers.',
        linguisticPivotMarker: 'execute real-time error correction (using algorithms such as Cascade and Low-Density Parity-Check codes) and privacy amplification',
        correctExplanation: 'Error correction and privacy amplification remove leaked partial information.',
        explanationId: 'Kedua proses ini menghapus kebocoran informasi parsial.',
        trapType: 'out_of_scope'
      }
    }
  ];
  return hydrate(raw, titles, texts);
}

// ============================================================================
// PACK 5: Indus Valley Hydrotechnics (P1), Enceladus (P2), De-Extinction Ethics (P3)
// ============================================================================
export function buildPack5Questions(
  titles: [string, string, string],
  texts: [string, string, string]
): ExamQuestionItem[] {
  const raw: QSeed[] = [
    // Passage 1: Indus Valley Hydrotechnics
    {
      id: 'ielts_acad_p5_q01', questionNumber: 1, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_mh', groupOrder: 1, groupTitle: 'Indus Valley Hydrotechnics',
      itemType: 'matching_headings',
      prompt: 'Which paragraph describes the world\'s earliest known tidal drydock at Lothal?',
      options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
      correctAnswer: 'Paragraph C',
      explanation: 'Paragraph C details the 214 × 36 meter brick tidal drydock with sluice gate and spillway at Lothal.',
      explanationId: 'Paragraf C menguraikan dermaga pasang surut berukuran 214 × 36 meter di Lothal.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph D',
        linguisticPivotMarker: 'world\'s earliest known tidal drydock',
        correctExplanation: 'Lothal is in Paragraph C; Dholavira reservoirs are in Paragraph D.',
        explanationId: 'Lothal ada di Paragraf C; waduk Dholavira ada di Paragraf D.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p5_q02', questionNumber: 2, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_mh', groupOrder: 2, groupTitle: 'Indus Valley Hydrotechnics',
      itemType: 'matching_headings',
      prompt: 'Which paragraph links standardized brick dimensions and chert cube weights to Indus trade governance?',
      options: ['Paragraph E', 'Paragraph F', 'Paragraph D2', 'Paragraph E2'],
      correctAnswer: 'Paragraph E2',
      explanation: 'Paragraph E2 highlights the 1:2:4 brick ratio and binary/decimal polished chert weights.',
      explanationId: 'Paragraf E2 memaparkan rasio bata 1:2:4 dan sistem timbangan batu rijang biner/desimal.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Paragraph D2',
        linguisticPivotMarker: 'standardized 1:2:4 dimensional ratio',
        correctExplanation: 'Metrology standards appear in Paragraph E2.',
        explanationId: 'Standarisasi metrologi dijelaskan di Paragraf E2.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p5_q03', questionNumber: 3, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_tfng', groupOrder: 1, groupTitle: 'Indus Valley TFNG',
      itemType: 'tfng',
      prompt: 'The Great Bath of Mohenjo-Daro was restricted strictly to the royal monarch and private palace guards.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph E emphasizes the Great Bath and brick-lined wells were egalitarian public civic amenities.',
      explanationId: 'Paragraf E menekankan Great Bath adalah fasilitas publik egalitarian bagi warga, bukan istana eksklusif.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'a public civic amenity rather than an exclusive palace sanctuary',
        correctExplanation: 'It served the public rather than an exclusive monarchy.',
        explanationId: 'Great Bath melayani kepentingan umum.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p5_q04', questionNumber: 4, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_tfng', groupOrder: 2, groupTitle: 'Indus Valley TFNG',
      itemType: 'tfng',
      prompt: 'Dholavira diverted seasonal flash floods into sixteen bedrock reservoirs storing over 250,000 cubic meters of freshwater.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph D confirms sixteen cascading stone reservoirs held over 250,000 cubic meters of water.',
      explanationId: 'Paragraf D memastikan 16 waduk batu Dholavira menampung lebih dari 250.000 meter kubik air tawar.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'sixteen colossal stone reservoirs carved directly into bedrock, holding over 250,000 cubic meters',
        correctExplanation: 'Exact capacity and count match Paragraph D.',
        explanationId: 'Jumlah waduk dan kapasitas sesuai persis dengan teks.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p5_q05', questionNumber: 5, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_comp', groupOrder: 1, groupTitle: 'Indus Valley Engineering Details',
      itemType: 'sentence_completion',
      prompt: 'Mohenjo-Daro\'s standardized terracotta drainage bricks were bonded using water-impermeable _______ mortar.',
      options: ['gypsum', 'asphalt', 'granite', 'marble'],
      correctAnswer: 'gypsum',
      explanation: 'Paragraph B specifies water-impermeable gypsum mortar bound the kiln-fired terracotta bricks.',
      explanationId: 'Paragraf B menyebutkan mortar gipsum kedap air untuk menyatukan batu bata drainase.',
      distractorAnalysis: {
        deceptiveTrapToken: 'asphalt',
        linguisticPivotMarker: 'bound with water-impermeable gypsum mortar',
        correctExplanation: 'Gypsum mortar bonded the sewers; bitumen waterproofed the Great Bath.',
        explanationId: 'Gipsum untuk saluran; bitumen untuk lapisan kedap air Great Bath.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p5_q06', questionNumber: 6, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_comp', groupOrder: 2, groupTitle: 'Indus Valley Engineering Details',
      itemType: 'sentence_completion',
      prompt: 'Flat-bottomed Harappan cargo boats imported precious lapis lazuli from _______ into central urban workshops.',
      options: ['Badakhshan', 'Dilmun', 'Sumer', 'Gujarat'],
      correctAnswer: 'Badakhshan',
      explanation: 'Paragraph F2 names Badakhshan as the source of lapis lazuli, alongside copper from Khetri and shells from Gujarat.',
      explanationId: 'Paragraf F2 mencatat lapis lazuli diimpor dari Badakhshan.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Gujarat',
        linguisticPivotMarker: 'lapis lazuli from Badakhshan, and marine conch shells from Gujarat',
        correctExplanation: 'Gujarat supplied shells; Badakhshan supplied lapis lazuli.',
        explanationId: 'Gujarat memasok cangkang; Badakhshan memasok lapis lazuli.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p5_q07', questionNumber: 7, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_mcq', groupOrder: 1, groupTitle: 'Indus Valley Economy & Decline',
      itemType: 'mcq',
      prompt: 'How did the tidal drydock at Lothal allow shipbuilders to inspect vessel hulls safely?',
      options: [
        'Closing the sluice gate trapped high-tide water, then opening the spillway drained it at low tide.',
        'Steam-powered pumps lifted ships vertically onto dry hilltop platforms.',
        'Timber cranes dragged vessels overland to freshwater desert cisterns.',
        'Floating pontoons carried ships permanently up the Saraswati River.'
      ],
      correctAnswer: 'Closing the sluice gate trapped high-tide water, then opening the spillway drained it at low tide.',
      explanation: 'Paragraph C describes using high tide entry, sluice gate closure, and low-tide spillway drainage.',
      explanationId: 'Paragraf C menjelaskan pintu air dan saluran pelimpah memanfaatkan naik-turunnya pasang surut.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Steam-powered pumps lifted ships vertically onto dry hilltop platforms.',
        linguisticPivotMarker: 'closing the sluice gate trapped the water',
        correctExplanation: 'Gravity tidal mechanics powered the dock.',
        explanationId: 'Dermaga bekerja murni dengan mekanika pasang surut.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p5_q08', questionNumber: 8, sectionNumber: 1, passagePart: 1, passageId: 'ielts_acad_p5_pas1',
      groupId: 'ielts_ac_p5_s1_mcq', groupOrder: 2, groupTitle: 'Indus Valley Economy & Decline',
      itemType: 'mcq',
      prompt: 'What paleoclimatic factors contributed to the gradual dispersal of Indus urban populations around 1900 BCE?',
      options: [
        'Weakening summer monsoons and tectonic shifts altering the Saraswati River system.',
        'Continuous flooding that buried every Harappan city under deep seawater.',
        'Complete collapse of international copper mining due to global war.',
        'Volcanic ash layers extinguishing agriculture across the Persian Gulf.'
      ],
      correctAnswer: 'Weakening summer monsoons and tectonic shifts altering the Saraswati River system.',
      explanation: 'Paragraph F attributes the decline to weaker monsoons and shifting tectonic courses of the Saraswati.',
      explanationId: 'Paragraf F menyebutkan melemahnya monsun musim panas dan pergeseran tektonik aliran sungai Saraswati.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Continuous flooding that buried every Harappan city under deep seawater.',
        linguisticPivotMarker: 'weakening summer monsoons and shifting tectonic courses of the ancient Saraswati River',
        correctExplanation: 'Reduced water supply undermined dense urban agriculture.',
        explanationId: 'Penurunan pasokan air melemahkan sistem perkotaan.',
        trapType: 'opposite_meaning'
      }
    },

    // Passage 2: Enceladus Astrobiology
    {
      id: 'ielts_acad_p5_q09', questionNumber: 9, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_tfng', groupOrder: 1, groupTitle: 'Enceladus TFNG',
      itemType: 'tfng',
      prompt: 'Enceladus maintains a liquid subsurface ocean primarily through direct solar radiation warming its equator.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph D states tidal heating from Saturn\'s resonance with Dione keeps the ocean liquid, decoupled from sunlight.',
      explanationId: 'Paragraf D menegaskan lautan Enceladus tetap cair berkat pemanasan pasang surut (tidal heating), bukan cahaya matahari.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'geophysical mechanism sustaining Enceladus\'s subsurface ocean is tidal heating',
        correctExplanation: 'Tidal flexing, not solar radiation, supplies the heat.',
        explanationId: 'Panas berasal dari gesekan pasang surut Saturnus-Dione.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p5_q10', questionNumber: 10, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_tfng', groupOrder: 2, groupTitle: 'Enceladus TFNG',
      itemType: 'tfng',
      prompt: 'Molecular hydrogen (H2) detected in Enceladus\'s plumes points to active hydrothermal vents on the seafloor.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph C describes native H2 as a geochemical smoking gun for hydrothermal vents.',
      explanationId: 'Paragraf C menyebut keberadaan H2 asli sebagai bukti kuat ventilasi hidrotermal aktif.',
      distractorAnalysis: {
        deceptiveTrapToken: 'NOT GIVEN',
        linguisticPivotMarker: 'presence of native H2 is considered a geochemical smoking gun indicating active hydrothermal vents',
        correctExplanation: 'Directly confirmed by Paragraph C.',
        explanationId: 'Dikonfirmasi langsung pada Paragraf C.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p5_q11', questionNumber: 11, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_comp', groupOrder: 1, groupTitle: 'Enceladus Cassini Data',
      itemType: 'sentence_completion',
      prompt: 'The tectonic fractures near Enceladus\'s south pole from which cryovolcanic plumes erupt are nicknamed _______.',
      options: ['tiger stripes', 'red spots', 'ice rings', 'black smokers'],
      correctAnswer: 'tiger stripes',
      explanation: 'Paragraph B states plumes erupt from tectonic fractures called "tiger stripes".',
      explanationId: 'Paragraf B menyebut retakan tektonik di kutub selatan sebagai "tiger stripes".',
      distractorAnalysis: {
        deceptiveTrapToken: 'black smokers',
        linguisticPivotMarker: 'tectonic fractures known as \'tiger stripes\'',
        correctExplanation: 'Black smokers are seafloor vents; tiger stripes are surface ice fractures.',
        explanationId: 'Black smokers ada di dasar laut; tiger stripes adalah retakan permukaan es.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p5_q12', questionNumber: 12, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_comp', groupOrder: 2, groupTitle: 'Enceladus Cassini Data',
      itemType: 'sentence_completion',
      prompt: 'Enceladus orbits Saturn in an eccentric _______-day resonance with its neighboring moon Dione.',
      options: ['1.37', '3.55', '7.20', '28.0'],
      correctAnswer: '1.37',
      explanation: 'Paragraph D specifies an eccentric 1.37-day resonance with Dione.',
      explanationId: 'Paragraf D menyebutkan resonansi orbit 1,37 hari dengan bulan Dione.',
      distractorAnalysis: {
        deceptiveTrapToken: '3.55',
        linguisticPivotMarker: 'eccentric 1.37-day resonance with neighboring moon Dione',
        correctExplanation: '1.37 days is the exact orbital period cited.',
        explanationId: '1,37 hari adalah angka tepat di teks.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p5_q13', questionNumber: 13, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_comp', groupOrder: 3, groupTitle: 'Enceladus Cassini Data',
      itemType: 'sentence_completion',
      prompt: 'Spectroscopic analyses confirmed complex organic macromolecular fragments with masses exceeding _______ atomic mass units.',
      options: ['200', '20', '2000', '50'],
      correctAnswer: '200',
      explanation: 'Paragraph E notes complex organic fragments exceeding 200 atomic mass units.',
      explanationId: 'Paragraf E mencatat fragmen organik kompleks bermassa lebih dari 200 satuan massa atom.',
      distractorAnalysis: {
        deceptiveTrapToken: '2000',
        linguisticPivotMarker: 'molecular masses exceeding 200 atomic mass units',
        correctExplanation: '200 amu is the stated threshold.',
        explanationId: '200 amu adalah batas yang tertera di teks.',
        trapType: 'currency'
      }
    },
    {
      id: 'ielts_acad_p5_q14', questionNumber: 14, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_mcq', groupOrder: 1, groupTitle: 'Enceladus Exploration Comparison',
      itemType: 'mcq',
      prompt: 'What operational advantage does Enceladus offer future astrobiology missions over Jupiter\'s moon Europa?',
      options: [
        'Continuous concentrated geysers let probes sample subsurface ocean aerosol without drilling through thick ice.',
        'Enceladus contains no ice shell and exposes warm tropical beaches directly to space.',
        'Enceladus orbits much closer to the Sun than Earth does.',
        'Europa has zero liquid water beneath its frozen surface.'
      ],
      correctAnswer: 'Continuous concentrated geysers let probes sample subsurface ocean aerosol without drilling through thick ice.',
      explanation: 'Paragraph F2 contrasts Europa\'s faint sporadic plumes with Enceladus\'s continuous high-volume geysers.',
      explanationId: 'Paragraf F2 menjelaskan semburan kontinu Enceladus memungkinkan pengambilan sampel tanpa mengebor es.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Europa has zero liquid water beneath its frozen surface.',
        linguisticPivotMarker: 'vent continuous, hyper-concentrated cryovolcanic geysers directly into space',
        correctExplanation: 'Europa has twice Earth\'s ocean volume, just harder to sample.',
        explanationId: 'Europa memiliki air dua kali volume laut bumi namun sulit diambil sampelnya.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p5_q15', questionNumber: 15, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_mcq', groupOrder: 2, groupTitle: 'Enceladus Exploration Comparison',
      itemType: 'mcq',
      prompt: 'Which geochemical reaction between water and olivine-rich rock generates continuous molecular hydrogen on Enceladus?',
      options: ['Serpentinization', 'Photosynthesis', 'Sublimation', 'Eutrophication'],
      correctAnswer: 'Serpentinization',
      explanation: 'Paragraphs E and D2 identify serpentinization reactions driving alkaline hydrothermal H2 flux.',
      explanationId: 'Paragraf E dan D2 menyebutkan reaksi serpentinisasi menghasilkan fluks hidrogen molekuler.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Photosynthesis',
        linguisticPivotMarker: 'Serpentinization reactions between water and olivine-rich rocks',
        correctExplanation: 'No sunlight reaches the abyssal ocean for photosynthesis.',
        explanationId: 'Tidak ada cahaya matahari di samudra bawah es untuk fotosintesis.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p5_q16', questionNumber: 16, sectionNumber: 2, passagePart: 2, passageId: 'ielts_acad_p5_pas2',
      groupId: 'ielts_ac_p5_s2_mcq', groupOrder: 3, groupTitle: 'Enceladus Exploration Comparison',
      itemType: 'mcq',
      prompt: 'What did recent James Webb Space Telescope (JWST) observations confirm surrounding Saturn?',
      options: [
        'A massive water vapor torus replenished by Enceladus\'s geysers at hundreds of kilograms per second.',
        'A ring of synthetic plastic debris originating from Cassini.',
        'Thick methane rainclouds evaporating off Enceladus\'s equator.',
        'Three newly formed rocky inner moons colliding with Dione.'
      ],
      correctAnswer: 'A massive water vapor torus replenished by Enceladus\'s geysers at hundreds of kilograms per second.',
      explanation: 'Paragraph H2 reports JWST detected a giant water vapor torus continuously fed by Enceladus.',
      explanationId: 'Paragraf H2 mencatat JWST mengonfirmasi torus uap air raksasa di sekitar Saturnus dari semburan Enceladus.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Thick methane rainclouds evaporating off Enceladus\'s equator.',
        linguisticPivotMarker: 'confirmed a massive water vapor torus encircling Saturn',
        correctExplanation: 'Water vapor torus matches JWST findings verbatim.',
        explanationId: 'Torus uap air sesuai tepat dengan temuan JWST.',
        trapType: 'out_of_scope'
      }
    },

    // Passage 3: De-Extinction Ethics
    {
      id: 'ielts_acad_p5_q17', questionNumber: 17, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_tfng', groupOrder: 1, groupTitle: 'De-Extinction TFNG',
      itemType: 'tfng',
      prompt: 'International treaties such as CITES and the ESA already contain comprehensive legal classifications for lab-created hybrid mammoths.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanation: 'Paragraph D states de-extinct organisms are completely undefined under international law and occupy a legal vacuum.',
      explanationId: 'Paragraf D menegaskan status hukum organisme hasil de-ekstingsi sama sekali belum diatur dalam hukum internasional.',
      distractorAnalysis: {
        deceptiveTrapToken: 'TRUE',
        linguisticPivotMarker: 'completely undefined under international law... occupy a legal vacuum',
        correctExplanation: 'CITES and ESA rely on natural evolutionary lineages.',
        explanationId: 'CITES dan ESA didasarkan pada garis evolusi alami.',
        trapType: 'opposite_meaning'
      }
    },
    {
      id: 'ielts_acad_p5_q18', questionNumber: 18, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_tfng', groupOrder: 2, groupTitle: 'De-Extinction TFNG',
      itemType: 'tfng',
      prompt: 'Proponents argue mammoth-elephant hybrids could help preserve Arctic permafrost by compacting deep winter snowpacks.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanation: 'Paragraph B confirms advocates claim herbivore trampling compacts snow and prevents permafrost thaw.',
      explanationId: 'Paragraf B memastikan pendukung berargumen mamut hibrida memadatkan salju untuk menjaga permafrost Arktik.',
      distractorAnalysis: {
        deceptiveTrapToken: 'FALSE',
        linguisticPivotMarker: 'compact snow cover, reflect summer solar heat, and prevent the catastrophic thawing of Arctic permafrost',
        correctExplanation: 'Directly confirmed by Paragraph B.',
        explanationId: 'Sesuai persis dengan isi Paragraf B.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p5_q19', questionNumber: 19, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_tfng', groupOrder: 3, groupTitle: 'De-Extinction TFNG',
      itemType: 'tfng',
      prompt: 'Surrogate Asian elephant mothers have a gestation period of approximately _______ months, raising serious welfare concerns.',
      options: ['22', '9', '14', '36'],
      correctAnswer: '22',
      explanation: 'Paragraph E specifies Asian elephants are endangered and endure extended 22-month gestation periods.',
      explanationId: 'Paragraf E menyebutkan masa kehamilan gajah Asia selama 22 bulan menimbulkan dilema etika kesejahteraan satwa.',
      distractorAnalysis: {
        deceptiveTrapToken: '14',
        linguisticPivotMarker: 'extended 22-month gestation periods',
        correctExplanation: '22 months is the exact gestation length stated.',
        explanationId: '22 bulan adalah lama kehamilan yang tepat.',
        trapType: 'date_shift'
      }
    },
    {
      id: 'ielts_acad_p5_q20', questionNumber: 20, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_comp', groupOrder: 1, groupTitle: 'De-Extinction Species & Tools',
      itemType: 'sentence_completion',
      prompt: 'Conservationists use cellular reprogramming on frozen lines stored at the San Diego Wildlife Alliance\'s _______ Zoo.',
      options: ['Frozen', 'Alpine', 'Coastal', 'Arctic'],
      correctAnswer: 'Frozen',
      explanation: 'Paragraph E2 refers to the "Frozen Zoo" at the San Diego Wildlife Alliance.',
      explanationId: 'Paragraf E2 merujuk kepada fasilitas "Frozen Zoo" di San Diego Wildlife Alliance.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Arctic',
        linguisticPivotMarker: 'frozen cell lines stored in the \'Frozen Zoo\'',
        correctExplanation: 'Frozen Zoo is the proper facility name.',
        explanationId: 'Nama fasilitas yang tepat adalah Frozen Zoo.',
        trapType: 'spelling'
      }
    },
    {
      id: 'ielts_acad_p5_q21', questionNumber: 21, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_comp', groupOrder: 2, groupTitle: 'De-Extinction Species & Tools',
      itemType: 'sentence_completion',
      prompt: 'De-extinction marine research considers reviving _______ sea cow to help restore degraded kelp forests in the Bering Sea.',
      options: ['Steller\'s', 'Darwin\'s', 'Cassini\'s', 'Lothal\'s'],
      correctAnswer: 'Steller\'s',
      explanation: 'Paragraph F2 names Steller\'s sea cow (Hydrodamalis gigas) for controlling sea urchin barrens.',
      explanationId: 'Paragraf F2 menyebutkan sapi laut Steller untuk memulihkan hutan kelp di Laut Bering.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Darwin\'s',
        linguisticPivotMarker: 'such as Steller\'s sea cow (Hydrodamalis gigas)',
        correctExplanation: 'Steller\'s sea cow is the exact marine species cited.',
        explanationId: 'Spesies laut yang disebutkan adalah Steller\'s sea cow.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p5_q22', questionNumber: 22, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_mcq', groupOrder: 1, groupTitle: 'De-Extinction Debate',
      itemType: 'mcq',
      prompt: 'Why do critics describe resurrected mammoth hybrids as "synthetic ecological chimeras" rather than true revivals?',
      options: [
        'They would lack matrilineal herd culture, social learning, and native gut microbiomes in altered modern ecosystems.',
        'They would be constructed entirely from silicon microchips and titanium frames.',
        'Their edited genes would be unable to survive below 20 degrees Celsius.',
        'They could only reproduce inside underwater saltwater tanks.'
      ],
      correctAnswer: 'They would lack matrilineal herd culture, social learning, and native gut microbiomes in altered modern ecosystems.',
      explanation: 'Paragraph C warns cloned hybrids miss maternal herd culture and native microbiomes needed for wild survival.',
      explanationId: 'Paragraf C memperingatkan hibrida kloning tidak memiliki budaya kawanan induk dan mikrobioma asli.',
      distractorAnalysis: {
        deceptiveTrapToken: 'They would be constructed entirely from silicon microchips and titanium frames.',
        linguisticPivotMarker: 'lack matrilineal social learning, maternal herd culture, and native gut microbiomes',
        correctExplanation: 'Biological edits alone cannot recreate lost ecological culture.',
        explanationId: 'Rekayasa genetik tidak dapat menciptakan ulang budaya sosial alami.',
        trapType: 'out_of_scope'
      }
    },
    {
      id: 'ielts_acad_p5_q23', questionNumber: 23, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_mcq', groupOrder: 2, groupTitle: 'De-Extinction Debate',
      itemType: 'mcq',
      prompt: 'Which living critically endangered species already benefit from cryopreservation and SCNT tools developed by de-extinction labs?',
      options: [
        'Northern white rhinoceros and black-footed ferret.',
        'Woolly mammoth and passenger pigeon.',
        'Thylacine and Steller\'s sea cow.',
        'Gray wolf and cutthroat trout.'
      ],
      correctAnswer: 'Northern white rhinoceros and black-footed ferret.',
      explanation: 'Paragraph D2 lists both living endangered species directly aided by SCNT and cryopreservation.',
      explanationId: 'Paragraf D2 menyebutkan badak putih utara dan ferret berkaki hitam sebagai penerima manfaat nyata.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Woolly mammoth and passenger pigeon.',
        linguisticPivotMarker: 'save critically endangered living mammals, such as the northern white rhinoceros and the black-footed ferret',
        correctExplanation: 'Mammoths and passenger pigeons are already extinct.',
        explanationId: 'Mamut dan merpati penumpang sudah punah.',
        trapType: 'rejection'
      }
    },
    {
      id: 'ielts_acad_p5_q24', questionNumber: 24, sectionNumber: 3, passagePart: 3, passageId: 'ielts_acad_p5_pas3',
      groupId: 'ielts_ac_p5_s3_mcq', groupOrder: 3, groupTitle: 'De-Extinction Debate',
      itemType: 'mcq',
      prompt: 'What does the author conclude is humanity\'s paramount ethical priority in conservation?',
      options: [
        'Preserving living habitats, curbing carbon emissions, and preventing the ongoing sixth mass extinction.',
        'Redirecting all wildlife budgets strictly toward reviving Pleistocene predators.',
        'Granting private biotechnology firms unrestricted patents on extinct DNA.',
        'Replacing natural tundra reserves with indoor automated zoos.'
      ],
      correctAnswer: 'Preserving living habitats, curbing carbon emissions, and preventing the ongoing sixth mass extinction.',
      explanation: 'Paragraph F stresses protecting extant ecosystems outweighs synthetic resurrection of Pleistocene species.',
      explanationId: 'Paragraf F menegaskan menjaga habitat hidup dan menekan emisi karbon jauh lebih utama.',
      distractorAnalysis: {
        deceptiveTrapToken: 'Redirecting all wildlife budgets strictly toward reviving Pleistocene predators.',
        linguisticPivotMarker: 'Preventing the ongoing sixth mass extinction by preserving existing intact habitats',
        correctExplanation: 'Living biodiversity preservation remains the top ethical mandate.',
        explanationId: 'Perlindungan keanekaragaman hayati hidup tetap prioritas utama.',
        trapType: 'opposite_meaning'
      }
    }
  ];
  return hydrate(raw, titles, texts);
}
