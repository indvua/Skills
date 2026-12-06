import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  ALL_SPEED_MATH_PROBLEMS,
  problemFromSpeedMathItemId,
  type SpeedMathProblem,
} from './speedMathData';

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

export function SpeedMathBriefing({ onStartDrill }: SkillBriefingProps) {
  const [problem, setProblem] = useState<SpeedMathProblem>(
    ALL_SPEED_MATH_PROBLEMS[2] // 35^2
  );
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const appendDigit = useCallback((d: string) => {
    audioEngine.playClick({ frequency: 950 });
    setInput((prev) => (prev.length >= 6 ? prev : prev + d));
  }, []);

  const checkAnswer = useCallback(() => {
    if (!input) return;
    const val = Number(input);
    if (val === problem.answer) {
      audioEngine.playFeedback('success');
      setStatus(`[OK] ${problem.prompt} = ${problem.answer}`);
      const next =
        ALL_SPEED_MATH_PROBLEMS[
          Math.floor(Math.random() * ALL_SPEED_MATH_PROBLEMS.length)
        ];
      setProblem(next);
      setInput('');
    } else {
      audioEngine.playFeedback('error');
      setStatus(`[TRY AGAIN] HINT: ${problem.hint}`);
    }
  }, [input, problem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        checkAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, checkAnswer]);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          SQ-5: <strong className="text-[#F5F5F5]">N×(N+1) | 25</strong> · PCT:{' '}
          <strong className="text-[#F5F5F5]">10% + 5% SPLITS</strong>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setProblem(
                ALL_SPEED_MATH_PROBLEMS[
                  Math.floor(Math.random() * ALL_SPEED_MATH_PROBLEMS.length)
                ]
              );
              setInput('');
              setStatus(null);
            }}
            className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
          >
            [ NEXT ]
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

      <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
        <div className="hw-well space-y-3 p-4">
          <div className="font-mono text-[10px] uppercase text-[#888888]">
            {problem.kind === 'square5' ? 'SQUARE ENDING IN 5' : 'PERCENT SPLIT'}
          </div>
          <div className="font-mono text-3xl font-bold tabular-nums text-[#F5F5F5]">
            {problem.prompt} ={' '}
            <span className="text-[#FF5500]">{input || '___'}</span>
          </div>
          <div className="border-t border-[#262626] pt-2 font-mono text-xs text-[#888888]">
            RULE: {problem.hint}
          </div>
          {status && (
            <div className="font-mono text-xs text-[#FF5500]">{status}</div>
          )}
        </div>

        <TactileNumpad
          onDigit={appendDigit}
          onClear={() => {
            setInput('');
            setStatus(null);
          }}
          onEnter={checkAnswer}
        />
      </div>
    </div>
  );
}

export function SpeedMathDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<SpeedMathProblem>(() =>
    nextDueItem
      ? problemFromSpeedMathItemId(nextDueItem.itemId)
      : ALL_SPEED_MATH_PROBLEMS[0]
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
      ALL_SPEED_MATH_PROBLEMS[
        Math.floor(Math.random() * ALL_SPEED_MATH_PROBLEMS.length)
      ];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = problemFromSpeedMathItemId(nextDueRef.current.itemId);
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
        ? `[HIT] ${problem.prompt} = ${problem.answer}`
        : `[MISS] ${problem.prompt} = ${problem.answer} (${problem.hint})`,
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
      <div className="hw-well px-8 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          COMPUTE RESULT
        </div>
        <div className="mt-1 font-mono text-4xl font-bold tabular-nums text-[#F5F5F5]">
          {problem.prompt} ={' '}
          <span className="text-[#FF5500]">{input || '___'}</span>
        </div>
      </div>

      <TactileNumpad
        onDigit={appendDigit}
        onClear={() => setInput('')}
        onEnter={submitAnswer}
      />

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
