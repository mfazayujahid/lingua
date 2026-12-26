// Shared Pure-TypeScript Group-Aware Deterministic Exam Randomizer
// Zero Node-only imports: mirrored byte-for-byte between server/src/lib and client/src/lib.

export type RandomizableOption =
  | string
  | {
      key?: string;
      id?: string;
      label?: string;
      text?: string;
      labelEn?: string;
      labelId?: string;
      [extra: string]: unknown;
    };

export interface RandomizableQuestion {
  id: string;
  questionNumber?: number;
  number?: number;
  sectionNumber?: number;
  sessionNumber?: number;
  passageId?: string;
  passagePart?: number;
  blockKey?: string;
  groupId?: string;
  groupOrder?: number;
  groupTitle?: string;
  itemType?: string;
  type?: string;
  options?: RandomizableOption[];
  correctAnswer?: string | number | string[];
  acceptedAnswers?: string[];
  displayNumber?: number;
  canonicalAnswer?: string;
  optionsShuffled?: boolean;
}

export interface AssembleOptions {
  seed?: string | number;
  excludeGroupIds?: string[];
  excludeQuestionIds?: string[];
  drawCount?: number;
  sectionDrawCounts?: Record<string | number, number>;
  shuffleOptions?: boolean;
  preserveSectionOrder?: boolean;
}

export interface AssembledExam<T extends RandomizableQuestion> {
  seed: string;
  questions: Array<T & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean }>;
  totalQuestions: number;
  selectedGroupIds: string[];
  excludedFallbackUsed: boolean;
}

interface QuestionBlock<T extends RandomizableQuestion> {
  key: string;
  isExplicitGroup: boolean;
  groupId?: string;
  sectionNumber: number;
  items: Array<{ item: T; originalIndex: number }>;
}

const NON_SHUFFLE_ITEM_TYPES = new Set<string>([
  'star_sentence',
  'star_drill',
  'grammar_star',
  'completion',
  'form_completion',
  'note_completion',
  'table_completion',
  'sentence_completion',
  'summary_completion',
  'matching',
  'matching_headings',
  'heading_match',
  'reading_headings',
  'true_false_not_given',
  'tfng',
  'reading_tfng',
  'yes_no_not_given',
  'ynng',
  'short_answer',
  'map_labeling',
  'map_labelling',
  'flowchart',
  'voice_attribution',
  'essay_prompt',
  'speaking_cue',
]);

const SHUFFLE_SAFE_ITEM_TYPES = new Set<string>([
  'mcq',
  'multiple_choice',
  'listening_mcq',
  'reading_mcq',
  'reading_multiple_choice',
  'vocab',
  'kanji',
  'grammar',
  'grammar_choice',
  'chokai_audio',
  'cloze',
]);

/**
 * Generates a compact, readable random seed string.
 */
export function generateSeedString(): string {
  const ts = Date.now().toString(36);
  const rand = Math.floor(Math.random() * 0xffffffff).toString(36);
  return `${ts}_${rand}`;
}

/**
 * Hashes any string or number seed deterministically to an unsigned 32-bit integer (FNV-1a).
 */
export function hashSeedToUint32(seed: string | number): number {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return seed >>> 0;
  }
  const str = String(seed);
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Mulberry32 deterministic PRNG yielding floats in [0, 1).
 */
export function createSeededRng(seed: string | number): () => number {
  let state = hashSeedToUint32(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Non-mutating deterministic Fisher-Yates shuffle.
 */
export function fisherYatesShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Parses comma-separated query params or string arrays into a clean unique string list.
 */
export function parseExcludeParam(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return Array.from(
      new Set(
        raw
          .flatMap(entry => String(entry).split(','))
          .map(s => s.trim())
          .filter(Boolean)
      )
    );
  }
  if (typeof raw === 'string') {
    return Array.from(
      new Set(
        raw
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
      )
    );
  }
  return [];
}

/**
 * Extracts a leading choice prefix like "1: ", "2. ", "A. ", "B) " from a string option.
 */
export function extractOptionPrefix(option: string): {
  key: string;
  sep: string;
  space: string;
  body: string;
} | null {
  const match = option.match(/^([1-9A-H])([:\.\)])(\s*)(.+)$/s);
  if (!match) return null;
  return {
    key: match[1],
    sep: match[2],
    space: match[3] || ' ',
    body: match[4].trim(),
  };
}

