import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  CROSS_MULTIPLY_SEED_CASES,
  analyzeCrossMultiply,
  randomCrossMultiplyCase,
  type CrossMultiplyCase,
} from './crossMultiplyData';

type WireStep = 1 | 2 | 3 | 'all';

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

function CrossWireDiagram({
  a,
  b,
  step,
  hideAnswer = false,
}: {
  a: number;
  b: number;
  step: WireStep;
  hideAnswer?: boolean;
}) {
  const data = useMemo(() => analyzeCrossMultiply(a, b), [a, b]);
  const s1Active = step === 1 || step === 'all';
  const s2Active = step === 2 || step === 'all';
  const s3Active = step === 3 || step === 'all';

  const showUnits = !hideAnswer && (step === 1 || step === 2 || step === 3 || step === 'all');
  const showTens = !hideAnswer && (step === 2 || step === 3 || step === 'all');
  const showLeading = !hideAnswer && (step === 3 || step === 'all');

  return (
    <div className="space-y-2.5">
      <svg
        viewBox="0 0 320 200"
        className="w-full border border-[#262626] bg-[#0B0B0B]"
        aria-label="3-step cross-multiplication wire diagram"
      >
        {/* Top operand boxes */}
        <rect
          x={96}
          y={16}
          width={48}
          height={42}
          rx={2}
          fill="#141414"
          stroke={s2Active || s3Active ? '#FF5500' : '#262626'}
          strokeWidth={1.5}
        />
        <text
          x={120}
          y={44}
          textAnchor="middle"
          fill="#F5F5F5"
          fontSize="22"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {data.t1}
        </text>

        <rect
          x={176}
          y={16}
          width={48}
          height={42}
          rx={2}
          fill="#141414"
          stroke={s1Active || s2Active ? '#FF5500' : '#262626'}
          strokeWidth={1.5}
        />
        <text
          x={200}
          y={44}
          textAnchor="middle"
          fill="#F5F5F5"
          fontSize="22"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {data.u1}
        </text>

        {/* Bottom operand boxes */}
        <rect
          x={96}
          y={104}
          width={48}
          height={42}
          rx={2}
          fill="#141414"
          stroke={s2Active || s3Active ? '#FF5500' : '#262626'}
          strokeWidth={1.5}
        />
        <text
          x={120}
          y={132}
          textAnchor="middle"
          fill="#F5F5F5"
          fontSize="22"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {data.t2}
        </text>

        <rect
          x={176}
          y={104}
          width={48}
          height={42}
          rx={2}
          fill="#141414"
          stroke={s1Active || s2Active ? '#FF5500' : '#262626'}
          strokeWidth={1.5}
        />
        <text
          x={200}
          y={132}
          textAnchor="middle"
          fill="#F5F5F5"
          fontSize="22"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {data.u2}
        </text>

        {/* Multiplication sign */}
        <text
          x={64}
          y={132}
          textAnchor="middle"
          fill="#888888"
          fontSize="18"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          ×
        </text>

        {/* Step 3: Left vertical wire (Tens x Tens) */}
        <line
          x1={120}
          y1={58}
          x2={120}
          y2={104}
          stroke={s3Active ? '#FF5500' : '#262626'}
          strokeWidth={s3Active ? 2.5 : 1.5}
        />

        {/* Step 2: Cross wires */}
        <line
          x1={126}
          y1={58}
          x2={194}
          y2={104}
          stroke={s2Active ? '#FF5500' : '#262626'}
          strokeWidth={s2Active ? 2.5 : 1.5}
        />
        <line
          x1={194}
          y1={58}
          x2={126}
          y2={104}
          stroke={s2Active ? '#FF5500' : '#262626'}
          strokeWidth={s2Active ? 2.5 : 1.5}
        />

        {/* Step 1: Right vertical wire (Units x Units) */}
        <line
          x1={200}
          y1={58}
          x2={200}
          y2={104}
          stroke={s1Active ? '#FF5500' : '#262626'}
          strokeWidth={s1Active ? 2.5 : 1.5}
        />

        {/* Step labels */}
        <text
          x={24}
          y={38}
          fill={s3Active ? '#FF5500' : '#888888'}
          fontSize="9"
          fontFamily="ui-monospace, monospace"
        >
          [3] T×T
        </text>
        <text
          x={24}
          y={84}
          fill={s2Active ? '#FF5500' : '#888888'}
          fontSize="9"
          fontFamily="ui-monospace, monospace"
        >
          [2] CROSS
        </text>
        <text
          x={246}
          y={84}
          fill={s1Active ? '#FF5500' : '#888888'}
          fontSize="9"
          fontFamily="ui-monospace, monospace"
        >
          [1] U×U
        </text>

        {/* Bottom result register */}
        <line x1={64} y1={154} x2={244} y2={154} stroke="#262626" strokeWidth={1.5} />

        {/* Result Slots: Leading (T×T), Tens (Cross), Units (U×U) */}
        <rect
          x={74}
          y={162}
          width={68}
          height={28}
          rx={2}
          fill="#141414"
          stroke={s3Active ? '#FF5500' : '#262626'}
          strokeWidth={1}
        />
        <text
          x={108}
          y={181}
          textAnchor="middle"
          fill={showLeading ? '#FF5500' : '#888888'}
          fontSize="16"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {showLeading ? data.tensRaw : '??'}
        </text>

        <rect
          x={146}
          y={162}
          width={38}
          height={28}
          rx={2}
          fill="#141414"
          stroke={s2Active ? '#FF5500' : '#262626'}
          strokeWidth={1}
        />
        <text
          x={165}
          y={181}
          textAnchor="middle"
          fill={showTens ? '#F5F5F5' : '#888888'}
          fontSize="16"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {showTens ? data.tensDigit : '?'}
        </text>

        <rect
          x={188}
          y={162}
          width={38}
          height={28}
          rx={2}
          fill="#141414"
          stroke={s1Active ? '#FF5500' : '#262626'}
          strokeWidth={1}
        />
        <text
          x={207}
          y={181}
          textAnchor="middle"
          fill={showUnits ? '#F5F5F5' : '#888888'}
          fontSize="16"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
        >
          {showUnits ? data.unitsDigit : '?'}
        </text>

        {/* Carry badges */}
        {!hideAnswer && data.carry1 > 0 && (
          <text
            x={165}
            y={150}
            textAnchor="middle"
            fill="#FF5500"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
          >
            +{data.carry1}
          </text>
        )}
        {!hideAnswer && data.carry2 > 0 && (
          <text
            x={108}
            y={150}
            textAnchor="middle"
            fill="#FF5500"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
          >
            +{data.carry2}
          </text>
        )}
      </svg>

      {!hideAnswer && (
        <div className="grid gap-1.5 font-mono text-[11px] sm:grid-cols-3">
          <div
            className={`border px-2.5 py-1.5 tabular-nums ${
              s1Active
                ? 'border-[#FF5500] bg-[#1A120E] text-[#F5F5F5]'
                : 'border-[#262626] bg-[#0B0B0B] text-[#888888]'
            }`}
          >
            <div className="text-[9px] text-[#FF5500]">1 · UNITS × UNITS</div>
            <div>
              {data.u1}×{data.u2} = {data.unitsRaw} →{' '}
              <strong>{data.unitsDigit}</strong> (C{data.carry1})
            </div>
          </div>
          <div
            className={`border px-2.5 py-1.5 tabular-nums ${
              s2Active
                ? 'border-[#FF5500] bg-[#1A120E] text-[#F5F5F5]'
                : 'border-[#262626] bg-[#0B0B0B] text-[#888888]'
            }`}
          >
            <div className="text-[9px] text-[#FF5500]">2 · CROSS-SUM</div>
            <div>
              {data.cross1}+{data.cross2}
              {data.carry1 ? `+${data.carry1}` : ''} = {data.crossRaw} →{' '}
              <strong>{data.tensDigit}</strong> (C{data.carry2})
            </div>
          </div>
          <div
            className={`border px-2.5 py-1.5 tabular-nums ${
              s3Active
                ? 'border-[#FF5500] bg-[#1A120E] text-[#F5F5F5]'
                : 'border-[#262626] bg-[#0B0B0B] text-[#888888]'
            }`}
          >
            <div className="text-[9px] text-[#FF5500]">3 · TENS × TENS</div>
            <div>
              {data.t1}×{data.t2}
              {data.carry2 ? `+${data.carry2}` : ''} ={' '}
              <strong>{data.tensRaw}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CrossMultiplyBriefing({ onStartDrill }: SkillBriefingProps) {
  const [step, setStep] = useState<WireStep>('all');
  const [exIdx, setExIdx] = useState(0);
  const example = CROSS_MULTIPLY_SEED_CASES[exIdx];

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          3-STEP CROSS:{' '}
          <strong className="text-[#F5F5F5]">
            [1] U×U → [2] CROSS-SUM + CARRY → [3] T×T + CARRY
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

      <div className="grid gap-3 md:grid-cols-[1.15fr_1fr]">
        <div className="hw-well space-y-2.5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono text-[10px]">
            <span className="uppercase tracking-widest text-[#888888]">
              WIRE DIAGRAM · {example.a} × {example.b} = {example.answer}
            </span>
            <div className="flex flex-wrap gap-1">
              {([1, 2, 3, 'all'] as WireStep[]).map((s) => (
                <button
                  key={String(s)}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick({ frequency: 900 });
                    setStep(s);
                  }}
                  className={
                    step === s
                      ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                      : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                  }
                >
                  {s === 'all' ? 'ALL' : `S${s}`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setExIdx((i) => (i + 1) % CROSS_MULTIPLY_SEED_CASES.length);
                }}
                className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
              >
                NEXT
              </button>
            </div>
          </div>

          <CrossWireDiagram a={example.a} b={example.b} step={step} />
        </div>

        <div className="hw-well flex flex-col justify-between space-y-2.5 p-4 font-mono text-xs">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
              MENTAL EXECUTION FLOW
            </div>
            <p className="text-[#F5F5F5]">
              <strong className="text-[#FF5500]">STEP 1 (U×U):</strong> Multiply
              the units digits. Say the last digit, hold the carry in mind.
            </p>
            <p className="text-[#F5F5F5]">
              <strong className="text-[#FF5500]">STEP 2 (CROSS):</strong>{' '}
              Multiply the outer pair + inner pair, add carry from Step 1. Keep
              last digit, hold new carry.
            </p>
            <p className="text-[#F5F5F5]">
              <strong className="text-[#FF5500]">STEP 3 (T×T):</strong> Multiply
              the tens digits + carry from Step 2 to finish the front digits.
            </p>
          </div>

          <div className="border-t border-[#262626] pt-2 text-[11px] text-[#888888]">
            TIP: Say the running answer backwards as you build it, or lock the
            units digit visually while computing the cross-sum.
          </div>
        </div>
      </div>
    </div>
  );
}

export function CrossMultiplySandbox({ onStartDrill }: SkillBriefingProps) {
  const [a, setA] = useState(47);
  const [b, setB] = useState(63);
  const [step, setStep] = useState<WireStep>('all');
  const [quizMode, setQuizMode] = useState(false);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const product = a * b;

  const appendDigit = useCallback((d: string) => {
    audioEngine.playClick({ frequency: 950 });
    setInput((prev) => (prev.length >= 5 ? prev : prev + d));
  }, []);

  const checkAttempt = useCallback(() => {
    if (!input) return;
    if (Number(input) === product) {
      audioEngine.playFeedback('success');
      setStatus(`[OK] ${a} × ${b} = ${product}`);
      setInput('');
    } else {
      audioEngine.playFeedback('error');
      const bdn = analyzeCrossMultiply(a, b);
      setStatus(`[MISS] TRY ${bdn.compactHint}`);
    }
  }, [a, b, input, product]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        checkAttempt();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStep((prev) =>
          prev === 1 ? 2 : prev === 2 ? 3 : prev === 3 ? 'all' : 1
        );
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStep((prev) =>
          prev === 'all' ? 3 : prev === 3 ? 2 : prev === 2 ? 1 : 'all'
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, checkAttempt]);

  const bump = (setter: React.Dispatch<React.SetStateAction<number>>, d: number) => {
    audioEngine.playClick({ frequency: 850 });
    setter((v) => Math.max(10, Math.min(99, v + d)));
    setStatus(null);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          <strong className="text-[#F5F5F5]">←/→</strong> CYCLE WIRE STEP ·{' '}
          <strong className="text-[#F5F5F5]">0–9 + ENT</strong> TEST PRODUCT
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setQuizMode((q) => !q);
            }}
            className={
              quizMode
                ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                : 'hw-keycap-secondary px-2 py-1 text-[10px]'
            }
          >
            {quizMode ? 'ANSWERS HIDDEN' : 'HIDE ANSWER'}
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              const next = randomCrossMultiplyCase();
              setA(next.a);
              setB(next.b);
              setInput('');
              setStatus(null);
            }}
            className="hw-keycap-secondary px-2 py-1 text-[10px]"
          >
            RANDOM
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

      <div className="grid items-start gap-3 md:grid-cols-[1.2fr_1fr]">
        <div className="hw-well space-y-3 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[#888888]">A={a}</span>
              {[-10, -1, 1, 10].map((d) => (
                <button
                  key={`a${d}`}
                  type="button"
                  onClick={() => bump(setA, d)}
                  className="hw-keycap-secondary px-1.5 py-0.5 text-[10px]"
                >
                  {d > 0 ? `+${d}` : d}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#888888]">B={b}</span>
              {[-10, -1, 1, 10].map((d) => (
                <button
                  key={`b${d}`}
                  type="button"
                  onClick={() => bump(setB, d)}
                  className="hw-keycap-secondary px-1.5 py-0.5 text-[10px]"
                >
                  {d > 0 ? `+${d}` : d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([1, 2, 3, 'all'] as WireStep[]).map((s) => (
              <button
                key={String(s)}
                type="button"
                onClick={() => {
                  audioEngine.playClick({ frequency: 900 });
                  setStep(s);
                }}
                className={
                  step === s
                    ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                    : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                }
              >
                {s === 1
                  ? '1 · U×U'
                  : s === 2
                    ? '2 · CROSS'
                    : s === 3
                      ? '3 · T×T'
                      : 'ALL WIRES'}
              </button>
            ))}
          </div>

          <CrossWireDiagram a={a} b={b} step={step} hideAnswer={quizMode} />
        </div>

        <div className="hw-well flex flex-col items-center space-y-3 p-4">
          <div className="w-full text-center font-mono">
            <div className="text-[10px] uppercase tracking-widest text-[#888888]">
              TEST YOUR MENTAL PRODUCT
            </div>
            <div className="mt-1 flex items-center justify-center gap-2 text-2xl font-bold tabular-nums text-[#F5F5F5]">
              <span>
                {a} × {b} ={' '}
                <span className="text-[#FF5500]">{input || '____'}</span>
              </span>
              {input && (
                <button
                  type="button"
                  onClick={() => setInput((p) => p.slice(0, -1))}
                  className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
                  aria-label="Backspace"
                >
                  ⌫
                </button>
              )}
            </div>
          </div>

          <TactileNumpad
            onDigit={appendDigit}
            onClear={() => {
              setInput('');
              setStatus(null);
            }}
            onEnter={checkAttempt}
          />

          {status && (
            <div className="w-full border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-center font-mono text-[11px] text-[#FF5500]">
              {status}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CrossMultiplyDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<CrossMultiplyCase>(() =>
    nextDueItem
      ? randomCrossMultiplyCase(nextDueItem.itemId)
      : CROSS_MULTIPLY_SEED_CASES[0]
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
    let next = randomCrossMultiplyCase();
    if (nextDueRef.current && Math.random() < 0.45) {
      const candidate = randomCrossMultiplyCase(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setProblem(next);
    setInput('');
    startRef.current = performance.now();
  }, []);

  const appendDigit = useCallback(
    (d: string) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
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
      prompt: `${problem.a} × ${problem.b}`,
      expected: String(problem.answer),
      actual: input,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${problem.a} × ${problem.b} = ${problem.answer}`
        : `[MISS] ${problem.a} × ${problem.b} = ${problem.answer} (${problem.hint})`,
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
          3-STEP CROSS-MULTIPLY · COMPUTE 2-DIGIT PRODUCT
        </div>
        <div className="mt-2 flex items-center justify-center gap-2 font-mono text-4xl font-bold tabular-nums text-[#F5F5F5]">
          <span>
            {problem.a} × {problem.b} ={' '}
            <span className="text-[#FF5500]">{input || '____'}</span>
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
