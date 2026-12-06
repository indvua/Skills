import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import { AslHandSvg } from './AslHandSvg';
import {
  ASL_MAP,
  ASL_SIGNS,
  letterFromAslItemId,
  pickFourLetterWord,
} from './aslData';

export function AslBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="hw-well px-3.5 py-2.5 font-mono text-[11px] text-[#F5F5F5]">
        THUMB POSITION (ORANGE) DISTINGUISHES THE TWO MOST CONFUSABLE ASL
        CLUSTERS: <strong className="text-[#FF5500]">M / N / T</strong> AND{' '}
        <strong className="text-[#FF5500]">A / S / E</strong>.
      </div>

      {/* Confusable Pair Comparison */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well p-3">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#FF5500]">
            CONFUSABLE CLUSTER 01 // THUMB UNDER FINGERS (M / N / T)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['M', 'N', 'T'] as const).map((ch) => (
              <div
                key={ch}
                className="flex flex-col items-center rounded-[2px] border border-[#262626] bg-[#141414] p-2 font-mono"
              >
                <span className="text-sm font-bold text-[#FF5500]">{ch}</span>
                <AslHandSvg letter={ch} size={74} highlightConfusable />
                <span className="mt-1 text-center text-[9px] text-[#888888]">
                  {ASL_MAP[ch].cue}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="hw-well p-3">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#FF5500]">
            CONFUSABLE CLUSTER 02 // CLOSED FIST VARIANTS (A / S / E)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['A', 'S', 'E'] as const).map((ch) => (
              <div
                key={ch}
                className="flex flex-col items-center rounded-[2px] border border-[#262626] bg-[#141414] p-2 font-mono"
              >
                <span className="text-sm font-bold text-[#FF5500]">{ch}</span>
                <AslHandSvg letter={ch} size={74} highlightConfusable />
                <span className="mt-1 text-center text-[9px] text-[#888888]">
                  {ASL_MAP[ch].cue}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#262626] pt-3">
        <span className="font-mono text-[11px] text-[#888888]">
          26 HANDSHAPES · DECODE 4-LETTER WORDS IN 60S DRILL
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

export function AslSandbox({ onStartDrill }: SkillBriefingProps) {
  const [filter, setFilter] = useState<'ALL' | 'MNT' | 'ASE' | 'UVRW'>('ALL');
  const [selectedLetter, setSelectedLetter] = useState<string>('M');
  const [word, setWord] = useState<string>('MINT');

  const visibleSigns = useMemo(() => {
    if (filter === 'ALL') return ASL_SIGNS;
    return ASL_SIGNS.filter((s) => s.confusableGroup === filter);
  }, [filter]);

  const activeSpec = ASL_MAP[selectedLetter] ?? ASL_SIGNS[0];

  const wordLetters = useMemo(
    () =>
      word
        .toUpperCase()
        .replace(/[^A-Z]/g, '')
        .slice(0, 8)
        .split(''),
    [word]
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'ALL', label: 'ALL A–Z' },
              { id: 'MNT', label: 'M / N / T' },
              { id: 'ASE', label: 'A / S / E' },
              { id: 'UVRW', label: 'U / V / R / W' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={
                filter === tab.id
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ LAUNCH 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr]">
        <div className="hw-well grid grid-cols-4 gap-1.5 p-3 sm:grid-cols-6">
          {visibleSigns.map((sign) => {
            const isSelected = sign.letter === selectedLetter;
            return (
              <button
                key={sign.letter}
                type="button"
                onClick={() => {
                  void audioEngine.unlockAudio();
                  audioEngine.playClick({ frequency: 1150, durationMs: 14 });
                  setSelectedLetter(sign.letter);
                }}
                className={`flex flex-col items-center rounded-[2px] border p-1.5 font-mono transition ${
                  isSelected
                    ? 'border-[#FF5500] bg-[#141414]'
                    : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FF5500]'
                }`}
              >
                <span
                  className={`text-xs font-bold ${
                    isSelected ? 'text-[#FF5500]' : 'text-[#F5F5F5]'
                  }`}
                >
                  {sign.letter}
                </span>
                <AslHandSvg letter={sign.letter} size={52} highlightConfusable />
              </button>
            );
          })}
        </div>

        <div className="hw-well flex flex-col justify-between gap-3 p-3.5">
          <div className="flex items-center justify-between border-b border-[#262626] pb-2 font-mono">
            <div>
              <div className="text-[10px] text-[#888888]">INSPECTOR</div>
              <div className="text-2xl font-bold text-[#FF5500]">
                {activeSpec.letter}
              </div>
            </div>
            <AslHandSvg letter={activeSpec.letter} size={96} highlightConfusable />
          </div>
          <div className="font-mono text-xs text-[#F5F5F5]">{activeSpec.cue}</div>

          <div className="space-y-2 border-t border-[#262626] pt-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#888888]">
              SPELL WORD PREVIEW
            </div>
            <input
              type="text"
              value={word}
              maxLength={8}
              onChange={(e) => setWord(e.target.value.toUpperCase())}
              className="w-full rounded-[2px] border border-[#262626] bg-[#141414] px-2.5 py-1.5 font-mono text-xs font-bold tracking-widest text-[#F5F5F5] outline-none focus:border-[#FF5500]"
            />
            <div className="flex flex-wrap gap-1.5">
              {wordLetters.map((ch, idx) => (
                <div
                  key={`${ch}-${idx}`}
                  className="flex flex-col items-center rounded-[2px] border border-[#262626] bg-[#141414] p-1"
                >
                  <AslHandSvg letter={ch} size={46} />
                  <span className="font-mono text-[10px] font-bold text-[#FF5500]">
                    {ch}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AslDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [targetWord, setTargetWord] = useState<string>(() =>
    pickFourLetterWord(
      nextDueItem ? letterFromAslItemId(nextDueItem.itemId) : undefined
    )
  );
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(
    null
  );

  const questionStartRef = useRef<number>(performance.now());

  const advanceWord = useCallback(
    (excludeWord: string) => {
      const dueSorted = [...scheduledItems].sort(
        (a, b) => new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
      );
      const priority =
        dueSorted.length > 0 && Math.random() < 0.7
          ? letterFromAslItemId(dueSorted[0].itemId)
          : undefined;
      setTargetWord(pickFourLetterWord(priority, excludeWord));
      setTyped('');
      questionStartRef.current = performance.now();
    },
    [scheduledItems]
  );

  const submitWord = useCallback(
    (guess: string) => {
      if (isPaused) return;
      const upper = guess.toUpperCase().replace(/[^A-Z]/g, '');
      if (upper.length !== 4) return;

      void audioEngine.unlockAudio();
      const correct = upper === targetWord;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `asl_${targetWord[0]}`,
        prompt: targetWord,
        expected: targetWord,
        actual: upper,
        correct,
        responseTimeMs: elapsed,
      });

      if (correct) {
        audioEngine.playFeedback('success');
        setFeedback({ correct: true, message: `[HIT] DECODED "${targetWord}"` });
        advanceWord(targetWord);
      } else {
        audioEngine.playFeedback('error');
        setFeedback({
          correct: false,
          message: `[MISS] WORD WAS "${targetWord}", ENTERED "${upper}"`,
        });
        setTyped('');
      }
    },
    [advanceWord, isPaused, onRecordResult, targetWord]
  );

  const pushLetter = useCallback(
    (ch: string) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      audioEngine.playClick({ frequency: 1200, durationMs: 14 });
      setTyped((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + ch;
        if (next.length === 4) {
          window.setTimeout(() => submitWord(next), 70);
        }
        return next;
      });
    },
    [isPaused, submitWord]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        setTyped((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && typed.length === 4) {
        e.preventDefault();
        submitWord(typed);
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        pushLetter(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, pushLetter, submitWord, typed]);

  const wordLetters = targetWord.split('');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3 font-mono text-[11px]">
        <span className="text-[#888888]">
          DECODE 4-LETTER FINGERSPELLED WORD · TYPE [A–Z] OR TAP KEYS
        </span>
        <button
          type="button"
          onClick={() => setTyped((prev) => prev.slice(0, -1))}
          className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
        >
          BACKSPACE
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {wordLetters.map((ch, idx) => {
          const isFilled = idx < typed.length;
          return (
            <div
              key={`${ch}-${idx}`}
              className={`hw-well flex flex-col items-center justify-center p-3 ${
                idx === typed.length ? 'border-[#FF5500]' : ''
              }`}
            >
              <AslHandSvg letter={ch} size={96} highlightConfusable />
              <div
                className={`mt-2 flex h-8 w-8 items-center justify-center rounded-[2px] border font-mono text-base font-bold ${
                  isFilled
                    ? 'border-[#FF5500] bg-[#FF5500] text-black'
                    : 'border-[#262626] bg-[#141414] text-[#888888]'
                }`}
              >
                {typed[idx] ?? '_'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Touch QWERTY / Letter Pad */}
      <div className="grid grid-cols-7 gap-1 sm:grid-cols-13">
        {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => pushLetter(ch)}
            className="hw-keycap-secondary py-2 text-xs"
          >
            {ch}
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
