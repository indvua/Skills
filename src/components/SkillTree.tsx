import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Brain,
  Calendar,
  Cpu,
  Dices,
  Flame,
  Hand,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { audioEngine } from '../core/audioEngine';
import {
  getAllSkillProgress,
  getSkillMasteryStats,
  resetAllSchedulerData,
} from '../core/scheduler';
import type {
  AccentColor,
  SkillId,
  SkillMasteryStats,
  SkillModule,
  SkillProgress,
} from '../core/types';

interface SkillTreeProps {
  skills: SkillModule[];
  onSelectSkill: (skill: SkillModule) => void;
}

const ACCENT_STYLES: Record<
  AccentColor,
  {
    border: string;
    glow: string;
    badge: string;
    bar: string;
    iconBg: string;
  }
> = {
  cyan: {
    border: 'border-cyan-500/40 hover:border-cyan-400',
    glow: 'shadow-cyan-500/15',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    bar: 'bg-cyan-400',
    iconBg: 'bg-cyan-500/15 text-cyan-300',
  },
  amber: {
    border: 'border-amber-500/40 hover:border-amber-400',
    glow: 'shadow-amber-500/15',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    bar: 'bg-amber-400',
    iconBg: 'bg-amber-500/15 text-amber-300',
  },
  emerald: {
    border: 'border-emerald-500/40 hover:border-emerald-400',
    glow: 'shadow-emerald-500/15',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    bar: 'bg-emerald-400',
    iconBg: 'bg-emerald-500/15 text-emerald-300',
  },
  violet: {
    border: 'border-violet-500/40 hover:border-violet-400',
    glow: 'shadow-violet-500/15',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    bar: 'bg-violet-400',
    iconBg: 'bg-violet-500/15 text-violet-300',
  },
};

