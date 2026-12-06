import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  FERMI_ANCHORS,
  FERMI_POWERS,
  FERMI_SCENARIOS,
  scenarioFromFermiItemId,
  type FermiScenario,
} from './fermiData';

function LogScaleBar({
  selectedPower,
  targetPower,
  onSelect,
}: {
  selectedPower: number;
  targetPower?: number;
  onSelect?: (p: number) => void;
}) {
  return (
    <div className="space-y-2">
      <svg
        viewBox="0 0 540 58"
        className="w-full border border-[#262626] bg-[#0B0B0B]"
        aria-label="Order of magnitude scale 10^1 to 10^9"
      >
        {FERMI_POWERS.map((p, idx) => {
          const x = idx * 60;
          const isSelected = p === selectedPower;
          const isTarget = targetPower !== undefined && p === targetPower;
          return (
            <g
              key={p}
              onClick={() => onSelect?.(p)}
              className={onSelect ? 'cursor-pointer' : undefined}
            >
              <rect
                x={x + 2}
                y={4}
                width={56}
                height={50}
                rx={2}
                fill={isSelected ? '#FF5500' : isTarget ? '#2A1810' : '#141414'}
                stroke={isSelected || isTarget ? '#FF5500' : '#262626'}
                strokeWidth={1}
              />
              <text
                x={x + 30}
                y={26}
                textAnchor="middle"
                fill={isSelected ? '#000000' : '#F5F5F5'}
                fontSize="13"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                10^{p}
              </text>
              <text
                x={x + 30}
                y={43}
                textAnchor="middle"
                fill={isSelected ? '#000000' : '#888888'}
                fontSize="9"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {p <= 3
                  ? `${Math.pow(10, p)}`
                  : p <= 6
                    ? `10^${p - 3}K`
                    : p <= 8
                      ? `10^${p - 6}M`
                      : '1B'}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center justify-between font-mono text-[10px] text-[#888888]">
        <span>10^1 (SMALL)</span>
        <span className="text-[#FF5500]">
          ANCHOR: {FERMI_ANCHORS[selectedPower]}
        </span>
        <span>10^9 (BILLION)</span>
      </div>
    </div>
  );
}

export function FermiBriefing({ onStartDrill }: SkillBriefingProps) {
  const [sampleIdx, setSampleIdx] = useState(0);
  const scenario = FERMI_SCENARIOS[sampleIdx];

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          FERMI RULE:{' '}
          <strong className="text-[#F5F5F5]">
            ROUND FACTORS TO 10^N · ADD EXPONENTS · √10 ≈ 3.16 THRESHOLD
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
            3-STEP PROTOCOL
          </div>
          <div className="space-y-1.5 text-[#F5F5F5]">
            <p>
              1. <span className="text-[#FF5500]">DECOMPOSE</span> — Split the
              unknown into 2–3 quantities you can guess within 10×.
            </p>
            <p>
              2. <span className="text-[#FF5500]">ADD POWERS</span> — Multiply
              numbers by adding their base-10 exponents (10^a × 10^b = 10^(a+b)).
            </p>
            <p>
              3. <span className="text-[#FF5500]">GEOMETRIC ROUND</span> — On a
              log scale, the midpoint is √10 ≈ 3.16. Below 3.16 rounds down;
              above 3.16 rounds up.
            </p>
          </div>
        </div>

        <div className="hw-well space-y-2.5 p-4 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#888888]">
              WORKED EXAMPLE ({sampleIdx + 1}/{FERMI_SCENARIOS.length})
            </span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSampleIdx((i) => (i + 1) % FERMI_SCENARIOS.length);
              }}
              className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
            >
              NEXT CASE
            </button>
          </div>
          <div className="text-sm font-bold text-[#F5F5F5]">
            {scenario.prompt}
          </div>
          <div className="space-y-1 border-t border-[#262626] pt-2 text-[11px]">
            {scenario.factors.map((f, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-[#888888]">{f.label}</span>
                <span className="tabular-nums text-[#F5F5F5]">
                  10^{f.power}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-[#262626] pt-2 text-[#FF5500]">
            ESTIMATE: 10^{scenario.targetPower} ({scenario.exactApprox})
          </div>
        </div>
      </div>

      <LogScaleBar selectedPower={scenario.targetPower} />
    </div>
  );
}

export function FermiSandbox({ onStartDrill }: SkillBriefingProps) {
  const [f1, setF1] = useState(3);
  const [f2, setF2] = useState(2);
  const [f3, setF3] = useState(1);
  const [presetIdx, setPresetIdx] = useState(0);

  const rawSum = f1 + f2 + f3;
  const clampedPower = Math.max(1, Math.min(9, rawSum));

  const applySlider = useCallback((p: number) => {
    audioEngine.playClick({ frequency: 700 + p * 70 });
    const first = Math.min(5, p);
    const rem = p - first;
    const second = Math.min(4, Math.max(0, rem));
    const third = p - first - second;
    setF1(first);
    setF2(second);
    setF3(third);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') {
        applySlider(Number(e.key));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        applySlider(Math.min(9, clampedPower + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        applySlider(Math.max(1, clampedPower - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applySlider, clampedPower]);

  const loadPreset = (idx: number) => {
    audioEngine.playClick();
    setPresetIdx(idx);
    const s = FERMI_SCENARIOS[idx];
    setF1(s.factors[0]?.power ?? 0);
    setF2(s.factors[1]?.power ?? 0);
    setF3(s.factors[2]?.power ?? 0);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          KEYS <strong className="text-[#F5F5F5]">1–9</strong> OR{' '}
          <strong className="text-[#F5F5F5]">←/→</strong> ADJUST ORDER OF
          MAGNITUDE
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadPreset((presetIdx + 1) % FERMI_SCENARIOS.length)}
            className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
          >
            LOAD PRESET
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

      <div className="hw-well space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <div>
            <div className="text-[10px] uppercase text-[#888888]">
              COMBINED MAGNITUDE
            </div>
            <div className="text-3xl font-bold tabular-nums text-[#FF5500]">
              10^{rawSum}{' '}
              <span className="text-base text-[#F5F5F5]">
                ({Math.pow(10, Math.min(9, Math.max(0, rawSum))).toLocaleString()})
              </span>
            </div>
          </div>
          <div className="text-right font-mono text-xs text-[#888888]">
            <div>
              10^({f1} + {f2} + {f3}) = 10^{rawSum}
            </div>
            <div className="text-[#F5F5F5]">{FERMI_ANCHORS[clampedPower]}</div>
          </div>
        </div>

        <LogScaleBar selectedPower={clampedPower} onSelect={applySlider} />

        <div className="space-y-2 border-t border-[#262626] pt-3">
          <label className="flex items-center justify-between font-mono text-xs text-[#888888]">
            <span>MASTER ORDER SLIDER (10^1 – 10^9)</span>
            <span className="tabular-nums text-[#FF5500]">
              10^{clampedPower}
            </span>
          </label>
          <input
            type="range"
            min={1}
            max={9}
            step={1}
            value={clampedPower}
            onChange={(e) => applySlider(Number(e.target.value))}
            className="w-full accent-[#FF5500]"
          />
        </div>

        <div className="grid gap-2 border-t border-[#262626] pt-3 sm:grid-cols-3">
          {[
            { label: 'FACTOR A', val: f1, set: setF1, min: -2, max: 7 },
            { label: 'FACTOR B', val: f2, set: setF2, min: -3, max: 5 },
            { label: 'FACTOR C', val: f3, set: setF3, min: -3, max: 4 },
          ].map((item) => (
            <div
              key={item.label}
              className="border border-[#262626] bg-[#141414] p-2.5 font-mono text-xs"
            >
              <div className="flex items-center justify-between text-[#888888]">
                <span>{item.label}</span>
                <span className="tabular-nums text-[#F5F5F5]">
                  10^{item.val}
                </span>
              </div>
              <input
                type="range"
                min={item.min}
                max={item.max}
                step={1}
                value={item.val}
                onChange={(e) => {
                  audioEngine.playClick({ frequency: 800 });
                  item.set(Number(e.target.value));
                }}
                className="mt-2 w-full accent-[#FF5500]"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FermiDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [scenario, setScenario] = useState<FermiScenario>(() =>
    nextDueItem
      ? scenarioFromFermiItemId(nextDueItem.itemId)
      : FERMI_SCENARIOS[0]
  );
  const [selectedPower, setSelectedPower] = useState<number>(5);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    let next =
      FERMI_SCENARIOS[Math.floor(Math.random() * FERMI_SCENARIOS.length)];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = scenarioFromFermiItemId(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setScenario(next);
    startRef.current = performance.now();
  }, []);

  const submitPower = useCallback(
    (power: number) => {
      if (isPaused) return;
      const correct = power === scenario.targetPower;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: scenario.itemId,
        prompt: scenario.prompt,
        expected: `10^${scenario.targetPower}`,
        actual: `10^${power}`,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] 10^${scenario.targetPower} (${scenario.exactApprox})`
          : `[MISS] EXPECTED 10^${scenario.targetPower} (${scenario.exactApprox}) · ${scenario.hint}`,
      });
      pickNext(scenario.itemId);
    },
    [isPaused, onRecordResult, pickNext, scenario]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '1' && e.key <= '9') {
        const p = Number(e.key);
        setSelectedPower(p);
        submitPower(p);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 750 });
        setSelectedPower((p) => Math.max(1, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 850 });
        setSelectedPower((p) => Math.min(9, p + 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitPower(selectedPower);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, selectedPower, submitPower]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          {scenario.category} · PICK CLOSEST POWER OF 10 (KEYS 1–9)
        </div>
        <div className="mt-2 font-mono text-lg font-bold text-[#F5F5F5] sm:text-xl">
          {scenario.prompt}
        </div>
      </div>

      <div className="grid w-full grid-cols-3 gap-1.5 sm:grid-cols-9">
        {FERMI_POWERS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setSelectedPower(p);
              submitPower(p);
            }}
            className={
              selectedPower === p
                ? 'hw-keycap-primary py-3 text-xs tabular-nums'
                : 'hw-keycap-secondary py-3 text-xs tabular-nums'
            }
          >
            10^{p}
          </button>
        ))}
      </div>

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
