import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Globe } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import { DualRingClockSvg, UtcOffsetDialSvg } from './UtcClockSvg';
import {
  clampOffset,
  convertTimezone,
  format12h,
  format24h,
  formatDayShift,
  formatMilitaryCompact,
  formatOffsetLabel,
  generateUtcDrillQuestion,
  militarySpoken,
  QUICK_HUB_OFFSETS,
  UTC_ZONE_MAP,
  type UtcDrillQuestion,
} from './utcClockData';

const MINUTE_PRESETS = [0, 15, 30, 45] as const;

export function UtcClockBriefing({ onStartDrill }: SkillBriefingProps) {
  const [hour, setHour] = useState(17);
  const [minute, setMinute] = useState(30);

  const stepHour = useCallback((delta: number) => {
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 980, durationMs: 14 });
    setHour((prev) => (prev + delta + 24) % 24);
  }, []);

  const flipRing = useCallback(() => {
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 1220, durationMs: 16 });
    setHour((prev) => (prev + 12) % 24);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepHour(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepHour(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        flipRing();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipRing, stepHour]);

  const time12 = format12h(hour, minute);
  const ruleLine =
    hour === 0
      ? '00:XX IS MIDNIGHT → 12:XX AM'
      : hour < 12
        ? `01–11 KEEP HOUR → ${time12.label}`
        : hour === 12
          ? '12:XX IS NOON → 12:XX PM'
          : `${hour} − 12 = ${time12.hour12} PM`;

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px]">
        <span className="text-[#888888]">
          USE <strong className="text-[#F5F5F5]">← / →</strong> FOR HOURS,{' '}
          <strong className="text-[#F5F5F5]">↑ / ↓</strong> TO FLIP INNER/OUTER RING
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid items-center gap-3 md:grid-cols-[auto_1fr]">
        <div className="hw-well flex flex-col items-center gap-2 p-3">
          <DualRingClockSvg
            hour={hour}
            minute={minute}
            interactive
            onSelectHour={(h) => {
              void audioEngine.unlockAudio();
              audioEngine.playClick({ frequency: 1120, durationMs: 14 });
              setHour(h);
            }}
            size={232}
          />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepHour(-1)}
              aria-label="Previous hour"
              className="hw-keycap-secondary px-2.5 py-1 text-xs"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={flipRing}
              className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
            >
              {hour < 12 ? 'RING: AM → +12H' : 'RING: PM → -12H'}
            </button>
            <button
              type="button"
              onClick={() => stepHour(1)}
              aria-label="Next hour"
              className="hw-keycap-secondary px-2.5 py-1 text-xs"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="hw-well space-y-2 p-3.5">
            <div className="flex items-center justify-between text-[10px] text-[#888888]">
              <span>LIVE 24H READOUT</span>
              <span className="text-[#FF5500]">{hour < 12 ? 'INNER RING (AM)' : 'OUTER RING (PM)'}</span>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#262626] pb-2">
              <span className="text-3xl font-bold tabular-nums text-[#FF5500]">
                {format24h(hour, minute)}
              </span>
              <span className="text-lg font-bold tabular-nums text-[#F5F5F5]">
                {time12.label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-[#888888]">MILITARY: </span>
                <strong className="text-[#F5F5F5]">{formatMilitaryCompact(hour, minute)}</strong>
              </div>
              <div className="text-right">
                <span className="text-[#888888]">RULE: </span>
                <strong className="text-[#FF5500]">{ruleLine}</strong>
              </div>
            </div>

            <div className="border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-[10px] text-[#888888] rounded-[2px]">
              RADIO CALL: <span className="font-bold text-[#F5F5F5]">{militarySpoken(hour, minute)}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] text-[#888888]">MIN:</span>
              {MINUTE_PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    void audioEngine.unlockAudio();
                    audioEngine.playClick();
                    setMinute(m);
                  }}
                  className={
                    minute === m
                      ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                      : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                  }
                >
                  :{String(m).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="hw-well p-3 text-[11px]">
              <div className="text-[10px] font-bold text-[#FF5500]">01 // ±12 DECODE RULE</div>
              <p className="mt-1 leading-relaxed text-[#888888]">
                <strong className="text-[#F5F5F5]">13:00–23:59</strong>: subtract 12 for PM (19:00 → 7 PM).{' '}
                <strong className="text-[#F5F5F5]">00:XX</strong> is midnight (12 AM);{' '}
                <strong className="text-[#F5F5F5]">12:XX</strong> is noon (12 PM).
              </p>
            </div>
            <div className="hw-well p-3 text-[11px]">
              <div className="text-[10px] font-bold text-[#FF5500]">02 // ZULU BRIDGE MATH</div>
              <p className="mt-1 leading-relaxed text-[#888888]">
                <strong className="text-[#F5F5F5]">UTC = LOCAL − OFFSET</strong>. Then{' '}
                <strong className="text-[#F5F5F5]">TARGET = UTC + TARGET_OFFSET</strong>.
                &lt;00:00 shifts <strong className="text-[#FF5500]">-1 DAY</strong>; ≥24:00 shifts{' '}
                <strong className="text-[#FF5500]">+1 DAY</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UtcClockSandbox({ onStartDrill }: SkillBriefingProps) {
  const [hour, setHour] = useState(14);
  const [minute, setMinute] = useState(30);
  const [originOffset, setOriginOffset] = useState(-5);
  const [targetOffset, setTargetOffset] = useState(9);

  const originZone = UTC_ZONE_MAP[originOffset] ?? UTC_ZONE_MAP[0];
  const targetZone = UTC_ZONE_MAP[targetOffset] ?? UTC_ZONE_MAP[0];

  const zuluTime = useMemo(
    () => convertTimezone(hour, minute, originOffset, 0),
    [hour, minute, originOffset]
  );

  const converted = useMemo(
    () => convertTimezone(hour, minute, originOffset, targetOffset),
    [hour, minute, originOffset, targetOffset]
  );

  const stepTarget = useCallback((delta: number) => {
    void audioEngine.unlockAudio();
    audioEngine.playFeedback('spin');
    setTargetOffset((prev) => clampOffset(prev + delta));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 960, durationMs: 14 });
        setHour((h) => (h + 23) % 24);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 960, durationMs: 14 });
        setHour((h) => (h + 1) % 24);
      } else if (e.key === '[') {
        e.preventDefault();
        stepTarget(-1);
      } else if (e.key === ']') {
        e.preventDefault();
        stepTarget(1);
      } else if (e.code === 'Space') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 1180, durationMs: 16 });
        setHour((h) => (h + 12) % 24);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepTarget]);

  const target12 = format12h(converted.hour, converted.minute);
  const deltaStr =
    converted.deltaHours === 0
      ? '±0H'
      : converted.deltaHours > 0
        ? `+${converted.deltaHours}H`
        : `${converted.deltaHours}H`;

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[10px]">
        <span className="text-[#888888]">
          DRAG/CLICK 24H DIAL OR UTC ARC · KEYS: <strong className="text-[#F5F5F5]">←/→</strong> HOUR ·{' '}
          <strong className="text-[#F5F5F5]">[ / ]</strong> TARGET UTC ·{' '}
          <strong className="text-[#F5F5F5]">SPACE</strong> ±12H
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ LAUNCH 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-[auto_1fr]">
        {/* Left: Origin Clock + Origin Zone */}
        <div className="hw-well flex flex-col items-center gap-2.5 p-3">
          <div className="flex w-full items-center justify-between text-[10px]">
            <span className="text-[#888888]">ORIGIN CLOCK</span>
            <span className="font-bold text-[#F5F5F5]">
              {originZone.hub} ({formatOffsetLabel(originOffset)})
            </span>
          </div>

          <DualRingClockSvg
            hour={hour}
            minute={minute}
            interactive
            onSelectHour={(h) => {
              void audioEngine.unlockAudio();
              audioEngine.playClick({ frequency: 1120, durationMs: 14 });
              setHour(h);
            }}
            size={220}
          />

          <div className="flex flex-wrap justify-center gap-1">
            {MINUTE_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  void audioEngine.unlockAudio();
                  audioEngine.playClick();
                  setMinute(m);
                }}
                className={
                  minute === m
                    ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                    : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                }
              >
                :{String(m).padStart(2, '0')}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playClick();
                setHour((h) => (h + 12) % 24);
              }}
              className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
            >
              ±12H
            </button>
          </div>

          <div className="w-full border-t border-[#262626] pt-2">
            <div className="mb-1 flex items-center justify-between text-[10px] text-[#888888]">
              <span>ORIGIN OFFSET</span>
              <span className="text-[#F5F5F5]">
                {originZone.city.toUpperCase()}
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {QUICK_HUB_OFFSETS.map((off) => {
                const z = UTC_ZONE_MAP[off];
                const active = originOffset === off;
                return (
                  <button
                    key={off}
                    type="button"
                    onClick={() => {
                      void audioEngine.unlockAudio();
                      audioEngine.playClick();
                      setOriginOffset(off);
                    }}
                    className={
                      active
                        ? 'hw-keycap-primary px-1.5 py-0.5 text-[9px]'
                        : 'hw-keycap-secondary px-1.5 py-0.5 text-[9px]'
                    }
                  >
                    {z.hub} {off >= 0 ? `+${off}` : off}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Global UTC Offset Dial + Telemetry */}
        <div className="flex flex-col gap-2.5">
          <div className="hw-well flex flex-col items-center gap-2 p-3">
            <div className="flex w-full items-center justify-between text-[10px]">
              <span className="flex items-center gap-1 text-[#888888]">
                <Globe className="h-3.5 w-3.5 text-[#FF5500]" />
                GLOBAL UTC OFFSET DIAL (UTC-8 TO UTC+9)
              </span>
              <span className="font-bold text-[#FF5500]">
                {targetZone.hub} · {targetZone.city.toUpperCase()}
              </span>
            </div>

            <UtcOffsetDialSvg
              originOffset={originOffset}
              targetOffset={targetOffset}
              onSelectTargetOffset={(off) => {
                void audioEngine.unlockAudio();
                audioEngine.playFeedback('spin');
                setTargetOffset(off);
              }}
            />

            <div className="flex w-full items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => stepTarget(-1)}
                disabled={targetOffset <= -8}
                className="hw-keycap-secondary px-3 py-1 text-[10px] disabled:opacity-40"
              >
                [ −1H ]
              </button>
              <div className="text-center text-xs tabular-nums">
                <span className="text-[#888888]">SHIFT: </span>
                <span className="font-bold text-[#FF5500]">{deltaStr}</span>
                <span className="mx-2 text-[#262626]">|</span>
                <span className="text-[#888888]">ZULU: </span>
                <span className="font-bold text-[#F5F5F5]">
                  {formatMilitaryCompact(zuluTime.hour, zuluTime.minute, true)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => stepTarget(1)}
                disabled={targetOffset >= 9}
                className="hw-keycap-secondary px-3 py-1 text-[10px] disabled:opacity-40"
              >
                [ +1H ]
              </button>
            </div>
          </div>

          {/* Target Result Box */}
          <div className="hw-well grid grid-cols-3 items-center gap-2 p-3 tabular-nums">
            <div>
              <div className="text-[9px] text-[#888888]">TARGET 24H</div>
              <div className="text-2xl font-bold text-[#FF5500]">
                {format24h(converted.hour, converted.minute)}
              </div>
            </div>
            <div>
              <div className="text-[9px] text-[#888888]">TARGET 12H</div>
              <div className="text-base font-bold text-[#F5F5F5]">
                {target12.label}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[9px] text-[#888888]">CALENDAR</div>
              <div
                className={`inline-block border px-2 py-0.5 text-[11px] font-bold rounded-[2px] ${
                  converted.dayShift === 0
                    ? 'border-[#262626] bg-[#141414] text-[#F5F5F5]'
                    : 'border-[#FF5500] bg-[#1A120E] text-[#FF5500]'
                }`}
              >
                {formatDayShift(converted.dayShift)}
              </div>
            </div>
          </div>

          {/* 7-Hub World Board */}
          <div className="hw-well p-2.5">
            <div className="mb-1.5 text-[9px] uppercase tracking-wider text-[#888888]">
              SIMULTANEOUS GLOBAL HUB BOARD
            </div>
            <div className="grid grid-cols-4 gap-1 sm:grid-cols-7">
              {QUICK_HUB_OFFSETS.map((off) => {
                const z = UTC_ZONE_MAP[off];
                const t = convertTimezone(hour, minute, originOffset, off);
                const isTarget = off === targetOffset;
                return (
                  <button
                    key={off}
                    type="button"
                    onClick={() => {
                      void audioEngine.unlockAudio();
                      audioEngine.playFeedback('spin');
                      setTargetOffset(off);
                    }}
                    className={`rounded-[2px] border p-1.5 text-left transition ${
                      isTarget
                        ? 'border-[#FF5500] bg-[#1A120E]'
                        : 'border-[#262626] bg-[#141414] hover:border-[#FF5500]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px]">
                      <span className={isTarget ? 'font-bold text-[#FF5500]' : 'text-[#888888]'}>
                        {z.hub}
                      </span>
                      <span className="text-[#888888]">{off >= 0 ? `+${off}` : off}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-bold tabular-nums text-[#F5F5F5]">
                      {format24h(t.hour, t.minute)}
                    </div>
                    <div className="text-[8px] text-[#FF5500]">
                      {t.dayShift === 0 ? 'TODAY' : t.dayShift === 1 ? '+1D' : '-1D'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UtcClockDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [question, setQuestion] = useState<UtcDrillQuestion>(() =>
    generateUtcDrillQuestion(nextDueItem?.itemId)
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const scheduledRef = useRef(scheduledItems);
  scheduledRef.current = scheduledItems;

  const pickNext = useCallback((excludeItemId: string) => {
    const dueSorted = [...scheduledRef.current].sort(
      (a, b) => new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
    );
    const candidateItemId =
      dueSorted.length > 0 && Math.random() < 0.65
        ? dueSorted.find((item) => item.itemId !== excludeItemId)?.itemId ?? dueSorted[0].itemId
        : undefined;

    let nextQ = generateUtcDrillQuestion(candidateItemId);
    if (nextQ.itemId === excludeItemId && dueSorted.length > 1) {
      const alt = dueSorted.find((i) => i.itemId !== excludeItemId);
      if (alt) nextQ = generateUtcDrillQuestion(alt.itemId);
    }
    setQuestion(nextQ);
    startRef.current = performance.now();
  }, []);

  const handleSelectChoice = useCallback(
    (choice: string) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();

      const correct = choice === question.expected;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: question.itemId,
        prompt: question.promptTitle,
        expected: question.expected,
        actual: choice,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${question.explanation}`
          : `[MISS] EXPECTED ${question.expected} — ${question.explanation}`,
      });

      pickNext(question.itemId);
    },
    [isPaused, onRecordResult, pickNext, question]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (question.choices[idx]) {
          e.preventDefault();
          handleSelectChoice(question.choices[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectChoice, isPaused, question.choices]);

  return (
    <div className="space-y-4 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-2.5 text-[11px]">
        <span className="border border-[#FF5500] bg-[#141414] px-2 py-0.5 font-bold text-[#FF5500] rounded-[2px]">
          {question.categoryLabel}
        </span>
        <span className="text-[#888888]">PRESS [1–4] OR TAP ANSWER</span>
      </div>

      {/* Prompt Display Stage */}
      <div className="hw-well p-4">
        <div className="text-center text-xs uppercase tracking-wider text-[#888888]">
          {question.promptTitle}
        </div>

        {question.mode === 'MIL_TO_12' || question.mode === '12_TO_MIL' ? (
          <div className="mt-3 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
            {question.showAnalogHint && (
              <DualRingClockSvg
                hour={question.originHour}
                minute={question.originMinute}
                size={164}
              />
            )}
            <div className="rounded-[2px] border border-[#262626] bg-[#141414] px-6 py-4 text-center">
              <div className="text-[10px] text-[#888888]">
                {question.mode === 'MIL_TO_12' ? '24H MILITARY INPUT' : '12H CIVILIAN INPUT'}
              </div>
              <div className="mt-1 text-4xl font-bold tabular-nums tracking-wider text-[#FF5500]">
                {question.mode === 'MIL_TO_12'
                  ? format24h(question.originHour, question.originMinute)
                  : format12h(question.originHour, question.originMinute).label}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-[2px] border border-[#262626] bg-[#141414] p-3 text-center">
              <div className="text-[10px] text-[#888888]">
                ORIGIN // {question.originHub} ({formatOffsetLabel(question.originOffset)})
              </div>
              <div className="mt-1 text-3xl font-bold tabular-nums text-[#F5F5F5]">
                {format24h(question.originHour, question.originMinute)}
              </div>
            </div>

            <div className="px-2 text-center text-xs font-bold text-[#FF5500]">
              ──▶ {formatOffsetLabel(question.targetOffset)}
            </div>

            <div className="rounded-[2px] border border-[#FF5500] bg-[#141414] p-3 text-center">
              <div className="text-[10px] text-[#FF5500]">
                TARGET // {question.targetHub} ({formatOffsetLabel(question.targetOffset)})
              </div>
              <div className="mt-1 text-3xl font-bold tabular-nums text-[#FF5500]">
                ??:??
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4 Tactile Choice Keycaps */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {question.choices.map((choice, idx) => (
          <button
            key={choice}
            type="button"
            onClick={() => handleSelectChoice(choice)}
            className="hw-keycap-secondary flex items-center justify-between px-4 py-3.5 text-left text-sm tabular-nums"
          >
            <span className="font-bold text-[#F5F5F5]">{choice}</span>
            <span className="ml-2 text-[11px] text-[#888888]">[{idx + 1}]</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`rounded-[2px] border px-3 py-2 text-center text-xs ${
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
