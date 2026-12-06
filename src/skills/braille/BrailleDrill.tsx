import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  BRAILLE_BY_LETTER,
  BRAILLE_BY_MASK,
  BRAILLE_DOT_LAYOUT,
  BRAILLE_ENTRIES,
  isBrailleDotSet,
  letterFromBrailleItemId,
  toggleBrailleDot,
} from './brailleData';

function BrailleCell({
  mask,
  onToggleDot,
}: {
  mask: number;
  onToggleDot: (dot: number) => void;
}) {
  return (
    <div className="hw-well inline-grid grid-cols-2 gap-3 p-4">
      {BRAILLE_DOT_LAYOUT.map(({ dot, key }) => {
        const active = isBrailleDotSet(mask, dot);
        return (
          <button
            key={dot}
            type="button"
            onClick={() => onToggleDot(dot)}
            aria-label={`Dot ${dot} (${key})`}
            aria-pressed={active}
            className={`flex h-12 w-12 flex-col items-center justify-center rounded-[2px] border font-mono transition active:translate-y-[1px] ${
              active
                ? 'border-[#FF5500] bg-[#FF5500] text-black'
                : 'border-[#262626] bg-[#141414] text-[#888888] hover:border-[#FF5500]'
            }`}
          >
            <span className="text-sm font-bold">{dot}</span>
            <span className="text-[9px] uppercase">[{key}]</span>
          </button>
        );
      })}
    </div>
  );
}

export function BrailleBriefing({ onStartDrill }: SkillBriefingProps) {
  const [mask, setMask] = useState<number>(BRAILLE_BY_LETTER['A'].mask);

  const handleToggle = useCallback((dot: number) => {
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 800 + dot * 80 });
    setMask((prev) => toggleBrailleDot(prev, dot));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const upper = e.key.toUpperCase();
      const hit = BRAILLE_DOT_LAYOUT.find((d) => d.key === upper);
      if (hit) {
        e.preventDefault();
        handleToggle(hit.dot);
      } else if (upper === 'C') {
        setMask(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggle]);

  const matched = BRAILLE_BY_MASK[mask] ?? null;

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          KEYS: <strong className="text-[#F5F5F5]">F D S</strong> = DOTS 1-2-3 |{' '}
          <strong className="text-[#F5F5F5]">J K L</strong> = DOTS 4-5-6
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-2">
          <BrailleCell mask={mask} onToggleDot={handleToggle} />
          <button
            type="button"
            onClick={() => setMask(0)}
            className="hw-keycap-secondary px-3 py-1 text-[10px]"
          >
            [ CLEAR ]
          </button>
        </div>

        <div className="space-y-3">
          <div className="hw-well flex items-center justify-between px-4 py-3">
            <div>
              <div className="font-mono text-[10px] uppercase text-[#888888]">
                DECODED GLYPH
              </div>
              <div className="mt-0.5 font-mono text-3xl font-bold text-[#FF5500]">
                {matched ? matched.letter : '—'}
              </div>
            </div>
            <div className="text-right font-mono text-xs">
              <div className="text-[#F5F5F5]">
                {matched ? matched.group : 'CUSTOM CELL'}
              </div>
              <div className="text-[#888888]">
                DOTS:{' '}
                {matched
                  ? matched.dots.join('-')
                  : BRAILLE_DOT_LAYOUT.filter((d) => isBrailleDotSet(mask, d.dot))
                      .map((d) => d.dot)
                      .join('-') || 'NONE'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-9 gap-1 sm:grid-cols-13">
            {BRAILLE_ENTRIES.map((entry) => (
              <button
                key={entry.letter}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setMask(entry.mask);
                }}
                className={`rounded-[2px] border py-1 font-mono text-xs font-bold transition ${
                  matched?.letter === entry.letter
                    ? 'border-[#FF5500] bg-[#FF5500] text-black'
                    : 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5] hover:border-[#FF5500]'
                }`}
              >
                {entry.letter}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#262626] pt-2 font-mono text-[10px] text-[#888888]">
        PATTERN: A–J USES TOP 4 DOTS (1,2,4,5) · K–T ADDS DOT 3 · U–Z ADDS DOT 6 (W = J + DOT 6)
      </div>
    </div>
  );
}

export function BrailleDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [targetLetter, setTargetLetter] = useState<string>(() =>
    nextDueItem ? letterFromBrailleItemId(nextDueItem.itemId) : 'K'
  );
  const [userMask, setUserMask] = useState(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((exclude?: string) => {
    let next =
      BRAILLE_ENTRIES[Math.floor(Math.random() * BRAILLE_ENTRIES.length)].letter;
    if (nextDueRef.current && Math.random() < 0.65) {
      const candidate = letterFromBrailleItemId(nextDueRef.current.itemId);
      if (candidate !== exclude && BRAILLE_BY_LETTER[candidate]) {
        next = candidate;
      }
    } else if (next === exclude) {
      next = BRAILLE_ENTRIES[(BRAILLE_ENTRIES.findIndex((e) => e.letter === next) + 5) % 26].letter;
    }
    setTargetLetter(next);
    setUserMask(0);
    startRef.current = performance.now();
  }, []);

  const handleToggle = useCallback(
    (dot: number) => {
      if (isPaused) return;
      audioEngine.playClick({ frequency: 800 + dot * 80 });
      setUserMask((prev) => toggleBrailleDot(prev, dot));
    },
    [isPaused]
  );

  const handleSubmit = useCallback(() => {
    if (isPaused) return;
    const expectedEntry = BRAILLE_BY_LETTER[targetLetter];
    const correct = userMask === expectedEntry.mask;
    const elapsed = Math.round(performance.now() - startRef.current);
    const actualLetter = BRAILLE_BY_MASK[userMask]?.letter ?? 'CUSTOM';

    onRecordResult({
      itemId: `braille_${targetLetter}`,
      prompt: `BRAILLE ${targetLetter}`,
      expected: expectedEntry.dots.join('-'),
      actual: actualLetter,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${targetLetter} = DOTS ${expectedEntry.dots.join('-')}`
        : `[MISS] ${targetLetter} NEEDS DOTS ${expectedEntry.dots.join('-')}`,
    });
    pickNext(targetLetter);
  }, [isPaused, onRecordResult, pickNext, targetLetter, userMask]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const upper = e.key.toUpperCase();
      const hit = BRAILLE_DOT_LAYOUT.find((d) => d.key === upper);
      if (hit) {
        e.preventDefault();
        handleToggle(hit.dot);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (upper === 'C' || e.key === 'Backspace') {
        setUserMask(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSubmit, handleToggle, isPaused]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          SET 6-DOT BRAILLE CELL (FDS / JKL)
        </div>
        <div className="hw-well mt-2 flex h-20 w-24 items-center justify-center font-mono text-5xl font-bold text-[#F5F5F5]">
          {targetLetter}
        </div>
      </div>

      <BrailleCell mask={userMask} onToggleDot={handleToggle} />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setUserMask(0)}
          className="hw-keycap-secondary inline-flex items-center gap-1 px-4 py-2 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          CLR [C]
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="hw-keycap-primary inline-flex items-center gap-1 px-5 py-2 text-xs"
        >
          <Check className="h-3.5 w-3.5" />
          CHECK [ENTER]
        </button>
      </div>

      {feedback && (
        <div
          className={`w-full border px-3 py-2 text-center font-mono text-xs rounded-[2px] ${
            feedback.correct
              ? 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5]'
              : 'border-[#FF5500] bg-[#1A120E] text-[#FF5500]'
          }`}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
}
