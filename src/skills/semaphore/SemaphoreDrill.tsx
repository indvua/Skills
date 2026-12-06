import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import { SemaphoreSvg } from './SemaphoreSvg';
import {
  decodeSemaphoreAngles,
  getSemaphoreChoices,
  letterFromSemaphoreItemId,
  SEMAPHORE_ANGLES,
  SEMAPHORE_ENTRIES,
  SEMAPHORE_MAP,
  type SemaphoreAngle,
} from './semaphoreData';

function stepAngle(current: SemaphoreAngle, delta: 1 | -1): SemaphoreAngle {
  const idx = SEMAPHORE_ANGLES.indexOf(current);
  const nextIdx = (idx + delta + SEMAPHORE_ANGLES.length) % SEMAPHORE_ANGLES.length;
  return SEMAPHORE_ANGLES[nextIdx];
}

export function SemaphoreBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="hw-well px-3.5 py-2.5 font-mono text-[11px] text-[#F5F5F5]">
        SEMAPHORE USES 8 COMPASS POSITIONS (0° DOWN, CLOCKWISE IN 45° STEPS).
        MEMORIZE BY CIRCLES: C1 ANCHORS AT 0°, C2 AT 45°, C3 AT 90°.
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 md:grid-cols-9">
        {SEMAPHORE_ENTRIES.map((entry) => (
          <div
            key={entry.letter}
            className="hw-well flex flex-col items-center p-2 font-mono"
          >
            <div className="mb-1 flex w-full items-center justify-between text-[10px]">
              <span className="font-bold text-[#FF5500]">{entry.letter}</span>
              <span className="text-[#888888]">{entry.circle}</span>
            </div>
            <SemaphoreSvg
              armA={entry.angles[0]}
              armB={entry.angles[1]}
              size={72}
            />
            <div className="mt-1 text-[9px] text-[#888888]">
              {entry.angles[0]}°/{entry.angles[1]}°
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-[#262626] pt-3">
        <span className="font-mono text-[11px] text-[#888888]">
          26 UNIQUE FLAG PAIRS · ZERO AMBIGUITY AT LINE-OF-SIGHT RANGE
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

export function SemaphoreSandbox({ onStartDrill }: SkillBriefingProps) {
  const [armA, setArmA] = useState<SemaphoreAngle>(0);
  const [armB, setArmB] = useState<SemaphoreAngle>(45);
  const [activeArm, setActiveArm] = useState<'A' | 'B'>('A');

  const decoded = useMemo(() => decodeSemaphoreAngles(armA, armB), [armA, armB]);

  const handleSelectStation = useCallback(
    (angle: SemaphoreAngle) => {
      void audioEngine.unlockAudio();
      audioEngine.playClick({ frequency: 1100, durationMs: 16 });
      if (activeArm === 'A') {
        setArmA(angle);
        setActiveArm('B');
      } else {
        setArmB(angle);
        setActiveArm('A');
      }
    },
    [activeArm]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      if (key === 'Q') {
        setArmA((a) => stepAngle(a, -1));
      } else if (key === 'E') {
        setArmA((a) => stepAngle(a, 1));
      } else if (key === 'A') {
        setArmB((b) => stepAngle(b, -1));
      } else if (key === 'D') {
        setArmB((b) => stepAngle(b, 1));
      } else if (SEMAPHORE_MAP[key]) {
        const entry = SEMAPHORE_MAP[key];
        setArmA(entry.angles[0]);
        setArmB(entry.angles[1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 md:grid-cols-[1fr_1.1fr]">
        <div className="hw-well flex flex-col items-center justify-between p-4">
          <div className="flex w-full items-center justify-between font-mono text-[10px] text-[#888888]">
            <span>CLICK STATION FOR ARM {activeArm}</span>
            <span className="text-[#FF5500]">
              {armA}° / {armB}°
            </span>
          </div>

          <SemaphoreSvg
            armA={armA}
            armB={armB}
            interactive
            onSelectAngle={handleSelectStation}
            size={230}
          />

          <div className="flex w-full items-center justify-between border-t border-[#262626] pt-2 font-mono">
            <span className="text-xs text-[#888888]">DECODED SIGNAL</span>
            <span className="text-2xl font-bold text-[#FF5500]">
              {decoded ?? '—'}
            </span>
          </div>
        </div>

        <div className="hw-well flex flex-col justify-between gap-3 p-3.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-[2px] border border-[#262626] bg-[#141414] p-2.5 font-mono">
              <div className="text-[10px] text-[#FF5500]">ARM A (ORANGE)</div>
              <div className="mt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setArmA((a) => stepAngle(a, -1))}
                  className="hw-keycap-secondary px-2 py-1 text-[10px]"
                >
                  Q -45°
                </button>
                <span className="text-sm font-bold text-[#F5F5F5]">{armA}°</span>
                <button
                  type="button"
                  onClick={() => setArmA((a) => stepAngle(a, 1))}
                  className="hw-keycap-secondary px-2 py-1 text-[10px]"
                >
                  E +45°
                </button>
              </div>
            </div>

            <div className="rounded-[2px] border border-[#262626] bg-[#141414] p-2.5 font-mono">
              <div className="text-[10px] text-[#F5F5F5]">ARM B (WHITE)</div>
              <div className="mt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setArmB((b) => stepAngle(b, -1))}
                  className="hw-keycap-secondary px-2 py-1 text-[10px]"
                >
                  A -45°
                </button>
                <span className="text-sm font-bold text-[#F5F5F5]">{armB}°</span>
                <button
                  type="button"
                  onClick={() => setArmB((b) => stepAngle(b, 1))}
                  className="hw-keycap-secondary px-2 py-1 text-[10px]"
                >
                  D +45°
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:grid-cols-9">
            {SEMAPHORE_ENTRIES.map((entry) => {
              const isMatch = decoded === entry.letter;
              return (
                <button
                  key={entry.letter}
                  type="button"
                  onClick={() => {
                    setArmA(entry.angles[0]);
                    setArmB(entry.angles[1]);
                  }}
                  className={`rounded-[2px] border py-1.5 font-mono text-xs font-bold transition ${
                    isMatch
                      ? 'border-[#FF5500] bg-[#FF5500] text-black'
                      : 'border-[#262626] bg-[#141414] text-[#F5F5F5] hover:border-[#FF5500]'
                  }`}
                >
                  {entry.letter}
                </button>
              );
            })}
          </div>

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

export function SemaphoreDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [targetLetter, setTargetLetter] = useState<string>(() =>
    nextDueItem ? letterFromSemaphoreItemId(nextDueItem.itemId) : 'A'
  );
  const [flashHidden, setFlashHidden] = useState(false);
  const [flashMode, setFlashMode] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(
    null
  );

  const questionStartRef = useRef<number>(performance.now());
  const flashTimerRef = useRef<number | null>(null);

  const triggerFlashIfNeeded = useCallback((enabled: boolean) => {
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setFlashHidden(false);
    if (enabled) {
      flashTimerRef.current = window.setTimeout(() => {
        setFlashHidden(true);
      }, 1100);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const pickNext = useCallback(
    (exclude?: string) => {
      const dueSorted = [...scheduledItems].sort(
        (a, b) => new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
      );
      let next =
        dueSorted.length > 0 && Math.random() < 0.7
          ? letterFromSemaphoreItemId(dueSorted[0].itemId)
          : SEMAPHORE_ENTRIES[Math.floor(Math.random() * SEMAPHORE_ENTRIES.length)]
              .letter;

      if (next === exclude) {
        const pool = SEMAPHORE_ENTRIES.filter((e) => e.letter !== exclude);
        next = pool[Math.floor(Math.random() * pool.length)].letter;
      }

      setTargetLetter(next);
      questionStartRef.current = performance.now();
      triggerFlashIfNeeded(flashMode);
    },
    [flashMode, scheduledItems, triggerFlashIfNeeded]
  );

  const handleAnswer = useCallback(
    (guess: string) => {
      if (isPaused) return;
      const upper = guess.toUpperCase();
      if (!SEMAPHORE_MAP[upper]) return;

      void audioEngine.unlockAudio();
      const correct = upper === targetLetter;
      const elapsed = Math.round(performance.now() - questionStartRef.current);
      const targetEntry = SEMAPHORE_MAP[targetLetter];

      onRecordResult({
        itemId: `sem_${targetLetter}`,
        prompt: `${targetEntry.angles[0]}°/${targetEntry.angles[1]}°`,
        expected: targetLetter,
        actual: upper,
        correct,
        responseTimeMs: elapsed,
      });

      if (correct) {
        audioEngine.playFeedback('success');
        setFeedback({
          correct: true,
          message: `[HIT] ${targetLetter} (${targetEntry.angles[0]}° / ${targetEntry.angles[1]}°)`,
        });
        pickNext(targetLetter);
      } else {
        audioEngine.playFeedback('error');
        setFeedback({
          correct: false,
          message: `[MISS] SIGNAL WAS ${targetLetter}, ENTERED ${upper}`,
        });
      }
    },
    [isPaused, onRecordResult, pickNext, targetLetter]
  );

  const choices = useMemo(() => getSemaphoreChoices(targetLetter), [targetLetter]);
  const entry = SEMAPHORE_MAP[targetLetter] ?? SEMAPHORE_ENTRIES[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const upper = e.key.toUpperCase();
      if (upper.length === 1 && SEMAPHORE_MAP[upper]) {
        e.preventDefault();
        handleAnswer(upper);
      } else if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (choices[idx]) {
          e.preventDefault();
          handleAnswer(choices[idx]);
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        triggerFlashIfNeeded(flashMode);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choices, flashMode, handleAnswer, isPaused, triggerFlashIfNeeded]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3 font-mono text-[11px]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const next = !flashMode;
              setFlashMode(next);
              triggerFlashIfNeeded(next);
            }}
            className={
              flashMode
                ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
            }
          >
            {flashMode ? 'FLASH MODE: ON (1.1S)' : 'FLASH MODE: OFF'}
          </button>
          {flashMode && (
            <button
              type="button"
              onClick={() => triggerFlashIfNeeded(true)}
              className="hw-keycap-secondary flex items-center gap-1 px-2.5 py-1 text-[10px]"
            >
              <Eye className="h-3 w-3" />
              RE-FLASH [SPACE]
            </button>
          )}
        </div>
        <span className="text-[#888888]">PRESS [A–Z] OR [1–4] TO DECODE</span>
      </div>

      <div className="hw-well flex flex-col items-center justify-center p-4">
        {flashHidden ? (
          <div className="flex h-[220px] flex-col items-center justify-center font-mono text-xs text-[#888888]">
            <span>SIGNAL CLEARED — ENTER LETTER</span>
            <button
              type="button"
              onClick={() => triggerFlashIfNeeded(true)}
              className="hw-keycap-secondary mt-3 px-3 py-1.5 text-[10px]"
            >
              RE-FLASH [SPACE]
            </button>
          </div>
        ) : (
          <SemaphoreSvg armA={entry.angles[0]} armB={entry.angles[1]} size={220} />
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {choices.map((letter, idx) => (
          <button
            key={letter}
            type="button"
            onClick={() => handleAnswer(letter)}
            className="hw-keycap-secondary flex flex-col items-center py-3"
          >
            <span className="text-[10px] text-[#888888]">[{idx + 1}]</span>
            <span className="text-xl font-bold text-[#F5F5F5]">{letter}</span>
          </button>
        ))}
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