/**
 * Strips a leading choice prefix ("1: ", "A. ", etc.) to recover canonical option body text.
 */
export function stripOptionPrefix(val: string): string {
  const parsed = extractOptionPrefix(val.trim());
  return parsed ? parsed.body : val.trim();
}

/**
 * Checks whether an option set is inherently ordered (TFNG, YNNG, Paragraph A-H).
 */
function isOrderedOptionSet(options: readonly RandomizableOption[]): boolean {
  const strings = options
    .filter((o): o is string => typeof o === 'string')
    .map(s => s.trim().toUpperCase());

  if (strings.length === options.length) {
    const joined = strings.join('|');
    if (
      joined === 'TRUE|FALSE|NOT GIVEN' ||
      joined === 'YES|NO|NOT GIVEN' ||
      joined === 'TRUE|FALSE' ||
      joined === 'YES|NO'
    ) {
      return true;
    }
    if (strings.every(s => /^PARAGRAPH\s+[A-Z]$/.test(s))) {
      return true;
    }
    if (strings.every(s => /^[A-H]$/.test(s))) {
      return true;
    }
  }
  return false;
}

/**
 * Returns true ONLY for MCQ-style question types whose options are safe to shuffle.
 */
export function shouldShuffleOptions(
  itemType?: string,
  options?: readonly RandomizableOption[]
): boolean {
  if (!options || options.length < 2) return false;
  if (isOrderedOptionSet(options)) return false;

  const normType = (itemType || '').trim().toLowerCase();
  if (NON_SHUFFLE_ITEM_TYPES.has(normType)) return false;
  if (SHUFFLE_SAFE_ITEM_TYPES.has(normType)) return true;

  // Reject any completion/matching/tfng/star/map variants by substring
  if (
    /star|completion|matching|heading|tfng|true_false|yes_no|ynng|short_answer|map_label|flowchart|voice_attribution/.test(
      normType
    )
  ) {
    return false;
  }

  // Fallback: only shuffle if explicitly unrecognized AND looks like mcq
  return /mcq|choice/.test(normType);
}

/**
 * Safely shuffles options for a single question without corrupting canonical answers.
 *
 * Rules:
 * 1. Object options ({ key, labelEn, labelId, text, ... }):
 *    Shuffle array positions while keeping each option's `key`/`id` unchanged.
 * 2. String options with numeric prefix ("1: ...", "2: ...") where correctAnswer has body text (JLPT):
 *    Shuffle body texts, re-number prefixes "1: ".."N: " in display order,
 *    set `canonicalAnswer` to the body text, and update returned `correctAnswer` to match the new prefix.
 *    Backend scorers MUST compare canonical body text (NOT positional prefix digit).
 * 3. String options with letter prefix ("A. ...", "B. ...") where correctAnswer is a bare key ("A".."H"):
 *    Shuffle array positions while keeping each option's original letter prefix attached so legacy
 *    key-based grading remains valid, and expose `canonicalAnswer` as the option body text.
 * 4. Plain unprefixed string options:
 *    Shuffle array positions directly; `correctAnswer` stays identical.
 */
