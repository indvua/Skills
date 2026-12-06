import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Radio, Volume2 } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillDrillProps } from '../../core/types';
import {
  charFromMorseItemId,
  KOCH_SEQUENCE,
  MORSE_TABLE,
} from './morseData';

const DIT_MS = 65;
const DAH_MS = 195;
const SYMBOL_GAP_MS = 65;
const KEY_THRESHOLD_MS = 170;

function playMorseSequence(pattern: string): void {
  let offset = 0;
  for (const symbol of pattern) {
    const duration = symbol === '-' ? DAH_MS : DIT_MS;
    const delay = offset;
    window.setTimeout(() => {
      audioEngine.playTone({
        frequency: 650,
        durationMs: duration,
        type: 'sine',
        gain: 0.2,
      });
    }, delay);
    offset += duration + SYMBOL_GAP_MS;
  }
}

export function MorseBriefingInteractive() {
  const [sampleChar, setSampleChar] = useState<'K' | 'M' | 'R' | 'S'>('K');
  const [livePattern, setLivePattern] = useState('');
  const pressStartRef = useRef<number | null>(null);

  const handleKeyDown = () => {
    if (pressStartRef.current !== null) return;
    pressStartRef.current = performance.now();
    audioEngine.startTone(650, 'sine', 0.2);
  };

  const handleKeyUp = () => {
    if (pressStartRef.current === null) return;
    const heldMs = performance.now() - pressStartRef.current;
    pressStartRef.current = null;
    audioEngine.stopTone();
    const symbol = heldMs >= KEY_THRESHOLD_MS ? '-' : '.';
    setLivePattern((prev) => (prev.length >= 6 ? symbol : prev + symbol));
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {(['K', 'M', 'R', 'S'] as const).map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => {
              setSampleChar(ch);
              playMorseSequence(MORSE_TABLE[ch]);
            }}
            className={`rounded-xl border px-3 py-2 font-mono text-sm font-bold transition ${
              sampleChar === ch
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
            }`}
          >
            {ch} <span className="ml-1 text-xs text-cyan-400">{MORSE_TABLE[ch]}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onPointerDown={handleKeyDown}
          onPointerUp={handleKeyUp}
          onPointerLeave={handleKeyUp}
          className="select-none rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 transition active:scale-95 active:bg-cyan-500/30"
        >
          Hold Telegraph Key
        </button>
        <div className="min-w-[68px] rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-center font-mono text-sm text-amber-300">
          {livePattern || '---'}
        </div>
        {livePattern && (
          <button
            type="button"
            onClick={() => setLivePattern('')}
            className="text-xs text-slate-400 hover:text-slate-200"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export function MorseDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [kochLevel, setKochLevel] = useState(6);
  const [mode, setMode] = useState<'key' | 'copy'>('key');
  const [targetChar, setTargetChar] = useState<string>('K');
  const [inputPattern, setInputPattern] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);
  const [isKeyPressed, setIsKeyPressed] = useState(false);

  const pressStartRef = useRef<number | null>(null);
  const questionStartRef = useRef<number>(performance.now());
  const autoSubmitTimerRef = useRef<number | null>(null);

  const activePool = useMemo(
    () => KOCH_SEQUENCE.slice(0, kochLevel),
    [kochLevel]
  );

  const pickNextCharacter = useCallback(
    (excludeChar?: string) => {
      const poolSet = new Set(activePool);
      const dueInPool = scheduledItems
        .filter((item) => poolSet.has(charFromMorseItemId(item.itemId)))
        .sort(
          (a, b) =>
            new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
        );

      let chosen = activePool[Math.floor(Math.random() * activePool.length)];
      if (dueInPool.length > 0 && Math.random() < 0.7) {
        const candidate = charFromMorseItemId(dueInPool[0].itemId);
        if (candidate !== excludeChar || activePool.length === 1) {
          chosen = candidate;
        } else if (dueInPool.length > 1) {
          chosen = charFromMorseItemId(dueInPool[1].itemId);
        }
      } else if (chosen === excludeChar && activePool.length > 1) {
        const filtered = activePool.filter((c) => c !== excludeChar);
        chosen = filtered[Math.floor(Math.random() * filtered.length)];
      }

      setTargetChar(chosen);
      setInputPattern('');
      questionStartRef.current = performance.now();

      if (mode === 'copy' && !isPaused) {
        playMorseSequence(MORSE_TABLE[chosen]);
      }
    },
    [activePool, isPaused, mode, scheduledItems]
  );

  // Initialize first prompt from FSRS nextDueItem if inside current Koch pool
  useEffect(() => {
    if (nextDueItem) {
      const ch = charFromMorseItemId(nextDueItem.itemId);
      if (activePool.includes(ch)) {
        setTargetChar(ch);
        questionStartRef.current = performance.now();
        return;
      }
    }
    setTargetChar(activePool[0]);
    questionStartRef.current = performance.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activePool.includes(targetChar)) {
      pickNextCharacter();
    }
  }, [activePool, pickNextCharacter, targetChar]);

  useEffect(() => {
    return () => {
      if (autoSubmitTimerRef.current) {
        window.clearTimeout(autoSubmitTimerRef.current);
      }
      audioEngine.stopTone();
    };
  }, []);

  const submitKeyPattern = useCallback(
    (patternToCheck: string) => {
      if (!patternToCheck || isPaused) return;
      if (autoSubmitTimerRef.current) {
        window.clearTimeout(autoSubmitTimerRef.current);
        autoSubmitTimerRef.current = null;
      }

      const expected = MORSE_TABLE[targetChar];
      const correct = patternToCheck === expected;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `morse_${targetChar}`,
        prompt: targetChar,
        expected,
        actual: patternToCheck,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `${targetChar} (${expected}) locked!`
          : `${targetChar} is ${expected}, you keyed ${patternToCheck}`,
      });

      pickNextCharacter(targetChar);
    },
    [isPaused, onRecordResult, pickNextCharacter, targetChar]
  );

  const appendSymbol = useCallback(
    (symbol: '.' | '-') => {
      if (isPaused) return;
      if (autoSubmitTimerRef.current) {
        window.clearTimeout(autoSubmitTimerRef.current);
      }

      setInputPattern((prev) => {
        const next = prev + symbol;
        const expected = MORSE_TABLE[targetChar];

        // Auto-submit on exact length match after a short pause for extra symbols
        autoSubmitTimerRef.current = window.setTimeout(() => {
          submitKeyPattern(next);
        }, next.length >= expected.length ? 420 : 850);

        return next;
      });
    },
    [isPaused, submitKeyPattern, targetChar]
  );

  const handleTelegraphDown = useCallback(() => {
    if (isPaused || mode !== 'key' || pressStartRef.current !== null) return;
    if (autoSubmitTimerRef.current) {
      window.clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    pressStartRef.current = performance.now();
    setIsKeyPressed(true);
    audioEngine.startTone(650, 'sine', 0.22);
  }, [isPaused, mode]);

  const handleTelegraphUp = useCallback(() => {
    if (pressStartRef.current === null) return;
    const heldMs = performance.now() - pressStartRef.current;
    pressStartRef.current = null;
    setIsKeyPressed(false);
    audioEngine.stopTone();

    const symbol: '.' | '-' = heldMs >= KEY_THRESHOLD_MS ? '-' : '.';
    appendSymbol(symbol);
  }, [appendSymbol]);

  const handleCopyAnswer = useCallback(
    (guessChar: string) => {
      if (isPaused || mode !== 'copy') return;
      const upper = guessChar.toUpperCase();
      if (!MORSE_TABLE[upper]) return;

      const correct = upper === targetChar;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `morse_${targetChar}`,
        prompt: `${MORSE_TABLE[targetChar]} (Audio)`,
        expected: targetChar,
        actual: upper,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `Copied ${targetChar} (${MORSE_TABLE[targetChar]})!`
          : `Signal was ${targetChar} (${MORSE_TABLE[targetChar]}), not ${upper}`,
      });

      pickNextCharacter(targetChar);
    },
    [isPaused, mode, onRecordResult, pickNextCharacter, targetChar]
  );

  // Keyboard support: Spacebar for Telegraph Key, Backspace/Enter, or character typing in Copy mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (mode === 'key') {
        if (e.code === 'Space' && !e.repeat) {
          e.preventDefault();
          handleTelegraphDown();
        } else if (e.key === '.' || e.key === 'j') {
          audioEngine.playTone({ frequency: 650, durationMs: DIT_MS });
          appendSymbol('.');
        } else if (e.key === '-' || e.key === 'k') {
          audioEngine.playTone({ frequency: 650, durationMs: DAH_MS });
          appendSymbol('-');
        } else if (e.key === 'Enter' && inputPattern) {
          submitKeyPattern(inputPattern);
        } else if (e.key === 'Backspace') {
          setInputPattern((prev) => prev.slice(0, -1));
        }
      } else if (mode === 'copy') {
        const keyChar = e.key.toUpperCase();
        if (keyChar.length === 1 && activePool.includes(keyChar)) {
          handleCopyAnswer(keyChar);
        } else if (e.code === 'Space') {
          e.preventDefault();
          playMorseSequence(MORSE_TABLE[targetChar]);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (mode === 'key' && e.code === 'Space') {
        e.preventDefault();
        handleTelegraphUp();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    activePool,
    appendSymbol,
    handleCopyAnswer,
    handleTelegraphDown,
    handleTelegraphUp,
    inputPattern,
    isPaused,
    mode,
    submitKeyPattern,
    targetChar,
  ]);

  return (
    <div className="space-y-6">
      {/* Mode & Koch Progression Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setMode('key')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'key'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Telegraph Key (Send)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('copy');
              playMorseSequence(MORSE_TABLE[targetChar]);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'copy'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Audio Copy (Receive)
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="koch-level"
            className="text-xs font-medium text-slate-400"
          >
            Koch Level:{' '}
            <strong className="font-mono text-cyan-300">
              {kochLevel}/{KOCH_SEQUENCE.length}
            </strong>
          </label>
          <input
            id="koch-level"
            type="range"
            min={2}
            max={KOCH_SEQUENCE.length}
            value={kochLevel}
            onChange={(e) => setKochLevel(Number(e.target.value))}
            className="w-28 accent-cyan-400"
          />
        </div>
      </div>

      {/* Prompt Stage */}
      {mode === 'key' ? (
        <div className="flex flex-col items-center space-y-6 py-2">
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              Key This Character
            </p>
            <div className="mt-2 flex h-28 w-28 items-center justify-center rounded-2xl border border-cyan-500/30 bg-slate-950 font-mono text-6xl font-black text-cyan-300 shadow-inner">
              {targetChar}
            </div>
            <p className="mt-2 font-mono text-xs text-slate-500">
              Koch #{KOCH_SEQUENCE.indexOf(targetChar) + 1} • Hint:{' '}
              <span className="text-slate-400">{MORSE_TABLE[targetChar]}</span>
            </p>
          </div>

          {/* Live Keyed Buffer */}
          <div className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-5 py-2 font-mono text-2xl tracking-[0.35em] text-amber-300">
            {inputPattern || (
              <span className="text-xs tracking-normal text-slate-600">
                Hold Spacebar or click key below...
              </span>
            )}
          </div>

          {/* Tactile Telegraph Key */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onPointerDown={handleTelegraphDown}
              onPointerUp={handleTelegraphUp}
              onPointerLeave={handleTelegraphUp}
              className={`flex h-24 w-56 select-none flex-col items-center justify-center rounded-2xl border-2 transition ${
                isKeyPressed
                  ? 'translate-y-1 border-cyan-300 bg-cyan-500/25 text-white shadow-lg shadow-cyan-500/30'
                  : 'border-cyan-500/40 bg-slate-950 text-cyan-200 shadow-lg hover:border-cyan-400'
              }`}
            >
              <Radio className="h-6 w-6" />
              <span className="mt-1 text-sm font-bold">STRAIGHT KEY</span>
              <span className="text-[11px] text-slate-400">
                Tap &lt;170ms = dit (.) • Hold = dah (-)
              </span>
            </button>
          </div>

          {/* Quick Accessible Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playTone({ frequency: 650, durationMs: DIT_MS });
                appendSymbol('.');
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-mono text-sm font-bold text-slate-200 hover:bg-slate-700"
            >
              Dit (.)
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playTone({ frequency: 650, durationMs: DAH_MS });
                appendSymbol('-');
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-mono text-sm font-bold text-slate-200 hover:bg-slate-700"
            >
              Dah (-)
            </button>
            <button
              type="button"
              onClick={() => setInputPattern('')}
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
            >
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center space-y-6 py-2">
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              Listen & Identify Character
            </p>
            <button
              type="button"
              onClick={() => playMorseSequence(MORSE_TABLE[targetChar])}
              className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-cyan-500/40 bg-cyan-500/15 px-6 py-4 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              <Volume2 className="h-5 w-5" />
              Replay Tone (Space)
            </button>
          </div>

          <div className="grid max-w-xl grid-cols-5 gap-2 sm:grid-cols-8">
            {activePool.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handleCopyAnswer(ch)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-base font-bold text-slate-100 transition hover:border-cyan-400 hover:bg-cyan-500/10"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Banner */}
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
