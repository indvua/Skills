import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import { BinaryHandSvg } from './BinaryHandSvg';
import {
  FINGER_BITS,
  formatBinary10,
  formatHex3,
  SEED_TARGETS,
  valueFromBinaryItemId,
} from './binaryFingersData';

const KEY_TO_BIT = Object.fromEntries(FINGER_BITS.map((b) => [b.keyCode, b.value]));

export function BinaryFingersBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="hw-well px-3.5 py-2.5 font-mono text-[11px] text-[#F5F5F5]">
        EACH FINGER IS A POWER OF 2. RAISE OR CURL FINGERS TO REPRESENT ANY
        INTEGER FROM 0 TO 1,023 (0x000 TO 0x3FF).
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
        {FINGER_BITS.map((bit) => (
          <div
            key={bit.value}
            className="hw-well flex items-center justify-between px-2.5 py-2 font-mono text-xs"
          >
            <div>
              <span className="font-bold text-[#FF5500]">{bit.value}</span>
              <span className="ml-1.5 text-[10px] text-[#888888]">
                {bit.hand}-{bit.finger.toUpperCase()}
              </span>
            </div>
            <span className="rounded-[2px] border border-[#262626] bg-[#141414] px-1.5 py-0.5 text-[10px] font-bold text-[#F5F5F5]">
              {bit.keyLabel}
            </span>
          </div>
        ))}
      </div>

      <div className="hw-well grid gap-2 p-3 font-mono text-xs sm:grid-cols-3">
        <div>
          <span className="text-[#888888]">RIGHT HAND: </span>
          <strong className="text-[#F5F5F5]">16 + 8 + 4 + 2 + 1 = 31</strong>
        </div>
        <div>
          <span className="text-[#888888]">LEFT HAND: </span>
          <strong className="text-[#F5F5F5]">512..32 (×32)</strong>
        </div>
        <div>
          <span className="text-[#888888]">HEX TRICK: </span>
          <strong className="text-[#FF5500]">4-BIT NIBBLES (8-4-2-1)</strong>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#262626] pt-3">
        <span className="font-mono text-[11px] text-[#888888]">
          KEYS: [A S D F G] LEFT · [H J K L ;] RIGHT · [SPACE] CLEAR
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-4 py-2 text-xs"
        >
          [ LAUNCH 60S DRILL ]
        </button>
      </div>
    </div>
  );
}

