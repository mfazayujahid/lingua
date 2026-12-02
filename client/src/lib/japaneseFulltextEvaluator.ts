// Deterministic Client-Side Mode B Rubric Evaluator (<10ms, zero external API calls)
// Implements docs/DOMAIN_BLUEPRINT.md Section 7.4:
// Weighted formula: 0.35 * registerScore + 0.30 * keyPointsScore + 0.20 * structureScore + 0.15 * naturalnessScore
// Verdict tiers: >=85 ('natural'), 70..84 ('good'), <70 ('revise')

import {
  JapaneseRegisterCode,
  JapaneseWritingScenario,
  ModeBClauseDiagnostic,
  ModeBCompositionResult
} from '../../../shared/types';

const KEIGO_PATTERNS: RegExp[] = [
  /ございます/,
  /ございません/,
  /おります/,
  /おり(?:、|$)/,
  /いたします/,
  /いたしました/,
  /いたしましたが/,
  /申し上げます/,
  /存じます/,
  /伺(?:い|え|う)/,
  /拝見/,
  /賜り/,
  /賜ります/,
  /いただ(?:き|け|く|いた)/,
  /くださ(?:い|る|いま)/,
  /でしょうか$/,
  /かねます/,
  /かねる/,
  /拝啓/,
  /敬具/,
  /お世話になっております/,
  /申し訳ございません/,
  /お慶び/,
  /におかれましては/,
  /ご高配/,
  /御礼/,
  /ご迷惑をおかけし/,
  /よろしくお願いいたします/,
  /お願い申し上げます/,
  /お過ごしください/
];

const POLITE_ENDINGS: RegExp[] = [
  /です$/,
  /でした$/,
  /ではありません$/,
  /じゃありません$/,
  /ます$/,
  /ました$/,
  /ません$/,
  /ませんでした$/,
  /ましょう$/,
  /てください$/,
  /ませんか$/,
  /でしょうか?$/,
  /と思います$/,
  /んです$/,
  /のです$/,
  /お疲れ様です$/,
  /すみません$/,
  /ありがとうございます$/,
  /お願いします$/,
  /ください$/
];

const CASUAL_INTERJECTION_WHITELIST: RegExp[] = [
  /ごめん(?:ね)?$/,
  /ありがとう(?:ね)?$/,
  /おめでとう(?:ね)?$/,
  /おはよう$/,
  /おやすみ$/,
  /了解$/,
  /りょうかい$/,
  /わかった$/,
  /いいよ$/,
  /大丈夫$/,
  /どう$/
];

const CASUAL_ENDINGS: RegExp[] = [
  /だ$/,
  /だった$/,
  /じゃない$/,
  /ではない$/,
  /んだ$/,
  /のだ$/,
  /じゃん$/,
  /っす$/,
  /てる$/,
  /ちゃう$/,
  /てみて$/,
  /てみたら$/,
  /たら$/,
  /ほうがいい$/,
  /方がいい$/,
  /ない$/,
  /なかった$/,
  /かった$/,
  /くない$/,
  /た$/,
  /おう$/,
  /よう$/,
  /[うくぐすつぬぶむる]$/,
  /い$/
];

function stripTrailingParticles(clause: string): {
  stem: string;
  trailingParticle: string;
} {
  let stem = clause.trim().replace(/[。！？!?,、\s\u3000]+$/g, '');
  let trailingParticle = '';

  const particleMatch = stem.match(/(よね|かな|だよ|だね|よ|ね|な|か|さ|わ)$/);
  if (particleMatch) {
    // Preserve です/ます + か or だ + よ/ね carefully
    const p = particleMatch[1];
    if (p === 'だよ' || p === 'だね') {
      trailingParticle = p;
      // Keep だ in stem so it classifies as CASUAL
      stem = stem.slice(0, -1);
    } else if (p === 'か' && /(?:です|ます|ません|でしょう|ました)$/.test(stem.slice(0, -1))) {
      trailingParticle = 'か';
      stem = stem.slice(0, -1);
    } else if (p === 'よ' || p === 'ね' || p === 'よね' || p === 'な' || p === 'かな' || p === 'さ' || p === 'わ') {
      trailingParticle = p;
      stem = stem.slice(0, -p.length);
    }
  }

  return { stem, trailingParticle };
}

