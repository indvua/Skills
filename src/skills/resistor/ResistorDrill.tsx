import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  calculateResistance,
  formatOhms,
  RESISTOR_COLORS,
  specFromResistorItemId,
  STANDARD_RESISTORS,
  type ResistorSpec,
} from './resistorData';

function ResistorSvg({
  spec,
  activeBand,
  onSelectBand,
}: {
  spec: ResistorSpec;
  activeBand: 0 | 1 | 2;
  onSelectBand: (band: 0 | 1 | 2) => void;
}) {
  const c1 = RESISTOR_COLORS[spec.b1];
  const c2 = RESISTOR_COLORS[spec.b2];
  const c3 = RESISTOR_COLORS[spec.mult];

  return (
    <svg
      viewBox="0 0 420 110"
      className="mx-auto w-full max-w-md"
      role="img"
      aria-label="4-band resistor"
    >
      {/* Leads */}
      <line x1="10" y1="55" x2="90" y2="55" stroke="#888888" strokeWidth="5" />
      <line x1="330" y1="55" x2="410" y2="55" stroke="#888888" strokeWidth="5" />

      {/* Ceramic Body */}
      <rect
        x="85"
        y="22"
        width="250"
        height="66"
        rx="2"
        fill="#1E1B16"
        stroke="#262626"
        strokeWidth="2"
      />

      {/* Band 1 */}
      <g
        onClick={() => onSelectBand(0)}
        className="cursor-pointer"
        role="button"
        aria-label="Select Band 1"
      >
        <rect
          x="115"
          y="22"
          width="24"
          height="66"
          fill={c1.hex}
          stroke={activeBand === 0 ? '#FF5500' : '#262626'}
          strokeWidth={activeBand === 0 ? 2.5 : 1}
        />
        <text
          x="127"
          y="103"
          textAnchor="middle"
          fill={activeBand === 0 ? '#FF5500' : '#888888'}
          fontSize="10"
          fontFamily="ui-monospace, monospace"
        >
          B1:{spec.b1}
        </text>
      </g>

      {/* Band 2 */}
      <g
        onClick={() => onSelectBand(1)}
        className="cursor-pointer"
        role="button"
        aria-label="Select Band 2"
      >
        <rect
          x="160"
          y="22"
          width="24"
          height="66"
          fill={c2.hex}
          stroke={activeBand === 1 ? '#FF5500' : '#262626'}
          strokeWidth={activeBand === 1 ? 2.5 : 1}
        />
        <text
          x="172"
          y="103"
          textAnchor="middle"
          fill={activeBand === 1 ? '#FF5500' : '#888888'}
          fontSize="10"
          fontFamily="ui-monospace, monospace"
        >
          B2:{spec.b2}
        </text>
      </g>

      {/* Band 3 (Multiplier) */}
      <g
        onClick={() => onSelectBand(2)}
        className="cursor-pointer"
        role="button"
        aria-label="Select Multiplier Band"
      >
        <rect
          x="205"
          y="22"
          width="24"
          height="66"
          fill={c3.hex}
          stroke={activeBand === 2 ? '#FF5500' : '#262626'}
          strokeWidth={activeBand === 2 ? 2.5 : 1}
        />
        <text
          x="217"
          y="103"
          textAnchor="middle"
          fill={activeBand === 2 ? '#FF5500' : '#888888'}
          fontSize="10"
          fontFamily="ui-monospace, monospace"
        >
          ×10^{spec.mult}
        </text>
      </g>

      {/* Band 4 (Tolerance Gold ±5%) */}
      <rect x="285" y="22" width="18" height="66" fill="#CA8A04" stroke="#262626" />
      <text
        x="294"
        y="103"
        textAnchor="middle"
        fill="#888888"
        fontSize="10"
        fontFamily="ui-monospace, monospace"
      >
        ±5%
      </text>
    </svg>
  );
}

