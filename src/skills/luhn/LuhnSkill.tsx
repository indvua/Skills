import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  LUHN_SEED_CASES,
  analyzeLuhn,
  computeLuhnCheckDigit,
  formatDigits4,
  generateValidLuhn16,
  randomLuhnCase,
  type LuhnDrillCase,
} from './luhnData';

const SAMPLE_CARD = [4, 5, 3, 2, 0, 1, 5, 1, 1, 2, 8, 3, 0, 3, 6, 6];

function LuhnRibbon({
  digits,
  selectedIdx,
  onSelectIdx,
}: {
  digits: number[];
  selectedIdx?: number;
  onSelectIdx?: (idx: number) => void;
}) {
  const { cells, sum, valid } = useMemo(() => analyzeLuhn(digits), [digits]);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-8 gap-1 sm:grid-cols-16">
        {cells.map((c) => {
          const isSelected = selectedIdx === c.index;
          const isGroupEnd = c.index % 4 === 3 && c.index < 15;
          return (
            <button
              key={c.index}
              type="button"
              onClick={() => onSelectIdx?.(c.index)}
              className={`flex flex-col items-center rounded-[2px] border px-1 py-1.5 font-mono transition-colors ${
                isSelected
                  ? 'border-[#FF5500] bg-[#1A120E]'
                  : c.doubled
                    ? 'border-[#FF5500]/50 bg-[#141414]'
                    : 'border-[#262626] bg-[#0B0B0B]'
              } ${isGroupEnd ? 'sm:mr-1' : ''}`}
            >
              <span className="text-[9px] text-[#888888]">
                {c.doubled ? '×2' : '×1'}
              </span>
              <span className="text-base font-bold tabular-nums text-[#F5F5F5]">
                {c.digit}
              </span>
              <span
                className={`text-[10px] tabular-nums ${
                  c.doubled ? 'text-[#FF5500]' : 'text-[#888888]'
                }`}
              >
                {c.contribution}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#262626] pt-2 font-mono text-xs">
        <span className="tabular-nums text-[#888888]">
          MOD-10 SUM: <strong className="text-[#F5F5F5]">{sum}</strong> ·{' '}
          {sum} % 10 ={' '}
          <strong className="text-[#FF5500]">{sum % 10}</strong>
        </span>
        <span
          className={`font-bold ${
            valid ? 'text-[#F5F5F5]' : 'text-[#FF5500]'
          }`}
        >
          {valid ? '[ VALID CHECKSUM ]' : '[ INVALID · MISMATCH ]'}
        </span>
      </div>
    </div>
  );
}

export function LuhnBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          LUHN MOD-10:{' '}
          <strong className="text-[#F5F5F5]">
            DOUBLE EVERY 2ND DIGIT FROM RIGHT · IF ≥10 SUBTRACT 9 · SUM % 10 = 0
          </strong>
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="hw-well p-3 font-mono text-xs">
          <div className="text-[10px] text-[#FF5500]">01 · ALTERNATE ×2</div>
          <p className="mt-1 text-[#888888]">
            Keep the rightmost check digit as-is (×1). Double every 2nd digit
            moving left.
          </p>
        </div>
        <div className="hw-well p-3 font-mono text-xs">
          <div className="text-[10px] text-[#FF5500]">02 · FOLD ≥ 10</div>
          <p className="mt-1 text-[#888888]">
            If doubling gives 10–18, subtract 9 (e.g. 7×2=14 → 14−9 = 5).
          </p>
        </div>
        <div className="hw-well p-3 font-mono text-xs">
          <div className="text-[10px] text-[#FF5500]">03 · MOD-10 CHECK</div>
          <p className="mt-1 text-[#888888]">
            Sum all 16 values. Valid numbers always end in 0 (sum % 10 === 0).
          </p>
        </div>
      </div>

      <div className="hw-well p-3">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          SPECIMEN 16-DIGIT RIBBON (TOP=WEIGHT, MID=DIGIT, BOT=CONTRIBUTION)
        </div>
        <LuhnRibbon digits={SAMPLE_CARD} />
      </div>
    </div>
  );
}

export function LuhnSandbox({ onStartDrill }: SkillBriefingProps) {
  const [digits, setDigits] = useState<number[]>(SAMPLE_CARD);
  const [selectedIdx, setSelectedIdx] = useState<number>(15);

  const updateDigit = useCallback(
    (idx: number, val: number) => {
      audioEngine.playClick({ frequency: 900 });
      setDigits((prev) => {
        const next = [...prev];
        next[idx] = val;
        return next;
      });
    },
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        updateDigit(selectedIdx, Number(e.key));
        setSelectedIdx((i) => Math.min(15, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIdx((i) => Math.min(15, i + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIdx, updateDigit]);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          CLICK CELL OR USE <strong className="text-[#F5F5F5]">←/→</strong> +{' '}
          <strong className="text-[#F5F5F5]">0–9</strong> TO EDIT
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setDigits(generateValidLuhn16());
            }}
            className="hw-keycap-secondary px-2 py-1 text-[10px]"
          >
            RANDOM VALID
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playFeedback('error');
              const idx = Math.floor(Math.random() * 16);
              setSelectedIdx(idx);
              setDigits((prev) => {
                const next = [...prev];
                next[idx] = (next[idx] + 1) % 10;
                return next;
              });
            }}
            className="hw-keycap-secondary px-2 py-1 text-[10px]"
          >
            INJECT 1-DIGIT ERROR
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playFeedback('success');
              setDigits((prev) => {
                const p15 = prev.slice(0, 15);
                return [...p15, computeLuhnCheckDigit(p15)];
              });
            }}
            className="hw-keycap-secondary px-2 py-1 text-[10px]"
          >
            AUTO-FIX CHECK DIGIT
          </button>
          <button
            type="button"
            onClick={onStartDrill}
            className="hw-keycap-primary px-3 py-1 text-[10px]"
          >
            [ 60S DRILL ]
          </button>
        </div>
      </div>

      <div className="hw-well p-4">
        <LuhnRibbon
          digits={digits}
          selectedIdx={selectedIdx}
          onSelectIdx={setSelectedIdx}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-1.5">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              updateDigit(selectedIdx, d);
              setSelectedIdx((i) => Math.min(15, i + 1));
            }}
            className="hw-keycap-secondary px-3 py-2 text-xs font-bold"
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

