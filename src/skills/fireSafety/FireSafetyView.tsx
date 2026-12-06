import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  EXTINGUISHER_BY_ID,
  EXTINGUISHERS,
  FIRE_CLASS_BY_ID,
  FIRE_CLASSES,
  FIRE_HAZARD_CASES,
  type ExtinguisherId,
  type FireClassId,
  type FireHazardCase,
} from './fireSafetyData';

function FireClassConsoleSvg({
  fireClass,
  selectedExtinguisher,
}: {
  fireClass: FireClassId;
  selectedExtinguisher?: ExtinguisherId | null;
}) {
  const spec = FIRE_CLASS_BY_ID[fireClass];
  const isSafe =
    selectedExtinguisher ? spec.safeExtinguishers.includes(selectedExtinguisher) : null;

  return (
    <svg
      viewBox="0 0 280 180"
      className="w-full border border-[#262626] bg-[#0B0B0B] rounded-[2px]"
      role="img"
      aria-label={`Fire ${spec.name} hazard console`}
    >
      {/* Class Badge */}
      <rect x={16} y={16} width={64} height={64} fill="#141414" stroke="#FF5500" strokeWidth={2} />
      <text
        x={48}
        y={52}
        textAnchor="middle"
        fill="#FF5500"
        fontSize="28"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {fireClass}
      </text>
      <text
        x={48}
        y={70}
        textAnchor="middle"
        fill="#888888"
        fontSize="8"
        fontFamily="monospace"
      >
        CLASS {fireClass}
      </text>

      {/* Fuel Pictogram */}
      <rect x={92} y={16} width={172} height={64} fill="#141414" stroke="#262626" strokeWidth={1} />
      <text x={102} y={34} fill="#F5F5F5" fontSize="10" fontWeight="bold" fontFamily="monospace">
        {spec.name.toUpperCase()}
      </text>
      <text x={102} y={50} fill="#888888" fontSize="8" fontFamily="monospace">
        {spec.fuels.slice(0, 34)}
      </text>
      {spec.fuels.length > 34 && (
        <text x={102} y={62} fill="#888888" fontSize="8" fontFamily="monospace">
          {spec.fuels.slice(34)}
        </text>
      )}

      {/* Flame vector icon */}
      <path
        d="M 48 96 C 60 112, 64 128, 48 142 C 32 128, 36 112, 48 96 Z"
        fill="#1A120E"
        stroke="#FF5500"
        strokeWidth={1.5}
      />
      <path
        d="M 48 112 C 53 121, 54 130, 48 137 C 42 130, 43 121, 48 112 Z"
        fill="#FF5500"
      />

      {/* Compatibility Matrix Strip */}
      <rect x={92} y={92} width={172} height={54} fill="#141414" stroke="#262626" strokeWidth={1} />
      <text x={102} y={108} fill="#888888" fontSize="8" fontFamily="monospace">
        AGENT STATUS:
      </text>
      {selectedExtinguisher ? (
        <text
          x={102}
          y={128}
          fill={isSafe ? '#F5F5F5' : '#FF5500'}
          fontSize="11"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {EXTINGUISHER_BY_ID[selectedExtinguisher].code}:{' '}
          {isSafe ? 'SAFE TO DEPLOY' : 'HAZARD / DO NOT USE'}
        </text>
      ) : (
        <text x={102} y={128} fill="#666666" fontSize="9" fontFamily="monospace">
          SELECT EXTINGUISHER TO TEST
        </text>
      )}

      <text x={16} y={168} fill="#888888" fontSize="8" fontFamily="monospace">
        PRIORITY: IDENTIFY FUEL BEFORE PULLING PIN
      </text>
    </svg>
  );
}

