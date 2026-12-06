import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import { CIDR_SPECS, cidrFromItemId, type CidrSpec } from './subnetData';

function CidrBitBar({ prefix }: { prefix: number }) {
  const hostBits = 32 - prefix;
  const netLastOctetBits = 8 - hostBits;

  return (
    <div className="hw-well space-y-2 p-3 font-mono">
      <div className="flex items-center justify-between text-[10px] text-[#888888]">
        <span>32-BIT MASK ALLOCATION</span>
        <span>
          <strong className="text-[#F5F5F5]">{prefix} NET</strong> /{' '}
          <strong className="text-[#FF5500]">{hostBits} HOST</strong>
        </span>
      </div>

      {/* 3 octets (24 net bits) + 8 interactive last-octet bits */}
      <div className="flex items-center gap-1.5">
        <div className="flex-1 border border-[#262626] bg-[#141414] py-1.5 text-center text-[10px] text-[#888888] rounded-[2px]">
          255.255.255 (24 NET BITS)
        </div>
        <div className="grid grid-cols-8 gap-1">
          {Array.from({ length: 8 }, (_, idx) => {
            const isHost = idx >= netLastOctetBits;
            return (
              <div
                key={idx}
                className={`flex h-7 w-6 items-center justify-center rounded-[2px] border text-[10px] font-bold ${
                  isHost
                    ? 'border-[#FF5500] bg-[#FF5500] text-black'
                    : 'border-[#262626] bg-[#141414] text-[#888888]'
                }`}
              >
                {isHost ? 'H' : 'N'}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SubnetCidrBriefing({ onStartDrill }: SkillBriefingProps) {
  const [selectedPrefix, setSelectedPrefix] = useState(26);
  const spec = CIDR_SPECS.find((c) => c.prefix === selectedPrefix) ?? CIDR_SPECS[2];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {CIDR_SPECS.map((c) => (
            <button
              key={c.prefix}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSelectedPrefix(c.prefix);
              }}
              className={
                c.prefix === selectedPrefix
                  ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
              }
            >
              /{c.prefix}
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

      <CidrBitBar prefix={spec.prefix} />

      <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
        <div className="hw-well p-3">
          <div className="text-[10px] text-[#888888]">SUBNET MASK</div>
          <div className="mt-1 text-sm font-bold text-[#F5F5F5]">
            {spec.mask}
          </div>
        </div>
        <div className="hw-well p-3">
          <div className="text-[10px] text-[#888888]">BLOCK SIZE</div>
          <div className="mt-1 text-sm font-bold text-[#F5F5F5]">
            2^{spec.hostBits} = {spec.blockSize}
          </div>
        </div>
        <div className="hw-well p-3">
          <div className="text-[10px] text-[#888888]">USABLE HOSTS</div>
          <div className="mt-1 text-sm font-bold text-[#FF5500]">
            {spec.usableHosts}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SubnetCidrDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [spec, setSpec] = useState<CidrSpec>(() =>
    nextDueItem ? cidrFromItemId(nextDueItem.itemId) : CIDR_SPECS[2]
  );
  const [askKind, setAskKind] = useState<'usable' | 'block'>('usable');
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback(() => {
    let next = CIDR_SPECS[Math.floor(Math.random() * CIDR_SPECS.length)];
    if (nextDueRef.current && Math.random() < 0.6) {
      next = cidrFromItemId(nextDueRef.current.itemId);
    }
    setSpec(next);
    setAskKind(Math.random() < 0.65 ? 'usable' : 'block');
    setInput('');
    startRef.current = performance.now();
  }, []);

  const submitAnswer = useCallback(() => {
    if (isPaused || !input) return;
    const expected = askKind === 'usable' ? spec.usableHosts : spec.blockSize;
    const actual = Number(input);
    const correct = actual === expected;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: spec.itemId,
      prompt: `/${spec.prefix} ${askKind}`,
      expected: String(expected),
      actual: input,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] /${spec.prefix} ${askKind.toUpperCase()} = ${expected}`
        : `[MISS] /${spec.prefix} ${askKind.toUpperCase()} IS ${expected} (2^${spec.hostBits}${askKind === 'usable' ? ' - 2' : ''})`,
    });
    pickNext();
  }, [askKind, input, isPaused, onRecordResult, pickNext, spec]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '0' && e.key <= '9') {
        audioEngine.playClick({ frequency: 950 });
        setInput((prev) => (prev.length >= 4 ? prev : prev + e.key));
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

  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well px-8 py-3 text-center font-mono">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          {askKind === 'usable' ? 'USABLE HOSTS (2^(32-N) - 2)' : 'BLOCK SIZE (2^(32-N))'}
        </div>
        <div className="mt-1 text-3xl font-bold tabular-nums text-[#F5F5F5]">
          /{spec.prefix} →{' '}
          <span className="text-[#FF5500]">{input || '___'}</span>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[260px] grid-cols-3 gap-1.5">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              audioEngine.playClick({ frequency: 950 });
              setInput((prev) => (prev.length >= 4 ? prev : prev + k));
            }}
            className="hw-keycap-secondary py-2 text-sm font-bold"
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setInput('')}
          className="hw-keycap-secondary py-2 text-xs text-[#888888]"
        >
          CLR
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick({ frequency: 950 });
            setInput((prev) => (prev.length >= 4 ? prev : prev + '0'));
          }}
          className="hw-keycap-secondary py-2 text-sm font-bold"
        >
          0
        </button>
        <button
          type="button"
          onClick={submitAnswer}
          className="hw-keycap-primary py-2 text-xs"
        >
          ENT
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
