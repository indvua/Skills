import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  DIVISIBILITY_SEED_CASES,
  DIVISORS,
  DIVISOR_RULES,
  analyzeDivisibility,
  formatGroupedNumber,
  makeDigitsDivisible,
  randomDivisibilityCase,
  type DivisibilityCase,
  type DivisibilityDivisor,
} from './divisibilityData';

function DivisibilityRibbon({
  digits,
  divisor,
  selectedIdx,
  onSelectIdx,
}: {
  digits: number[];
  divisor: DivisibilityDivisor;
  selectedIdx?: number;
  onSelectIdx?: (idx: number) => void;
}) {
  const analysis = useMemo(
    () => analyzeDivisibility(digits, divisor),
    [digits, divisor]
  );

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {digits.map((digit, idx) => {
          const isSelected = selectedIdx === idx;
          const isHighlighted = analysis.highlightIndices.has(idx);
          const sign = analysis.signs[idx];
          const isLast = idx === digits.length - 1;
          const isSeparatorAfter =
            digits.length - 1 - idx === 3 && digits.length > 3;

          return (
            <div key={idx} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (onSelectIdx) {
                    audioEngine.playClick({ frequency: 900 });
                    onSelectIdx(idx);
                  }
                }}
                className={`flex min-w-[46px] flex-col items-center rounded-[2px] border px-2 py-2 font-mono transition-colors ${
                  isSelected
                    ? 'border-[#FF5500] bg-[#1A120E]'
                    : isHighlighted
                      ? 'border-[#FF5500]/60 bg-[#141414]'
                      : 'border-[#262626] bg-[#0B0B0B]'
                } ${onSelectIdx ? 'cursor-pointer hover:border-[#FF5500]' : 'cursor-default'}`}
              >
                <span
                  className={`text-[10px] font-bold ${
                    sign !== '·'
                      ? 'text-[#FF5500]'
                      : isHighlighted
                        ? 'text-[#FF5500]'
                        : 'text-[#888888]'
                  }`}
                >
                  {divisor === 11
                    ? sign
                    : divisor === 6 && isLast
                      ? digit % 2 === 0
                        ? 'EVEN'
                        : 'ODD'
                      : isHighlighted
                        ? sign !== '·'
                          ? sign
                          : 'SCAN'
                        : 'SKIP'}
                </span>
                <span className="mt-0.5 text-2xl font-bold tabular-nums text-[#F5F5F5]">
                  {digit}
                </span>
                <span className="mt-0.5 text-[9px] tabular-nums text-[#888888]">
                  {divisor === 11
                    ? `${sign}${digit}`
                    : divisor === 3 || divisor === 9 || divisor === 6
                      ? `+${digit}`
                      : isHighlighted
                        ? 'CHK'
                        : '—'}
                </span>
              </button>
              {isSeparatorAfter && (
                <span className="font-mono text-lg font-bold text-[#888888]">
                  ,
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#262626] pt-2 font-mono text-xs tabular-nums">
        <span className="text-[#888888]">{analysis.proofText}</span>
        <span
          className={`font-bold ${
            analysis.divisible ? 'text-[#F5F5F5]' : 'text-[#FF5500]'
          }`}
        >
          {analysis.divisible
            ? `[ ÷${divisor} VALID ]`
            : `[ REM ${analysis.remainder} · NOT ÷${divisor} ]`}
        </span>
      </div>
    </div>
  );
}

export function DivisibilityBriefing({ onStartDrill }: SkillBriefingProps) {
  const [activeDivisor, setActiveDivisor] = useState<DivisibilityDivisor>(11);
  const specimenDigits = useMemo(() => [9, 1, 8, 2, 8], []);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          NO LONG DIVISION:{' '}
          <strong className="text-[#F5F5F5]">
            DIGIT SUMS (3, 6, 9) · TAIL BLOCKS (4, 8) · ALT SUM (11)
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

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {DIVISOR_RULES.map((spec) => {
          const active = activeDivisor === spec.divisor;
          return (
            <button
              key={spec.divisor}
              type="button"
              onClick={() => {
                audioEngine.playClick({ frequency: 900 });
                setActiveDivisor(spec.divisor);
              }}
              className={`rounded-[2px] border p-3 text-left font-mono text-xs transition ${
                active
                  ? 'border-[#FF5500] bg-[#1A120E]'
                  : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FF5500]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#FF5500]">
                  ÷{spec.divisor}
                </span>
                <span className="text-[10px] font-bold text-[#F5F5F5]">
                  {spec.shortRule}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-[#888888]">
                {spec.mentalHack}
              </p>
              <div className="mt-1.5 border-t border-[#262626] pt-1 text-[10px] tabular-nums text-[#F5F5F5]">
                {spec.example}
              </div>
            </button>
          );
        })}
      </div>

      <div className="hw-well p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          <span>HIGHLIGHTER RIBBON PREVIEW (TEST ON 91,828)</span>
          <div className="flex flex-wrap gap-1">
            {DIVISORS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setActiveDivisor(d);
                }}
                className={
                  activeDivisor === d
                    ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                    : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                }
              >
                ÷{d}
              </button>
            ))}
          </div>
        </div>
        <DivisibilityRibbon digits={specimenDigits} divisor={activeDivisor} />
      </div>
    </div>
  );
}

export function DivisibilitySandbox({ onStartDrill }: SkillBriefingProps) {
  const [digits, setDigits] = useState<number[]>([4, 8, 3, 1, 2]);
  const [divisor, setDivisor] = useState<DivisibilityDivisor>(3);
  const [selectedIdx, setSelectedIdx] = useState<number>(4);

  const updateDigit = useCallback(
    (idx: number, val: number) => {
      audioEngine.playClick({ frequency: 920 });
      setDigits((prev) => {
        const next = [...prev];
        // Leading digit stays 1..9 to keep true 4..6 digit number
        next[idx] = idx === 0 && val === 0 ? 1 : val;
        return next;
      });
    },
    []
  );

  const changeLength = (len: number) => {
    audioEngine.playClick();
    setDigits((prev) => {
      if (prev.length === len) return prev;
      if (prev.length > len) {
        return prev.slice(0, len);
      }
      const next = [...prev];
      while (next.length < len) {
        next.push(Math.floor(Math.random() * 10));
      }
      return next;
    });
    setSelectedIdx((idx) => Math.min(len - 1, idx));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        updateDigit(selectedIdx, Number(e.key));
        setSelectedIdx((i) => Math.min(digits.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIdx((i) => Math.min(digits.length - 1, i + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [digits.length, selectedIdx, updateDigit]);

  const allStatuses = useMemo(
    () => DIVISORS.map((d) => analyzeDivisibility(digits, d)),
    [digits]
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          CLICK CELL OR <strong className="text-[#F5F5F5]">←/→</strong> +{' '}
          <strong className="text-[#F5F5F5]">0–9</strong> TO EDIT NUMBER
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {[4, 5, 6].map((len) => (
            <button
              key={len}
              type="button"
              onClick={() => changeLength(len)}
              className={
                digits.length === len
                  ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2 py-1 text-[10px]'
              }
            >
              {len}D
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              const len = digits.length;
              const next = Array.from({ length: len }, (_, i) =>
                i === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10)
              );
              setDigits(next);
            }}
            className="hw-keycap-secondary px-2 py-1 text-[10px]"
          >
            RANDOM
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playFeedback('success');
              setDigits((prev) => makeDigitsDivisible(prev, divisor));
            }}
            className="hw-keycap-secondary px-2 py-1 text-[10px]"
          >
            SNAP ÷{divisor}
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

      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {allStatuses.map((st) => {
          const active = divisor === st.divisor;
          return (
            <button
              key={st.divisor}
              type="button"
              onClick={() => {
                audioEngine.playClick({ frequency: 850 });
                setDivisor(st.divisor);
              }}
              className={`rounded-[2px] border px-2.5 py-2 text-left font-mono transition ${
                active
                  ? 'border-[#FF5500] bg-[#1A120E]'
                  : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FF5500]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#F5F5F5]">÷{st.divisor}</span>
                <span
                  className={
                    st.divisible ? 'text-[#FF5500]' : 'text-[#888888]'
                  }
                >
                  {st.divisible ? 'YES' : `R${st.remainder}`}
                </span>
              </div>
              <div className="mt-1 h-[2px] w-full bg-[#262626]">
                <div
                  className={`h-full ${
                    st.divisible ? 'w-full bg-[#FF5500]' : 'w-0'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="hw-well p-4">
        <DivisibilityRibbon
          digits={digits}
          divisor={divisor}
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
              setSelectedIdx((i) => Math.min(digits.length - 1, i + 1));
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

export function DivisibilityDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [drillCase, setDrillCase] = useState<DivisibilityCase>(() =>
    nextDueItem
      ? randomDivisibilityCase(nextDueItem.itemId)
      : DIVISIBILITY_SEED_CASES[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    let next = randomDivisibilityCase();
    if (nextDueRef.current && Math.random() < 0.45) {
      const candidate = randomDivisibilityCase(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setDrillCase(next);
    startRef.current = performance.now();
  }, []);

  const submitAnswer = useCallback(
    (guessYes: boolean) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      const correct = guessYes === drillCase.divisible;
      const elapsed = Math.round(performance.now() - startRef.current);
      const formatted = formatGroupedNumber(drillCase.digits);

      onRecordResult({
        itemId: drillCase.itemId,
        prompt: `${formatted} ÷ ${drillCase.divisor}?`,
        expected: drillCase.divisible ? 'YES' : 'NO',
        actual: guessYes ? 'YES' : 'NO',
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${formatted} ÷ ${drillCase.divisor} = ${drillCase.divisible ? 'YES' : 'NO'} (${drillCase.proof})`
          : `[MISS] ${formatted} ÷ ${drillCase.divisor} IS ${drillCase.divisible ? 'YES' : 'NO'} (${drillCase.proof})`,
      });
      pickNext(drillCase.itemId);
    },
    [drillCase, isPaused, onRecordResult, pickNext]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const k = e.key.toLowerCase();
      if (k === 'y' || k === '1') {
        e.preventDefault();
        submitAnswer(true);
      } else if (k === 'n' || k === '2') {
        e.preventDefault();
        submitAnswer(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, submitAnswer]);

  const ruleSpec = DIVISOR_RULES.find((r) => r.divisor === drillCase.divisor);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-5 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          DIVISIBILITY TEST · KEYS [Y] YES / [N] NO
        </div>
        <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#F5F5F5] sm:text-4xl">
          {formatGroupedNumber(drillCase.digits)}
        </div>
        <div className="mt-1 font-mono text-sm font-bold tracking-wider text-[#FF5500]">
          DIVISIBLE BY {drillCase.divisor}?
        </div>
        {ruleSpec && (
          <div className="mt-2 font-mono text-[10px] text-[#888888]">
            RULE: {ruleSpec.shortRule}
          </div>
        )}
      </div>

      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => submitAnswer(true)}
          className="hw-keycap-primary py-3.5 text-sm"
        >
          [Y] YES · DIVISIBLE
        </button>
        <button
          type="button"
          onClick={() => submitAnswer(false)}
          className="hw-keycap-secondary py-3.5 text-sm"
        >
          [N] NO · REMAINDER
        </button>
      </div>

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