export function FireSafetyBriefing({ onStartDrill }: SkillBriefingProps) {
  const [fireClass, setFireClass] = useState<FireClassId>('K');
  const spec = FIRE_CLASS_BY_ID[fireClass];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {FIRE_CLASSES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playClick();
                setFireClass(f.id);
              }}
              className={
                fireClass === f.id
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              CLASS {f.id}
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
        <FireClassConsoleSvg
          fireClass={fireClass}
          selectedExtinguisher={spec.bestExtinguisher}
        />

        <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#888888]">
              SAFE EXTINGUISHERS
            </div>
            <div className="flex flex-wrap gap-1.5">
              {spec.safeExtinguishers.map((eid) => (
                <span
                  key={eid}
                  className="border border-[#FF5500] bg-[#1A120E] px-2.5 py-1 text-[11px] font-bold text-[#FF5500] rounded-[2px]"
                >
                  {EXTINGUISHER_BY_ID[eid].name.toUpperCase()}
                </span>
              ))}
            </div>
            <div className="pt-1 text-[#F5F5F5]">
              FUELS: <span className="text-[#888888]">{spec.fuels}</span>
            </div>
          </div>

          <div className="mt-3 border-t border-[#262626] pt-2 text-[11px] text-[#FF5500]">
            {spec.deadlyMistake}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FireSafetySandbox(_props: SkillBriefingProps) {
  const [fireClass, setFireClass] = useState<FireClassId>('C');
  const [ext, setExt] = useState<ExtinguisherId | null>('co2');
  const spec = FIRE_CLASS_BY_ID[fireClass];
  const isSafe = ext ? spec.safeExtinguishers.includes(ext) : null;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <FireClassConsoleSvg fireClass={fireClass} selectedExtinguisher={ext} />

      <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs">
        <div className="space-y-3">
          <div>
            <div className="mb-1 text-[10px] text-[#888888]">1. SELECT FUEL CLASS</div>
            <div className="flex flex-wrap gap-1.5">
              {FIRE_CLASSES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFireClass(f.id);
                  }}
                  className={
                    fireClass === f.id
                      ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                  }
                >
                  {f.id}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 text-[10px] text-[#888888]">2. TEST EXTINGUISHER AGENT</div>
            <div className="grid grid-cols-2 gap-1.5">
              {EXTINGUISHERS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    void audioEngine.unlockAudio();
                    const ok = spec.safeExtinguishers.includes(e.id);
                    audioEngine.playFeedback(ok ? 'success' : 'error');
                    setExt(e.id);
                  }}
                  className={
                    ext === e.id
                      ? 'hw-keycap-primary py-2 text-[10px]'
                      : 'hw-keycap-secondary py-2 text-[10px]'
                  }
                >
                  {e.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 border-t border-[#262626] pt-2 text-[11px]">
          {ext && (
            <div className={isSafe ? 'text-[#F5F5F5]' : 'text-[#FF5500] font-bold'}>
              {isSafe
                ? `SAFE: ${EXTINGUISHER_BY_ID[ext].mechanism}`
                : spec.deadlyMistake}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function FireSafetyDrill({ isPaused, onRecordResult }: SkillDrillProps) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const startRef = useRef(performance.now());

  const current: FireHazardCase = FIRE_HAZARD_CASES[caseIdx % FIRE_HAZARD_CASES.length];

  const handleDeploy = useCallback(
    (extId: ExtinguisherId) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      const correct = current.safeExtinguishers.includes(extId);
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: current.itemId,
        prompt: current.label,
        expected: current.safeExtinguishers.map((e) => EXTINGUISHER_BY_ID[e].name).join(' / '),
        actual: EXTINGUISHER_BY_ID[extId].name,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct ? `[HIT] ${current.rationale}` : `[MISS] ${current.rationale}`,
      });
      setCaseIdx((i) => (i + 1) % FIRE_HAZARD_CASES.length);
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
        handleDeploy(EXTINGUISHERS[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDeploy, isPaused]);

  return (
    <div className="space-y-3 font-mono">
      <div className="grid gap-3 md:grid-cols-2 items-center">
        <FireClassConsoleSvg fireClass={current.fireClass} />

        <div className="space-y-2">
          <div className="hw-well p-3 text-xs">
            <div className="text-[10px] text-[#888888]">RAPID HAZARD RESPONSE</div>
            <div className="mt-1 font-bold text-[#F5F5F5]">{current.scenario}</div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {EXTINGUISHERS.map((ext, idx) => (
              <button
                key={ext.id}
                type="button"
                onClick={() => handleDeploy(ext.id)}
                className="hw-keycap-secondary px-3 py-3 text-left text-xs"
              >
                <span className="mr-1.5 text-[#FF5500]">[{idx + 1}]</span>
                {ext.name}
              </button>
            ))}
          </div>
        </div>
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
