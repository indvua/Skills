import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  CUBE_LAST_DIGIT_MAP,
  MENTAL_ROOT_SEED_CASES,
  SQUARE_LAST_DIGIT_STRIP,
  analyzeBoundingSquare,
  explainExactCube4,
  explainExactSquare4,
  randomMentalRootCase,
  type MentalRootCase,
} from './mentalRootsData';

function RootNumpad({
  allowDecimal,
  onChar,
  onClear,
  onEnter,
}: {
  allowDecimal: boolean;
  onChar: (ch: string) => void;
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
          onClick={() => onChar(k)}
          className="hw-keycap-secondary py-2.5 text-sm font-bold"
        >
          {k}
        </button>
      ))}
      <button
        type="button"
        onClick={allowDecimal ? () => onChar('.') : onClear}
        className="hw-keycap-secondary py-2.5 text-sm font-bold text-[#F5F5F5]"
      >
        {allowDecimal ? '.' : 'CLR'}
      </button>
      <button
        type="button"
        onClick={() => onChar('0')}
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
      {allowDecimal && (
        <button
          type="button"
          onClick={onClear}
          className="hw-keycap-secondary col-span-3 py-1.5 text-[10px] text-[#888888]"
        >
          CLR INPUT
        </button>
      )}
    </div>
  );
}