function renderSkillIcon(id: SkillId) {
  switch (id) {
    case 'morse':
      return <Radio className="h-5 w-5" />;
    case 'doomsday':
      return <Calendar className="h-5 w-5" />;
    case 'nato':
      return <ShieldCheck className="h-5 w-5" />;
    case 'binaryFingers':
      return <Hand className="h-5 w-5" />;
  }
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
    () => Object.fromEntries(skills.map((s) => [s.id, s])) as Record<SkillId, SkillModule>,
    [skills]
  );

  // Build graph edges from prerequisites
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

    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
    setIsSpinning(true);

    // Weighted selection: prefer skills with due items
    const weights = skills.map((s) => {
      const due = statsMap[s.id]?.dueCount ?? 1;
      return Math.max(1, due);
    });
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

    const totalHops = 12;
    let elapsed = 0;

    for (let step = 0; step < totalHops; step += 1) {
      const delay = 55 + step * 16;
      elapsed += delay;
      const isFinal = step === totalHops - 1;
      const candidate = isFinal
        ? chosen
        : skills[step % skills.length];

      const t = window.setTimeout(() => {
        setHighlightedId(candidate.id);
        audioEngine.playFeedback(isFinal ? 'success' : 'spin');

        if (isFinal) {
          const launchTimer = window.setTimeout(() => {
            setIsSpinning(false);
            setHighlightedId(null);
            onSelectSkill(chosen);
          }, 360);
          spinTimersRef.current.push(launchTimer);
        }
      }, elapsed);

      spinTimersRef.current.push(t);
    }
  };

  const handleResetProgress = () => {
    resetAllSchedulerData();
    setRefreshTick((t) => t + 1);
    audioEngine.playClick();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Hero & Global Stats */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            <Brain className="h-3.5 w-3.5" />
            FSRS-7 Spaced Repetition Micro-Skills
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-50">
            Side-Quest Skill Tree
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Master practical cognitive reflexes in 60-second bursts. Every response
            updates your personal FSRS memory curve in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Total XP
            </div>
            <div className="flex items-center gap-1.5 text-lg font-bold text-amber-300">
              <Zap className="h-4 w-4" />
              {totals.xp}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Due Queue
            </div>
            <div className="flex items-center gap-1.5 text-lg font-bold text-cyan-300">
              <Flame className="h-4 w-4" />
              {totals.due}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Mastered
            </div>
            <div className="flex items-center gap-1.5 text-lg font-bold text-emerald-300">
              <Cpu className="h-4 w-4" />
              {totals.mastered}/{totals.totalItems}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRoulette}
            disabled={isSpinning}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-80"
          >
            <Dices className={`h-5 w-5 ${isSpinning ? 'animate-spin' : ''}`} />
            {isSpinning ? 'Rolling Side-Quest...' : 'Random Side-Quest'}
          </button>
        </div>
      </section>

      {/* Desktop Visual Node Graph */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl">
        {/* Subtle radial grid backdrop */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgb(148 163 184 / 0.35) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            Skill Constellation Graph
          </div>
          <button
            type="button"
            onClick={handleResetProgress}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
          >
            <RotateCcw className="h-3 w-3" />
            Reset FSRS Memory
          </button>
        </div>

        {/* SVG Graph View on md+ */}
        <div className="relative hidden h-[500px] w-full md:block">
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            {edges.map(({ from, to }) => {
              const midX = (from.position.x + to.position.x) / 2;
              return (
                <path
                  key={`${from.id}-${to.id}`}
                  d={`M ${from.position.x} ${from.position.y} C ${midX} ${from.position.y}, ${midX} ${to.position.y}, ${to.position.x} ${to.position.y}`}
                  fill="none"
                  stroke="url(#edgeGrad)"
                  strokeWidth="0.45"
                  strokeDasharray="1.4 0.9"
                />
              );
            })}
          </svg>

          {skills.map((skill) => {
            const style = ACCENT_STYLES[skill.accentColor];
            const stats = statsMap[skill.id];
            const prog = progressMap[skill.id];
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
                  audioEngine.playClick();
                  onSelectSkill(skill);
                }}
                style={{
                  left: `${skill.position.x}%`,
                  top: `${skill.position.y}%`,
                }}
                className={`group absolute w-64 -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-slate-950/90 p-4 text-left shadow-xl transition duration-200 hover:-translate-y-[53%] ${
                  style.border
                } ${style.glow} ${
                  isHighlighted
                    ? 'scale-105 ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-slate-950'
                    : ''
                }`}
              >
                {isHighlighted && (
                  <span className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-2xl border-2 border-fuchsia-400" />
                )}

                <div className="flex items-start justify-between gap-2">
                  <div className={`rounded-xl p-2 ${style.iconBg}`}>
                    {renderSkillIcon(skill.id)}
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                  >
                    {stats.dueCount} due
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-100 group-hover:text-white">
                  {skill.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">{skill.subtitle}</p>

                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Mastery</span>
                    <span className="font-mono text-slate-200">{masteryPct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${style.bar}`}
                      style={{ width: `${masteryPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                  <span>{prog.xp} XP</span>
                  <span>Best streak: {prog.bestStreak}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile Stacked Card Grid */}
        <div className="grid gap-4 md:hidden">
          {skills.map((skill) => {
            const style = ACCENT_STYLES[skill.accentColor];
            const stats = statsMap[skill.id];
            const prog = progressMap[skill.id];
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
                  audioEngine.playClick();
                  onSelectSkill(skill);
                }}
                className={`rounded-2xl border bg-slate-950/90 p-4 text-left shadow-lg transition ${
                  style.border
                } ${
                  isHighlighted
                    ? 'ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-slate-950'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-xl p-2 ${style.iconBg}`}>
                      {renderSkillIcon(skill.id)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-100">
                        {skill.title}
                      </h3>
                      <p className="text-xs text-slate-400">{skill.subtitle}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                  >
                    {stats.dueCount} due
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>Mastery: {masteryPct}%</span>
                  <span>{prog.xp} XP</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
