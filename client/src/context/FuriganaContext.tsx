import React, { createContext, useContext, useState, useEffect } from 'react';
import joyoCatalogData from '../data/joyoCatalogData.json';
import { COMPOUND_FURIGANA_MAP } from '../data/furiganaMap';
import { stripFurigana, parseRubySegments } from '../../../shared/furigana';

// Build comprehensive multi-character compound reading map (never stitch single-kanji kunYomi[0] fallbacks)
const ALL_COMPOUND_MAP: Record<string, string> = {};

for (const [compound, reading] of Object.entries(COMPOUND_FURIGANA_MAP)) {
  if (compound.length >= 2 && reading) {
    ALL_COMPOUND_MAP[compound] = reading;
  }
}

for (const entry of joyoCatalogData as any[]) {
  if (Array.isArray(entry.vocabulary)) {
    for (const v of entry.vocabulary) {
      if (
        v?.compound &&
        typeof v.compound === 'string' &&
        v.compound.length >= 2 &&
        v?.reading &&
        !ALL_COMPOUND_MAP[v.compound]
      ) {
        ALL_COMPOUND_MAP[v.compound] = v.reading;
      }
    }
  }
}

export const GLOBAL_FURIGANA_MAP: Record<string, string> = ALL_COMPOUND_MAP;

const MAX_COMPOUND_LEN = Object.keys(ALL_COMPOUND_MAP).reduce((max, k) => Math.max(max, k.length), 2);
const KANJI_CHAR_REGEX = /[\u4E00-\u9FAF\u3400-\u4DBF\u2F00-\u2FDF々]/;

interface FuriganaContextType {
  furiganaEnabled: boolean;
  toggleFurigana: () => void;
  renderFurigana: (text: string) => React.ReactNode;
  stripFurigana: (text: string) => string;
}

const FuriganaContext = createContext<FuriganaContextType | undefined>(undefined);

const renderSemanticRuby = (surface: string, reading: string, key: string) => (
  <ruby key={key} className="font-jp mx-[0.5px]">
    {surface}
    <rp>(</rp>
    <rt className="text-[clamp(9.5px,0.55em,12px)] text-vermilion-600 dark:text-vermilion-400 font-jp font-semibold tracking-tight leading-none select-none">
      {reading}
    </rt>
    <rp>)</rp>
  </ruby>
);

export const FuriganaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [furiganaEnabled, setFuriganaEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('lingua_furigana_enabled');
    return saved !== null ? saved === 'true' : true; // Default ON for accessibility
  });

  useEffect(() => {
    localStorage.setItem('lingua_furigana_enabled', String(furiganaEnabled));
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-furigana', furiganaEnabled ? 'on' : 'off');
    }
  }, [furiganaEnabled]);

  const toggleFurigana = () => {
    setFuriganaEnabled(prev => !prev);
  };

  const renderFurigana = (text: string): React.ReactNode => {
    if (!text || typeof text !== 'string') {
      return text;
    }

    if (!furiganaEnabled) {
      return stripFurigana(text);
    }

    const segments = parseRubySegments(text);
    const nodes: React.ReactNode[] = [];
    let keyIdx = 0;

    for (const seg of segments) {
      if (seg.reading !== undefined) {
        nodes.push(renderSemanticRuby(seg.text, seg.reading, `r-${keyIdx++}`));
        continue;
      }

      const chunk = seg.text;
      if (!KANJI_CHAR_REGEX.test(chunk)) {
        nodes.push(<React.Fragment key={`p-${keyIdx++}`}>{chunk}</React.Fragment>);
        continue;
      }

      let plainBuffer = '';
      const flushPlain = () => {
        if (plainBuffer) {
          nodes.push(<React.Fragment key={`p-${keyIdx++}`}>{plainBuffer}</React.Fragment>);
          plainBuffer = '';
        }
      };

      let i = 0;
      while (i < chunk.length) {
        const ch = chunk[i];
        if (KANJI_CHAR_REGEX.test(ch)) {
          let matched = false;
          const maxLen = Math.min(MAX_COMPOUND_LEN, chunk.length - i);
          for (let len = maxLen; len >= 2; len--) {
            const sub = chunk.slice(i, i + len);
            const compoundReading = ALL_COMPOUND_MAP[sub];
            if (compoundReading) {
              flushPlain();
              nodes.push(renderSemanticRuby(sub, compoundReading, `f-${keyIdx++}`));
              i += len;
              matched = true;
              break;
            }
          }

          if (!matched) {
            plainBuffer += ch;
            i += 1;
          }
        } else {
          plainBuffer += ch;
          i += 1;
        }
      }

      flushPlain();
    }

    return nodes;
  };

  return (
    <FuriganaContext.Provider value={{ furiganaEnabled, toggleFurigana, renderFurigana, stripFurigana }}>
      {children}
    </FuriganaContext.Provider>
  );
};

export const useFurigana = (): FuriganaContextType => {
  const context = useContext(FuriganaContext);
  if (!context) {
    // Graceful fallback
    return {
      furiganaEnabled: false,
      toggleFurigana: () => {},
      renderFurigana: (text: string) => stripFurigana(text),
      stripFurigana
    };
  }
  return context;
};

// Convenient RubyText component
export const RubyText: React.FC<{ text: string }> = ({ text }) => {
  const { renderFurigana } = useFurigana();
  return <>{renderFurigana(text)}</>;
};