export function LuhnDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [drillCase, setDrillCase] = useState<LuhnDrillCase>(() =>
    nextDueItem ? randomLuhnCase(nextDueItem.itemId) : LUHN_SEED_CASES[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    let next = randomLuhnCase();
    if (nextDueRef.current && Math.random() < 0.5) {
      const candidate = randomLuhnCase(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setDrillCase(next);
    startRef.current = performance.now();
  }, []);

  const submitCheckDigit = useCallback(
    (d: number) => {
      if (isPaused || drillCase.mode !== 'checkDigit') return;
      const expected = drillCase.digits[15];
      const correct = d === expected;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: drillCase.itemId,
        prompt: `${formatDigits4(drillCase.digits.slice(0, 15))}_`,
        expected: String(expected),
        actual: String(d),
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] CHECK DIGIT = ${expected}`
          : `[MISS] CHECK DIGIT WAS ${expected} (NOT ${d})`,
      });
      pickNext(drillCase.itemId);
    },
    [drillCase, isPaused, onRecordResult, pickNext]
  );

  const submitValidate = useCallback(
    (guessValid: boolean) => {
      if (isPaused || drillCase.mode !== 'validate') return;
      const correct = guessValid === drillCase.isValid;
      const elapsed = Math.round(performance.now() - startRef.current);
      const { sum } = analyzeLuhn(drillCase.digits);

      onRecordResult({
        itemId: drillCase.itemId,
        prompt: formatDigits4(drillCase.digits),
        expected: drillCase.isValid ? 'VALID' : 'INVALID',
        actual: guessValid ? 'VALID' : 'INVALID',
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] SUM=${sum} (${sum % 10 === 0 ? 'VALID' : 'INVALID'})`
          : `[MISS] SUM=${sum} → ${drillCase.isValid ? 'VALID' : 'INVALID'}`,
      });
      pickNext(drillCase.itemId);
    },
    [drillCase, isPaused, onRecordResult, pickNext]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (drillCase.mode === 'checkDigit') {
        if (e.key >= '0' && e.key <= '9') {
          submitCheckDigit(Number(e.key));
        }
      } else {
        const k = e.key.toLowerCase();
        if (k === 'v' || k === '1') submitValidate(true);
        else if (k === 'f' || k === 'i' || k === '2') submitValidate(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drillCase.mode, isPaused, submitCheckDigit, submitValidate]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          {drillCase.mode === 'checkDigit'
            ? 'COMPUTE MISSING CHECK DIGIT (KEYS 0–9)'
            : 'SPOT FAKE / MISTYPED NUMBER (V = VALID · F = INVALID)'}
        </div>
        <div className="mt-2 font-mono text-2xl font-bold tabular-nums tracking-wider text-[#F5F5F5] sm:text-3xl">
          {drillCase.mode === 'checkDigit' ? (
            <>
              {formatDigits4(drillCase.digits.slice(0, 15))}
              <span className="text-[#FF5500]">_</span>
            </>
          ) : (
            formatDigits4(drillCase.digits)
          )}
        </div>
      </div>

      {drillCase.mode === 'checkDigit' ? (
        <div className="flex flex-wrap justify-center gap-1.5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => submitCheckDigit(d)}
              className="hw-keycap-secondary px-4 py-3 text-sm font-bold"
            >
              {d}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => submitValidate(true)}
            className="hw-keycap-primary py-3 text-xs"
          >
            [V] VALID (MOD-10 = 0)
          </button>
          <button
            type="button"
            onClick={() => submitValidate(false)}
            className="hw-keycap-secondary py-3 text-xs"
          >
            [F] INVALID / FAKE
          </button>
        </div>
      )}

      {feedback && (
        <div
          className={`w-full rounded-[2px] border px-3 py-2 text-center font-mono text-xs ${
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