export function classifyClauseRegister(rawClause: string): JapaneseRegisterCode | 'FRAGMENT' {
  const cleaned = rawClause.trim();
  if (!cleaned) return 'FRAGMENT';

  // Explicit Keigo detection anywhere in the clause (epistolary & honorific predicates)
  if (KEIGO_PATTERNS.some(rx => rx.test(cleaned))) {
    // Check if the clause ends with an abrupt casual copula (e.g., "拝啓 ... 遅れるだ")
    const { stem } = stripTrailingParticles(cleaned);
    if (/(?:だ|だった|じゃん|っす)$/.test(stem) && !/次第だ$/.test(stem)) {
      return 'CASUAL';
    }
    return 'FORMAL_KEIGO';
  }

  const { stem, trailingParticle } = stripTrailingParticles(cleaned);

  // Check polite predicate endings
  if (POLITE_ENDINGS.some(rx => rx.test(stem))) {
    return 'POLITE';
  }

  // Check casual interjections (e.g., けんじくん、ごめん！ / みか、内定おめでとう！ / 日曜日の朝はどう？)
  if (CASUAL_INTERJECTION_WHITELIST.some(rx => rx.test(stem))) {
    return 'CASUAL';
  }

  // Check casual predicate endings & casual final particles
  if (
    trailingParticle === 'だよ' ||
    trailingParticle === 'だね' ||
    trailingParticle === 'かな' ||
    trailingParticle === 'よね' ||
    CASUAL_ENDINGS.some(rx => rx.test(stem))
  ) {
    return 'CASUAL';
  }

  return 'FRAGMENT';
}

function isClauseMatchForTarget(
  detected: JapaneseRegisterCode | 'FRAGMENT',
  target: JapaneseRegisterCode,
  rawClause: string,
  jlptLevel: JapaneseWritingScenario['jlptLevel']
): boolean {
  if (detected === 'FRAGMENT') {
    return true;
  }

  if (target === 'CASUAL') {
    // Casual accepts CASUAL; flags POLITE or FORMAL_KEIGO as over-politeness drift
    return detected === 'CASUAL';
  }

  if (target === 'POLITE') {
    // Polite accepts POLITE and FORMAL_KEIGO (e.g., お世話になっております in N4 email to teacher)
    if (detected === 'POLITE' || detected === 'FORMAL_KEIGO') {
      return true;
    }
    // N5/N4 grace rule: short clause-medial/interjection apologies like すみませんが / 失礼します
    if (
      (jlptLevel === 'N5' || jlptLevel === 'N4') &&
      /^(?:すみませんが|すみません|失礼ですが)$/.test(rawClause.trim())
    ) {
      return true;
    }
    return false;
  }

  // target === 'FORMAL_KEIGO'
  // Both FORMAL_KEIGO and POLITE clauses are structurally non-drifting; CASUAL is always drift.
  // (Global zero-Keigo cap at 70 is handled separately at document level.)
  return detected === 'FORMAL_KEIGO' || detected === 'POLITE';
}

