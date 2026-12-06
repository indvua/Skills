import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  GROUND_SIGNAL_BY_ID,
  GROUND_SIGNALS,
  RULE_TIERS,
  SURVIVAL_CASES,
  type GroundSignalId,
  type SurvivalDecisionCase,
} from './survivalRulesData';

function GroundSignalSvg({ signalId }: { signalId: GroundSignalId }) {
  const spec = GROUND_SIGNAL_BY_ID[signalId];

  return (
    <svg
      viewBox="0 0 180 120"
      className="w-full border border-[#262626] bg-[#0B0B0B] rounded-[2px]"
      role="img"
      aria-label={`Ground-to-air signal ${spec.symbol}: ${spec.meaning}`}
    >
      {/* Grid */}
      <line x1={90} y1={10} x2={90} y2={95} stroke="#1A1A1A" strokeWidth={1} />
      <line x1={20} y1={52} x2={160} y2={52} stroke="#1A1A1A" strokeWidth={1} />

      {signalId === 'V' && (
        <polyline
          points="56,22 90,84 124,22"
          fill="none"
          stroke="#FF5500"
          strokeWidth={7}
          strokeLinecap="square"
        />
      )}
      {signalId === 'X' && (
        <g stroke="#FF5500" strokeWidth={7} strokeLinecap="square">
          <line x1={58} y1={22} x2={122} y2={84} />
          <line x1={122} y1={22} x2={58} y2={84} />
        </g>
      )}
      {signalId === 'ARROW' && (
        <g stroke="#FF5500" strokeWidth={7} strokeLinecap="square" fill="none">
          <line x1={42} y1={52} x2={132} y2={52} />
          <polyline points="106,28 134,52 106,76" />
        </g>
      )}
      {signalId === 'TRIANGLE3' && (
        <g>
          <polygon
            points="90,22 54,82 126,82"
            fill="none"
            stroke="#262626"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <circle cx={90} cy={22} r={8} fill="#FF5500" />
          <circle cx={54} cy={82} r={8} fill="#FF5500" />
          <circle cx={126} cy={82} r={8} fill="#FF5500" />
        </g>
      )}

      <text x={10} y={112} fill="#FF5500" fontSize="8" fontWeight="bold" fontFamily="monospace">
        [{spec.symbol}] {spec.meaning.toUpperCase()}
      </text>
    </svg>
  );
}

export function SurvivalRulesBriefing({ onStartDrill }: SkillBriefingProps) {
  const [signalId, setSignalId] = useState<GroundSignalId>('V');
  const signal = GROUND_SIGNAL_BY_ID[signalId];

  const playThreeBlasts = () => {
    void audioEngine.unlockAudio();
    [0, 260, 520].forEach((delay) => {
      window.setTimeout(() => {
        audioEngine.playTone({ frequency: 2400, durationMs: 160, type: 'triangle', gain: 0.14 });
      }, delay);
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={playThreeBlasts}
          className="hw-keycap-secondary px-3 py-1 text-[10px]"
        >
          [ TEST 3-BLAST DISTRESS ]
        </button>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {/* Rule of 3s Priority Matrix */}
        <div className="hw-well p-3 font-mono text-xs space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-[#888888]">
            RULE OF 3S PRIORITY MATRIX
          </div>
          {RULE_TIERS.map((tier) => (
            <div
              key={tier.id}
              className="border border-[#262626] bg-[#141414] p-2 rounded-[2px]"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#FF5500]">
                  #{tier.priority} · {tier.limit}
                </span>
                <span className="font-bold text-[#F5F5F5]">{tier.domain}</span>
              </div>
              <div className="mt-1 text-[10px] text-[#888888]">{tier.action}</div>
            </div>
          ))}
        </div>

        {/* Ground-to-Air Signal Viewer */}
        <div className="hw-well flex flex-col justify-between p-3 font-mono text-xs space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {GROUND_SIGNALS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setSignalId(g.id);
                }}
                className={
                  signalId === g.id
                    ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                    : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                }
              >
                {g.symbol}
              </button>
            ))}
          </div>
          <GroundSignalSvg signalId={signalId} />
          <div className="text-[10px] text-[#888888]">{signal.construction}</div>
        </div>
      </div>
    </div>
  );
}