export function BinaryFingersSandbox({ onStartDrill }: SkillBriefingProps) {
  const [value, setValue] = useState(42);

  const toggleBit = useCallback((bitValue: number) => {
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 1200, durationMs: 18, gain: 0.1 });
    setValue((prev) => prev ^ bitValue);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const bit = KEY_TO_BIT[e.code];
      if (bit !== undefined) {
        e.preventDefault();
        toggleBit(bit);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setValue(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleBit]);

  const activeTerms = FINGER_BITS.filter((b) => (value & b.value) !== 0).map(
    (b) => b.value
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-2.5 sm:grid-cols-3">
        <div className="hw-well p-3 font-mono">
          <div className="text-[10px] uppercase tracking-wider text-[#888888]">
            DECIMAL
          </div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-[#FF5500]">
            {value}
          </div>
        </div>
        <div className="hw-well p-3 font-mono">
          <div className="text-[10px] uppercase tracking-wider text-[#888888]">
            HEXADECIMAL
          </div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-[#F5F5F5]">
            {formatHex3(value)}
          </div>
        </div>
        <div className="hw-well p-3 font-mono">
          <div className="text-[10px] uppercase tracking-wider text-[#888888]">
            10-BIT BINARY
          </div>
          <div className="mt-2 text-lg font-bold tracking-widest tabular-nums text-[#F5F5F5]">
            {formatBinary10(value)}
          </div>
        </div>
      </div>

      <div className="hw-well flex flex-col items-center p-4">
        <BinaryHandSvg value={value} onToggleBit={toggleBit} />
        <div className="mt-2 font-mono text-xs text-[#888888]">
          SUM:{' '}
          <span className="text-[#F5F5F5]">
            {activeTerms.length > 0 ? activeTerms.join(' + ') : '0'}
          </span>{' '}
          = <strong className="text-[#FF5500]">{value}</strong>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setValue(0)}
            className="hw-keycap-secondary px-3 py-1.5 text-[11px]"
          >
            CLEAR [0]
          </button>
          {[15, 42, 255, 512, 1023].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setValue(preset)}
              className="hw-keycap-secondary px-2.5 py-1.5 text-[11px]"
            >
              {preset}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-4 py-2 text-xs"
        >
          [ LAUNCH 60S DRILL ]
        </button>
      </div>
    </div>
  );
}

export function BinaryFingersDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [displayMode, setDisplayMode] = useState<'dec' | 'hex' | 'mixed'>('mixed');
  const [target, setTarget] = useState<number>(() =>
    nextDueItem ? valueFromBinaryItemId(nextDueItem.itemId) : 42
  );
  const [showAsHex, setShowAsHex] = useState(false);
  const [value, setValue] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(
    null
  );

  const questionStartRef = useRef<number>(performance.now());

  const pickNextTarget = useCallback(
    (exclude?: number) => {
      const dueSorted = [...scheduledItems].sort(
        (a, b) => new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
      );
      let next =
        dueSorted.length > 0 && Math.random() < 0.55
          ? valueFromBinaryItemId(dueSorted[0].itemId)
          : Math.floor(Math.random() * 1023) + 1;

      if (next === exclude) {
        next = SEED_TARGETS[Math.floor(Math.random() * SEED_TARGETS.length)];
        if (next === exclude) next = ((next + 17) % 1023) + 1;
      }

      setTarget(next);
      setValue(0);
      setShowAsHex(
        displayMode === 'hex' ? true : displayMode === 'dec' ? false : Math.random() < 0.45
      );
      questionStartRef.current = performance.now();
    },
    [displayMode, scheduledItems]
  );

  const submitAnswer = useCallback(
    (submittedValue: number) => {
      if (isPaused) return;
      const correct = submittedValue === target;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `bin_${target}`,
        prompt: showAsHex ? formatHex3(target) : String(target),
        expected: formatBinary10(target),
        actual: formatBinary10(submittedValue),
        correct,
        responseTimeMs: elapsed,
      });

      if (correct) {
        audioEngine.playFeedback('success');
        setFeedback({
          correct: true,
          message: `[HIT] ${target} (${formatHex3(target)}) = ${formatBinary10(target)}`,
        });
        pickNextTarget(target);
      } else {
        audioEngine.playFeedback('error');
        setFeedback({
          correct: false,
          message: `[MISS] TARGET ${target}, ENTERED ${submittedValue}`,
        });
      }
    },
    [isPaused, onRecordResult, pickNextTarget, showAsHex, target]
  );

  const toggleBit = useCallback(
    (bitValue: number) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      audioEngine.playClick({ frequency: 1250, durationMs: 16, gain: 0.1 });
      setValue((prev) => {
        const next = prev ^ bitValue;
        if (next === target) {
          window.setTimeout(() => submitAnswer(next), 60);
        }
        return next;
      });
    },
    [isPaused, submitAnswer, target]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const bit = KEY_TO_BIT[e.code];
      if (bit !== undefined) {
        e.preventDefault();
        toggleBit(bit);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setValue(0);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer(value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, submitAnswer, toggleBit, value]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3">
        <div className="flex items-center gap-1.5">
          {(['mixed', 'dec', 'hex'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setDisplayMode(mode);
                setShowAsHex(mode === 'hex');
              }}
              className={
                displayMode === mode
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>

        <span className="font-mono text-[11px] text-[#888888]">
          [A-G] LEFT · [H-;] RIGHT · [SPACE] CLEAR · [ENTER] SUBMIT
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="hw-well flex flex-col items-center justify-center p-4 font-mono">
          <div className="text-[10px] uppercase tracking-widest text-[#888888]">
            MATCH TARGET ({showAsHex ? 'HEX' : 'DECIMAL'})
          </div>
          <div className="mt-1 text-4xl font-bold tabular-nums text-[#FF5500]">
            {showAsHex ? formatHex3(target) : target}
          </div>
        </div>

        <div className="hw-well flex flex-col items-center justify-center p-4 font-mono">
          <div className="text-[10px] uppercase tracking-widest text-[#888888]">
            YOUR HANDS
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#F5F5F5]">
            {value} <span className="text-sm text-[#888888]">({formatHex3(value)})</span>
          </div>
          <div className="mt-1 text-xs tracking-widest text-[#888888]">
            {formatBinary10(value)}
          </div>
        </div>
      </div>

      <div className="hw-well flex justify-center p-3">
        <BinaryHandSvg value={value} onToggleBit={toggleBit} />
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setValue(0)}
          className="hw-keycap-secondary px-4 py-2 text-xs"
        >
          CLEAR [SPACE]
        </button>
        <button
          type="button"
          onClick={() => submitAnswer(value)}
          className="hw-keycap-primary px-5 py-2 text-xs"
        >
          CHECK [ENTER]
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-[2px] border px-3 py-2 text-center font-mono text-xs ${
            feedback.correct
              ? 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5]'
              : 'border-[#FF5500] bg-[#0B0B0B] text-[#FF5500]'
          }`}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
}
