import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  DIAG_SPECS,
  diagFromItemId,
  type DiagSpec,
  type RequestHop,
} from './httpDnsData';

const HOPS: { id: RequestHop; label: string; x: number }[] = [
  { id: 'CLIENT', label: 'CLIENT', x: 52 },
  { id: 'DNS', label: 'DNS', x: 162 },
  { id: 'EDGE', label: 'EDGE / PROXY', x: 278 },
  { id: 'ORIGIN', label: 'ORIGIN', x: 392 },
];

function RequestFlowSchematic({ activeHop }: { activeHop: RequestHop }) {
  return (
    <div className="hw-well p-3">
      <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[#888888]">
        <span>REQUEST-FLOW SCHEMATIC</span>
        <span className="text-[#FF5500]">FAULT HOP: {activeHop}</span>
      </div>
      <svg
        viewBox="0 0 444 64"
        className="w-full h-16"
        role="img"
        aria-label={`Request flow schematic highlighting ${activeHop}`}
      >
        {/* Orthogonal bus lines */}
        <line x1="94" y1="32" x2="120" y2="32" stroke="#333333" strokeWidth="2" />
        <line x1="204" y1="32" x2="230" y2="32" stroke="#333333" strokeWidth="2" />
        <line x1="326" y1="32" x2="350" y2="32" stroke="#333333" strokeWidth="2" />

        {HOPS.map((hop) => {
          const isActive = hop.id === activeHop;
          const width = hop.id === 'EDGE' ? 96 : 84;
          const rx = hop.x - width / 2;
          return (
            <g key={hop.id}>
              <rect
                x={rx}
                y={14}
                width={width}
                height={36}
                rx={2}
                fill={isActive ? '#FF5500' : '#141414'}
                stroke={isActive ? '#FF5500' : '#262626'}
                strokeWidth="1"
              />
              <text
                x={hop.x}
                y={36}
                textAnchor="middle"
                fontFamily="ui-monospace, monospace"
                fontSize="10"
                fontWeight="700"
                fill={isActive ? '#000000' : '#F5F5F5'}
              >
                {hop.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function HttpDnsBriefing({ onStartDrill }: SkillBriefingProps) {
  const [selectedId, setSelectedId] = useState(DIAG_SPECS[0].itemId);
  const spec = diagFromItemId(selectedId);

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {DIAG_SPECS.map((d) => (
            <button
              key={d.itemId}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSelectedId(d.itemId);
              }}
              className={
                d.itemId === spec.itemId
                  ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2 py-1 text-[10px]'
              }
            >
              {d.code}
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

      <RequestFlowSchematic activeHop={spec.hop} />

      <div className="hw-well space-y-2 p-3">
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-[#888888]">
            {spec.kind} // {spec.code} {spec.title.toUpperCase()}
          </span>
          <span className="text-[#FF5500]">HOP: {spec.hop}</span>
        </div>
        <div className="text-xs text-[#F5F5F5]">{spec.symptom}</div>
        <div className="text-[11px] text-[#888888]">FIX: {spec.fix}</div>
      </div>
    </div>
  );
}

export function HttpDnsSandbox({ onStartDrill }: SkillBriefingProps) {
  const [index, setIndex] = useState(0);
  const spec = DIAG_SPECS[index] ?? DIAG_SPECS[0];

  const step = useCallback((delta: number) => {
    audioEngine.playClick({ frequency: 1050 });
    setIndex((prev) => (prev + delta + DIAG_SPECS.length) % DIAG_SPECS.length);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
          >
            [← PREV]
          </button>
          <span className="px-2 text-xs font-bold text-[#FF5500] tabular-nums">
            {spec.kind} {spec.code}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
          >
            [NEXT →]
          </button>
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="flex flex-wrap gap-1">
        {DIAG_SPECS.map((d, idx) => (
          <button
            key={d.itemId}
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setIndex(idx);
            }}
            className={
              idx === index
                ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                : 'hw-keycap-secondary px-2 py-1 text-[10px]'
            }
          >
            {d.code}
          </button>
        ))}
      </div>

      <RequestFlowSchematic activeHop={spec.hop} />

      <div className="hw-well space-y-2 p-3">
        <div className="text-[10px] text-[#888888]">WIRE TRACE</div>
        <pre className="overflow-x-auto border border-[#262626] bg-[#141414] p-2.5 text-[11px] text-[#FF5500] rounded-[2px]">
          {spec.sampleWire}
        </pre>
        <div className="text-xs text-[#F5F5F5]">{spec.symptom}</div>
        <div className="text-[11px] text-[#888888]">ACTION: {spec.fix}</div>
      </div>
    </div>
  );
}

export function HttpDnsDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [spec, setSpec] = useState<DiagSpec>(() =>
    nextDueItem ? diagFromItemId(nextDueItem.itemId) : DIAG_SPECS[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const options = useMemo(() => {
    const all = [spec.code, ...spec.distractors];
    // Deterministic shuffle per spec.itemId + feedback length so options stay stable during question
    return [...all].sort((a, b) => a.localeCompare(b));
  }, [spec]);

  const pickNext = useCallback((currentId: string) => {
    const pool = DIAG_SPECS.filter((d) => d.itemId !== currentId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? DIAG_SPECS[0];
    if (nextDueRef.current && Math.random() < 0.6) {
      const due = diagFromItemId(nextDueRef.current.itemId);
      if (due.itemId !== currentId) next = due;
    }
    setSpec(next);
    startRef.current = performance.now();
  }, []);

  const submitAnswer = useCallback(
    (selected: string) => {
      if (isPaused) return;
      const correct = selected === spec.code;
      const elapsed = Math.round(performance.now() - startRef.current);

      audioEngine.playFeedback(correct ? 'success' : 'error');
      onRecordResult({
        itemId: spec.itemId,
        prompt: `${spec.kind}: ${spec.symptom}`,
        expected: spec.code,
        actual: selected,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${spec.kind} ${spec.code} — ${spec.title}`
          : `[MISS] EXPECTED ${spec.code} (${spec.title})`,
      });
      pickNext(spec.itemId);
    },
    [isPaused, onRecordResult, pickNext, spec]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1 && options[idx]) {
        e.preventDefault();
        submitAnswer(options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, options, submitAnswer]);

  return (
    <div className="flex flex-col items-center space-y-4 font-mono">
      <div className="w-full">
        <RequestFlowSchematic activeHop={spec.hop} />
      </div>

      <div className="hw-well w-full space-y-1.5 p-4 text-center">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          IDENTIFY {spec.kind} FAULT CODE
        </div>
        <div className="text-xs leading-relaxed text-[#F5F5F5]">
          {spec.symptom}
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2">
        {options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => submitAnswer(opt)}
            className="hw-keycap-secondary flex items-center justify-between px-3 py-2.5 text-sm font-bold"
          >
            <span className="text-[10px] text-[#888888]">[{idx + 1}]</span>
            <span className="text-[#F5F5F5]">{opt}</span>
            <span className="w-4" />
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
