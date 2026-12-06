import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Hand, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillDrillProps } from '../../core/types';
import {
  BINARY_CHALLENGE_VALUES,
  FINGERS_LEFT_TO_RIGHT,
  maskToDecimal,
  toBinary10,
  toggleBit,
  valueFromBinaryItemId,
} from './binaryData';
import { BinaryHandsSvg } from './BinaryHandsSvg';

export function BinaryFingersBriefingInteractive() {
  const [mask, setMask] = useState(42); // 0000101010

  const handleToggle = (bitIndex: number) => {
    audioEngine.playClick();
    setMask((prev) => toggleBit(prev, bitIndex));
  };

  return (
    <div className="space-y-3">
      <BinaryHandsSvg mask={mask} onToggleBit={handleToggle} />
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs">
        <div>
          <span className="text-slate-400">Binary: </span>
          <span className="font-mono font-bold tracking-wider text-violet-300">
            {toBinary10(mask).slice(0, 5)} {toBinary10(mask).slice(5)}
          </span>
        </div>
        <div>
          <span className="text-slate-400">Decimal: </span>
          <span className="font-mono text-base font-black text-cyan-300">
            {maskToDecimal(mask)}
          </span>
        </div>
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
    let next = BINARY_CHALLENGE_VALUES[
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
      prompt: `Decimal ${targetValue}`,
      expected: `${targetValue} (${toBinary10(targetValue)})`,
      actual: `${actualVal} (${toBinary10(actualVal)})`,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `${targetValue} = ${toBinary10(targetValue)} nailed!`
        : `Target was ${targetValue} (${toBinary10(targetValue)}), you raised ${actualVal}`,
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
        prompt: `Binary ${toBinary10(targetValue)}`,
        expected: String(targetValue),
        actual: String(parsed),
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `${toBinary10(targetValue)} = ${targetValue}!`
          : `Hands showed ${targetValue}, you entered ${parsed}`,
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('encode');
              setUserMask(0);
              setFeedback(null);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'encode'
                ? 'bg-violet-500/20 text-violet-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Raise Fingers (Encode)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('decode');
              setDecodeInput('');
              setFeedback(null);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'decode'
                ? 'bg-violet-500/20 text-violet-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Read Hands (Decode)
          </button>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={showWeights}
            onChange={(e) => setShowWeights(e.target.checked)}
            className="accent-violet-400"
          />
          Show Bit Weights
        </label>
      </div>

      {/* Prompt Header */}
      <div className="flex flex-col items-center text-center">
        {mode === 'encode' ? (
          <>
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-400">
              <Hand className="h-4 w-4 text-violet-400" />
              Represent Decimal on Fingers (0–1023)
            </div>
            <div className="mt-2 flex items-baseline gap-4">
              <span className="font-mono text-5xl font-black text-violet-300">
                {targetValue}
              </span>
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1 font-mono text-xs text-slate-400">
                Current: <strong className="text-cyan-300">{maskToDecimal(userMask)}</strong>
              </span>
            </div>
          </>
        ) : (
          <p className="text-xs uppercase tracking-widest text-slate-400">
            Sum the Raised Fingers (Decimal)
          </p>
        )}
      </div>

      {/* Interactive 10-Finger SVG Hands */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-3">
        <BinaryHandsSvg
          mask={activeMask}
          interactive={mode === 'encode'}
          onToggleBit={handleToggleFinger}
          showWeights={showWeights}
        />
      </div>

      {/* Action Controls */}
      {mode === 'encode' ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setUserMask(0)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Zero (C)
          </button>
          <button
            type="button"
            onClick={submitEncode}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:bg-violet-400"
          >
            <Check className="h-4 w-4" />
            Check Hand State (Enter)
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
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-center font-mono text-xl font-bold text-slate-100 outline-none focus:border-violet-400"
          />
          <button
            type="submit"
            className="rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-400"
          >
            Check
          </button>
        </form>
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-center text-sm font-medium ${
            feedback.correct
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
}
