import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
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
      audioEngine.endKeyPress();
      audioEngine.playFeedback('complete');

      const total = finalResults.length;
      const correct = finalResults.filter((r) => r.correct).length;
      const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
      const xpEarned =
        correct * 15 + finalBestStreak * 5 + (acc >= 85 && total >= 5 ? 25 : 0);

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

  useEffect(() => {
    if (timeRemaining === 0 && summary === null) {
      finalizeSession(results, bestStreak);
    }
  }, [timeRemaining, summary, results, bestStreak, finalizeSession]);

  useEffect(() => {
    return () => {
      audioEngine.endKeyPress();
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
      <div className="flex h-full items-center justify-center p-4">
        <div className="hw-panel w-full max-w-2xl p-5">
          <div className="flex items-center justify-between border-b border-[#262626] pb-3">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#888888]">
                [{skill.code}] DRILL COMPLETE
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-[#F5F5F5]">
                {skill.title}
              </h2>
            </div>
            <div className="border border-[#FF5500] bg-[#FF5500] px-2.5 py-1 font-mono text-xs font-bold text-black rounded-[2px]">
              +{summary.xpEarned} XP
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="hw-well p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#888888]">
                ACCURACY
              </div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#FF5500]">
                {summary.accuracy}%
              </div>
              <div className="font-mono text-[11px] text-[#888888]">
                {summary.correctAttempts}/{summary.totalAttempts} HITS
              </div>
            </div>
            <div className="hw-well p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#888888]">
                BEST STREAK
              </div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F5F5F5]">
                {summary.bestStreak}
              </div>
              <div className="font-mono text-[11px] text-[#888888]">CHAIN</div>
            </div>
            <div className="hw-well p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#888888]">
                FSRS UPDATES
              </div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F5F5F5]">
                {summary.totalAttempts}
              </div>
              <div className="font-mono text-[11px] text-[#888888]">CARDS</div>
            </div>
          </div>

          {summary.results.length > 0 && (
            <div className="mt-4">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#888888]">
                LOG // LAST {Math.min(6, summary.results.length)} ENTRIES
              </div>
              <div className="max-h-40 space-y-1 overflow-y-auto">
                {summary.results
                  .slice(-6)
                  .reverse()
                  .map((item, idx) => (
                    <div
                      key={`${item.timestamp}-${idx}`}
                      className="hw-well flex items-center justify-between px-3 py-1.5 font-mono text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            item.correct ? 'text-[#F5F5F5]' : 'text-[#FF5500]'
                          }
                        >
                          {item.correct ? '[OK]' : '[ERR]'}
                        </span>
                        <span className="text-[#F5F5F5]">{item.prompt}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[#888888] tabular-nums">
                        <span>
                          {item.actual}
                          {!item.correct && (
                            <span className="ml-1 text-[#FF5500]">
                              (exp {item.expected})
                            </span>
                          )}
                        </span>
                        <span>{(item.responseTimeMs / 1000).toFixed(1)}s</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onExit}
              className="hw-keycap-secondary px-4 py-2 text-xs"
            >
              [ BRIEFING ]
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="hw-keycap-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              RUN AGAIN 60S
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Compact 48px Field-Manual HUD Bar */}
      <header className="border-b border-[#262626] bg-[#141414]">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.endKeyPress();
                onExit();
              }}
              className="hw-keycap-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
            >
              <ArrowLeft className="h-3 w-3" />
              EXIT
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="font-mono text-xs text-[#FF5500]">
                [{skill.code}]
              </span>
              <span className="text-sm font-semibold text-[#F5F5F5]">
                {skill.title}
              </span>
            </div>
          </div>

          {/* Center Telemetry */}
          <div className="flex items-center gap-4 font-mono text-xs tabular-nums sm:gap-6">
            <div>
              <span className="text-[#888888]">T-</span>
              <span
                className={`text-sm font-bold ${
                  isUrgent ? 'text-[#FF5500]' : 'text-[#F5F5F5]'
                }`}
              >
                {String(timeRemaining).padStart(2, '0')}s
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden text-[#888888] sm:inline">ACC</span>
              <div className="h-[3px] w-16 bg-[#262626] sm:w-24">
                <div
                  className="h-full bg-[#FF5500] transition-all duration-200"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
              <span className="text-[#F5F5F5]">
                {accuracy}% ({correctAttempts}/{totalAttempts})
              </span>
            </div>

            <div>
              <span className="text-[#888888]">STRK </span>
              <span className="font-bold text-[#FF5500]">{streak}</span>
            </div>
          </div>

          {/* Right Hardware Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="hw-keycap-secondary p-1.5"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#FF5500]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#F5F5F5]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isPaused) audioEngine.endKeyPress();
                setIsPaused((prev) => !prev);
              }}
              aria-label={isPaused ? 'Resume drill' : 'Pause drill'}
              className="hw-keycap-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
            >
              {isPaused ? (
                <>
                  <Play className="h-3 w-3 text-[#FF5500]" />
                  RESUME
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" />
                  PAUSE
                </>
              )}
            </button>
          </div>
        </div>

        {/* 3px Timer Track */}
        <div className="h-[3px] w-full bg-[#262626]">
          <div
            className="h-full bg-[#FF5500] transition-all duration-1000 ease-linear"
            style={{ width: `${timerPercent}%` }}
          />
        </div>
      </header>

      {/* Active Stage */}
      <main className="relative flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="hw-panel mx-auto max-w-4xl p-5">
          <DrillComponent
            isPaused={isPaused}
            timeRemaining={timeRemaining}
            streak={streak}
            scheduledItems={scheduledItems}
            nextDueItem={nextDueItem}
            onRecordResult={handleRecordResult}
          />
        </div>

        {isPaused && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0B0B0B]/95 p-4">
            <div className="hw-panel w-full max-w-sm p-6 text-center">
              <div className="font-mono text-xs uppercase tracking-wider text-[#FF5500]">
                [ PAUSED ]
              </div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#F5F5F5]">
                {timeRemaining}s REMAINING
              </div>
              <div className="mt-5 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="hw-keycap-primary px-4 py-2 text-xs"
                >
                  RESUME
                </button>
                <button
                  type="button"
                  onClick={() => finalizeSession(results, bestStreak)}
                  className="hw-keycap-secondary px-4 py-2 text-xs"
                >
                  FINISH EARLY
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
