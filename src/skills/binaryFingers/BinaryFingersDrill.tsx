import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  BINARY_CHALLENGE_VALUES,
  FINGERS_LEFT_TO_RIGHT,
  maskToDecimal,
  toBinary10,
  toggleBit,
  valueFromBinaryItemId,
} from './binaryData';
import { BinaryHandsSvg } from './BinaryHandsSvg';

export function BinaryFingersBriefing({ onStartDrill }: SkillBriefingProps) {
  const [mask, setMask] = useState(42); // 0000101010

  const handleToggle = useCallback((bitIndex: number) => {
    audioEngine.playClick({ frequency: 900 + bitIndex * 60 });
    setMask((prev) => toggleBit(prev, bitIndex));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const finger = FINGERS_LEFT_TO_RIGHT.find((f) => f.shortcut === e.key);
      if (finger) {
        e.preventDefault();
        handleToggle(finger.bitIndex);
      } else if (e.key.toLowerCase() === 'c') {
        setMask(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggle]);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="hw-well flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-baseline gap-4 font-mono tabular-nums">
          <div>
            <span className="text-[10px] uppercase text-[#888888]">BIN </span>
            <span className="text-base font-bold tracking-wider text-[#F5F5F5]">
              {toBinary10(mask).slice(0, 5)} {toBinary10(mask).slice(5)}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-[#888888]">DEC </span>
            <span className="text-2xl font-bold text-[#FF5500]">
              {maskToDecimal(mask)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setMask(0);
            }}
            className="hw-keycap-secondary px-3 py-1.5 text-[11px]"
          >
            [ ZERO ]
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setMask((prev) => (prev + 1) & 0x3ff);
            }}
            className="hw-keycap-secondary px-3 py-1.5 text-[11px]"
          >
            [ +1 ]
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

      <div className="hw-well p-3">
        <BinaryHandsSvg mask={mask} onToggleBit={handleToggle} />
      </div>

      <div className="border-t border-[#262626] pt-2.5 font-mono text-[11px] text-[#888888]">
        LEFT: 512·256·128·64·32 (KEYS 1-5) | RIGHT: 16·8·4·2·1 (KEYS 6-0) | CLICK FINGERS TO TOGGLE
      </div>
    </div>
  );
}