export function shuffleQuestionOptions<T extends RandomizableQuestion>(
  question: T,
  rng: () => number
): T & { canonicalAnswer?: string; optionsShuffled: boolean } {
  const itemType = question.itemType || question.type;
  const rawOptions = question.options;
  const rawCorrect = question.correctAnswer !== undefined ? String(question.correctAnswer) : '';

  if (!shouldShuffleOptions(itemType, rawOptions)) {
    let canonical = rawCorrect;
    if (rawOptions && rawOptions.length > 0 && rawCorrect) {
      const bareKeyMatch = rawCorrect.trim().match(/^([A-H])$/i);
      if (bareKeyMatch) {
        const keyUpper = bareKeyMatch[1].toUpperCase();
        const foundObj = rawOptions.find(
          o => typeof o === 'object' && o !== null && String(o.key || o.id || '').toUpperCase() === keyUpper
        );
        if (foundObj && typeof foundObj === 'object') {
          canonical = String(foundObj.text || foundObj.labelEn || foundObj.label || rawCorrect);
        } else {
          const foundStr = rawOptions.find(
            (o): o is string =>
              typeof o === 'string' && extractOptionPrefix(o)?.key.toUpperCase() === keyUpper
          );
          if (foundStr) {
            canonical = stripOptionPrefix(foundStr);
          }
        }
      } else {
        canonical = stripOptionPrefix(rawCorrect);
      }
    }
    return {
      ...question,
      options: rawOptions ? rawOptions.slice() : rawOptions,
      canonicalAnswer: canonical || undefined,
      optionsShuffled: false,
    };
  }

  const opts = rawOptions!;

  // Case 1: Object options ({ key, labelEn, ... })
  if (opts.every(o => typeof o === 'object' && o !== null)) {
    const shuffled = fisherYatesShuffle(opts, rng);
    let canonical = rawCorrect;
    const keyUpper = rawCorrect.trim().toUpperCase();
    const matched = shuffled.find(
      o => typeof o === 'object' && o !== null && String(o.key || o.id || '').toUpperCase() === keyUpper
    );
    if (matched && typeof matched === 'object') {
      canonical = String(matched.text || matched.labelEn || matched.label || rawCorrect);
    }
    return {
      ...question,
      options: shuffled,
      canonicalAnswer: canonical || undefined,
      optionsShuffled: true,
    };
  }

  // Remaining cases are string arrays
  if (opts.every((o): o is string => typeof o === 'string')) {
    const parsedAll = opts.map(o => extractOptionPrefix(o));
    const allPrefixed = parsedAll.every((p): p is NonNullable<typeof p> => p !== null);

    if (allPrefixed) {
      const firstKey = parsedAll[0].key;
      const isNumericPrefix = /^[1-9]$/.test(firstKey);
      const isBareLetterCorrect = /^[A-H]$/i.test(rawCorrect.trim());

      // Case 2: Numeric-prefixed strings (JLPT: "1: がっこう") with body text in correctAnswer
      if (isNumericPrefix && !isBareLetterCorrect) {
        const sep = parsedAll[0].sep;
        const space = parsedAll[0].space;
        const correctBody = stripOptionPrefix(rawCorrect);
        const bodies = parsedAll.map(p => p.body);
        const shuffledBodies = fisherYatesShuffle(bodies, rng);
        const newOptions = shuffledBodies.map((body, idx) => `${idx + 1}${sep}${space}${body}`);
        const newCorrectIdx = shuffledBodies.findIndex(b => b === correctBody);
        const newCorrect =
          newCorrectIdx >= 0 ? newOptions[newCorrectIdx] : question.correctAnswer;

        return {
          ...question,
          options: newOptions,
          correctAnswer: newCorrect,
          canonicalAnswer: correctBody,
          optionsShuffled: true,
        };
      }

      // Case 3: Letter-prefixed strings ("A. Foo") with bare key ("B") or body in correctAnswer
      const keyUpper = rawCorrect.trim().toUpperCase();
      const matchedParsed = isBareLetterCorrect
        ? parsedAll.find(p => p.key.toUpperCase() === keyUpper)
        : parsedAll.find(p => p.body === stripOptionPrefix(rawCorrect));
      const shuffled = fisherYatesShuffle(opts, rng);
      return {
        ...question,
        options: shuffled,
        canonicalAnswer: matchedParsed ? matchedParsed.body : stripOptionPrefix(rawCorrect),
        optionsShuffled: true,
      };
    }

    // Case 4: Plain unprefixed string options
    const shuffled = fisherYatesShuffle(opts, rng);
    return {
      ...question,
      options: shuffled,
      canonicalAnswer: rawCorrect || undefined,
      optionsShuffled: true,
    };
  }

  return {
    ...question,
    options: opts.slice(),
    canonicalAnswer: rawCorrect || undefined,
    optionsShuffled: false,
  };
}