export function ResistorBriefing({ onStartDrill }: SkillBriefingProps) {
  const [spec, setSpec] = useState<ResistorSpec>({ b1: 4, b2: 7, mult: 2 }); // 4.7 kΩ
  const [activeBand, setActiveBand] = useState<0 | 1 | 2>(0);

  const setBandDigit = useCallback(
    (digit: number) => {
      audioEngine.playClick({ frequency: 750 + digit * 50 });
      setSpec((prev) => ({
        b1: activeBand === 0 ? digit : prev.b1,
        b2: activeBand === 1 ? digit : prev.b2,
        mult: activeBand === 2 ? digit : prev.mult,
      }));
      setActiveBand((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
    },
    [activeBand]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setBandDigit(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setBandDigit]);

  const ohms = calculateResistance(spec.b1, spec.b2, spec.mult);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div>
          <div className="font-mono text-[10px] uppercase text-[#888888]">
            RESISTANCE READOUT
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[#FF5500]">
            {formatOhms(ohms)} ±5%
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const pick =
                STANDARD_RESISTORS[
                  Math.floor(Math.random() * STANDARD_RESISTORS.length)
                ];
              setSpec(pick);
            }}
            className="hw-keycap-secondary px-3 py-1.5 text-[11px]"
          >
            [ RANDOM ]
          </button>
          <button
            type="button"
            onClick={onStartDrill}
            className="hw-keycap-primary px-3 py-1.5 text-[11px]"
          >
            [ 60S DRILL ]
          </button>
        </div>
      </div>

      <div className="hw-well p-3">
        <ResistorSvg
          spec={spec}
          activeBand={activeBand}
          onSelectBand={(b) => setActiveBand(b)}
        />
      </div>

      {/* Compact 0-9 Color Code Strip */}
      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {RESISTOR_COLORS.map((c) => (
          <button
            key={c.digit}
            type="button"
            onClick={() => setBandDigit(c.digit)}
            style={{ backgroundColor: c.hex, color: c.textHex }}
            className="rounded-[2px] border border-[#262626] px-1.5 py-2 text-center font-mono text-[10px] font-bold transition active:translate-y-[1px] hover:border-[#FF5500]"
          >
            <div>{c.digit}</div>
            <div className="truncate text-[9px] opacity-90">{c.name}</div>
          </button>
        ))}
      </div>

      <div className="border-t border-[#262626] pt-2 font-mono text-[10px] text-[#888888]">
        CLICK BAND OR PRESS 0–9 TO SET · FORMULA: (B1×10 + B2) × 10^B3 Ω
      </div>
    </div>
  );
}

export function ResistorDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [target, setTarget] = useState<ResistorSpec>(() =>
    nextDueItem
      ? specFromResistorItemId(nextDueItem.itemId)
      : STANDARD_RESISTORS[3]
  );
  const [userSpec, setUserSpec] = useState<ResistorSpec>({ b1: 0, b2: 0, mult: 0 });
  const [activeBand, setActiveBand] = useState<0 | 1 | 2>(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback(() => {
    let next =
      STANDARD_RESISTORS[Math.floor(Math.random() * STANDARD_RESISTORS.length)];
    if (nextDueRef.current && Math.random() < 0.6) {
      next = specFromResistorItemId(nextDueRef.current.itemId);
    }
    setTarget(next);
    setUserSpec({ b1: 0, b2: 0, mult: 0 });
    setActiveBand(0);
    startRef.current = performance.now();
  }, []);

  const setBandDigit = useCallback(
    (digit: number) => {
      if (isPaused) return;
      audioEngine.playClick({ frequency: 750 + digit * 50 });
      setUserSpec((prev) => ({
        b1: activeBand === 0 ? digit : prev.b1,
        b2: activeBand === 1 ? digit : prev.b2,
        mult: activeBand === 2 ? digit : prev.mult,
      }));
      setActiveBand((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
    },
    [activeBand, isPaused]
  );

  const handleSubmit = useCallback(() => {
    if (isPaused) return;
    const expectedOhms = calculateResistance(target.b1, target.b2, target.mult);
    const actualOhms = calculateResistance(userSpec.b1, userSpec.b2, userSpec.mult);
    const correct = expectedOhms === actualOhms;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: `res_${target.b1}_${target.b2}_${target.mult}`,
      prompt: formatOhms(expectedOhms),
      expected: `${target.b1}-${target.b2}-${target.mult}`,
      actual: `${userSpec.b1}-${userSpec.b2}-${userSpec.mult}`,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${formatOhms(expectedOhms)} (${target.b1}-${target.b2}-${target.mult})`
        : `[MISS] ${formatOhms(expectedOhms)} IS ${target.b1}-${target.b2}-${target.mult}`,
    });
    pickNext();
  }, [isPaused, onRecordResult, pickNext, target, userSpec]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '0' && e.key <= '9') {
        setBandDigit(Number(e.key));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSubmit, isPaused, setBandDigit]);

  const targetOhms = calculateResistance(target.b1, target.b2, target.mult);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          SET BANDS FOR TARGET RESISTANCE
        </div>
        <div className="hw-well mt-2 inline-block px-6 py-3 font-mono text-3xl font-bold tabular-nums text-[#FF5500]">
          {formatOhms(targetOhms)}
        </div>
      </div>

      <div className="hw-well p-3">
        <ResistorSvg
          spec={userSpec}
          activeBand={activeBand}
          onSelectBand={(b) => setActiveBand(b)}
        />
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {RESISTOR_COLORS.map((c) => (
          <button
            key={c.digit}
            type="button"
            onClick={() => setBandDigit(c.digit)}
            style={{ backgroundColor: c.hex, color: c.textHex }}
            className="rounded-[2px] border border-[#262626] px-1.5 py-2 text-center font-mono text-[10px] font-bold hover:border-[#FF5500]"
          >
            <div>{c.digit}</div>
            <div className="truncate text-[9px] opacity-90">{c.name}</div>
          </button>
        ))}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleSubmit}
          className="hw-keycap-primary inline-flex items-center gap-1.5 px-6 py-2 text-xs"
        >
          <Check className="h-3.5 w-3.5" />
          CHECK BANDS [ENTER]
        </button>
      </div>

      {feedback && (
        <div
          className={`border px-3 py-2 text-center font-mono text-xs rounded-[2px] ${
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
