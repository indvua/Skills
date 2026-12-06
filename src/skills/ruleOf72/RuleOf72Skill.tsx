import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  RULE72_PROBLEMS,
  problemFromRule72ItemId,
  type Rule72Problem,
} from './ruleOf72Data';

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

export function RuleOf72Briefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          RULE OF 72:{' '}
          <strong className="text-[#F5F5F5]">
            DOUBLING YEARS ≈ 72 ÷ RATE% · INFLATION HALVING ≈ 72 ÷ INFLATION%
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

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well space-y-2 p-4 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            CLEAN DIVISORS OF 72
          </div>
          <div className="grid grid-cols-4 gap-1.5 tabular-nums">
            {[
              ['2%', '36y'],
              ['3%', '24y'],
              ['4%', '18y'],
              ['6%', '12y'],
              ['8%', '9y'],
              ['9%', '8y'],
              ['12%', '6y'],
              ['18%', '4y'],
            ].map(([r, y]) => (
              <div
                key={r}
                className="border border-[#262626] bg-[#141414] px-2 py-1.5 text-center"
              >
                <div className="text-[#FF5500]">{r}</div>
                <div className="font-bold text-[#F5F5F5]">{y}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="hw-well space-y-2 p-4 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            COMPOUNDING & INFLATION
          </div>
          <p className="text-[#F5F5F5]">
            • <strong className="text-[#FF5500]">GROWTH</strong>: Every{' '}
            <code>72/r</code> years your principal multiplies by 2× (2× → 4× →
            8×).
          </p>
          <p className="text-[#F5F5F5]">
            • <strong className="text-[#FF5500]">INFLATION</strong>: At 4%
            inflation, cash loses half its purchasing power in{' '}
            <code>72/4 = 18</code> years.
          </p>
          <p className="text-[#888888]">
            • <strong className="text-[#F5F5F5]">REAL RATE</strong>: Subtract
            inflation from growth (e.g. 9% − 3% = 6% real → 12y real double).
          </p>
        </div>
      </div>
    </div>
  );
}

export function RuleOf72Sandbox({ onStartDrill }: SkillBriefingProps) {
  const [growthRate, setGrowthRate] = useState(8);
  const [inflationRate, setInflationRate] = useState(3);

  const doubleYears = Math.round((72 / growthRate) * 10) / 10;
  const halveYears = Math.round((72 / inflationRate) * 10) / 10;
  const maxYears = 40;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 900 });
        setGrowthRate((r) => Math.min(24, r + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 750 });
        setGrowthRate((r) => Math.max(2, r - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const growthMarkers = [1, 2, 3].map((k) => ({
    label: `${Math.pow(2, k)}×`,
    year: k * doubleYears,
  }));
  const infMarkers = [1, 2].map((k) => ({
    label: `${Math.round(100 / Math.pow(2, k))}%`,
    year: k * halveYears,
  }));

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          TIMELINE COMPARATOR · <strong className="text-[#F5F5F5]">←/→</strong>{' '}
          ADJUST GROWTH RATE
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="hw-well space-y-2 p-3 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-[#888888]">GROWTH RATE</span>
            <span className="font-bold tabular-nums text-[#FF5500]">
              {growthRate}% → DOUBLES IN {doubleYears} YRS
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={24}
            step={1}
            value={growthRate}
            onChange={(e) => {
              audioEngine.playClick({ frequency: 850 });
              setGrowthRate(Number(e.target.value));
            }}
            className="w-full accent-[#FF5500]"
          />
        </div>

        <div className="hw-well space-y-2 p-3 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-[#888888]">INFLATION RATE</span>
            <span className="font-bold tabular-nums text-[#F5F5F5]">
              {inflationRate}% → HALVES IN {halveYears} YRS
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            step={1}
            value={inflationRate}
            onChange={(e) => {
              audioEngine.playClick({ frequency: 750 });
              setInflationRate(Number(e.target.value));
            }}
            className="w-full accent-[#FF5500]"
          />
        </div>
      </div>

      <div className="hw-well p-4">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          40-YEAR COMPOUNDING VS INFLATION TIMELINE
        </div>
        <svg
          viewBox="0 0 520 120"
          className="w-full border border-[#262626] bg-[#0B0B0B]"
        >
          {/* Axis ticks */}
          {[0, 10, 20, 30, 40].map((yr) => {
            const x = 30 + (yr / maxYears) * 460;
            return (
              <g key={yr}>
                <line
                  x1={x}
                  y1={14}
                  x2={x}
                  y2={100}
                  stroke="#262626"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={114}
                  textAnchor="middle"
                  fill="#888888"
                  fontSize="10"
                  fontFamily="ui-monospace, monospace"
                >
                  {yr}Y
                </text>
              </g>
            );
          })}

          {/* Growth track */}
          <line x1={30} y1={38} x2={490} y2={38} stroke="#262626" strokeWidth={2} />
          <text
            x={32}
            y={24}
            fill="#FF5500"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
          >
            GROWTH ({growthRate}%)
          </text>
          {growthMarkers.map(
            (m) =>
              m.year <= maxYears && (
                <g key={m.label}>
                  <rect
                    x={30 + (m.year / maxYears) * 460 - 14}
                    y={28}
                    width={28}
                    height={20}
                    rx={2}
                    fill="#FF5500"
                  />
                  <text
                    x={30 + (m.year / maxYears) * 460}
                    y={42}
                    textAnchor="middle"
                    fill="#000000"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                  >
                    {m.label}
                  </text>
                </g>
              )
          )}

          {/* Inflation track */}
          <line x1={30} y1={78} x2={490} y2={78} stroke="#262626" strokeWidth={2} />
          <text
            x={32}
            y={64}
            fill="#888888"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
          >
            BUYING POWER ({inflationRate}% INF)
          </text>
          {infMarkers.map(
            (m) =>
              m.year <= maxYears && (
                <g key={m.label}>
                  <rect
                    x={30 + (m.year / maxYears) * 460 - 16}
                    y={68}
                    width={32}
                    height={20}
                    rx={2}
                    fill="#141414"
                    stroke="#F5F5F5"
                    strokeWidth={1}
                  />
                  <text
                    x={30 + (m.year / maxYears) * 460}
                    y={82}
                    textAnchor="middle"
                    fill="#F5F5F5"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                  >
                    {m.label}
                  </text>
                </g>
              )
          )}
        </svg>
      </div>
    </div>
  );
}

export function RuleOf72Drill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<Rule72Problem>(() =>
    nextDueItem
      ? problemFromRule72ItemId(nextDueItem.itemId)
      : RULE72_PROBLEMS[0]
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
      RULE72_PROBLEMS[Math.floor(Math.random() * RULE72_PROBLEMS.length)];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = problemFromRule72ItemId(nextDueRef.current.itemId);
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
      setInput((prev) => (prev.length >= 6 ? prev : prev + d));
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
        ? `[HIT] ${problem.answer} ${problem.unit} (${problem.hint})`
        : `[MISS] EXPECTED ${problem.answer} ${problem.unit} · ${problem.hint}`,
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
          RULE OF 72 · {problem.kind.toUpperCase()}
        </div>
        <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F5F5F5] sm:text-3xl">
          {problem.prompt} →{' '}
          <span className="text-[#FF5500]">
            {input || '___'} {problem.unit}
          </span>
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
