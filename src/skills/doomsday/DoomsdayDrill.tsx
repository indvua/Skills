import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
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

function toInputDateValue(d: DoomsdayDate): string {
  const yyyy = String(d.year).padStart(4, '0');
  const mm = String(d.month).padStart(2, '0');
  const dd = String(d.day).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function DoomsdayBriefing({ onStartDrill }: SkillBriefingProps) {
  const [sampleDate, setSampleDate] = useState<DoomsdayDate>({
    year: 2026,
    month: 7,
    day: 4,
  });
  const [revealed, setRevealed] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  const breakdown = useMemo(
    () => calculateDoomsdayBreakdown(sampleDate),
    [sampleDate]
  );

  const toggleChip = (index: 0 | 1 | 2) => {
    audioEngine.playClick();
    setRevealed((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const handleDateChange = (raw: string) => {
    const parts = raw.split('-').map(Number);
    if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
      setSampleDate({ year: parts[0], month: parts[1], day: parts[2] });
      setRevealed([false, false, false]);
    }
  };

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Date Selector + Randomize Bar */}
      <div className="hw-well flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            TARGET DATE
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F5F5F5]">
            {formatDoomsdayDate(sampleDate)}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="Pick target date"
            value={toInputDateValue(sampleDate)}
            onChange={(e) => handleDateChange(e.target.value)}
            className="rounded-[2px] border border-[#262626] bg-[#141414] px-2.5 py-1.5 font-mono text-xs text-[#F5F5F5] outline-none focus:border-[#FF5500]"
          />
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setSampleDate(generateRandomDate({ minYear: 1900, maxYear: 2099 }));
              setRevealed([false, false, false]);
            }}
            className="hw-keycap-secondary px-3 py-1.5 text-[11px]"
          >
            [ RANDOM DATE ]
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

      {/* 3 Clickable Calculation Chips */}
      <div className="grid gap-3 md:grid-cols-3">
        <button
          type="button"
          onClick={() => toggleChip(0)}
          className={`flex min-h-[120px] flex-col justify-between rounded-[2px] border p-4 text-left transition active:translate-y-[1px] ${
            revealed[0]
              ? 'border-[#FF5500] bg-[#141414]'
              : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FF5500]'
          }`}
        >
          <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            <span>01 // CENTURY ANCHOR</span>
            <span className="text-[#FF5500]">
              {revealed[0] ? '[OPEN]' : '[REVEAL]'}
            </span>
          </div>
          {revealed[0] ? (
            <div className="font-mono text-lg font-bold tabular-nums text-[#F5F5F5]">
              {Math.floor(sampleDate.year / 100) * 100}s →{' '}
              <span className="text-[#FF5500]">
                {SHORT_WEEKDAYS[breakdown.centuryAnchor].toUpperCase()} (
                {breakdown.centuryAnchor})
              </span>
            </div>
          ) : (
            <div className="font-mono text-xs text-[#888888]">
              CLICK CHIP TO COMPUTE CENTURY BASE
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleChip(1)}
          className={`flex min-h-[120px] flex-col justify-between rounded-[2px] border p-4 text-left transition active:translate-y-[1px] ${
            revealed[1]
              ? 'border-[#FF5500] bg-[#141414]'
              : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FF5500]'
          }`}
        >
          <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            <span>02 // YEAR DOOMSDAY</span>
            <span className="text-[#FF5500]">
              {revealed[1] ? '[OPEN]' : '[REVEAL]'}
            </span>
          </div>
          {revealed[1] ? (
            <div>
              <div className="font-mono text-xs text-[#888888] tabular-nums">
                {breakdown.centuryAnchor} + {breakdown.twelves} +{' '}
                {breakdown.remainder} + {breakdown.fours} (mod 7)
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#FF5500]">
                {SHORT_WEEKDAYS[breakdown.yearDoomsday].toUpperCase()} (
                {breakdown.yearDoomsday})
              </div>
            </div>
          ) : (
            <div className="font-mono text-xs text-[#888888]">
              CLICK CHIP FOR YY/12 + REM + REM/4
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleChip(2)}
          className={`flex min-h-[120px] flex-col justify-between rounded-[2px] border p-4 text-left transition active:translate-y-[1px] ${
            revealed[2]
              ? 'border-[#FF5500] bg-[#141414]'
              : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FF5500]'
          }`}
        >
          <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            <span>03 // MONTH → WEEKDAY</span>
            <span className="text-[#FF5500]">
              {revealed[2] ? '[OPEN]' : '[REVEAL]'}
            </span>
          </div>
          {revealed[2] ? (
            <div>
              <div className="font-mono text-xs text-[#888888] tabular-nums">
                {MONTH_NAMES[sampleDate.month - 1].slice(0, 3).toUpperCase()}{' '}
                {breakdown.monthAnchorDay} ({breakdown.dayOffset >= 0 ? '+' : ''}
                {breakdown.dayOffset}D)
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#FF5500]">
                {breakdown.weekdayName.toUpperCase()}
              </div>
            </div>
          ) : (
            <div className="font-mono text-xs text-[#888888]">
              CLICK CHIP TO OFFSET FROM ANCHOR
            </div>
          )}
        </button>
      </div>

      {/* 1-Line Cheat-Sheet Strip */}
      <div className="border-t border-[#262626] pt-2.5 font-mono text-[10px] text-[#888888]">
        CENTURY: 18=FRI 19=WED 20=TUE 21=SUN | ANCHORS: 4/4 6/6 8/8 10/10 12/12 · 5/9 9/5 7/11 11/7 · MAR 14 · JAN 3/4 · FEB 28/29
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

  const spawnNextDate = useCallback((range: 'modern' | 'wide') => {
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
  }, []);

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
          ? `[HIT] ${formatDoomsdayDate(currentDate)} = ${breakdown.weekdayName.toUpperCase()}`
          : `[MISS] ${formatDoomsdayDate(currentDate)} WAS ${breakdown.weekdayName.toUpperCase()} (PICKED ${WEEKDAYS[weekdayIndex].toUpperCase()})`,
        detail: `${MONTH_NAMES[currentDate.month - 1].slice(0, 3).toUpperCase()} ${breakdown.monthAnchorDay} = ${SHORT_WEEKDAYS[breakdown.yearDoomsday].toUpperCase()}, ${sign}${breakdown.dayOffset}D`,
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] pb-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCenturyRange('modern');
              spawnNextDate('modern');
            }}
            className={
              centuryRange === 'modern'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            1900–2099
          </button>
          <button
            type="button"
            onClick={() => {
              setCenturyRange('wide');
              spawnNextDate('wide');
            }}
            className={
              centuryRange === 'wide'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            1800–2199
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="hw-keycap-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
        >
          {showHint ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showHint ? 'HIDE HINT [H]' : 'ANCHOR HINT [H]'}
        </button>
      </div>

      <div className="flex flex-col items-center py-2 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          COMPUTE WEEKDAY
        </div>
        <div className="hw-well mt-2 px-8 py-4">
          <div className="font-mono text-3xl font-bold tabular-nums text-[#F5F5F5]">
            {formatDoomsdayDate(currentDate)}
          </div>
          {breakdown.isLeap && (
            <div className="mt-1 font-mono text-[10px] uppercase text-[#FF5500]">
              [ LEAP YEAR ]
            </div>
          )}
        </div>

        {showHint && (
          <div className="hw-well mt-3 px-4 py-2 font-mono text-xs text-[#FF5500]">
            CENTURY {SHORT_WEEKDAYS[breakdown.centuryAnchor].toUpperCase()} ·
            YEAR {SHORT_WEEKDAYS[breakdown.yearDoomsday].toUpperCase()} · ANCHOR{' '}
            {MONTH_NAMES[currentDate.month - 1].slice(0, 3).toUpperCase()}{' '}
            {breakdown.monthAnchorDay}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
        {WEEKDAYS.map((dayName, idx) => (
          <button
            key={dayName}
            type="button"
            onClick={() => handleGuess(idx)}
            className="hw-keycap-secondary flex flex-col items-center py-3 text-xs"
          >
            <span className="text-[10px] text-[#888888]">[{idx}]</span>
            <span className="mt-0.5 text-sm font-bold text-[#F5F5F5]">
              {SHORT_WEEKDAYS[idx].toUpperCase()}
            </span>
          </button>
        ))}
      </div>

      {lastFeedback && (
        <div
          className={`border px-3 py-2 text-center font-mono text-xs rounded-[2px] ${
            lastFeedback.correct
              ? 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5]'
              : 'border-[#FF5500] bg-[#1A120E] text-[#FF5500]'
          }`}
        >
          <div>{lastFeedback.message}</div>
          <div className="mt-0.5 text-[10px] text-[#888888]">
            {lastFeedback.detail}
          </div>
        </div>
      )}
    </div>
  );
}