/**
 * Resolves the grouping key for a question:
 * 1. Explicit `groupId`
 * 2. Fallback `passageId` (for reading items)
 * 3. Fallback `sectionNumber` + `blockKey` (for listening items)
 * 4. Standalone 1-item block keyed by `id` (or index)
 */
function resolveBlockInfo(q: RandomizableQuestion, index: number): {
  key: string;
  isExplicitGroup: boolean;
  groupId?: string;
} {
  if (q.groupId && q.groupId.trim().length > 0) {
    return { key: `group:${q.groupId.trim()}`, isExplicitGroup: true, groupId: q.groupId.trim() };
  }
  if (q.passageId && q.passageId.trim().length > 0) {
    return {
      key: `passage:${q.passageId.trim()}`,
      isExplicitGroup: true,
      groupId: q.passageId.trim(),
    };
  }
  if (q.sectionNumber !== undefined && q.blockKey && q.blockKey.trim().length > 0) {
    const derived = `sec_${q.sectionNumber}_${q.blockKey.trim()}`;
    return { key: `block:${derived}`, isExplicitGroup: true, groupId: derived };
  }
  return {
    key: `standalone:${q.id || index}`,
    isExplicitGroup: false,
    groupId: undefined,
  };
}

function getInternalOrder(item: RandomizableQuestion, originalIndex: number): number {
  if (typeof item.groupOrder === 'number' && Number.isFinite(item.groupOrder)) {
    return item.groupOrder;
  }
  if (typeof item.questionNumber === 'number' && Number.isFinite(item.questionNumber)) {
    return item.questionNumber;
  }
  if (typeof item.number === 'number' && Number.isFinite(item.number)) {
    return item.number;
  }
  return originalIndex;
}

function getSectionKey(item: RandomizableQuestion): number {
  if (typeof item.sectionNumber === 'number' && Number.isFinite(item.sectionNumber)) {
    return item.sectionNumber;
  }
  if (typeof item.sessionNumber === 'number' && Number.isFinite(item.sessionNumber)) {
    return item.sessionNumber;
  }
  return 1;
}

function isBlockExcluded<T extends RandomizableQuestion>(
  block: QuestionBlock<T>,
  excludeGroupSet: Set<string>,
  excludeQuestionSet: Set<string>
): boolean {
  if (block.groupId && excludeGroupSet.has(block.groupId)) {
    return true;
  }
  if (block.items.length === 1) {
    return excludeQuestionSet.has(block.items[0].item.id);
  }
  return block.items.some(entry => excludeQuestionSet.has(entry.item.id));
}

function selectBlocksForTarget<T extends RandomizableQuestion>(
  freshBlocks: QuestionBlock<T>[],
  excludedBlocks: QuestionBlock<T>[],
  targetCount: number | undefined
): { selected: QuestionBlock<T>[]; usedExcludedFallback: boolean } {
  const ordered = [...freshBlocks, ...excludedBlocks];
  if (targetCount === undefined || targetCount <= 0) {
    return {
      selected: freshBlocks,
      usedExcludedFallback: false,
    };
  }

  const selected: QuestionBlock<T>[] = [];
  let itemCount = 0;
  let usedExcludedFallback = false;

  // Pass 1: pick fresh blocks without exceeding targetCount (unless nothing selected yet)
  for (const block of freshBlocks) {
    if (itemCount >= targetCount) break;
    if (itemCount + block.items.length <= targetCount || selected.length === 0) {
      selected.push(block);
      itemCount += block.items.length;
    }
  }

  // Pass 2: if still short of targetCount, allow smaller fresh blocks skipped? Already tried in order.
  // Fall back to excluded blocks only if fresh blocks couldn't satisfy targetCount.
  if (itemCount < targetCount) {
    for (const block of excludedBlocks) {
      if (itemCount >= targetCount) break;
      if (itemCount + block.items.length <= targetCount || selected.length === 0) {
        selected.push(block);
        itemCount += block.items.length;
        usedExcludedFallback = true;
      }
    }
  }

  // Final safety fallback if pool exists and selection is somehow empty
  if (selected.length === 0 && ordered.length > 0) {
    selected.push(ordered[0]);
    usedExcludedFallback = excludedBlocks.includes(ordered[0]);
  }

  return { selected, usedExcludedFallback };
}