export function SurvivalRulesSandbox(_props: SkillBriefingProps) {
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [signalId, setSignalId] = useState<GroundSignalId>('X');

  const expectedOrder = RULE_TIERS.map((t) => t.id);
  const isComplete = selectedOrder.length === expectedOrder.length;
  const isExact =
    isComplete && selectedOrder.every((id, idx) => id === expectedOrder[idx]);

  const toggleTier = (id: string) => {
    void audioEngine.unlockAudio();
    if (selectedOrder.includes(id)) return;
    const next = [...selectedOrder, id];
    setSelectedOrder(next);
    if (next.length === expectedOrder.length) {
      const ok = next.every((v, idx) => v === expectedOrder[idx]);
      audioEngine.playFeedback(ok ? 'success' : 'error');
    } else {
      audioEngine.playClick();
    }
  };

  return (
    <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
      <div className="hw-well p-3 space-y-2.5">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>CLICK IN STRICT SURVIVAL ORDER (1→4)</span>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setSelectedOrder([]);
            }}
            className="text-[#FF5500]"
          >
            [ RESET ]
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[RULE_TIERS[2], RULE_TIERS[0], RULE_TIERS[3], RULE_TIERS[1]].map((tier) => {
            const pos = selectedOrder.indexOf(tier.id);
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => toggleTier(tier.id)}
                className={
                  pos !== -1
                    ? 'hw-keycap-primary py-3 px-2 text-[10px]'
                    : 'hw-keycap-secondary py-3 px-2 text-[10px]'
                }
              >
                {pos !== -1 ? `#${pos + 1} ` : ''}
                {tier.domain} ({tier.limit})
              </button>
            );
          })}
        </div>

        {isComplete && (
          <div
            className={`border p-2 text-center text-[11px] rounded-[2px] ${
              isExact
                ? 'border-[#262626] bg-[#141414] text-[#F5F5F5]'
                : 'border-[#FF5500] bg-[#1A120E] text-[#FF5500]'
            }`}
          >
            {isExact
              ? 'ORDER VERIFIED: AIR (3m) → SHELTER (3h) → WATER (3d) → FOOD (3w)'
              : 'OUT OF ORDER: ALWAYS SOLVE 3m AIR → 3h SHELTER → 3d WATER → 3w FOOD'}
          </div>
        )}
      </div>

      <div className="hw-well p-3 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {GROUND_SIGNALS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSignalId(g.id);
              }}
              className={
                signalId === g.id
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {g.symbol}
            </button>
          ))}
        </div>
        <GroundSignalSvg signalId={signalId} />
      </div>
    </div>
  );
}

export function SurvivalRulesDrill({ isPaused, onRecordResult }: SkillDrillProps) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const startRef = useRef(performance.now());

  const current: SurvivalDecisionCase = SURVIVAL_CASES[caseIdx % SURVIVAL_CASES.length];

  const handleChoice = useCallback(
    (idx: number) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      const correct = idx === current.correctIndex;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: current.itemId,
        prompt: current.label,
        expected: current.options[current.correctIndex],
        actual: current.options[idx],
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct ? `[HIT] ${current.rationale}` : `[MISS] ${current.rationale}`,
      });
      setCaseIdx((i) => (i + 1) % SURVIVAL_CASES.length);
      startRef.current = performance.now();
    },
    [current, isPaused, onRecordResult]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleChoice(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleChoice, isPaused]);

  return (
    <div className="space-y-3 font-mono">
      <div className="hw-well p-4 text-center">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          EMERGENCY PRIORITY TRIAGE
        </div>
        <div className="mt-1.5 text-sm font-bold text-[#F5F5F5]">{current.scenario}</div>
      </div>

      <div className="grid gap-2">
        {current.options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleChoice(idx)}
            className="hw-keycap-secondary px-4 py-3 text-left text-xs normal-case tracking-normal"
          >
            <span className="mr-2 text-[#FF5500]">[{idx + 1}]</span>
            {opt}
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
