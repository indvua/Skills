import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillDrillProps } from '../../core/types';
import {
  calculateDoomsdayBreakdown,
  formatDoomsdayDate,
  generateRandomDate,
  MONTH_NAMES,
  monthFromDoomsdayItemId,
  SHORT_WEEKDAYS,
  WEEKDAYS,
  type DoomsdayDate,
} from './doomsdayMath';

export function DoomsdayBriefingInteractive() {
  const [sampleDate, setSampleDate] = useState<DoomsdayDate>({
    year: 2026,
    month: 7,
    day: 4,
  });

  const breakdown = useMemo(
    () => calculateDoomsdayBreakdown(sampleDate),
    [sampleDate]
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-base font-bold text-amber-300">
          {formatDoomsdayDate(sampleDate)} → {breakdown.weekdayName}
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setSampleDate(generateRandomDate({ minYear: 1900, maxYear: 2099 }));
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          New Random Date
        </button>
      </div>

      <div className="grid gap-2 text-xs sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
          <div className="text-slate-400">1. Century Anchor</div>
          <div className="mt-1 font-mono font-bold text-slate-100">
            {Math.floor(sampleDate.year / 100) * 100}s →{' '}
            {SHORT_WEEKDAYS[breakdown.centuryAnchor]} ({breakdown.centuryAnchor})
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
          <div className="text-slate-400">2. Year Doomsday</div>
          <div className="mt-1 font-mono font-bold text-slate-100">
            {breakdown.centuryAnchor}+{breakdown.twelves}+{breakdown.remainder}+
            {breakdown.fours} ≡ {SHORT_WEEKDAYS[breakdown.yearDoomsday]}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
          <div className="text-slate-400">3. Month Anchor</div>
          <div className="mt-1 font-mono font-bold text-slate-100">
            {MONTH_NAMES[sampleDate.month - 1].slice(0, 3)}{' '}
            {breakdown.monthAnchorDay} ({breakdown.dayOffset >= 0 ? '+' : ''}
            {breakdown.dayOffset}d)
          </div>
        </div>
      </div>
    </div>
  );
}

export function DoomsdayDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [centuryRange, setCenturyRange] = useState<'modern' | 'wide'>('modern');
  const [showHint, setShowHint] = useState(false);
  const [currentDate, setCurrentDate] = useState<DoomsdayDate>(() =>
    generateRandomDate({
      minYear: 1900,
      maxYear: 2099,
      targetMonth: nextDueItem
        ? monthFromDoomsdayItemId(nextDueItem.itemId)
        : undefined,
    })
  );
  const [lastFeedback, setLastFeedback] = useState<{
    correct: boolean;
    message: string;
    detail: string;
  } | null>(null);

  const questionStartRef = useRef<number>(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const breakdown = useMemo(
    () => calculateDoomsdayBreakdown(currentDate),
    [currentDate]
  );

  const spawnNextDate = useCallback(
    (range: 'modern' | 'wide') => {
      const dueMonth =
        nextDueRef.current && Math.random() < 0.65
          ? monthFromDoomsdayItemId(nextDueRef.current.itemId)
          : undefined;
      setCurrentDate(
        generateRandomDate({
          minYear: range === 'modern' ? 1900 : 1800,
          maxYear: range === 'modern' ? 2099 : 2199,
          targetMonth: dueMonth,
        })
      );
      setShowHint(false);
      questionStartRef.current = performance.now();
    },
    []
  );

  const handleGuess = useCallback(
    (weekdayIndex: number) => {
      if (isPaused) return;
      const correct = weekdayIndex === breakdown.weekdayIndex;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `doomsday_month_${currentDate.month}`,
        prompt: formatDoomsdayDate(currentDate),
        expected: breakdown.weekdayName,
        actual: WEEKDAYS[weekdayIndex],
        correct,
        responseTimeMs: elapsed,
      });

      const sign = breakdown.dayOffset >= 0 ? '+' : '';
      setLastFeedback({
        correct,
        message: correct
          ? `${formatDoomsdayDate(currentDate)} is ${breakdown.weekdayName}!`
          : `${formatDoomsdayDate(currentDate)} was ${breakdown.weekdayName} (you picked ${WEEKDAYS[weekdayIndex]})`,
        detail: `Anchor ${MONTH_NAMES[currentDate.month - 1].slice(0, 3)} ${breakdown.monthAnchorDay} = ${SHORT_WEEKDAYS[breakdown.yearDoomsday]}, ${sign}${breakdown.dayOffset} days → ${SHORT_WEEKDAYS[breakdown.weekdayIndex]}`,
      });

      spawnNextDate(centuryRange);
    },
    [
      breakdown,
      centuryRange,
      currentDate,
      isPaused,
      onRecordResult,
      spawnNextDate,
    ]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '0' && e.key <= '6') {
        handleGuess(Number(e.key));
      } else if (e.key.toLowerCase() === 'h') {
        setShowHint((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGuess, isPaused]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => {
              setCenturyRange('modern');
              spawnNextDate('modern');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              centuryRange === 'modern'
                ? 'bg-amber-500/20 text-amber-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            1900–2099
          </button>
          <button
            type="button"
            onClick={() => {
              setCenturyRange('wide');
              spawnNextDate('wide');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              centuryRange === 'wide'
                ? 'bg-amber-500/20 text-amber-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            1800–2199
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-amber-500/40 hover:text-amber-200"
        >
          {showHint ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showHint ? 'Hide Anchor Hint (H)' : 'Show Anchor Hint (H)'}
        </button>
      </div>

      {/* Date Prompt */}
      <div className="flex flex-col items-center py-3 text-center">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-slate-400">
          <Calendar className="h-4 w-4 text-amber-400" />
          Compute Weekday
        </div>
        <div className="mt-3 rounded-2xl border border-amber-500/30 bg-slate-950 px-8 py-5 shadow-inner">
          <div className="font-mono text-3xl font-black text-amber-300 sm:text-4xl">
            {formatDoomsdayDate(currentDate)}
          </div>
          {breakdown.isLeap && (
            <span className="mt-2 inline-block rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
              Leap Year
            </span>
          )}
        </div>

        {showHint && (
          <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-2.5 font-mono text-xs text-amber-200">
            Century: {SHORT_WEEKDAYS[breakdown.centuryAnchor]} ({breakdown.centuryAnchor}) •{' '}
            Year Doomsday: {SHORT_WEEKDAYS[breakdown.yearDoomsday]} •{' '}
            Month Anchor: {MONTH_NAMES[currentDate.month - 1].slice(0, 3)}{' '}
            {breakdown.monthAnchorDay}
          </div>
        )}
      </div>

      {/* Weekday Selection Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-7">
        {WEEKDAYS.map((dayName, idx) => (
          <button
            key={dayName}
            type="button"
            onClick={() => handleGuess(idx)}
            className="group flex flex-col items-center rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-3 transition hover:border-amber-400 hover:bg-amber-500/10"
          >
            <span className="font-mono text-xs text-slate-500 group-hover:text-amber-300">
              [{idx}]
            </span>
            <span className="mt-0.5 text-sm font-bold text-slate-100">
              {SHORT_WEEKDAYS[idx]}
            </span>
          </button>
        ))}
      </div>

      {lastFeedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-center text-sm ${
            lastFeedback.correct
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          <div className="font-semibold">{lastFeedback.message}</div>
          <div className="mt-0.5 font-mono text-xs opacity-85">
            {lastFeedback.detail}
          </div>
        </div>
      )}
    </div>
  );
}