export function BinaryFingersDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [targetValue, setTargetValue] = useState<number>(() =>
    nextDueItem ? valueFromBinaryItemId(nextDueItem.itemId) : 42
  );
  const [userMask, setUserMask] = useState(0);
  const [decodeInput, setDecodeInput] = useState('');
  const [showWeights, setShowWeights] = useState(true);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const questionStartRef = useRef<number>(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;
  const decodeInputRef = useRef<HTMLInputElement | null>(null);

  const pickNextTarget = useCallback((exclude?: number) => {
    let next =
      BINARY_CHALLENGE_VALUES[
        Math.floor(Math.random() * BINARY_CHALLENGE_VALUES.length)
      ];
    if (nextDueRef.current && Math.random() < 0.65) {
      const candidate = valueFromBinaryItemId(nextDueRef.current.itemId);
      if (candidate !== exclude) {
        next = candidate;
      }
    } else if (next === exclude) {
      next = (next + 17) % 1024;
    }

    setTargetValue(next);
    setUserMask(0);
    setDecodeInput('');
    questionStartRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (mode === 'decode' && !isPaused) {
      decodeInputRef.current?.focus();
    }
  }, [mode, isPaused, targetValue]);

  const handleToggleFinger = useCallback(
    (bitIndex: number) => {
      if (isPaused || mode !== 'encode') return;
      audioEngine.playClick({ frequency: 900 + bitIndex * 70 });
      setUserMask((prev) => toggleBit(prev, bitIndex));
    },
    [isPaused, mode]
  );

  const submitEncode = useCallback(() => {
    if (isPaused || mode !== 'encode') return;
    const actualVal = maskToDecimal(userMask);
    const correct = actualVal === targetValue;
    const elapsed = Math.round(performance.now() - questionStartRef.current);

    onRecordResult({
      itemId: `bin_${targetValue}`,
      prompt: `DEC ${targetValue}`,
      expected: `${targetValue} (${toBinary10(targetValue)})`,
      actual: `${actualVal} (${toBinary10(actualVal)})`,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${targetValue} = ${toBinary10(targetValue)}`
        : `[MISS] TARGET ${targetValue} (${toBinary10(targetValue)}), RAISED ${actualVal}`,
    });

    pickNextTarget(targetValue);
  }, [isPaused, mode, onRecordResult, pickNextTarget, targetValue, userMask]);

  const submitDecode = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (isPaused || mode !== 'decode') return;
      const parsed = Number(decodeInput.trim());
      if (!Number.isFinite(parsed) || decodeInput.trim() === '') return;

      const correct = parsed === targetValue;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `bin_${targetValue}`,
        prompt: `BIN ${toBinary10(targetValue)}`,
        expected: String(targetValue),
        actual: String(parsed),
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${toBinary10(targetValue)} = ${targetValue}`
          : `[MISS] HANDS SHOWED ${targetValue}, ENTERED ${parsed}`,
      });

      pickNextTarget(targetValue);
    },
    [decodeInput, isPaused, mode, onRecordResult, pickNextTarget, targetValue]
  );

  useEffect(() => {
    if (mode !== 'encode') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const finger = FINGERS_LEFT_TO_RIGHT.find((f) => f.shortcut === e.key);
      if (finger) {
        e.preventDefault();
        handleToggleFinger(finger.bitIndex);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitEncode();
      } else if (e.key === 'Backspace' || e.key.toLowerCase() === 'c') {
        setUserMask(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleFinger, isPaused, mode, submitEncode]);

  const activeMask = mode === 'encode' ? userMask : targetValue;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] pb-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('encode');
              setUserMask(0);
              setFeedback(null);
            }}
            className={
              mode === 'encode'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            RAISE FINGERS
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('decode');
              setDecodeInput('');
              setFeedback(null);
            }}
            className={
              mode === 'decode'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            READ HANDS
          </button>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-[#888888]">
          <input
            type="checkbox"
            checked={showWeights}
            onChange={(e) => setShowWeights(e.target.checked)}
            className="accent-[#FF5500]"
          />
          SHOW BIT WEIGHTS
        </label>
      </div>

      <div className="flex flex-col items-center text-center">
        {mode === 'encode' ? (
          <>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
              SET DECIMAL ON HANDS (0–1023)
            </div>
            <div className="mt-1 flex items-baseline gap-4 font-mono tabular-nums">
              <span className="text-4xl font-bold text-[#F5F5F5]">
                {targetValue}
              </span>
              <span className="hw-well px-3 py-1 text-xs text-[#888888]">
                CUR:{' '}
                <strong className="text-[#FF5500]">
                  {maskToDecimal(userMask)}
                </strong>
              </span>
            </div>
          </>
        ) : (
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
            SUM RAISED FINGERS (DECIMAL)
          </div>
        )}
      </div>

      <div className="hw-well p-3">
        <BinaryHandsSvg
          mask={activeMask}
          interactive={mode === 'encode'}
          onToggleBit={handleToggleFinger}
          showWeights={showWeights}
        />
      </div>

      {mode === 'encode' ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setUserMask(0)}
            className="hw-keycap-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ZERO [C]
          </button>
          <button
            type="button"
            onClick={submitEncode}
            className="hw-keycap-primary inline-flex items-center gap-1.5 px-5 py-2 text-xs"
          >
            <Check className="h-3.5 w-3.5" />
            CHECK [ENTER]
          </button>
        </div>
      ) : (
        <form
          onSubmit={submitDecode}
          className="mx-auto flex max-w-xs items-center gap-2"
        >
          <input
            ref={decodeInputRef}
            type="number"
            min={0}
            max={1023}
            value={decodeInput}
            onChange={(e) => setDecodeInput(e.target.value)}
            placeholder="0 - 1023"
            className="flex-1 rounded-[2px] border border-[#262626] bg-[#0B0B0B] px-4 py-2 text-center font-mono text-lg font-bold text-[#F5F5F5] outline-none focus:border-[#FF5500]"
          />
          <button
            type="submit"
            className="hw-keycap-primary px-5 py-2.5 text-xs"
          >
            CHECK
          </button>
        </form>
      )}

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
