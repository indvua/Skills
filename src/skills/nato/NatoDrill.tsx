import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  charFromNatoItemId,
  generateCallsign,
  getPhoneticDistractors,
  NATO_ALPHABET,
  NATO_BY_CHAR,
} from './natoData';

export function NatoBriefing({ onStartDrill }: SkillBriefingProps) {
  const [plate, setPlate] = useState('K7B4');
  const [selected, setSelected] = useState(NATO_BY_CHAR['K']);

  const calloutTokens = useMemo(
    () =>
      plate
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .split('')
        .map((c) => NATO_BY_CHAR[c]?.word ?? c),
    [plate]
  );

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Live Callsign Translator */}
      <div className="hw-well flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <input
            type="text"
            maxLength={6}
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            aria-label="Test callsign"
            className="w-28 rounded-[2px] border border-[#262626] bg-[#141414] px-3 py-1.5 text-center font-mono text-lg font-bold tracking-widest text-[#FF5500] outline-none focus:border-[#FF5500]"
          />
          <div className="font-mono text-xs text-[#F5F5F5]">
            {calloutTokens.join(' · ') || 'ENTER PLATE'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playNoise({ durationMs: 40, filterFreq: 1600, gain: 0.05 });
              setPlate(generateCallsign());
            }}
            className="hw-keycap-secondary px-3 py-1.5 text-[11px]"
          >
            [ RANDOM PLATE ]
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

      {/* Selected Phonetic Inspector + 36-Key Matrix */}
      <div className="space-y-3">
        <div className="hw-well flex items-center justify-between px-4 py-2.5">
          <div className="font-mono text-sm">
            <span className="font-bold text-[#FF5500]">{selected.char}</span>
            <span className="mx-2 text-[#888888]">→</span>
            <span className="font-bold uppercase text-[#F5F5F5]">
              {selected.word}
            </span>
          </div>
          <span className="font-mono text-xs text-[#888888]">
            /{selected.pronunciation}/
          </span>
        </div>

        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9">
          {NATO_ALPHABET.map((entry) => (
            <button
              key={entry.char}
              type="button"
              onClick={() => {
                audioEngine.playNoise({ durationMs: 35, filterFreq: 1600, gain: 0.04 });
                setSelected(entry);
              }}
              className={`rounded-[2px] border py-1.5 font-mono text-xs font-bold transition active:translate-y-[1px] ${
                selected.char === entry.char
                  ? 'border-[#FF5500] bg-[#FF5500] text-black'
                  : 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5] hover:border-[#FF5500]'
              }`}
            >
              {entry.char}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[#262626] pt-2.5 font-mono text-[11px] text-[#888888]">
        RADIO DIGITS: 3=TREE · 4=FOW-ER · 5=FIFE · 9=NINER | SPELLING: A=ALFA · J=JULIETT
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
          message: `[HIT] ${activeChar} → ${expectedEntry.word.toUpperCase()}`,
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
          message: `[MISS] ${activeChar} IS "${expectedEntry.word.toUpperCase()}", NOT "${chosenWord.toUpperCase()}"`,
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
          ? `[HIT] COPY CONFIRMED: ${plate}`
          : `[MISS] EXPECTED ${plate}, COPIED ${cleaned}`,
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] pb-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('callout');
              setFeedback(null);
            }}
            className={
              mode === 'callout'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            PLATE CALLOUT
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('decode');
              setFeedback(null);
            }}
            className={
              mode === 'decode'
                ? 'hw-keycap-primary px-3 py-1.5 text-[11px]'
                : 'hw-keycap-secondary px-3 py-1.5 text-[11px]'
            }
          >
            DECODE READBACK
          </button>
        </div>

        <span className="font-mono text-[11px] uppercase text-[#888888]">
          CH-04 ACTIVE
        </span>
      </div>

      {mode === 'callout' ? (
        <div className="space-y-5">
          <div className="flex flex-col items-center text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
              CALL OUT HIGHLIGHTED CHARACTER
            </div>

            <div className="hw-well mt-3 inline-flex items-center gap-2 px-5 py-4">
              {plate.split('').map((ch, idx) => {
                const isCurrent = idx === cursorIndex;
                const isDone = idx < cursorIndex;
                return (
                  <span
                    key={`${plate}-${idx}`}
                    className={`flex h-12 w-11 items-center justify-center rounded-[2px] border font-mono text-2xl font-bold ${
                      isCurrent
                        ? 'border-[#FF5500] bg-[#FF5500] text-black'
                        : isDone
                          ? 'border-[#262626] bg-[#141414] text-[#888888]'
                          : 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5]'
                    }`}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-2 gap-2.5">
            {choices.map((entry, idx) => (
              <button
                key={entry.char}
                type="button"
                onClick={() => handleCalloutChoice(entry.word)}
                className="hw-keycap-secondary flex items-center justify-between px-4 py-3 text-left"
              >
                <div>
                  <div className="text-sm font-bold text-[#F5F5F5]">
                    {entry.word.toUpperCase()}
                  </div>
                  <div className="text-[10px] text-[#888888]">
                    /{entry.pronunciation}/
                  </div>
                </div>
                <span className="border border-[#262626] bg-[#0B0B0B] px-2 py-0.5 text-[11px] text-[#FF5500] rounded-[2px]">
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
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
            TRANSCRIBE PHONETIC CALLSIGN
          </div>
          <div className="hw-well flex flex-wrap items-center justify-center gap-2 px-5 py-4">
            {plate.split('').map((ch, idx) => (
              <span
                key={`${plate}-word-${idx}`}
                className="border border-[#262626] bg-[#141414] px-3 py-1.5 font-mono text-sm font-bold uppercase text-[#FF5500] rounded-[2px]"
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
              placeholder="TYPE PLATE"
              className="flex-1 rounded-[2px] border border-[#262626] bg-[#0B0B0B] px-4 py-2.5 text-center font-mono text-lg font-bold uppercase tracking-widest text-[#F5F5F5] outline-none focus:border-[#FF5500]"
            />
            <button
              type="submit"
              className="hw-keycap-primary px-5 py-2.5 text-xs"
            >
              COPY
            </button>
          </div>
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
