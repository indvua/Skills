import { useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../core/audioEngine';
import {
  getAllSkillProgress,
  getSkillMasteryStats,
  resetAllSchedulerData,
} from '../core/scheduler';
import type {
  SkillId,
  SkillMasteryStats,
  SkillModule,
  SkillProgress,
} from '../core/types';

interface SkillTreeProps {
  skills: SkillModule[];
  onSelectSkill: (skill: SkillModule) => void;
}

export function SkillTree({ skills, onSelectSkill }: SkillTreeProps) {
  const [refreshTick, setRefreshTick] = useState(0);
  const [highlightedId, setHighlightedId] = useState<SkillId | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const progressMap = useMemo<Record<SkillId, SkillProgress>>(() => {
    void refreshTick;
    return getAllSkillProgress();
  }, [refreshTick]);

  const statsMap = useMemo<Record<SkillId, SkillMasteryStats>>(() => {
    void refreshTick;
    const entries = skills.map((s) => [
      s.id,
      getSkillMasteryStats(s.id, s.createInitialItems()),
    ]);
    return Object.fromEntries(entries) as Record<SkillId, SkillMasteryStats>;
  }, [skills, refreshTick]);

  const totals = useMemo(() => {
    let xp = 0;
    let due = 0;
    let mastered = 0;
    let totalItems = 0;
    for (const s of skills) {
      xp += progressMap[s.id]?.xp ?? 0;
      due += statsMap[s.id]?.dueCount ?? 0;
      mastered += statsMap[s.id]?.masteredCount ?? 0;
      totalItems += statsMap[s.id]?.totalItems ?? 0;
    }
    return { xp, due, mastered, totalItems };
  }, [progressMap, skills, statsMap]);

  const skillById = useMemo(
    () =>
      Object.fromEntries(skills.map((s) => [s.id, s])) as Record<
        SkillId,
        SkillModule
      >,
    [skills]
  );

  // Build crisp orthogonal schematic connections between prerequisites and dependents
  const edges = useMemo(() => {
    const result: Array<{ from: SkillModule; to: SkillModule }> = [];
    for (const skill of skills) {
      for (const prereqId of skill.prerequisites) {
        const prereq = skillById[prereqId];
        if (prereq) {
          result.push({ from: prereq, to: skill });
        }
      }
    }
    return result;
  }, [skillById, skills]);

  const handleRoulette = () => {
    if (isSpinning || skills.length === 0) return;
    void audioEngine.unlockAudio();

    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
    setIsSpinning(true);

    const weights = skills.map((s) => Math.max(1, statsMap[s.id]?.dueCount ?? 1));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);
    let roll = Math.random() * totalWeight;
    let chosen = skills[0];
    for (let i = 0; i < skills.length; i += 1) {
      roll -= weights[i];
      if (roll <= 0) {
        chosen = skills[i];
        break;
      }
    }

    const totalHops = 10;
    let elapsed = 0;

    for (let step = 0; step < totalHops; step += 1) {
      const delay = 50 + step * 14;
      elapsed += delay;
      const isFinal = step === totalHops - 1;
      const candidate = isFinal ? chosen : skills[step % skills.length];

      const t = window.setTimeout(() => {
        setHighlightedId(candidate.id);
        audioEngine.playFeedback(isFinal ? 'success' : 'spin');

        if (isFinal) {
          const launchTimer = window.setTimeout(() => {
            setIsSpinning(false);
            setHighlightedId(null);
            onSelectSkill(chosen);
          }, 260);
          spinTimersRef.current.push(launchTimer);
        }
      }, elapsed);

      spinTimersRef.current.push(t);
    }
  };

  const handleReset = () => {
    void audioEngine.unlockAudio();
    audioEngine.playClick();
    resetAllSchedulerData();
    setRefreshTick((t) => t + 1);
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0B0B0B] text-[#F5F5F5]">
      {/* Compact 48px Hardware Header Bar */}
      <header className="h-12 shrink-0 border-b border-[#262626] bg-[#141414]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 bg-[#FF5500]" />
            <h1 className="text-sm font-bold tracking-tight text-[#F5F5F5]">
              SKILLS
            </h1>
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-[#888888] sm:inline">
              // FIELD MANUAL
            </span>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs tabular-nums sm:gap-6">
            <div>
              <span className="text-[#888888]">XP </span>
              <span className="font-bold text-[#F5F5F5]">{totals.xp}</span>
            </div>
            <div>
              <span className="text-[#888888]">DUE </span>
              <span className="font-bold text-[#FF5500]">{totals.due}</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-[#888888]">MAST </span>
              <span className="font-bold text-[#F5F5F5]">
                {totals.mastered}/{totals.totalItems}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRoulette}
            disabled={isSpinning}
            className="hw-keycap-primary px-3 py-1.5 text-[11px] disabled:opacity-75"
          >
            {isSpinning ? '[ ROLLING... ]' : '[ RANDOM QUEST ]'}
          </button>
        </div>
      </header>

      {/* Main Centered Schematic Stage (fits 100dvh cleanly) */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden p-3">
        <div className="hw-panel relative flex h-full w-full max-w-6xl flex-col justify-between p-3 sm:p-4">
          <div className="flex items-center justify-between border-b border-[#262626] pb-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#888888] sm:text-[11px]">
              NODE SCHEMATIC // FSRS-7 INDEX ({skills.length} MODULES)
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="font-mono text-[10px] uppercase tracking-wider text-[#888888] transition hover:text-[#FF5500] sm:text-[11px]"
            >
              [ RESET MEMORY ]
            </button>
          </div>

          {/* Desktop Centered Orthogonal SVG Schematic */}
          <div className="relative hidden flex-1 md:block">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {edges.map(({ from, to }) => {
                const midX = (from.position.x + to.position.x) / 2;
                const isActive =
                  highlightedId === from.id || highlightedId === to.id;
                return (
                  <path
                    key={`${from.id}-${to.id}`}
                    d={`M ${from.position.x} ${from.position.y} L ${midX} ${from.position.y} L ${midX} ${to.position.y} L ${to.position.x} ${to.position.y}`}
                    fill="none"
                    stroke={isActive ? '#FF5500' : '#262626'}
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>

            {skills.map((skill) => {
              const stats = statsMap[skill.id];
              const isHighlighted = highlightedId === skill.id;
              const masteryPct =
                stats.totalItems > 0
                  ? Math.round((stats.masteredCount / stats.totalItems) * 100)
                  : 0;

              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => {
                    void audioEngine.unlockAudio();
                    audioEngine.playClick();
                    onSelectSkill(skill);
                  }}
                  style={{
                    left: `${skill.position.x}%`,
                    top: `${skill.position.y}%`,
                  }}
                  className={`absolute w-[205px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[2px] border bg-[#141414] text-left transition active:translate-y-[-48%] ${
                    isHighlighted
                      ? 'border-[#FF5500] bg-[#1A120E]'
                      : 'border-[#262626] hover:border-[#FF5500]'
                  }`}
                >
                  <div className="p-2.5">
                    <div className="truncate text-xs font-semibold text-[#F5F5F5]">
                      <span className="font-mono text-[#FF5500]">
                        [{skill.code}]
                      </span>{' '}
                      {skill.title}
                    </div>

                    <div className="mt-2 h-[3px] w-full bg-[#262626]">
                      <div
                        className="h-full bg-[#FF5500] transition-all duration-300"
                        style={{ width: `${masteryPct}%` }}
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums text-[#888888]">
                      <span>DUE {stats.dueCount}</span>
                      <span>{masteryPct}%</span>
                    </div>
                  </div>

                  <div className="border-t border-[#262626] bg-[#0F0F0F] px-3 py-2 font-mono text-[11px] leading-tight text-[#888888]">
                    <span className="line-clamp-2">{skill.teaches}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compact Mobile List/Grid (scrolls cleanly inside panel) */}
          <div className="flex-1 overflow-y-auto py-2 md:hidden">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {skills.map((skill) => {
                const stats = statsMap[skill.id];
                const isHighlighted = highlightedId === skill.id;
                const masteryPct =
                  stats.totalItems > 0
                    ? Math.round((stats.masteredCount / stats.totalItems) * 100)
                    : 0;

                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => {
                      void audioEngine.unlockAudio();
                      audioEngine.playClick();
                      onSelectSkill(skill);
                    }}
                    className={`w-full overflow-hidden rounded-[2px] border bg-[#141414] text-left transition active:translate-y-[1px] ${
                      isHighlighted
                        ? 'border-[#FF5500] bg-[#1A120E]'
                        : 'border-[#262626] hover:border-[#FF5500]'
                    }`}
                  >
                    <div className="p-2.5">
                      <div className="truncate text-xs font-semibold text-[#F5F5F5]">
                        <span className="font-mono text-[#FF5500]">
                          [{skill.code}]
                        </span>{' '}
                        {skill.title}
                      </div>
                      <div className="mt-2 h-[3px] w-full bg-[#262626]">
                        <div
                          className="h-full bg-[#FF5500]"
                          style={{ width: `${masteryPct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums text-[#888888]">
                        <span>DUE {stats.dueCount}</span>
                        <span>{masteryPct}%</span>
                      </div>
                    </div>
                    <div className="border-t border-[#262626] bg-[#0F0F0F] px-3 py-2 font-mono text-[11px] leading-tight text-[#888888]">
                      {skill.teaches}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#262626] pt-2.5 font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            <span>SELECT MODULE TO OPEN LAB</span>
            <span>RETENTION TARGET: 0.90</span>
          </div>
        </div>
      </main>
    </div>
  );
}
