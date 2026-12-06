import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  CHMOD_SCENARIOS,
  chmodFromItemId,
  matrixToOctal,
  matrixToSymbolic,
  octalToMatrix,
  type ChmodScenario,
  type PermMatrix,
} from './chmodData';

const ROLE_LABELS = ['OWNER', 'GROUP', 'PUBLIC'] as const;
const BIT_LABELS = ['R (4)', 'W (2)', 'X (1)'] as const;

export function ChmodBriefing({ onStartDrill }: SkillBriefingProps) {
  const [selectedOctal, setSelectedOctal] = useState('755');
  const scenario =
    CHMOD_SCENARIOS.find((s) => s.octal === selectedOctal) ?? CHMOD_SCENARIOS[0];
  const matrix = octalToMatrix(scenario.octal);

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['755', '644', '600', '700', '400'].map((oct) => (
            <button
              key={oct}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSelectedOctal(oct);
              }}
              className={
                oct === selectedOctal
                  ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
              }
            >
              {oct}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="hw-well space-y-2 p-3">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>OCTAL WEIGHTS: R=4 · W=2 · X=1</span>
          <span className="text-[#FF5500]">{matrixToSymbolic(matrix)}</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
          <div className="text-left text-[#888888] py-1">SCOPE</div>
          {BIT_LABELS.map((b) => (
            <div key={b} className="text-[#888888] py-1">
              {b}
            </div>
          ))}
          {ROLE_LABELS.map((role, rIdx) => (
            <div key={role} className="contents">
              <div className="flex items-center text-[11px] font-bold text-[#F5F5F5]">
                {role}
              </div>
              {matrix[rIdx].map((active, cIdx) => (
                <div
                  key={cIdx}
                  className={`border py-1.5 font-bold rounded-[2px] ${
                    active
                      ? 'border-[#FF5500] bg-[#FF5500] text-black'
                      : 'border-[#262626] bg-[#141414] text-[#888888]'
                  }`}
                >
                  {active ? '1' : '0'}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="hw-well p-3 text-xs">
        <div className="text-[10px] text-[#888888]">USE CASE // chmod {scenario.octal}</div>
        <div className="mt-1 text-[#F5F5F5]">{scenario.scenario}</div>
        <div className="mt-1 text-[11px] text-[#FF5500]">{scenario.note}</div>
      </div>
    </div>
  );
}

export function ChmodSandbox({ onStartDrill }: SkillBriefingProps) {
  const [matrix, setMatrix] = useState<PermMatrix>(() => octalToMatrix('755'));

  const octal = matrixToOctal(matrix);
  const symbolic = matrixToSymbolic(matrix);
  const worldWritable = matrix[2][1];

  const toggleBit = useCallback((row: number, col: number) => {
    audioEngine.playClick({ frequency: 1150 });
    setMatrix((prev) => {
      const next = prev.map((r) => [...r]) as PermMatrix;
      next[row][col] = !next[row][col];
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        toggleBit(Math.floor(idx / 3), idx % 3);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleBit]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['755', '644', '600', '700', '400'].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setMatrix(octalToMatrix(preset));
              }}
              className={
                octal === preset
                  ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
              }
            >
              {preset}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="hw-well space-y-2.5 p-3">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>3x3 PERMISSION MATRIX (KEYS 1–9)</span>
          <span>CLICK OR TAP TO TOGGLE</span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-center">
          <div />
          {BIT_LABELS.map((b) => (
            <div key={b} className="text-[10px] text-[#888888]">
              {b}
            </div>
          ))}
          {ROLE_LABELS.map((role, rIdx) => (
            <div key={role} className="contents">
              <div className="flex items-center justify-between pr-2 text-xs font-bold text-[#F5F5F5]">
                <span>{role}</span>
                <span className="text-[#FF5500] tabular-nums">{octal[rIdx]}</span>
              </div>
              {matrix[rIdx].map((active, cIdx) => {
                const keyNum = rIdx * 3 + cIdx + 1;
                const bitChar = ['R', 'W', 'X'][cIdx];
                return (
                  <button
                    key={cIdx}
                    type="button"
                    onClick={() => toggleBit(rIdx, cIdx)}
                    className={`py-2 text-xs font-bold ${
                      active ? 'hw-keycap-primary' : 'hw-keycap-secondary'
                    }`}
                  >
                    {bitChar} <span className="opacity-60">[{keyNum}]</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 tabular-nums">
        <div className="hw-well p-3">
          <div className="text-[10px] text-[#888888]">COMMAND</div>
          <div className="mt-1 text-base font-bold text-[#FF5500]">
            chmod {octal} file
          </div>
        </div>
        <div className="hw-well p-3">
          <div className="text-[10px] text-[#888888]">SYMBOLIC</div>
          <div className="mt-1 text-base font-bold text-[#F5F5F5]">
            {symbolic}
          </div>
        </div>
      </div>

      {worldWritable && (
        <div className="border border-[#FF5500] bg-[#1A120E] px-3 py-2 text-[11px] text-[#FF5500] rounded-[2px]">
          [WARN] PUBLIC WRITE BIT (o+w) ENABLED — ANY LOCAL USER CAN MODIFY THIS FILE.
        </div>
      )}
    </div>
  );
}

export function ChmodDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [scenario, setScenario] = useState<ChmodScenario>(() =>
    nextDueItem ? chmodFromItemId(nextDueItem.itemId) : CHMOD_SCENARIOS[0]
  );
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((currentId: string) => {
    const pool = CHMOD_SCENARIOS.filter((s) => s.itemId !== currentId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? CHMOD_SCENARIOS[0];
    if (nextDueRef.current && Math.random() < 0.6) {
      const due = chmodFromItemId(nextDueRef.current.itemId);
      if (due.itemId !== currentId) next = due;
    }
    setScenario(next);
    setInput('');
    startRef.current = performance.now();
  }, []);

  const submitAnswer = useCallback(() => {
    if (isPaused || input.length !== 3) return;
    const correct = input === scenario.octal;
    const elapsed = Math.round(performance.now() - startRef.current);

    audioEngine.playFeedback(correct ? 'success' : 'error');
    onRecordResult({
      itemId: scenario.itemId,
      prompt: scenario.label,
      expected: scenario.octal,
      actual: input,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] chmod ${scenario.octal} (${scenario.note})`
        : `[MISS] EXPECTED ${scenario.octal} — ${scenario.note}`,
    });
    pickNext(scenario.itemId);
  }, [input, isPaused, onRecordResult, pickNext, scenario]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '0' && e.key <= '7') {
        audioEngine.playClick({ frequency: 980 });
        setInput((prev) => (prev.length >= 3 ? prev : prev + e.key));
      } else if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, submitAnswer]);

  const octalDigits = ['7', '6', '5', '4', '3', '2', '1', '0'];

  return (
    <div className="flex flex-col items-center space-y-4 font-mono">
      <div className="hw-well w-full space-y-2 p-4 text-center">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          ENTER 3-DIGIT OCTAL PERMISSION (0–7)
        </div>
        <div className="text-xs text-[#F5F5F5]">{scenario.scenario}</div>
        <div className="pt-1 text-3xl font-bold tabular-nums text-[#F5F5F5]">
          chmod{' '}
          <span className="text-[#FF5500]">{input.padEnd(3, '_')}</span>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[280px] grid-cols-4 gap-1.5">
        {octalDigits.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              audioEngine.playClick({ frequency: 980 });
              setInput((prev) => (prev.length >= 3 ? prev : prev + d));
            }}
            className="hw-keycap-secondary py-2 text-sm font-bold"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setInput('')}
          className="hw-keycap-secondary col-span-2 py-2 text-xs text-[#888888]"
        >
          CLR
        </button>
        <button
          type="button"
          onClick={submitAnswer}
          disabled={input.length !== 3}
          className="hw-keycap-primary col-span-2 py-2 text-xs disabled:opacity-40"
        >
          ENT
        </button>
      </div>

      {feedback && (
        <div
          className={`w-full border px-3 py-2 text-center text-xs rounded-[2px] ${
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
