import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Flame,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { audioEngine } from './audioEngine';
import {
  ensureSkillItems,
  getNextDueItem,
  recordItemReview,
  saveSessionSummary,
} from './scheduler';
import type {
  DrillResult,
  DrillSessionSummary,
  FSRSItemRecord,
  SkillModule,
} from './types';

interface DrillWrapperProps {
  skill: SkillModule;
  durationSeconds?: number;
  onExit: () => void;
}

const DEFAULT_DURATION_SECONDS = 60;

export function DrillWrapper({
  skill,
  durationSeconds = DEFAULT_DURATION_SECONDS,
  onExit,
}: DrillWrapperProps) {
  const seedItems = useMemo(() => skill.createInitialItems(), [skill]);

  const [timeRemaining, setTimeRemaining] = useState(durationSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(() => audioEngine.isMuted());
  const [results, setResults] = useState<DrillResult[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [scheduledItems, setScheduledItems] = useState<FSRSItemRecord[]>(() =>
    ensureSkillItems(skill.id, seedItems)
  );
  const [summary, setSummary] = useState<DrillSessionSummary | null>(null);

  const summarySavedRef = useRef(false);

  const totalAttempts = results.length;
  const correctAttempts = useMemo(
    () => results.filter((r) => r.correct).length,
    [results]
  );
  const accuracy =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 100;

  const nextDueItem = useMemo(
    () => getNextDueItem(scheduledItems),
    [scheduledItems]
  );

  const finalizeSession = useCallback(
    (finalResults: DrillResult[], finalBestStreak: number) => {
      if (summarySavedRef.current) return;
      summarySavedRef.current = true;
      audioEngine.stopTone();
      audioEngine.playFeedback('complete');

      const total = finalResults.length;
      const correct = finalResults.filter((r) => r.correct).length;
      const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
      const xpEarned = correct * 15 + finalBestStreak * 5 + (acc >= 85 && total >= 5 ? 25 : 0);

      const sessionSummary: DrillSessionSummary = {
        skillId: skill.id,
        durationSeconds,
        totalAttempts: total,
        correctAttempts: correct,
        accuracy: acc,
        bestStreak: finalBestStreak,
        xpEarned,
        completedAt: Date.now(),
        results: finalResults,
      };

      saveSessionSummary(sessionSummary);
      setSummary(sessionSummary);
    },
    [durationSeconds, skill.id]
  );

  // 60-second countdown loop
  useEffect(() => {
    if (isPaused || summary !== null) return;

    const interval = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        if (prev <= 6) {
          audioEngine.playFeedback('tick');
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isPaused, summary]);

  // Finalize when countdown hits zero
  useEffect(() => {
    if (timeRemaining === 0 && summary === null) {
      finalizeSession(results, bestStreak);
    }
  }, [timeRemaining, summary, results, bestStreak, finalizeSession]);

  // Cleanup active oscillator if user navigates away
  useEffect(() => {
    return () => {
      audioEngine.stopTone();
    };
  }, []);

  const handleRecordResult = useCallback(
    (partial: Omit<DrillResult, 'skillId' | 'timestamp'>) => {
      if (summary !== null) return;

      const fullResult: DrillResult = {
        ...partial,
        skillId: skill.id,
        timestamp: Date.now(),
      };

      recordItemReview(
        skill.id,
        partial.itemId,
        partial.prompt,
        partial.correct,
        partial.responseTimeMs,
        partial.rating
      );

      setScheduledItems(ensureSkillItems(skill.id, seedItems));
      setResults((prev) => [...prev, fullResult]);

      if (partial.correct) {
        audioEngine.playFeedback('success');
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((best) => Math.max(best, next));
          return next;
        });
      } else {
        audioEngine.playFeedback('error');
        setStreak(0);
      }
    },
    [seedItems, skill.id, summary]
  );

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    audioEngine.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  const handleRestart = () => {
    summarySavedRef.current = false;
    setSummary(null);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
    setTimeRemaining(durationSeconds);
    setIsPaused(false);
    setScheduledItems(ensureSkillItems(skill.id, seedItems));
  };

  const DrillComponent = skill.DrillComponent;
  const timerPercent = Math.max(0, (timeRemaining / durationSeconds) * 100);
  const isUrgent = timeRemaining <= 10 && timeRemaining > 0;

  if (summary) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Side-Quest Complete
              </p>
              <h2 className="text-xl font-bold text-slate-100">{skill.title}</h2>
            </div>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-300">
            +{summary.xpEarned} XP
          </span>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-slate-400">Accuracy</p>
            <p className="mt-1 text-2xl font-bold text-cyan-300">{summary.accuracy}%</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {summary.correctAttempts}/{summary.totalAttempts} hits
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-slate-400">Best Streak</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{summary.bestStreak}</p>
            <p className="mt-0.5 text-xs text-slate-500">combo chain</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-slate-400">FSRS Updates</p>
            <p className="mt-1 text-2xl font-bold text-violet-300">
              {summary.totalAttempts}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">cards scheduled</p>
          </div>
        </div>

        {summary.results.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent Drill Log
            </h3>
            <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-1">
              {summary.results
                .slice(-8)
                .reverse()
                .map((item, idx) => (
                  <div
                    key={`${item.timestamp}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      {item.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400" />
                      )}
                      <span className="font-mono text-slate-200">{item.prompt}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>
                        Ans: <strong className="text-slate-200">{item.actual}</strong>
                        {!item.correct && (
                          <span className="ml-1 text-emerald-400">
                            (expected {item.expected})
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-slate-500">
                        {(item.responseTimeMs / 1000).toFixed(1)}s
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Skill Tree
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <RotateCcw className="h-4 w-4" />
            Run Another 60s
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Shared HUD Bar */}
      <header className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-lg backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.stopTone();
                onExit();
              }}
              aria-label="Exit drill"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Exit
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {skill.category} Drill
              </p>
              <h2 className="text-base font-bold text-slate-100">{skill.title}</h2>
            </div>
          </div>

          {/* Center HUD Metrics */}
          <div className="flex flex-1 flex-wrap items-center justify-center gap-4 sm:gap-6">
            {/* 60s Timer */}
            <div className="flex items-center gap-2">
              <Timer
                className={`h-4 w-4 ${
                  isUrgent ? 'animate-pulse text-rose-400' : 'text-cyan-400'
                }`}
              />
              <span
                className={`font-mono text-xl font-bold tabular-nums ${
                  isUrgent ? 'text-rose-400' : 'text-slate-100'
                }`}
              >
                {String(timeRemaining).padStart(2, '0')}s
              </span>
            </div>

            {/* Accuracy Bar */}
            <div className="min-w-[140px] flex-1 max-w-[200px]">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-slate-400">Accuracy</span>
                <span className="font-mono font-semibold text-emerald-300">
                  {accuracy}% ({correctAttempts}/{totalAttempts})
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
            </div>

            {/* Streak */}
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-1.5">
              <Flame
                className={`h-4 w-4 ${
                  streak > 0 ? 'text-amber-400' : 'text-slate-500'
                }`}
              />
              <span className="font-mono text-sm font-bold text-amber-200">
                {streak}
              </span>
              <span className="text-[11px] text-amber-300/70">streak</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="rounded-xl border border-slate-700/80 bg-slate-800/70 p-2 text-slate-300 transition hover:text-white"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-cyan-300" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isPaused) audioEngine.stopTone();
                setIsPaused((prev) => !prev);
              }}
              aria-label={isPaused ? 'Resume drill' : 'Pause drill'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-emerald-400" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-amber-300" />
                  Pause
                </>
              )}
            </button>
          </div>
        </div>

        {/* Thin Timer Progress Bar */}
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              isUrgent ? 'bg-rose-500' : 'bg-cyan-400'
            }`}
            style={{ width: `${timerPercent}%` }}
          />
        </div>
      </header>

      {/* Active Skill Stage */}
      <div className="relative rounded-2xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl">
        <DrillComponent
          isPaused={isPaused}
          timeRemaining={timeRemaining}
          streak={streak}
          scheduledItems={scheduledItems}
          nextDueItem={nextDueItem}
          onRecordResult={handleRecordResult}
        />

        {isPaused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-slate-950/90 backdrop-blur-md">
            <Pause className="h-10 w-10 text-amber-400" />
            <h3 className="mt-3 text-xl font-bold text-slate-100">Drill Paused</h3>
            <p className="mt-1 text-sm text-slate-400">
              {timeRemaining}s remaining on the clock
            </p>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <Play className="h-4 w-4" />
                Resume Drill
              </button>
              <button
                type="button"
                onClick={() => finalizeSession(results, bestStreak)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
              >
                Finish Early
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