export function evaluateJapaneseComposition(
  scenario: JapaneseWritingScenario,
  submittedText: string
): ModeBCompositionResult {
  const trimmed = submittedText.trim();
  const compactText = trimmed.replace(/[\s\u3000]+/g, '');
  const charCount = compactText.length;

  const tipsId: string[] = [];
  const tipsEn: string[] = [];

  // 1. Clause segmentation on [。！？\n]+
  const rawClauses = trimmed
    .split(/[。！？!?\n]+/)
    .map(c => c.trim())
    .filter(c => c.length > 0);

  const clauseDiagnostics: ModeBClauseDiagnostic[] = [];
  let driftCount = 0;
  let finiteClauseCount = 0;
  let matchedFiniteCount = 0;
  let hasAnyKeigo = false;

  rawClauses.forEach((clauseText, idx) => {
    const detected = classifyClauseRegister(clauseText);
    if (detected === 'FORMAL_KEIGO') {
      hasAnyKeigo = true;
    }
    const isMatch = isClauseMatchForTarget(
      detected,
      scenario.targetRegister,
      clauseText,
      scenario.jlptLevel
    );

    if (detected !== 'FRAGMENT') {
      finiteClauseCount += 1;
      if (isMatch) {
        matchedFiniteCount += 1;
      } else {
        driftCount += 1;
      }
    }

    let tipId: string | undefined;
    let tipEn: string | undefined;

    if (!isMatch) {
      if (scenario.targetRegister === 'CASUAL') {
        tipId = `Kalimat ke-${idx + 1} terlalu kaku/formal untuk obrolan akrab. Gunakan bentuk biasa (普通体) agar terdengar lebih alami.`;
        tipEn = `Sentence ${idx + 1} sounds overly formal for a casual message. Switch to plain style (普通体) for natural rapport.`;
      } else if (scenario.targetRegister === 'POLITE') {
        tipId = `Kalimat ke-${idx + 1} bergeser ke ragam kasual (${clauseText.slice(-6)}). Akhiri dengan bentuk sopan 〜です / 〜ます.`;
        tipEn = `Sentence ${idx + 1} drifts into casual register (${clauseText.slice(-6)}). Close with polite 〜です / 〜ます endings.`;
      } else {
        tipId = `Kalimat ke-${idx + 1} menggunakan ragam kasual di dalam pesan Keigo. Ubah ke bentuk hormat atau 〜です・ます yang santun.`;
        tipEn = `Sentence ${idx + 1} uses casual endings inside a Keigo message. Revise to honorific or formal polite phrasing.`;
      }
    }

    clauseDiagnostics.push({
      clauseIndex: idx + 1,
      clauseText,
      detectedRegister: detected,
      isRegisterMatch: isMatch,
      tipId,
      tipEn
    });
  });

  // Also check full text for keigo phrases that may span punctuation
  if (!hasAnyKeigo && KEIGO_PATTERNS.some(rx => rx.test(trimmed))) {
    hasAnyKeigo = true;
  }

  // Criterion 1: Register Match & Politeness Consistency (35%)
  let registerScore = 0;
  if (charCount === 0 || rawClauses.length === 0) {
    registerScore = 0;
  } else {
    const matchRatio = finiteClauseCount > 0 ? matchedFiniteCount / finiteClauseCount : 1;
    const baseReg = matchRatio >= 0.8 ? 100 : Math.round(matchRatio * 100);
    registerScore = Math.max(0, Math.min(100, baseReg - driftCount * 25));

    if (scenario.targetRegister === 'FORMAL_KEIGO' && !hasAnyKeigo) {
      registerScore = Math.min(registerScore, 70);
      tipsId.push(
        'Gunakan ungkapan Keigo seperti 「〜ていただけますでしょうか」 atau 「申し訳ございません」 daripada sekadar です・ます biasa.'
      );
      tipsEn.push(
        'Incorporate Keigo expressions such as 「〜ていただけますでしょうか」 or 「申し訳ございません」 instead of plain です・ます alone.'
      );
    }

    if (driftCount > 0) {
      const driftIndices = clauseDiagnostics
        .filter(d => !d.isRegisterMatch)
        .map(d => d.clauseIndex)
        .join(', ');
      tipsId.push(
        `Terdeteksi ${driftCount} pergeseran ragam bahasa pada kalimat ke-${driftIndices}. Samakan akhiran kalimat sesuai target ragam.`
      );
      tipsEn.push(
        `Detected ${driftCount} register drift issue(s) at sentence(s) ${driftIndices}. Align sentence endings to the target register.`
      );
    }
  }

  // Criterion 2: Required Key Points & Communicative Tasks (30%)
  const matchedKeyPointIds: string[] = [];
  const missingKeyPointIds: string[] = [];

  for (const kp of scenario.keyPoints) {
    const hit = kp.patterns.some(pat => {
      try {
        return new RegExp(pat).test(trimmed);
      } catch {
        return trimmed.includes(pat);
      }
    });
    if (hit) {
      matchedKeyPointIds.push(kp.id);
    } else {
      missingKeyPointIds.push(kp.id);
    }
  }

  const keyPointsScore =
    scenario.keyPoints.length > 0
      ? Math.round((matchedKeyPointIds.length / scenario.keyPoints.length) * 100)
      : 100;

  if (missingKeyPointIds.length > 0) {
    const missingLabelsId = scenario.keyPoints
      .filter(kp => missingKeyPointIds.includes(kp.id))
      .map(kp => kp.labelId)
      .join('; ');
    const missingLabelsEn = scenario.keyPoints
      .filter(kp => missingKeyPointIds.includes(kp.id))
      .map(kp => kp.labelEn)
      .join('; ');
    tipsId.push(`Lengkapi poin komunikasi yang belum muncul: ${missingLabelsId}.`);
    tipsEn.push(`Include the missing communicative point(s): ${missingLabelsEn}.`);
  }

  // Criterion 3: Structure, Punctuation & Length Compliance (20%)
  let structureScore = 100;
  if (charCount === 0) {
    structureScore = 0;
  } else {
    if (charCount < scenario.minChars) {
      structureScore = Math.round(100 * (charCount / scenario.minChars) * 0.85);
      tipsId.push(
        `Panjang teks baru ${charCount} huruf (target minimal ${scenario.minChars} huruf). Tambahkan rincian agar pesan utuh.`
      );
      tipsEn.push(
        `Current length is ${charCount} characters (minimum target ${scenario.minChars}). Add detail for a complete message.`
      );
    } else if (charCount > scenario.maxChars * 1.45) {
      structureScore -= 10;
      tipsId.push(
        `Pesan sedikit terlalu panjang (${charCount} huruf, rentang ideal ${scenario.minChars}–${scenario.maxChars}). Padatkan kalimat.`
      );
      tipsEn.push(
        `Your reply is slightly long (${charCount} chars; ideal range ${scenario.minChars}–${scenario.maxChars}). Keep it concise.`
      );
    }

    // ASCII punctuation check
    if (/[,.]/.test(trimmed)) {
      structureScore -= 10;
      tipsId.push('Gunakan tanda baca Jepang (「、」 dan 「。」) alih-alih koma atau titik ASCII.');
      tipsEn.push('Use full-width Japanese punctuation (「、」 and 「。」) instead of ASCII commas or periods.');
    } else if (charCount >= 15 && !/[。！？、]/.test(trimmed)) {
      structureScore -= 10;
      tipsId.push('Tambahkan tanda baca Jepang (「。」, 「、」, 「！」, atau 「？」) agar ritme baca jelas.');
      tipsEn.push('Add Japanese punctuation (「。」, 「、」, 「！」, or 「？」) for clear sentence boundaries.');
    }

    // Epistolary structure verification
    if (scenario.requiresEpistolaryStructure) {
      if (scenario.format === 'letter_formal') {
        const hasHaikei = /拝啓/.test(trimmed);
        const hasKeigu = /敬具/.test(trimmed);
        if (!hasHaikei || !hasKeigu) {
          structureScore -= 15;
          tipsId.push('Surat resmi Jepang (手紙) memerlukan pasangan pembuka 「拝啓」 dan penutup 「敬具」.');
          tipsEn.push('Formal Japanese letters (手紙) require the paired opening 「拝啓」 and sign-off 「敬具」.');
        }
      } else if (scenario.format === 'email_semiformal') {
        const hasOpening = /(?:先生|部長|様|お世話|お疲れ|平素)/.test(trimmed);
        const hasClosing = /(?:よろしく|お願い|申し訳|お詫び|感謝|失礼|申し上げます)/.test(trimmed);
        if (!hasOpening) {
          structureScore -= 12;
          tipsId.push('Sertakan sapaan pembuka surel (misalnya nama penerima + 「お疲れ様です」 atau 「お世話になっております」).');
          tipsEn.push('Include an email salutation (recipient title + 「お疲れ様です」 or 「お世話になっております」).');
        }
        if (!hasClosing) {
          structureScore -= 12;
          tipsId.push('Tambahkan kalimat penutup surel yang santun (misalnya 「よろしくお願いいたします」 atau 「申し訳ございません」).');
          tipsEn.push('Add a courteous email closing line (such as 「よろしくお願いいたします」 or 「申し訳ございません」).');
        }
      }
    }
  }
  structureScore = Math.max(0, Math.min(100, structureScore));

  // Criterion 4: Naturalness & JLPT Orthography Tips (15%)
  let naturalnessScore = charCount === 0 ? 0 : 100;

  if (charCount > 0) {
    // 4a. Overuse of 私 / あなた in CASUAL chat
    if (scenario.targetRegister === 'CASUAL' && scenario.format === 'chat_casual') {
      if (/(?:私|わたし|あなた)/.test(trimmed)) {
        naturalnessScore -= 15;
        tipsId.push(
          'Dalam percakapan kasual Jepang, subjek 「私」 dan 「あなた」 umumnya dihilangkan atau diganti nama lawan bicara.'
        );
        tipsEn.push(
          'In casual Japanese chats, 「私」 and 「あなた」 are usually omitted or replaced with the partner’s name.'
        );
      }
    }

    // 4b. Pure Hiragana wall-of-text at N3/N2/N1 (Kanji ratio < 12%)
    if (
      (scenario.jlptLevel === 'N3' || scenario.jlptLevel === 'N2' || scenario.jlptLevel === 'N1') &&
      charCount >= 20
    ) {
      const kanjiMatches = compactText.match(/[\u4e00-\u9faf\u3400-\u4dbf]/g) || [];
      const kanjiRatio = kanjiMatches.length / charCount;
      if (kanjiRatio < 0.12) {
        naturalnessScore -= 15;
        tipsId.push(
          `Rasio Kanji masih rendah (${Math.round(kanjiRatio * 100)}%) untuk level ${scenario.jlptLevel}. Gunakan Kanji Jōyō yang sesuai agar tulisan lebih ringkas dan profesional.`
        );
        tipsEn.push(
          `Kanji density is low (${Math.round(kanjiRatio * 100)}%) for ${scenario.jlptLevel}. Use appropriate Jōyō Kanji for natural readability.`
        );
      }
    }

    // 4c. Particle sanity heuristic: を directly before わかる / できる / ある
    if (/を(?:わか|分か|でき|出来|ある|あり)/.test(compactText)) {
      naturalnessScore -= 10;
      tipsId.push(
        'Periksa penggunaan partikel: predikat potensial/keadaan seperti 「わかる」「できる」「ある」 lazimnya memakai partikel 「が」, bukan 「を」.'
      );
      tipsEn.push(
        'Check your particle choice: predicates like 「わかる」, 「できる」, and 「ある」 normally take 「が」 rather than 「を」.'
      );
    }

    // 4d. Missing お/ご respect prefix on key nouns in FORMAL_KEIGO
    if (scenario.targetRegister === 'FORMAL_KEIGO') {
      if (/(?<![おご])体(?=[にをはが])|(?<![おご])返事|(?<![おご])確認/.test(compactText)) {
        naturalnessScore -= 10;
        tipsId.push(
          'Dalam ragam Keigo, tambahkan awalan hormat 「お／ご」 pada kata benda terkait lawan bicara (misalnya 「お体」「お返事」「ご確認」).'
        );
        tipsEn.push(
          'In Keigo, attach honorific prefixes 「お／ご」 to addressee nouns (e.g., 「お体」, 「お返事」, 「ご確認」).'
        );
      }
    }
  }
  naturalnessScore = Math.max(0, Math.min(100, naturalnessScore));

  // Weighted composite score
  const totalScore = Math.round(
    0.35 * registerScore +
      0.3 * keyPointsScore +
      0.2 * structureScore +
      0.15 * naturalnessScore
  );

  const verdictTier: ModeBCompositionResult['verdictTier'] =
    totalScore >= 85 ? 'natural' : totalScore >= 70 ? 'good' : 'revise';

  return {
    scenarioId: scenario.id,
    totalScore,
    verdictTier,
    breakdown: {
      registerScore,
      keyPointsScore,
      structureScore,
      naturalnessScore
    },
    charCount,
    matchedKeyPointIds,
    missingKeyPointIds,
    clauseDiagnostics,
    tipsId,
    tipsEn
  };
}
