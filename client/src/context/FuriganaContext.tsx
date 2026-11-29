import React, { createContext, useContext, useState, useEffect } from 'react';
import joyoCatalogData from '../data/joyoCatalogData.json';
import { COMPOUND_FURIGANA_MAP } from '../data/furiganaMap';

// Build comprehensive compound + single-kanji reading maps so 100% of Kanji render Furigana when enabled
const ALL_COMPOUND_MAP: Record<string, string> = { ...COMPOUND_FURIGANA_MAP };

const SINGLE_KANJI_MAP: Record<string, string> = {
  // Non-Joyo Kanji & radical glyphs present in curriculum/mock data
  '脆': 'もろ',
  '俯': 'ふ',
  '瞰': 'かん',
  '瀕': 'ひん',
  '嗜': 'し',
  '晒': 'さら',
  '凌': 'りょう',
  '駕': 'が',
  '乖': 'かい',
  '洩': 'も',
  '囗': 'くにがまえ',
  '丨': 'ぼう',
  '冂': 'けいがまえ',
  '亻': 'にんべん',
  '攴': 'ぼくづくり',
};

for (const entry of joyoCatalogData as any[]) {
  if (entry.character && !SINGLE_KANJI_MAP[entry.character]) {
    const kun = entry.kunYomi && entry.kunYomi[0] ? String(entry.kunYomi[0]).split('.')[0] : '';
    const on = entry.onYomi && entry.onYomi[0] ? String(entry.onYomi[0]) : '';
    const reading = kun || on;
    if (reading) {
      SINGLE_KANJI_MAP[entry.character] = reading;
    }
  }
  if (Array.isArray(entry.vocabulary)) {
    for (const v of entry.vocabulary) {
      if (
        v?.compound &&
        v?.reading &&
        !ALL_COMPOUND_MAP[v.compound] &&
        !String(v.meaning || '').startsWith('study / science of') &&
        !String(v.meaning || '').startsWith('great / major')
      ) {
        ALL_COMPOUND_MAP[v.compound] = v.reading;
      }
    }
  }
}

export const GLOBAL_FURIGANA_MAP: Record<string, string> = ALL_COMPOUND_MAP;

const MAX_COMPOUND_LEN = Object.keys(ALL_COMPOUND_MAP).reduce((max, k) => Math.max(max, k.length), 1);
const KANJI_CHAR_REGEX = /[\u4E00-\u9FAF\u3400-\u4DBF\u2F00-\u2FDF々]/;

interface FuriganaContextType {
  furiganaEnabled: boolean;
  toggleFurigana: () => void;
  renderFurigana: (text: string) => React.ReactNode;
}

const FuriganaContext = createContext<FuriganaContextType | undefined>(undefined);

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
    if (!furiganaEnabled || !text || typeof text !== 'string' || !KANJI_CHAR_REGEX.test(text)) {
      return text;
    }

    const nodes: React.ReactNode[] = [];
    let plainBuffer = '';
    let keyIdx = 0;

    const flushPlain = () => {
      if (plainBuffer) {
        nodes.push(<span key={`p-${keyIdx++}`}>{plainBuffer}</span>);
        plainBuffer = '';
      }
    };

    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (KANJI_CHAR_REGEX.test(ch)) {
        let matched = false;
        const maxLen = Math.min(MAX_COMPOUND_LEN, text.length - i);
        for (let len = maxLen; len >= 2; len--) {
          const sub = text.slice(i, i + len);
          const compoundReading = ALL_COMPOUND_MAP[sub];
          if (compoundReading) {
            flushPlain();
            nodes.push(
              <span
                key={`f-${keyIdx++}`}
                className="inline-flex flex-col items-center justify-center align-middle mx-[1.5px] leading-none group/furi"
              >
                <span className="leading-tight font-jp text-inherit">{sub}</span>
                <span className="text-[9px] text-vermilion-600 dark:text-vermilion-400 font-jp font-semibold tracking-tighter leading-none mt-0.5 select-none animate-fadeIn">
                  {compoundReading}
                </span>
              </span>
            );
            i += len;
            matched = true;
            break;
          }
        }

        if (!matched) {
          const singleReading = ALL_COMPOUND_MAP[ch] || SINGLE_KANJI_MAP[ch];
          if (singleReading) {
            flushPlain();
            nodes.push(
              <span
                key={`f-${keyIdx++}`}
                className="inline-flex flex-col items-center justify-center align-middle mx-[1.5px] leading-none group/furi"
              >
                <span className="leading-tight font-jp text-inherit">{ch}</span>
                <span className="text-[9px] text-vermilion-600 dark:text-vermilion-400 font-jp font-semibold tracking-tighter leading-none mt-0.5 select-none animate-fadeIn">
                  {singleReading}
                </span>
              </span>
            );
          } else {
            plainBuffer += ch;
          }
          i += 1;
        }
      } else {
        plainBuffer += ch;
        i += 1;
      }
    }

    flushPlain();
    return nodes;
  };

  return (
    <FuriganaContext.Provider value={{ furiganaEnabled, toggleFurigana, renderFurigana }}>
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
      renderFurigana: (text: string) => text
    };
  }
  return context;
};

// Convenient RubyText component
export const RubyText: React.FC<{ text: string }> = ({ text }) => {
  const { renderFurigana } = useFurigana();
  return <>{renderFurigana(text)}</>;
};
