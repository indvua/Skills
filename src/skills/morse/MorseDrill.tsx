import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Radio, Volume2 } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  charFromMorseItemId,
  DAH_MS,
  decodeMorsePattern,
  DIT_MS,
  INTRA_GAP_MS,
  KEY_HOLD_THRESHOLD_MS,
  KOCH_SEQUENCE,
  LETTER_COMMIT_PAUSE_MS,
  MORSE_TABLE,
} from './morseData';

interface PulseBar {
  id: number;
  symbol: '.' | '-';
  durationMs: number;
}

const HOLD_BAR_MAX_MS = 360;

function playMorseSequence(pattern: string): void {
  let offset = 0;
  for (const symbol of pattern) {
    const duration = symbol === '-' ? DAH_MS : DIT_MS;
    const delay = offset;
    window.setTimeout(() => {
      audioEngine.playTone({
        frequency: 600,
        durationMs: duration,
        type: 'sine',
        gain: 0.22,
      });
    }, delay);
    offset += duration + INTRA_GAP_MS;
  }
}

export function MorseBriefing({ onStartDrill }: SkillBriefingProps) {
  const [keyMode, setKeyMode] = useState<'single' | 'dual'>('single');
  const [selectedChar, setSelectedChar] = useState<string>('K');
  const [livePattern, setLivePattern] = useState('');
  const [decodedStream, setDecodedStream] = useState('');
  const [pulses, setPulses] = useState<PulseBar[]>([]);
  const [isKeyHeld, setIsKeyHeld] = useState(false);
  const [holdElapsedMs, setHoldElapsedMs] = useState(0);
  const [commitProgressPct, setCommitProgressPct] = useState(0);

  const pulseIdRef = useRef(0);
  const holdStartRef = useRef<number | null>(null);
  const holdRafRef = useRef<number | null>(null);
  const commitRafRef = useRef<number | null>(null);
  const livePatternRef = useRef('');

  const cancelHoldRaf = () => {
    if (holdRafRef.current !== null) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
  };

  const cancelCommitRaf = () => {
    if (commitRafRef.current !== null) {
      cancelAnimationFrame(commitRafRef.current);
      commitRafRef.current = null;
    }
  };

  const commitPattern = useCallback((pattern: string) => {
    if (!pattern) return;
    const decoded = decodeMorsePattern(pattern) ?? '?';
    setDecodedStream((prev) => (prev + decoded).slice(-18));
    livePatternRef.current = '';
    setLivePattern('');
    setCommitProgressPct(0);
  }, []);

  const startCommitCountdown = useCallback(
    (patternToCommit: string) => {
      cancelCommitRaf();
      const startAt = performance.now();
      setCommitProgressPct(100);

      const tick = () => {
        const elapsed = performance.now() - startAt;
        const remainingPct = Math.max(
          0,
          100 - (elapsed / LETTER_COMMIT_PAUSE_MS) * 100
        );
        setCommitProgressPct(remainingPct);

        if (elapsed >= LETTER_COMMIT_PAUSE_MS) {
          commitRafRef.current = null;
          commitPattern(patternToCommit);
          return;
        }
        commitRafRef.current = requestAnimationFrame(tick);
      };

      commitRafRef.current = requestAnimationFrame(tick);
    },
    [commitPattern]
  );

  const appendPulseAndSymbol = useCallback(
    (symbol: '.' | '-', durationMs: number) => {
      pulseIdRef.current += 1;
      setPulses((prev) => [
        ...prev.slice(-17),
        { id: pulseIdRef.current, symbol, durationMs },
      ]);
      const next = (livePatternRef.current + symbol).slice(0, 6);
      livePatternRef.current = next;
      setLivePattern(next);
      startCommitCountdown(next);
    },
    [startCommitCountdown]
  );

  const handleKeyDown = useCallback(() => {
    if (keyMode !== 'single' || holdStartRef.current !== null) return;
    void audioEngine.unlockAudio();
    cancelCommitRaf();
    setCommitProgressPct(0);

    const startTs = performance.now();
    holdStartRef.current = startTs;
    setIsKeyHeld(true);
    setHoldElapsedMs(0);
    audioEngine.startKeyPress(600, 'sine', 0.22);

    const updateHold = () => {
      if (holdStartRef.current === null) return;
      setHoldElapsedMs(Math.round(performance.now() - holdStartRef.current));
      holdRafRef.current = requestAnimationFrame(updateHold);
    };
    holdRafRef.current = requestAnimationFrame(updateHold);
  }, [keyMode]);

  const handleKeyUp = useCallback(() => {
    if (holdStartRef.current === null) return;
    holdStartRef.current = null;
    cancelHoldRaf();
    setIsKeyHeld(false);
    setHoldElapsedMs(0);

    const { durationMs } = audioEngine.endKeyPress();
    const symbol: '.' | '-' = durationMs >= KEY_HOLD_THRESHOLD_MS ? '-' : '.';
    appendPulseAndSymbol(symbol, durationMs);
  }, [appendPulseAndSymbol]);

  const handleDualInput = useCallback(
    (symbol: '.' | '-') => {
      void audioEngine.unlockAudio();
      cancelCommitRaf();
      const dur = symbol === '-' ? DAH_MS : DIT_MS;
      audioEngine.playTone({ frequency: 600, durationMs: dur });
      appendPulseAndSymbol(symbol, dur);
    },
    [appendPulseAndSymbol]
  );

  const handleClear = useCallback(() => {
    cancelHoldRaf();
    cancelCommitRaf();
    holdStartRef.current = null;
    setIsKeyHeld(false);
    setHoldElapsedMs(0);
    setCommitProgressPct(0);
    setPulses([]);
    livePatternRef.current = '';
    setLivePattern('');
    setDecodedStream('');
    audioEngine.endKeyPress();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      void audioEngine.unlockAudio();

      if (keyMode === 'single' && e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleKeyDown();
      } else if (keyMode === 'dual') {
        if (e.key === '.') {
          e.preventDefault();
          handleDualInput('.');
        } else if (e.key === '-') {
          e.preventDefault();
          handleDualInput('-');
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (keyMode === 'single' && e.code === 'Space') {
        e.preventDefault();
        handleKeyUp();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      cancelHoldRaf();
      cancelCommitRaf();
      audioEngine.endKeyPress();
    };
  }, [handleDualInput, handleKeyDown, handleKeyUp, keyMode]);

  const holdPct = Math.min(100, (holdElapsedMs / HOLD_BAR_MAX_MS) * 100);
  const isDahZone = holdElapsedMs >= KEY_HOLD_THRESHOLD_MS;

  return (
    <div className="flex flex-col gap-3">
      {/* Inline 1-Line Instruction Strip */}
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px] text-[#F5F5F5]">
        <span>
          HOLD &lt; 180ms = <strong className="text-[#F5F5F5]">DIT (·)</strong>{' '}
          | HOLD ≥ 180ms = <strong className="text-[#FF5500]">DAH (—)</strong> |
          PAUSE 600ms = SUBMIT LETTER
        </span>
        <button
          type="button"
          onClick={() => {
            void audioEngine.unlockAudio();
            audioEngine.playTone({ frequency: 600, durationMs: 140 });
          }}
          className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
        >
          [ PING 600Hz ]
        </button>
      </div>

      {/* Mode Toggle & Koch Starter Keycaps */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {KOCH_SEQUENCE.slice(0, 8).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                setSelectedChar(ch);
                playMorseSequence(MORSE_TABLE[ch]);
              }}
              className={`rounded-[2px] border px-2 py-1 font-mono text-[11px] font-bold transition active:translate-y-[1px] ${
                selectedChar === ch
                  ? 'border-[#FF5500] bg-[#FF5500] text-black'
                  : 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5] hover:border-[#FF5500]'
              }`}
            >
              {ch}{' '}
              <span
                className={
                  selectedChar === ch ? 'text-black/75' : 'text-[#FF5500]'
                }
              >
                {MORSE_TABLE[ch]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              void audioEngine.unlockAudio();
              setKeyMode('single');
            }}
            className={
              keyMode === 'single'
                ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
            }
          >
            SINGLE KEY
          </button>
          <button
            type="button"
            onClick={() => {
              void audioEngine.unlockAudio();
              setKeyMode('dual');
            }}
            className={
              keyMode === 'dual'
                ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
            }
          >
            DUAL KEY
          </button>
        </div>
      </div>

      {/* Center Stage: Waveform + Hold/Commit Telemetry + Key */}
      <div className="grid gap-3 md:grid-cols-[1.25fr_1fr]">
        {/* Live Dit/Dah Waveform Strip */}
        <div className="hw-well flex flex-col justify-between p-3.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            <span>WAVEFORM // 600HZ SIDETONE</span>
            <span className={isKeyHeld ? 'text-[#FF5500]' : 'text-[#888888]'}>
              {isKeyHeld ? 'TX ACTIVE' : 'RX IDLE'}
            </span>
          </div>

          <div className="my-3 flex h-14 items-center gap-1.5 overflow-hidden border border-[#262626] bg-[#141414] px-3">
            {pulses.length === 0 && !isKeyHeld ? (
              <span className="font-mono text-[11px] text-[#888888]">
                {keyMode === 'single'
                  ? 'HOLD SPACEBAR OR TELEGRAPH KEY...'
                  : 'PRESS . / - KEYS OR DIT / DAH BUTTONS...'}
              </span>
            ) : (
              <>
                {pulses.map((p) => (
                  <div
                    key={p.id}
                    title={`${p.symbol} (${p.durationMs}ms)`}
                    className={`h-7 shrink-0 bg-[#FF5500] ${
                      p.symbol === '-' ? 'w-8' : 'w-2.5'
                    }`}
                  />
                ))}
                {isKeyHeld && (
                  <div
                    className={`h-9 w-5 shrink-0 ${
                      isDahZone ? 'bg-[#FF5500]' : 'bg-[#F5F5F5]'
                    }`}
                  />
                )}
              </>
            )}
          </div>

          {/* Shrinking 600ms Letter Commit Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#888888]">
              <span>LETTER COMMIT (600MS)</span>
              <button
                type="button"
                onClick={handleClear}
                className="text-[#888888] hover:text-[#FF5500]"
              >
                [ CLEAR ]
              </button>
            </div>
            <div className="h-[3px] w-full bg-[#262626]">
              <div
                className="h-full bg-[#FF5500]"
                style={{ width: `${commitProgressPct}%` }}
              />
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between font-mono text-xs">
            <div>
              <span className="text-[#888888]">BUFFER </span>
              <span className="font-bold tracking-[0.25em] text-[#FF5500]">
                {livePattern || '---'}
              </span>
            </div>
            <div>
              <span className="text-[#888888]">DECODED </span>
              <span
                data-testid="morse-decoded-stream"
                className="font-bold tracking-widest text-[#F5F5F5]"
              >
                {decodedStream || '---'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Hold Duration Bar + Telegraph Key / Dual Keys */}
        <div className="flex flex-col justify-between gap-2.5">
          {/* Real-time Hold Duration Bar with 180ms Threshold Marker */}
          <div className="hw-well p-2.5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums">
              <span className="text-[#888888]">
                HOLD DURATION:{' '}
                <strong className={isDahZone ? 'text-[#FF5500]' : 'text-[#F5F5F5]'}>
                  {holdElapsedMs}ms
                </strong>
              </span>
              <span className={isDahZone ? 'text-[#FF5500]' : 'text-[#888888]'}>
                {isKeyHeld ? (isDahZone ? 'DAH (—)' : 'DIT (·)') : '180ms THRESHOLD'}
              </span>
            </div>
            <div className="relative h-3 w-full border border-[#262626] bg-[#141414]">
              <div
                className={`h-full transition-none ${
                  isDahZone ? 'bg-[#FF5500]' : 'bg-[#F5F5F5]'
                }`}
                style={{ width: `${holdPct}%` }}
              />
              {/* 180ms threshold marker at 50% (180 / 360) */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-[#FF5500]"
                style={{ left: '50%' }}
                title="180ms DIT/DAH threshold"
              />
            </div>
          </div>

          {keyMode === 'single' ? (
            <button
              type="button"
              onPointerDown={handleKeyDown}
              onPointerUp={handleKeyUp}
              onPointerCancel={handleKeyUp}
              onPointerLeave={handleKeyUp}
              className={`flex min-h-[104px] flex-1 select-none flex-col items-center justify-center rounded-[2px] border font-mono transition ${
                isKeyHeld
                  ? 'translate-y-[1px] border-[#FF5500] bg-[#FF5500] text-black'
                  : 'border-[#262626] border-b-2 border-b-[#333333] bg-[#0B0B0B] text-[#F5F5F5] hover:border-[#FF5500]'
              }`}
            >
              <Radio className="h-5 w-5" />
              <span className="mt-1.5 text-xs font-bold uppercase tracking-wider">
                TELEGRAPH KEY
              </span>
              <span
                className={`mt-0.5 text-[10px] uppercase ${
                  isKeyHeld ? 'text-black/80' : 'text-[#888888]'
                }`}
              >
                SPACEBAR OR HOLD TOUCH PAD
              </span>
            </button>
          ) : (
            <div className="grid flex-1 grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDualInput('.')}
                className="hw-keycap-secondary flex min-h-[104px] flex-col items-center justify-center text-xs"
              >
                <span className="text-xl font-bold text-[#F5F5F5]">·</span>
                <span className="mt-1">DIT [.]</span>
              </button>
              <button
                type="button"
                onClick={() => handleDualInput('-')}
                className="hw-keycap-secondary flex min-h-[104px] flex-col items-center justify-center text-xs"
              >
                <span className="text-xl font-bold text-[#FF5500]">—</span>
                <span className="mt-1">DAH [-]</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onStartDrill}
            className="hw-keycap-primary py-2 text-xs"
          >
            [ LAUNCH 60S DRILL ]
          </button>
        </div>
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
      audioEngine.endKeyPress();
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
          ? `[HIT] ${targetChar} (${expected})`
          : `[MISS] ${targetChar} IS ${expected}, KEYED ${patternToCheck}`,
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
        autoSubmitTimerRef.current = window.setTimeout(() => {
          submitKeyPattern(next);
        }, LETTER_COMMIT_PAUSE_MS);

        return next;
      });
    },
    [isPaused, submitKeyPattern]
  );

  const handleTelegraphDown = useCallback(() => {
    if (isPaused || mode !== 'key' || isKeyPressed) return;
    void audioEngine.unlockAudio();
    if (autoSubmitTimerRef.current) {
      window.clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    setIsKeyPressed(true);
    audioEngine.startKeyPress(600, 'sine', 0.22);
  }, [isKeyPressed, isPaused, mode]);

  const handleTelegraphUp = useCallback(() => {
    if (!isKeyPressed) return;
    const { durationMs } = audioEngine.endKeyPress();
    setIsKeyPressed(false);
    const symbol: '.' | '-' = durationMs >= KEY_HOLD_THRESHOLD_MS ? '-' : '.';
    appendSymbol(symbol);
  }, [appendSymbol, isKeyPressed]);

  const handleCopyAnswer = useCallback(
    (guessChar: string) => {
      if (isPaused || mode !== 'copy') return;
      const upper = guessChar.toUpperCase();
      if (!MORSE_TABLE[upper]) return;

      const correct = upper === targetChar;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `morse_${targetChar}`,
        prompt: `${MORSE_TABLE[targetChar]}`,
        expected: targetChar,
        actual: upper,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] COPIED ${targetChar} (${MORSE_TABLE[targetChar]})`
          : `[MISS] SIGNAL WAS ${targetChar}, ENTERED ${upper}`,
      });

      pickNextCharacter(targetChar);
    },
    [isPaused, mode, onRecordResult, pickNextCharacter, targetChar]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      if (mode === 'key') {
        if (e.code === 'Space' && !e.repeat) {
          e.preventDefault();
          handleTelegraphDown();
        } else if (e.key === '.' || e.key === 'j') {
          audioEngine.playTone({ frequency: 600, durationMs: DIT_MS });
          appendSymbol('.');
        } else if (e.key === '-' || e.key === 'k') {
          audioEngine.playTone({ frequency: 600, durationMs: DAH_MS });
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] pb-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode('key')}
            className={
              mode === 'key'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            TX KEY (SEND)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('copy');
              playMorseSequence(MORSE_TABLE[targetChar]);
            }}
            className={
              mode === 'copy'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            RX AUDIO (COPY)
          </button>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <label htmlFor="koch-level" className="text-[#888888]">
            KOCH <strong className="text-[#FF5500]">{kochLevel}/40</strong>
          </label>
          <input
            id="koch-level"
            type="range"
            min={2}
            max={KOCH_SEQUENCE.length}
            value={kochLevel}
            onChange={(e) => setKochLevel(Number(e.target.value))}
            className="w-28 accent-[#FF5500]"
          />
        </div>
      </div>

      {mode === 'key' ? (
        <div className="flex flex-col items-center space-y-5 py-2">
          <div className="text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
              TRANSMIT SYMBOL
            </div>
            <div className="hw-well mt-2 flex h-24 w-24 items-center justify-center font-mono text-5xl font-bold text-[#F5F5F5]">
              {targetChar}
            </div>
            <div className="mt-2 font-mono text-xs text-[#888888]">
              KOCH #{KOCH_SEQUENCE.indexOf(targetChar) + 1} · CODE{' '}
              <span className="text-[#FF5500]">{MORSE_TABLE[targetChar]}</span>
            </div>
          </div>

          <div className="hw-well flex min-h-[42px] min-w-[220px] items-center justify-center px-4 font-mono text-xl font-bold tracking-[0.35em] text-[#FF5500]">
            {inputPattern || (
              <span className="text-xs tracking-normal text-[#888888]">
                HOLD SPACE OR KEYPAD...
              </span>
            )}
          </div>

          <button
            type="button"
            onPointerDown={handleTelegraphDown}
            onPointerUp={handleTelegraphUp}
            onPointerCancel={handleTelegraphUp}
            onPointerLeave={handleTelegraphUp}
            className={`flex h-24 w-60 select-none flex-col items-center justify-center rounded-[2px] border font-mono transition ${
              isKeyPressed
                ? 'translate-y-[2px] border-[#FF5500] bg-[#FF5500] text-black'
                : 'border-[#262626] border-b-2 border-b-[#333333] bg-[#0B0B0B] text-[#F5F5F5] hover:border-[#FF5500]'
            }`}
          >
            <Radio className="h-5 w-5" />
            <span className="mt-1 text-xs font-bold uppercase tracking-wider">
              STRAIGHT KEY
            </span>
            <span
              className={`text-[10px] uppercase ${
                isKeyPressed ? 'text-black/80' : 'text-[#888888]'
              }`}
            >
              &lt;180MS DIT · ≥180MS DAH
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playTone({ frequency: 600, durationMs: DIT_MS });
                appendSymbol('.');
              }}
              className="hw-keycap-secondary px-3 py-1.5 text-xs"
            >
              DIT (.)
            </button>
            <button
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playTone({ frequency: 600, durationMs: DAH_MS });
                appendSymbol('-');
              }}
              className="hw-keycap-secondary px-3 py-1.5 text-xs"
            >
              DAH (-)
            </button>
            <button
              type="button"
              onClick={() => setInputPattern('')}
              className="hw-keycap-secondary px-3 py-1.5 text-xs text-[#888888]"
            >
              CLR
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center space-y-5 py-2">
          <div className="text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
              COPY INCOMING 600HZ SIGNAL
            </div>
            <button
              type="button"
              onClick={() => playMorseSequence(MORSE_TABLE[targetChar])}
              className="hw-keycap-primary mt-3 inline-flex items-center gap-2 px-5 py-3 text-xs"
            >
              <Volume2 className="h-4 w-4" />
              REPLAY TONE (SPACE)
            </button>
          </div>

          <div className="grid max-w-xl grid-cols-5 gap-2 sm:grid-cols-8">
            {activePool.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handleCopyAnswer(ch)}
                className="hw-keycap-secondary px-3 py-2 text-sm"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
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
