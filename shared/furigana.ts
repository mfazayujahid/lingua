// Shared Canonical Inline Ruby Markup Contract & Helpers
// Format: {surface|reading} e.g. {大学|だいがく}, {本|ほん}, 3{階|がい}, {出|だ}す

export interface RubySegment {
  text: string;
  reading?: string;
}

const RUBY_INNER_PATTERN = /\{([^{}|]+)\|([^{}|]+)\}/g;
const BRACKET_TARGET_PATTERN = /【([^】]*)】/g;

/**
 * Strips canonical `{surface|reading}` inline ruby markup down to `surface`.
 * Handles multiple and nested occurrences cleanly without touching non-ruby braces.
 */
export function stripFurigana(text: string): string {
  if (typeof text !== 'string' || text.length === 0) return '';
  let result = text;
  // Iterate to cleanly resolve any accidentally nested ruby tokens
  for (let i = 0; i < 10; i++) {
    const next = result.replace(RUBY_INNER_PATTERN, '$1');
    if (next === result) break;
    result = next;
  }
  return result;
}

/**
 * Parses text containing `{surface|reading}` markup into plain and annotated segments.
 * Adjacent plain segments are merged; non-ruby `{...}` braces are preserved as plain text.
 */
export function parseRubySegments(text: string): RubySegment[] {
  if (typeof text !== 'string' || text.length === 0) return [];

  const segments: RubySegment[] = [];
  const pushPlain = (chunk: string) => {
    if (!chunk) return;
    const prev = segments[segments.length - 1];
    if (prev && prev.reading === undefined) {
      prev.text += chunk;
    } else {
      segments.push({ text: chunk });
    }
  };

  let lastIndex = 0;
  const regex = new RegExp(RUBY_INNER_PATTERN.source, 'g');
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      pushPlain(text.slice(lastIndex, match.index));
    }
    segments.push({
      text: match[1],
      reading: match[2]
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    pushPlain(text.slice(lastIndex));
  }

  return segments;
}

/**
 * Strips `{surface|reading}` markup inside `【...】` bracketed targets so
 * JLPT Mondai 1 Kanji Reading questions never leak the tested reading.
 */
export function maskBracketTargetFurigana(text: string): string {
  if (typeof text !== 'string' || text.length === 0) return '';
  return text.replace(BRACKET_TARGET_PATTERN, (_full, inner: string) => {
    return `【${stripFurigana(inner)}】`;
  });
}
