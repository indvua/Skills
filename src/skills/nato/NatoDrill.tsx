import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Radio, ShieldCheck } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillDrillProps } from '../../core/types';
import {
  charFromNatoItemId,
  generateCallsign,
  getPhoneticDistractors,
  NATO_ALPHABET,
  NATO_BY_CHAR,
} from './natoData';

export function NatoBriefingInteractive() {
  const [selected, setSelected] = useState(NATO_ALPHABET[0]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-slate-900 px-4 py-3">
        <div>
          <span className="font-mono text-2xl font-black text-emerald-300">
            {selected.char}
          </span>
          <span className="ml-3 text-lg font-bold text-slate-100">
            {selected.word}
          </span>
        </div>
        <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-300">
          /{selected.pronunciation}/
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {NATO_ALPHABET.slice(0, 14).map((entry) => (
          <button
            key={entry.char}
            type="button"
            onClick={() => {
              audioEngine.playNoise({ durationMs: 45, filterFreq: 1600, gain: 0.05 });
              setSelected(entry);
            }}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition ${
              selected.char === entry.char
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            {entry.char}
          </button>
        ))}
      </div>
    </div>
  );
}

export function NatoDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [mode, setMode] = useState<'callout' | 'decode'>('callout');
  const [plate, setPlate] = useState<string>(() =>
    generateCallsign(
      nextDueItem ? charFromNatoItemId(nextDueItem.itemId) : undefined
    )
  );
  const [cursorIndex, setCursorIndex] = useState(0);
  const [decodeInput, setDecodeInput] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const stepStartRef = useRef<number>(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const activeChar = plate[cursorIndex] ?? plate[0];
  const choices = useMemo(
    () => getPhoneticDistractors(activeChar, 4),
    [activeChar]
  );

  const advancePlate = useCallback(() => {
    const focus = nextDueRef.current
      ? charFromNatoItemId(nextDueRef.current.itemId)
      : undefined;
    setPlate(generateCallsign(focus));
    setCursorIndex(0);
    setDecodeInput('');
    stepStartRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (mode === 'decode' && !isPaused) {
      inputRef.current?.focus();
    }
  }, [mode, isPaused, plate]);

  const handleCalloutChoice = useCallback(
    (chosenWord: string) => {
      if (isPaused || mode !== 'callout') return;
      const expectedEntry = NATO_BY_CHAR[activeChar];
      const correct = chosenWord === expectedEntry.word;
      const elapsed = Math.round(performance.now() - stepStartRef.current);

      audioEngine.playNoise({ durationMs: 35, filterFreq: 1800, gain: 0.04 });

      onRecordResult({
        itemId: `nato_${activeChar}`,
        prompt: `${plate} [${activeChar}]`,
        expected: expectedEntry.word,
        actual: chosenWord,
        correct,
        responseTimeMs: elapsed,
      });

      if (correct) {
        setFeedback({
          correct: true,
          message: `${activeChar} → ${expectedEntry.word}!`,
        });
        if (cursorIndex + 1 >= plate.length) {
          advancePlate();
        } else {
          setCursorIndex((i) => i + 1);
          stepStartRef.current = performance.now();
        }
      } else {
        setFeedback({
          correct: false,
          message: `${activeChar} is "${expectedEntry.word}", not "${chosenWord}"`,
        });
      }
    },
    [activeChar, advancePlate, cursorIndex, isPaused, mode, onRecordResult, plate]
  );

  const handleDecodeSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (isPaused || mode !== 'decode') return;
      const cleaned = decodeInput.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!cleaned) return;

      const correct = cleaned === plate;
      const elapsed = Math.round(performance.now() - stepStartRef.current);

      // Record FSRS review for the first character (or mismatched char)
      let mismatchChar = plate[0];
      for (let i = 0; i < plate.length; i += 1) {
        if (cleaned[i] !== plate[i]) {
          mismatchChar = plate[i];
          break;
        }
      }

      onRecordResult({
        itemId: `nato_${mismatchChar}`,
        prompt: plate
          .split('')
          .map((c) => NATO_BY_CHAR[c]?.word ?? c)
          .join(' · '),
        expected: plate,
        actual: cleaned,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `Copy confirmed: ${plate}`
          : `Expected ${plate}, copied ${cleaned}`,
      });

      advancePlate();
    },
    [advancePlate, decodeInput, isPaused, mode, onRecordResult, plate]
  );

  useEffect(() => {
    if (mode !== 'callout') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < choices.length) {
        handleCalloutChoice(choices[idx].word);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choices, handleCalloutChoice, isPaused, mode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('callout');
              setFeedback(null);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'callout'
                ? 'bg-emerald-500/20 text-emerald-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            License Plate Callout
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('decode');
              setFeedback(null);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'decode'
                ? 'bg-emerald-500/20 text-emerald-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Decode Radio Readback
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Radio className="h-3.5 w-3.5 text-emerald-400" />
          Callsign Channel Active
        </div>
      </div>

      {mode === 'callout' ? (
        <div className="space-y-6">
          <div className="flex flex-col items-center text-center">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              Call Out Highlighted Character
            </p>

            {/* Stylized License Plate / Tail Sign */}
            <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-500/40 bg-slate-950 px-6 py-4 shadow-inner">
              <ShieldCheck className="mr-1 h-5 w-5 text-emerald-400/70" />
              {plate.split('').map((ch, idx) => {
                const isCurrent = idx === cursorIndex;
                const isDone = idx < cursorIndex;
                return (
                  <span
                    key={`${plate}-${idx}`}
                    className={`flex h-14 w-12 items-center justify-center rounded-xl font-mono text-3xl font-black transition ${
                      isCurrent
                        ? 'scale-110 border-2 border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-lg shadow-emerald-500/20'
                        : isDone
                          ? 'border border-emerald-500/30 bg-emerald-500/5 text-emerald-400/70'
                          : 'border border-slate-800 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-2 gap-3">
            {choices.map((entry, idx) => (
              <button
                key={entry.char}
                type="button"
                onClick={() => handleCalloutChoice(entry.word)}
                className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-4 py-3.5 text-left transition hover:border-emerald-400 hover:bg-emerald-500/10"
              >
                <div>
                  <div className="text-base font-bold text-slate-100">
                    {entry.word}
                  </div>
                  <div className="font-mono text-xs text-slate-500">
                    /{entry.pronunciation}/
                  </div>
                </div>
                <span className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-xs text-slate-400">
                  {idx + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleDecodeSubmit}
          className="flex flex-col items-center space-y-5 py-2"
        >
          <p className="text-xs uppercase tracking-widest text-slate-400">
            Transcribe Incoming Phonetic Callsign
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-slate-950 px-6 py-5">
            {plate.split('').map((ch, idx) => (
              <span
                key={`${plate}-word-${idx}`}
                className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 font-mono text-base font-bold text-emerald-300"
              >
                {NATO_BY_CHAR[ch]?.word ?? ch}
              </span>
            ))}
          </div>

          <div className="flex w-full max-w-sm items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              maxLength={6}
              value={decodeInput}
              onChange={(e) => setDecodeInput(e.target.value.toUpperCase())}
              placeholder="Type plate (e.g. K7B4)"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono text-xl font-bold uppercase tracking-widest text-slate-100 outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Copy
            </button>
          </div>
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
