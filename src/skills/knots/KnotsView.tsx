import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  KNOT_BY_ID,
  KNOT_SCENARIOS,
  KNOT_SPECS,
  type KnotId,
  type KnotScenario,
} from './knotsData';

function KnotTracerSvg({
  knotId,
  completedSteps,
  onStepClick,
  underLoad = false,
}: {
  knotId: KnotId;
  completedSteps: number;
  onStepClick?: (stepIdx: number) => void;
  underLoad?: boolean;
}) {
  const spec = KNOT_BY_ID[knotId];

  return (
    <svg
      viewBox="0 0 240 205"
      className="mx-auto w-full max-w-[270px] border border-[#262626] bg-[#0B0B0B] rounded-[2px]"
      role="img"
      aria-label={`${spec.name} interactive rope path`}
    >
      {/* Post graphic for Clove Hitch */}
      {knotId === 'clove_hitch' && (
        <rect
          x={132}
          y={16}
          width={16}
          height={168}
          fill="#1A1A1A"
          stroke="#333333"
          strokeWidth={1.5}
        />
      )}

      {/* Standing line */}
      <path
        d={spec.standingPath}
        fill="none"
        stroke={underLoad ? '#FF5500' : '#444444'}
        strokeWidth={underLoad ? 5 : 4}
        strokeLinecap="square"
      />

      {/* Ghost full path */}
      {spec.stepPaths.map((d, idx) => (
        <path
          key={`ghost-${idx}`}
          d={d}
          fill="none"
          stroke="#262626"
          strokeWidth={4}
          strokeDasharray="3 3"
        />
      ))}

      {/* Traced active steps */}
      {spec.stepPaths.slice(0, completedSteps).map((d, idx) => (
        <path
          key={`active-${idx}`}
          d={d}
          fill="none"
          stroke="#FF5500"
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}

      {/* Interactive waypoints */}
      {onStepClick &&
        spec.waypoints.map((wp, idx) => {
          const isDone = idx < completedSteps;
          const isNext = idx === completedSteps;
          return (
            <g
              key={idx}
              onClick={() => onStepClick(idx)}
              className="cursor-pointer"
            >
              <circle
                cx={wp.x}
                cy={wp.y}
                r={isNext ? 11 : 9}
                fill={isDone ? '#FF5500' : isNext ? '#141414' : '#0B0B0B'}
                stroke={isDone || isNext ? '#FF5500' : '#444444'}
                strokeWidth={isNext ? 2 : 1.5}
              />
              <text
                x={wp.x}
                y={wp.y + 3}
                textAnchor="middle"
                fill={isDone ? '#000000' : '#F5F5F5'}
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {idx + 1}
              </text>
            </g>
          );
        })}

      <text x={10} y={196} fill="#FF5500" fontSize="8" fontWeight="bold" fontFamily="monospace">
        [{spec.code}] {spec.name.toUpperCase()}
      </text>
      <text x={230} y={196} textAnchor="end" fill="#888888" fontSize="8" fontFamily="monospace">
        STEP {completedSteps}/{spec.waypoints.length}
      </text>
    </svg>
  );
}

export function KnotsBriefing({ onStartDrill }: SkillBriefingProps) {
  const [knotId, setKnotId] = useState<KnotId>('bowline');
  const [steps, setSteps] = useState(1);
  const spec = KNOT_BY_ID[knotId];

  const handleStep = useCallback(
    (idx: number) => {
      void audioEngine.unlockAudio();
      if (idx === steps) {
        const next = steps + 1;
        setSteps(next);
        audioEngine.playFeedback(next === spec.waypoints.length ? 'success' : 'tick');
      } else if (idx < steps) {
        setSteps(idx + 1);
        audioEngine.playClick();
      }
    },
    [spec.waypoints.length, steps]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        void audioEngine.unlockAudio();
        setSteps((prev) => {
          const next = prev >= spec.waypoints.length ? 0 : prev + 1;
          audioEngine.playFeedback(next === spec.waypoints.length ? 'success' : 'tick');
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [spec.waypoints.length]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {KNOT_SPECS.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setKnotId(k.id);
                setSteps(1);
              }}
              className={
                knotId === k.id
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {k.code} · {k.name}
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

      <div className="grid gap-3 md:grid-cols-2">
        <KnotTracerSvg knotId={knotId} completedSteps={steps} onStepClick={handleStep} />

        <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
              {spec.category}
            </div>
            <div className="space-y-1.5">
              {spec.waypoints.map((wp, idx) => (
                <button
                  key={wp.instruction}
                  type="button"
                  onClick={() => handleStep(idx)}
                  className={`block w-full border px-2.5 py-1.5 text-left text-[11px] rounded-[2px] ${
                    idx < steps
                      ? 'border-[#FF5500] bg-[#1A120E] text-[#F5F5F5]'
                      : idx === steps
                        ? 'border-[#F5F5F5] bg-[#141414] text-[#FF5500]'
                        : 'border-[#262626] bg-[#0B0B0B] text-[#888888]'
                  }`}
                >
                  {wp.instruction}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-[#262626] pt-2 text-[10px] text-[#888888]">
            <span>TAP WAYPOINT OR [SPACE]</span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSteps(0);
              }}
              className="text-[#FF5500]"
            >
              [ RESET ]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KnotsSandbox(_props: SkillBriefingProps) {
  const [knotId, setKnotId] = useState<KnotId>('bowline');
  const [steps, setSteps] = useState(4);
  const [underLoad, setUnderLoad] = useState(false);
  const spec = KNOT_BY_ID[knotId];

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <KnotTracerSvg
        knotId={knotId}
        completedSteps={steps}
        onStepClick={(idx) => {
          audioEngine.playClick();
          setSteps(idx + 1);
        }}
        underLoad={underLoad}
      />

      <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {KNOT_SPECS.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setKnotId(k.id);
                  setSteps(k.waypoints.length);
                }}
                className={
                  knotId === k.id
                    ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                    : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                }
              >
                {k.name}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSteps((s) => Math.max(0, s - 1));
              }}
              className="hw-keycap-secondary flex-1 py-1.5 text-[10px]"
            >
              PREV STEP
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSteps((s) => Math.min(spec.waypoints.length, s + 1));
              }}
              className="hw-keycap-secondary flex-1 py-1.5 text-[10px]"
            >
              NEXT STEP
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playFeedback('tick');
              setUnderLoad((v) => !v);
            }}
            className={
              underLoad
                ? 'hw-keycap-primary w-full py-2 text-[10px]'
                : 'hw-keycap-secondary w-full py-2 text-[10px]'
            }
          >
            {underLoad ? '[ LOAD TEST: TENSIONED ]' : '[ APPLY LOAD TEST ]'}
          </button>
        </div>

        <div className="mt-3 border-t border-[#262626] pt-2.5 text-[11px] text-[#888888]">
          <strong className="text-[#F5F5F5]">{spec.name}:</strong> {spec.keyTrait}
        </div>
      </div>
    </div>
  );
}