function LastDigitStrip({
  selectedEnd,
  onSelectEnd,
}: {
  selectedEnd?: number;
  onSelectEnd?: (d: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
        LAST-DIGIT LOOKUP STRIP (PERFECT SQUARES)
      </div>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {SQUARE_LAST_DIGIT_STRIP.map((spec) => {
          const active = selectedEnd === spec.lastDigit;
          return (
            <button
              key={spec.lastDigit}
              type="button"
              onClick={() => {
                if (onSelectEnd) {
                  audioEngine.playClick({ frequency: 900 });
                  onSelectEnd(spec.lastDigit);
                }
              }}
              className={`rounded-[2px] border px-2 py-2 text-center font-mono transition ${
                active
                  ? 'border-[#FF5500] bg-[#1A120E]'
                  : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FF5500]'
              }`}
            >
              <div className="text-[10px] text-[#888888]">ENDS IN</div>
              <div className="text-base font-bold tabular-nums text-[#FF5500]">
                {spec.lastDigit}
              </div>
              <div className="mt-0.5 border-t border-[#262626] pt-0.5 text-xs font-bold tabular-nums text-[#F5F5F5]">
                → {spec.candidates.join('/')}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BoundingBracketGauge({ n }: { n: number }) {
  const b = useMemo(() => analyzeBoundingSquare(n), [n]);
  const pct = Math.max(0, Math.min(1, b.fraction));
  const markerX = 40 + pct * 440;

  return (
    <div className="space-y-2">
      <svg
        viewBox="0 0 520 96"
        className="w-full border border-[#262626] bg-[#0B0B0B]"
        aria-label="Bounding square bracket gauge"
      >
        {/* Main bracket rail */}
        <line x1={40} y1={46} x2={480} y2={46} stroke="#262626" strokeWidth={2} />
        <line x1={40} y1={32} x2={40} y2={60} stroke="#F5F5F5" strokeWidth={2} />
        <line x1={480} y1={32} x2={480} y2={60} stroke="#F5F5F5" strokeWidth={2} />

        {/* Tenth ticks */}
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((t) => {
          const tx = 40 + (t / 10) * 440;
          return (
            <line
              key={t}
              x1={tx}
              y1={41}
              x2={tx}
              y2={51}
              stroke={t === 5 ? '#888888' : '#262626'}
              strokeWidth={1}
            />
          );
        })}

        {/* Active span fill */}
        <line
          x1={40}
          y1={46}
          x2={markerX}
          y2={46}
          stroke="#FF5500"
          strokeWidth={3}
        />

        {/* Marker */}
        <rect
          x={markerX - 18}
          y={12}
          width={36}
          height={20}
          rx={2}
          fill="#FF5500"
        />
        <text
          x={markerX}
          y={26}
          textAnchor="middle"
          fill="#000000"
          fontSize="11"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {b.n}
        </text>
        <line
          x1={markerX}
          y1={32}
          x2={markerX}
          y2={56}
          stroke="#FF5500"
          strokeWidth={2}
        />

        {/* Endpoints */}
        <text
          x={40}
          y={78}
          textAnchor="middle"
          fill="#F5F5F5"
          fontSize="11"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {b.lowRoot}²={b.lowSq}
        </text>
        <text
          x={260}
          y={78}
          textAnchor="middle"
          fill="#FF5500"
          fontSize="11"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          Δ {b.offset}/{b.span} → ≈{b.linearEstimate.toFixed(2)} (EXACT{' '}
          {b.trueSqrt.toFixed(2)})
        </text>
        <text
          x={480}
          y={78}
          textAnchor="middle"
          fill="#F5F5F5"
          fontSize="11"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {b.highRoot}²={b.highSq}
        </text>
      </svg>
    </div>
  );
}

export function MentalRootsBriefing({ onStartDrill }: SkillBriefingProps) {
  const [selectedEnd, setSelectedEnd] = useState<number>(4);
  const spec =
    SQUARE_LAST_DIGIT_STRIP.find((s) => s.lastDigit === selectedEnd) ??
    SQUARE_LAST_DIGIT_STRIP[1];
  const sampleSq = spec.sampleRoot * spec.sampleRoot;
  const ex = explainExactSquare4(sampleSq);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          MENTAL ROOTS:{' '}
          <strong className="text-[#F5F5F5]">
            LINEAR BRACKET (√N ≈ a + Δ/(2a+1)) · LAST-DIGIT LOCK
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

      <div className="hw-well p-3">
        <LastDigitStrip
          selectedEnd={selectedEnd}
          onSelectEnd={setSelectedEnd}
        />
        <div className="mt-2 border-t border-[#262626] pt-2 font-mono text-xs tabular-nums text-[#F5F5F5]">
          CRACK EXAMPLE √{sampleSq}:{' '}
          <span className="text-[#FF5500]">{ex.hint}</span>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            01 · 1-DECIMAL √ ESTIMATE
          </div>
          <p className="text-[#F5F5F5]">
            Bracket N between <code className="text-[#FF5500]">a²</code> and{' '}
            <code className="text-[#FF5500]">(a+1)²</code>.
          </p>
          <p className="text-[#888888]">
            Fraction = (N − a²) ÷ (2a + 1). Example: √52 sits 3/15 past 7²=49 →{' '}
            <strong className="text-[#F5F5F5]">7.2</strong>.
          </p>
        </div>

        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            02 · 4-DIGIT CUBE LOCK (∛N)
          </div>
          <p className="text-[#F5F5F5]">
            Drop last 3 digits. Front &lt; 8 →{' '}
            <strong className="text-[#FF5500]">1_</strong>, ≥ 8 →{' '}
            <strong className="text-[#FF5500]">2_</strong>.
          </p>
          <p className="text-[#888888]">
            Units digit is unique: flip{' '}
            <strong className="text-[#F5F5F5]">2↔8</strong> and{' '}
            <strong className="text-[#F5F5F5]">3↔7</strong>; all other digits
            stay identical!
          </p>
        </div>
      </div>

      <BoundingBracketGauge n={52} />
    </div>
  );
}

export function MentalRootsSandbox({ onStartDrill }: SkillBriefingProps) {
  const [n, setN] = useState(52);
  const [selectedEnd, setSelectedEnd] = useState<number>(4);
  const [cubeRoot, setCubeRoot] = useState<number>(17);

  const spec =
    SQUARE_LAST_DIGIT_STRIP.find((s) => s.lastDigit === selectedEnd) ??
    SQUARE_LAST_DIGIT_STRIP[1];
  const sqVal = spec.sampleRoot * spec.sampleRoot;
  const sqExplain = explainExactSquare4(sqVal);
  const cubeVal = cubeRoot * cubeRoot * cubeRoot;
  const cubeExplain = explainExactCube4(cubeVal);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 900 });
        setN((v) => Math.min(250, v + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 780 });
        setN((v) => Math.max(10, v - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          BOUNDING-SQUARE SLIDER ·{' '}
          <strong className="text-[#F5F5F5]">←/→</strong> STEP N · CLICK DIGITS
          BELOW
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="hw-well space-y-2.5 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-[#888888]">
            BOUNDING BRACKET SLIDER · N ={' '}
            <strong className="text-base tabular-nums text-[#FF5500]">
              {n}
            </strong>
          </span>
          <div className="flex flex-wrap gap-1">
            {[27, 52, 78, 110, 150, 210].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setN(preset);
                }}
                className={
                  n === preset
                    ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                    : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                }
              >
                √{preset}
              </button>
            ))}
          </div>
        </div>

        <input
          type="range"
          min={10}
          max={250}
          step={1}
          value={n}
          onChange={(e) => {
            audioEngine.playClick({ frequency: 850 });
            setN(Number(e.target.value));
          }}
          className="w-full accent-[#FF5500]"
        />

        <BoundingBracketGauge n={n} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well space-y-2 p-3.5 font-mono text-xs">
          <LastDigitStrip
            selectedEnd={selectedEnd}
            onSelectEnd={setSelectedEnd}
          />
          <div className="border-t border-[#262626] pt-2 text-[11px] tabular-nums text-[#F5F5F5]">
            <div className="text-[#888888]">4-DIGIT SQUARE DECODER</div>
            <div className="mt-0.5 text-[#FF5500]">{sqExplain.hint}</div>
          </div>
        </div>

        <div className="hw-well space-y-2 p-3.5 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#888888]">
              4-DIGIT CUBE INSPECTOR (11³–21³)
            </span>
            <span className="font-bold tabular-nums text-[#FF5500]">
              ∛{cubeVal} = {cubeRoot}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {[11, 12, 13, 14, 15, 16, 17, 18, 19, 21].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  audioEngine.playClick({ frequency: 900 });
                  setCubeRoot(r);
                }}
                className={
                  cubeRoot === r
                    ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                    : 'hw-keycap-secondary px-2 py-1 text-[10px]'
                }
              >
                {r}³
              </button>
            ))}
          </div>
          <div className="border-t border-[#262626] pt-2 text-[11px] tabular-nums text-[#F5F5F5]">
            <div className="text-[#FF5500]">{cubeExplain.hint}</div>
            <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-[#888888]">
              {CUBE_LAST_DIGIT_MAP.filter((m) => m.pairNote !== 'SAME').map(
                (m) => (
                  <span
                    key={m.cubeEnd}
                    className="border border-[#262626] bg-[#141414] px-1.5 py-0.5"
                  >
                    {m.cubeEnd}→{m.rootEnd}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MentalRootsDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<MentalRootCase>(() =>
    nextDueItem
      ? randomMentalRootCase(nextDueItem.itemId)
      : MENTAL_ROOT_SEED_CASES[0]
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
    let next = randomMentalRootCase();
    if (nextDueRef.current && Math.random() < 0.45) {
      const candidate = randomMentalRootCase(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setProblem(next);
    setInput('');
    startRef.current = performance.now();
  }, []);

  const appendChar = useCallback(
    (ch: string) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      audioEngine.playClick({ frequency: 950 });
      setInput((prev) => {
        if (ch === '.' && (prev.includes('.') || problem.kind !== 'estimate')) {
          return prev;
        }
        if (prev.length >= 6) return prev;
        if (ch === '.' && prev === '') return '0.';
        return prev + ch;
      });
    },
    [isPaused, problem.kind]
  );

  const submitAnswer = useCallback(() => {
    if (isPaused || !input || input === '.' || input.endsWith('.')) return;
    const actualNum = Number(input);
    const correct =
      Number.isFinite(actualNum) &&
      Math.abs(actualNum - problem.answer) < 0.001;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: problem.itemId,
      prompt: problem.prompt,
      expected: problem.answerStr,
      actual: input,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${problem.prompt} = ${problem.answerStr} (${problem.hint})`
        : `[MISS] ${problem.prompt} = ${problem.answerStr} · ${problem.hint}`,
    });
    pickNext(problem.itemId);
  }, [input, isPaused, onRecordResult, pickNext, problem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        appendChar(e.key);
      } else if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendChar, isPaused, submitAnswer]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          {problem.kind === 'estimate'
            ? 'ESTIMATE SQUARE ROOT TO 1 DECIMAL PLACE'
            : problem.kind === 'exactSquare'
              ? 'EXACT 4-DIGIT PERFECT SQUARE ROOT'
              : 'EXACT 4-DIGIT PERFECT CUBE ROOT'}
        </div>
        <div className="mt-2 flex items-center justify-center gap-2 font-mono text-4xl font-bold tabular-nums text-[#F5F5F5]">
          <span>
            {problem.prompt} {problem.kind === 'estimate' ? '≈' : '='}{' '}
            <span className="text-[#FF5500]">{input || '___'}</span>
          </span>
          {input && (
            <button
              type="button"
              onClick={() => setInput((p) => p.slice(0, -1))}
              className="hw-keycap-secondary px-2 py-1 text-xs"
              aria-label="Backspace"
            >
              ⌫
            </button>
          )}
        </div>
      </div>

      <RootNumpad
        allowDecimal={problem.kind === 'estimate'}
        onChar={appendChar}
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
