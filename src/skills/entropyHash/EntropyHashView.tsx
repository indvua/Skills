import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  computeEntropy,
  detectFormat,
  ENTROPY_DRILLS,
  entropyFromItemId,
  FORMAT_SPECS,
  type EntropyDrillItem,
} from './entropyHashData';

export function EntropyHashBriefing({ onStartDrill }: SkillBriefingProps) {
  const [selectedFmt, setSelectedFmt] = useState(FORMAT_SPECS[0].format);
  const spec =
    FORMAT_SPECS.find((f) => f.format === selectedFmt) ?? FORMAT_SPECS[0];

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {FORMAT_SPECS.map((f) => (
            <button
              key={f.format}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSelectedFmt(f.format);
              }}
              className={
                f.format === spec.format
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {f.format}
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
          <span>FORMAT // {spec.format}</span>
          <span className="text-[#FF5500]">{spec.lengthRule}</span>
        </div>
        <div className="text-xs text-[#F5F5F5]">{spec.signature}</div>
        <div className="break-all border border-[#262626] bg-[#141414] p-2 text-[11px] text-[#FF5500] rounded-[2px]">
          {spec.sample}
        </div>
        <div className="text-[11px] text-[#888888]">{spec.notes}</div>
      </div>

      <div className="hw-well p-3 text-xs">
        <div className="text-[10px] text-[#888888]">ENTROPY FORMULA</div>
        <div className="mt-1 font-bold text-[#F5F5F5]">
          H = log2(R^L) = L × log2(R) BITS
        </div>
        <div className="mt-1 text-[11px] text-[#888888]">
          R = charset size (10 digits, 26 lower, 62 alnum, 95 ASCII) · L = length
        </div>
      </div>
    </div>
  );
}

export function EntropyHashSandbox({ onStartDrill }: SkillBriefingProps) {
  const [password, setPassword] = useState('Ops#2026!Node');
  const [hashInput, setHashInput] = useState(FORMAT_SPECS[2].sample);

  const entropy = useMemo(() => computeEntropy(password), [password]);
  const detected = useMemo(() => detectFormat(hashInput), [hashInput]);
  const filledSegments = Math.min(
    12,
    Math.max(1, Math.round((entropy.bits / 100) * 12))
  );

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-[#888888]">
          LIVE ENTROPY METER &amp; FORMAT RECOGNIZER
        </span>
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
          <span>PASSWORD ENTROPY: H = L × log2(R)</span>
          <span className="text-[#FF5500] font-bold">{entropy.tier}</span>
        </div>

        <input
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          spellCheck={false}
          aria-label="Test password"
          className="w-full border border-[#262626] bg-[#141414] px-2.5 py-1.5 font-mono text-xs text-[#F5F5F5] outline-none focus:border-[#FF5500] rounded-[2px]"
        />

        {/* Segmented LED-style hardware bar (flat, no glow) */}
        <div className="grid grid-cols-12 gap-1">
          {Array.from({ length: 12 }, (_, idx) => (
            <div
              key={idx}
              className={`h-2.5 rounded-[2px] border ${
                password.length > 0 && idx < filledSegments
                  ? 'border-[#FF5500] bg-[#FF5500]'
                  : 'border-[#262626] bg-[#141414]'
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-4 gap-2 text-[11px] tabular-nums">
          <div>
            <span className="text-[#888888]">R:</span>{' '}
            <strong className="text-[#F5F5F5]">{entropy.charsetSize}</strong>
          </div>
          <div>
            <span className="text-[#888888]">L:</span>{' '}
            <strong className="text-[#F5F5F5]">{entropy.length}</strong>
          </div>
          <div>
            <span className="text-[#888888]">BITS:</span>{' '}
            <strong className="text-[#FF5500]">{entropy.bits}</strong>
          </div>
          <div className="text-right">
            <span className="text-[#888888]">CRACK:</span>{' '}
            <strong className="text-[#F5F5F5]">{entropy.crackTime}</strong>
          </div>
        </div>
      </div>

      <div className="hw-well space-y-2 p-3">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
          <span className="text-[#888888]">FORMAT RECOGNIZER</span>
          <div className="flex flex-wrap gap-1">
            {FORMAT_SPECS.map((f) => (
              <button
                key={f.format}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setHashInput(f.sample);
                }}
                className="hw-keycap-secondary px-1.5 py-0.5 text-[9px]"
              >
                {f.format}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={hashInput}
          onChange={(e) => setHashInput(e.target.value)}
          spellCheck={false}
          aria-label="Hash or token input"
          className="w-full border border-[#262626] bg-[#141414] px-2.5 py-1.5 font-mono text-[11px] text-[#F5F5F5] outline-none focus:border-[#FF5500] rounded-[2px]"
        />

        <div className="flex items-center justify-between border border-[#262626] bg-[#141414] px-2.5 py-2 text-xs rounded-[2px]">
          <span className="font-bold text-[#FF5500]">{detected.format}</span>
          <span className="text-[11px] text-[#888888]">{detected.reason}</span>
        </div>
      </div>
    </div>
  );
}

export function EntropyHashDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [item, setItem] = useState<EntropyDrillItem>(() =>
    nextDueItem ? entropyFromItemId(nextDueItem.itemId) : ENTROPY_DRILLS[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((currentId: string) => {
    const pool = ENTROPY_DRILLS.filter((d) => d.itemId !== currentId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? ENTROPY_DRILLS[0];
    if (nextDueRef.current && Math.random() < 0.6) {
      const due = entropyFromItemId(nextDueRef.current.itemId);
      if (due.itemId !== currentId) next = due;
    }
    setItem(next);
    startRef.current = performance.now();
  }, []);

  const submitAnswer = useCallback(
    (selected: string) => {
      if (isPaused) return;
      const correct = selected === item.expected;
      const elapsed = Math.round(performance.now() - startRef.current);

      audioEngine.playFeedback(correct ? 'success' : 'error');
      onRecordResult({
        itemId: item.itemId,
        prompt: item.label,
        expected: item.expected,
        actual: selected,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${item.expected} — ${item.explanation}`
          : `[MISS] EXPECTED ${item.expected} — ${item.explanation}`,
      });
      pickNext(item.itemId);
    },
    [isPaused, item, onRecordResult, pickNext]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const idx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      if (idx !== -1 && item.options[idx]) {
        e.preventDefault();
        submitAnswer(item.options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, item.options, submitAnswer]);

  return (
    <div className="flex flex-col items-center space-y-4 font-mono">
      <div className="hw-well w-full space-y-2 p-4">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          {item.prompt}
        </div>
        <div className="break-all border border-[#262626] bg-[#141414] p-2.5 text-xs text-[#FF5500] rounded-[2px]">
          {item.artifact}
        </div>
      </div>

      <div className="grid w-full grid-cols-5 gap-1.5">
        {item.options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => submitAnswer(opt)}
            className="hw-keycap-secondary flex flex-col items-center gap-0.5 px-1.5 py-2.5 text-[11px] normal-case"
          >
            <span className="text-[9px] text-[#888888]">[{idx + 1}]</span>
            <span className="font-bold text-[#F5F5F5]">{opt}</span>
          </button>
        ))}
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