/**
 * Deterministic, group-aware exam assembler.
 *
 * - Keeps linked questions sharing the same `groupId` (or fallback `passageId`) strictly
 *   contiguous and sorted ascending by `groupOrder`.
 * - Shuffles standalone items and linked group blocks freely (within each section when
 *   `preserveSectionOrder` is true, or globally otherwise).
 * - Anti-repeat: prefers blocks not in `excludeGroupIds` / `excludeQuestionIds`, falling back
 *   to excluded blocks only when fresh blocks cannot satisfy `drawCount` / `sectionDrawCounts`.
 * - Shuffles MCQ options safely without corrupting canonical answers.
 * - Preserves stable `q.id` on every question and assigns sequential `displayNumber` (1..N).
 */
export function assembleRandomizedExam<T extends RandomizableQuestion>(
  pool: readonly T[],
  opts: AssembleOptions = {}
): AssembledExam<T> {
  const seed = opts.seed !== undefined && opts.seed !== '' ? String(opts.seed) : generateSeedString();
  const rng = createSeededRng(seed);
  const shuffleOptionsFlag = opts.shuffleOptions !== false;
  const preserveSectionOrder = opts.preserveSectionOrder ?? false;
  const excludeGroupSet = new Set(opts.excludeGroupIds || []);
  const excludeQuestionSet = new Set(opts.excludeQuestionIds || []);

  // 1. Build contiguous question blocks
  const blockMap = new Map<string, QuestionBlock<T>>();
  const blockOrder: string[] = [];

  for (let i = 0; i < pool.length; i++) {
    const item = pool[i];
    const info = resolveBlockInfo(item, i);
    let block = blockMap.get(info.key);
    if (!block) {
      block = {
        key: info.key,
        isExplicitGroup: info.isExplicitGroup,
        groupId: info.groupId,
        sectionNumber: getSectionKey(item),
        items: [],
      };
      blockMap.set(info.key, block);
      blockOrder.push(info.key);
    }
    block.items.push({ item, originalIndex: i });
  }

  // Sort items strictly inside every block by groupOrder (tie-break by questionNumber / original index)
  const blocks: QuestionBlock<T>[] = blockOrder.map(key => {
    const block = blockMap.get(key)!;
    block.items.sort((a, b) => {
      const orderDiff =
        getInternalOrder(a.item, a.originalIndex) - getInternalOrder(b.item, b.originalIndex);
      if (orderDiff !== 0) return orderDiff;
      return a.originalIndex - b.originalIndex;
    });
    return block;
  });

  // 2. Select & shuffle blocks with anti-repeat
  let chosenBlocks: QuestionBlock<T>[] = [];
  let excludedFallbackUsed = false;

  if (preserveSectionOrder || (opts.sectionDrawCounts && Object.keys(opts.sectionDrawCounts).length > 0)) {
    const sectionMap = new Map<number, QuestionBlock<T>[]>();
    for (const block of blocks) {
      const list = sectionMap.get(block.sectionNumber) || [];
      list.push(block);
      sectionMap.set(block.sectionNumber, list);
    }

    const sortedSections = Array.from(sectionMap.keys()).sort((a, b) => a - b);
    const assembledSectionBlocks: QuestionBlock<T>[] = [];

    for (const secNum of sortedSections) {
      const secBlocks = sectionMap.get(secNum)!;
      const fresh = fisherYatesShuffle(
        secBlocks.filter(b => !isBlockExcluded(b, excludeGroupSet, excludeQuestionSet)),
        rng
      );
      const excluded = fisherYatesShuffle(
        secBlocks.filter(b => isBlockExcluded(b, excludeGroupSet, excludeQuestionSet)),
        rng
      );

      const secTarget =
        opts.sectionDrawCounts?.[secNum] ?? opts.sectionDrawCounts?.[String(secNum)];

      if (secTarget !== undefined) {
        const res = selectBlocksForTarget(fresh, excluded, secTarget);
        assembledSectionBlocks.push(...res.selected);
        if (res.usedExcludedFallback) excludedFallbackUsed = true;
      } else if (fresh.length === 0 && excluded.length > 0) {
        assembledSectionBlocks.push(...excluded);
        excludedFallbackUsed = true;
      } else {
        // Retain all fresh items first, then excluded so full-pool requests never drop items unless capped
        assembledSectionBlocks.push(...fresh, ...excluded);
      }
    }

    if (preserveSectionOrder) {
      chosenBlocks = assembledSectionBlocks;
    } else {
      chosenBlocks = fisherYatesShuffle(assembledSectionBlocks, rng);
    }

    // Apply global drawCount cap if explicitly provided without sectionDrawCounts
    if (
      opts.drawCount !== undefined &&
      opts.drawCount > 0 &&
      (!opts.sectionDrawCounts || Object.keys(opts.sectionDrawCounts).length === 0)
    ) {
      const freshChosen = chosenBlocks.filter(
        b => !isBlockExcluded(b, excludeGroupSet, excludeQuestionSet)
      );
      const exclChosen = chosenBlocks.filter(b =>
        isBlockExcluded(b, excludeGroupSet, excludeQuestionSet)
      );
      if (preserveSectionOrder) {
        // Keep section order while capping count by dropping trailing excluded first
        const res = selectBlocksForTarget(freshChosen, exclChosen, opts.drawCount);
        const keepSet = new Set(res.selected.map(b => b.key));
        chosenBlocks = chosenBlocks.filter(b => keepSet.has(b.key));
        if (res.usedExcludedFallback) excludedFallbackUsed = true;
      } else {
        const res = selectBlocksForTarget(freshChosen, exclChosen, opts.drawCount);
        chosenBlocks = res.selected;
        if (res.usedExcludedFallback) excludedFallbackUsed = true;
      }
    }
  } else {
    const fresh = fisherYatesShuffle(
      blocks.filter(b => !isBlockExcluded(b, excludeGroupSet, excludeQuestionSet)),
      rng
    );
    const excluded = fisherYatesShuffle(
      blocks.filter(b => isBlockExcluded(b, excludeGroupSet, excludeQuestionSet)),
      rng
    );

    if (opts.drawCount !== undefined && opts.drawCount > 0) {
      const res = selectBlocksForTarget(fresh, excluded, opts.drawCount);
      chosenBlocks = res.selected;
      excludedFallbackUsed = res.usedExcludedFallback;
    } else {
      chosenBlocks = [...fresh, ...excluded];
      excludedFallbackUsed = fresh.length === 0 && excluded.length > 0;
    }
  }

  // 3. Flatten blocks, shuffle options safely, assign sequential displayNumber 1..N
  const selectedGroupIds: string[] = [];
  const seenGroupIds = new Set<string>();
  const questions: Array<T & { displayNumber: number; canonicalAnswer?: string; optionsShuffled: boolean }> = [];

  for (const block of chosenBlocks) {
    if (block.groupId && !seenGroupIds.has(block.groupId)) {
      seenGroupIds.add(block.groupId);
      selectedGroupIds.push(block.groupId);
    }
    for (const entry of block.items) {
      const base = shuffleOptionsFlag
        ? shuffleQuestionOptions(entry.item, rng)
        : ({
            ...entry.item,
            options: entry.item.options ? entry.item.options.slice() : entry.item.options,
            optionsShuffled: false,
          } as T & { canonicalAnswer?: string; optionsShuffled: boolean });
      questions.push({
        ...base,
        displayNumber: questions.length + 1,
      });
    }
  }

  return {
    seed,
    questions,
    totalQuestions: questions.length,
    selectedGroupIds,
    excludedFallbackUsed,
  };
}
