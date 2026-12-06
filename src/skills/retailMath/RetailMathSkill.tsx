import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  RETAIL_PROBLEMS,
  problemFromRetailItemId,
  type RetailMathProblem,
} from './retailMathData';

function TactileNumpad({
  onDigit,
  onClear,
  onEnter,
}: {
  onDigit: (d: string) => void;
  onClear: () => void;
  onEnter: () => void;
}) {
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
  return (
    <div className="mx-auto grid w-full max-w-[260px] grid-cols-3 gap-1.5">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onDigit(k)}
          className="hw-keycap-secondary py-2.5 text-sm font-bold"
        >
          {k}
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="hw-keycap-secondary py-2.5 text-xs text-[#888888]"
      >
        CLR
      </button>
      <button
        type="button"
        onClick={() => onDigit('0')}
        className="hw-keycap-secondary py-2.5 text-sm font-bold"
      >
        0
      </button>
      <button
        type="button"
        onClick={onEnter}
        className="hw-keycap-primary py-2.5 text-xs"
      >
        ENT
      </button>
    </div>
  );
}

export function RetailMathBriefing({ onStartDrill }: SkillBriefingProps) {
  const [idx, setIdx] = useState(9); // stacked discount example
  const problem = RETAIL_PROBLEMS[idx];

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          ANCHOR: <strong className="text-[#F5F5F5]">10% = ÷10</strong> ·{' '}
          <strong className="text-[#F5F5F5]">18% = 20% − 2%</strong> ·{' '}
          <strong className="text-[#F5F5F5]">25% = ÷4</strong>
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well space-y-2 p-4 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            MENTAL REGISTER SHORTCUTS
          </div>
          <div className="space-y-1.5 text-[#F5F5F5]">
            <div className="flex justify-between border-b border-[#262626] pb-1">
              <span className="text-[#888888]">10% / 15%</span>
              <span>SHIFT 1 DECIMAL / 10% + HALF</span>
            </div>
            <div className="flex justify-between border-b border-[#262626] pb-1">
              <span className="text-[#888888]">18% TIP</span>
              <span>DOUBLE 10%, SUBTRACT 2%</span>
            </div>
            <div className="flex justify-between border-b border-[#262626] pb-1">
              <span className="text-[#888888]">20% / 25%</span>
              <span>2 × 10% / DIVIDE BY 4</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#888888]">STACKED OFF</span>
              <span className="text-[#FF5500]">APPLY SEQUENTIALLY (20%+10% = 28%)</span>
            </div>
          </div>
        </div>

        <div className="hw-well space-y-2.5 p-4 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#888888]">
              CASE ({problem.kind.toUpperCase()})
            </span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setIdx((i) => (i + 1) % RETAIL_PROBLEMS.length);
              }}
              className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
            >
              NEXT CASE
            </button>
          </div>
          <div className="text-lg font-bold tabular-nums text-[#F5F5F5]">
            {problem.prompt} ={' '}
            <span className="text-[#FF5500]">${problem.answer}</span>
          </div>
          <div className="border-t border-[#262626] pt-2 text-[#888888]">
            {problem.hint}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RetailMathSandbox({ onStartDrill }: SkillBriefingProps) {
  const [price, setPrice] = useState(100);
  const [disc1, setDisc1] = useState(20);
  const [disc2, setDisc2] = useState(10);
  const [tipPct, setTipPct] = useState(18);
  const [ways, setWays] = useState(2);

  const afterDisc1 = price * (1 - disc1 / 100);
  const afterDisc2 = afterDisc1 * (1 - disc2 / 100);
  const effectiveDiscPct = Math.round((1 - afterDisc2 / price) * 1000) / 10;
  const tipAmount = Math.round(afterDisc2 * (tipPct / 100) * 100) / 100;
  const finalTotal = Math.round((afterDisc2 + tipAmount) * 100) / 100;
  const perPerson = Math.round((finalTotal / ways) * 100) / 100;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 900 });
        setPrice((p) => Math.min(400, p + 20));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 750 });
        setPrice((p) => Math.max(20, p - 20));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const barScale = Math.max(price, finalTotal, 1);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          REGISTER SIMULATOR · <strong className="text-[#F5F5F5]">↑/↓</strong>{' '}
          ADJUST BASE PRICE
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well space-y-3 p-4 font-mono text-xs">
          <div>
            <div className="text-[10px] text-[#888888]">BASE PRICE</div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {[60, 80, 100, 150, 200].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setPrice(v);
                  }}
                  className={
                    price === v
                      ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
                  }
                >
                  ${v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[#888888]">DISCOUNT 1</div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {[0, 10, 15, 20, 25].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setDisc1(d);
                  }}
                  className={
                    disc1 === d
                      ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
                  }
                >
                  {d}%
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[#888888]">
              EXTRA STACKED DISCOUNT 2
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {[0, 10, 15, 20, 25].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setDisc2(d);
                  }}
                  className={
                    disc2 === d
                      ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
                  }
                >
                  {d}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-[10px] text-[#888888]">TIP / TAX</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {[0, 10, 15, 18, 20, 25].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setTipPct(t);
                    }}
                    className={
                      tipPct === t
                        ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                        : 'hw-keycap-secondary px-2 py-1 text-[10px]'
                    }
                  >
                    {t}%
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#888888]">SPLIT WAYS</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {[1, 2, 3, 4, 5].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setWays(w);
                    }}
                    className={
                      ways === w
                        ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                        : 'hw-keycap-secondary px-2 py-1 text-[10px]'
                    }
                  >
                    ÷{w}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hw-well flex flex-col justify-between space-y-3 p-4 font-mono text-xs">
          <div className="space-y-1.5 tabular-nums">
            <div className="flex justify-between text-[#888888]">
              <span>BASE PRICE</span>
              <span className="text-[#F5F5F5]">${price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#888888]">
              <span>AFTER {disc1}% OFF</span>
              <span className="text-[#F5F5F5]">${afterDisc1.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#888888]">
              <span>
                AFTER +{disc2}% STACKED (REAL {effectiveDiscPct}% OFF)
              </span>
              <span className="text-[#F5F5F5]">${afterDisc2.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#888888]">
              <span>+{tipPct}% TIP/TAX</span>
              <span className="text-[#F5F5F5]">+${tipAmount.toFixed(2)}</span>
            </div>
          </div>

          <svg viewBox="0 0 300 44" className="w-full border border-[#262626] bg-[#141414]">
            <rect
              x={8}
              y={8}
              width={(afterDisc2 / barScale) * 284}
              height={12}
              fill="#F5F5F5"
            />
            <rect
              x={8 + (afterDisc2 / barScale) * 284}
              y={8}
              width={(tipAmount / barScale) * 284}
              height={12}
              fill="#FF5500"
            />
            <text
              x={8}
              y={35}
              fill="#888888"
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              NET: ${afterDisc2.toFixed(2)} + TIP: ${tipAmount.toFixed(2)}
            </text>
          </svg>

          <div className="border-t border-[#262626] pt-2">
            <div className="flex items-baseline justify-between">
              <span className="text-[#888888]">TOTAL / PER PERSON</span>
              <span className="text-2xl font-bold tabular-nums text-[#FF5500]">
                ${finalTotal.toFixed(2)}{' '}
                <span className="text-sm text-[#F5F5F5]">
                  (${perPerson.toFixed(2)} ea)
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RetailMathDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<RetailMathProblem>(() =>
    nextDueItem
      ? problemFromRetailItemId(nextDueItem.itemId)
      : RETAIL_PROBLEMS[0]
  );
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    let next =
      RETAIL_PROBLEMS[Math.floor(Math.random() * RETAIL_PROBLEMS.length)];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = problemFromRetailItemId(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setProblem(next);
    setInput('');
    startRef.current = performance.now();
  }, []);

  const appendDigit = useCallback(
    (d: string) => {
      if (isPaused) return;
      audioEngine.playClick({ frequency: 950 });
      setInput((prev) => (prev.length >= 5 ? prev : prev + d));
    },
    [isPaused]
  );

  const submitAnswer = useCallback(() => {
    if (isPaused || !input) return;
    const actual = Number(input);
    const correct = actual === problem.answer;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: problem.itemId,
      prompt: problem.prompt,
      expected: String(problem.answer),
      actual: input,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${problem.prompt} = $${problem.answer}`
        : `[MISS] ${problem.prompt} = $${problem.answer} (${problem.hint})`,
    });
    pickNext(problem.itemId);
  }, [input, isPaused, onRecordResult, pickNext, problem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '0' && e.key <= '9') {
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, isPaused, submitAnswer]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          {problem.kind.toUpperCase()} · ENTER DOLLAR AMOUNT
        </div>
        <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F5F5F5] sm:text-3xl">
          {problem.prompt} ={' '}
          <span className="text-[#FF5500]">${input || '___'}</span>
        </div>
      </div>

      <TactileNumpad
        onDigit={appendDigit}
        onClear={() => setInput('')}
        onEnter={submitAnswer}
      />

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