export function KnotsDrill({ isPaused, onRecordResult }: SkillDrillProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const startRef = useRef(performance.now());

  const current: KnotScenario = KNOT_SCENARIOS[scenarioIdx % KNOT_SCENARIOS.length];

  const handleSelect = useCallback(
    (knotId: KnotId) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      const correct = knotId === current.correctKnotId;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: current.itemId,
        prompt: current.label,
        expected: KNOT_BY_ID[current.correctKnotId].name,
        actual: KNOT_BY_ID[knotId].name,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct ? `[HIT] ${current.rationale}` : `[MISS] ${current.rationale}`,
      });
      setScenarioIdx((i) => (i + 1) % KNOT_SCENARIOS.length);
      startRef.current = performance.now();
    },
    [current, isPaused, onRecordResult]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) {
        e.preventDefault();
        handleSelect(KNOT_SPECS[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelect, isPaused]);

  return (
    <div className="space-y-3 font-mono">
      <div className="hw-well p-4 text-center">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          LOAD / RESCUE KNOT SELECTION
        </div>
        <div className="mt-1.5 text-sm font-bold text-[#F5F5F5]">{current.scenario}</div>
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {KNOT_SPECS.map((k, idx) => (
          <button
            key={k.id}
            type="button"
            onClick={() => handleSelect(k.id)}
            className="hw-keycap-secondary flex items-center justify-between px-4 py-3 text-left text-xs"
          >
            <div>
              <span className="mr-2 text-[#FF5500]">[{idx + 1}]</span>
              <span className="font-bold text-[#F5F5F5]">{k.name}</span>
              <div className="mt-0.5 text-[10px] text-[#888888]">{k.category}</div>
            </div>
            <span className="text-[10px] text-[#FF5500]">{k.code}</span>
          </button>
        ))}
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
