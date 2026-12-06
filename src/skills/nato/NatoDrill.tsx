import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Radio, Volume2 } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  charFromNatoItemId,
  generateSerialPlate,
  getNatoChoices,
  NATO_DIGITS,
  NATO_LETTERS,
  NATO_MAP,
  speakNatoPhrase,
  type NatoEntry,
} from './natoData';

const PRESET_SERIALS = ['7X-94B', 'N472K', 'K9-30M', 'SOS-09'];

export function NatoBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="hw-well px-3.5 py-2.5 font-mono text-[11px] text-[#F5F5F5]">
        STANDARDIZED ICAO / NATO PHONETIC CODE — ELIMINATES B/D/P/T/V AND M/N
        AMBIGUITY ON NOISY VOICE CHANNELS.
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 md:grid-cols-6">
        {NATO_LETTERS.map((entry) => (
          <div
            key={entry.char}
            className="hw-well flex items-center justify-between px-2.5 py-1.5 font-mono text-xs"
          >
            <span className="font-bold text-[#FF5500]">{entry.char}</span>
            <span className="text-[#F5F5F5]">{entry.word.toUpperCase()}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {NATO_DIGITS.map((entry) => (
          <div
            key={entry.char}
            className="hw-well flex items-center justify-between px-2.5 py-1.5 font-mono text-[11px]"
          >
            <span className="font-bold text-[#FF5500]">{entry.char}</span>
            <span className="text-[#888888]">{entry.pronunciation}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#262626] pt-3">
        <span className="font-mono text-[11px] text-[#888888]">
          NOTE: 3 = TREE · 4 = FOW-ER · 5 = FIFE · 9 = NIN-ER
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

export function NatoSandbox({ onStartDrill }: SkillBriefingProps) {
  const [text, setText] = useState('7X-94B');
  const [speechRate, setSpeechRate] = useState(1.0);
  const [speechStatus, setSpeechStatus] = useState<'IDLE' | 'TX' | 'UNAVAILABLE'>('IDLE');
  const [activeChar, setActiveChar] = useState<string>('A');

  const tokens = useMemo(
    () =>
      text
        .toUpperCase()
        .split('')
        .filter((ch) => ch === '-' || Boolean(NATO_MAP[ch])),
    [text]
  );

  const handleSpeak = useCallback(
    (phrase: string) => {
      void audioEngine.unlockAudio();
      audioEngine.playNoise({ durationMs: 55, filterFreq: 1650, gain: 0.05 });
      const ok = speakNatoPhrase(phrase, speechRate);
      if (ok) {
        setSpeechStatus('TX');
        window.setTimeout(() => setSpeechStatus('IDLE'), 900);
      } else {
        setSpeechStatus('UNAVAILABLE');
        audioEngine.playTone({ frequency: 740, durationMs: 90, gain: 0.12 });
      }
    },
    [speechRate]
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <div className="flex items-center gap-2 text-[#F5F5F5]">
          <Radio className="h-3.5 w-3.5 text-[#FF5500]" />
          <span>VOICE SYNTHESIS TRANSCEIVER</span>
          <span className="text-[#888888]">|</span>
          <span className={speechStatus === 'TX' ? 'text-[#FF5500]' : 'text-[#888888]'}>
            {speechStatus === 'TX'
              ? 'TX SPEAKING'
              : speechStatus === 'UNAVAILABLE'
                ? 'WEB SPEECH N/A (AUDIO FALLBACK)'
                : 'READY'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {[0.85, 1.0, 1.2].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setSpeechRate(rate)}
              className={
                speechRate === rate
                  ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                  : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
              }
            >
              {rate}X
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.1fr_1fr]">
        <div className="hw-well flex flex-col gap-3 p-3.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            <span>CALLSIGN / SERIAL INPUT</span>
            <span>{tokens.length} CHARS</span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={text}
              maxLength={14}
              onChange={(e) => setText(e.target.value.toUpperCase())}
              placeholder="ENTER CALLSIGN OR SERIAL..."
              className="w-full rounded-[2px] border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-sm font-bold tracking-widest text-[#F5F5F5] outline-none focus:border-[#FF5500]"
            />
            <button
              type="button"
              onClick={() => handleSpeak(text)}
              className="hw-keycap-primary flex shrink-0 items-center gap-1.5 px-3 py-2 text-[11px]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              SPEAK
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_SERIALS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setText(preset);
                  handleSpeak(preset);
                }}
                className="hw-keycap-secondary px-2 py-1 text-[10px]"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="mt-1 flex flex-wrap gap-1.5 border-t border-[#262626] pt-3">
            {tokens.length === 0 ? (
              <span className="font-mono text-xs text-[#888888]">
                TYPE LETTERS OR DIGITS TO INSPECT READBACK...
              </span>
            ) : (
              tokens.map((ch, idx) => {
                const entry = NATO_MAP[ch];
                return (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    onClick={() => {
                      if (entry) {
                        setActiveChar(entry.char);
                        handleSpeak(entry.char);
                      }
                    }}
                    className="rounded-[2px] border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-left font-mono hover:border-[#FF5500]"
                  >
                    <div className="text-[10px] font-bold text-[#FF5500]">
                      {ch === '-' ? 'DASH' : ch}
                    </div>
                    <div className="text-xs font-bold text-[#F5F5F5]">
                      {ch === '-' ? 'DASH' : entry?.word.toUpperCase()}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="hw-well flex flex-col justify-between gap-3 p-3.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#888888]">
            <span>KEYCAP PRONUNCIATION MATRIX</span>
            <span className="text-[#FF5500]">
              {activeChar} · {NATO_MAP[activeChar]?.pronunciation}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1 sm:grid-cols-9">
            {[...NATO_LETTERS, ...NATO_DIGITS].map((entry) => (
              <button
                key={entry.char}
                type="button"
                onClick={() => {
                  setActiveChar(entry.char);
                  handleSpeak(entry.char);
                }}
                className={`rounded-[2px] border py-1.5 font-mono text-xs font-bold transition ${
                  activeChar === entry.char
                    ? 'border-[#FF5500] bg-[#FF5500] text-black'
                    : 'border-[#262626] bg-[#141414] text-[#F5F5F5] hover:border-[#FF5500]'
                }`}
              >
                {entry.char}
              </button>
            ))}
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

export function NatoDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [serial, setSerial] = useState<string>(() =>
    generateSerialPlate(nextDueItem ? charFromNatoItemId(nextDueItem.itemId) : undefined)
  );
  const [cursor, setCursor] = useState(0);
  const [typedWord, setTypedWord] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(
    null
  );

  const questionStartRef = useRef<number>(performance.now());
  const charIndices = useMemo(
    () =>
      serial
        .split('')
        .map((ch, idx) => (ch !== '-' ? idx : -1))
        .filter((idx) => idx !== -1),
    [serial]
  );

  const activeSerialIndex = charIndices[cursor] ?? 0;
  const targetChar = serial[activeSerialIndex] ?? 'A';
  const targetEntry = NATO_MAP[targetChar];

  const choices = useMemo(() => getNatoChoices(targetChar), [targetChar]);

  const advanceSerial = useCallback(() => {
    const dueSorted = [...scheduledItems].sort(
      (a, b) => new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
    );
    const priority =
      dueSorted.length > 0 && Math.random() < 0.7
        ? charFromNatoItemId(dueSorted[0].itemId)
        : undefined;
    const next = generateSerialPlate(priority);
    setSerial(next);
    setCursor(0);
    setTypedWord('');
    questionStartRef.current = performance.now();
  }, [scheduledItems]);

  const handleChoice = useCallback(
    (entry: NatoEntry) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();

      const correct = entry.char === targetChar;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `nato_${targetChar}`,
        prompt: `${serial} [${targetChar}]`,
        expected: targetEntry.word,
        actual: entry.word,
        correct,
        responseTimeMs: elapsed,
      });

      if (correct) {
        audioEngine.playFeedback('success');
        setFeedback({
          correct: true,
          message: `[HIT] ${targetChar} -> ${targetEntry.word.toUpperCase()}`,
        });
        setTypedWord('');
        if (cursor + 1 >= charIndices.length) {
          advanceSerial();
        } else {
          setCursor((c) => c + 1);
          questionStartRef.current = performance.now();
        }
      } else {
        audioEngine.playFeedback('error');
        setFeedback({
          correct: false,
          message: `[MISS] ${targetChar} IS ${targetEntry.word.toUpperCase()}, PICKED ${entry.word.toUpperCase()}`,
        });
      }
    },
    [
      advanceSerial,
      charIndices.length,
      cursor,
      isPaused,
      onRecordResult,
      serial,
      targetChar,
      targetEntry.word,
    ]
  );

  const handleTypedSubmit = useCallback(
    (raw: string) => {
      const normalized = raw.trim().toLowerCase();
      if (!normalized || isPaused) return;
      const expectedLower = targetEntry.word.toLowerCase();
      const matched =
        normalized === expectedLower ||
        normalized === expectedLower.replace('-', '');

      if (matched) {
        handleChoice(targetEntry);
      } else {
        const guessed =
          NATO_LETTERS.find((e) => e.word.toLowerCase() === normalized) ??
          NATO_DIGITS.find((e) => e.word.toLowerCase() === normalized) ?? {
            char: '?',
            word: raw.trim().toUpperCase(),
            pronunciation: '',
          };
        handleChoice(guessed);
        setTypedWord('');
      }
    },
    [handleChoice, isPaused, targetEntry]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (choices[idx]) {
          e.preventDefault();
          handleChoice(choices[idx]);
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        speakNatoPhrase(serial);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choices, handleChoice, isPaused, serial]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3 font-mono text-[11px]">
        <span className="text-[#888888]">
          KEYS [1-4] SELECT CODE · [SPACE] SPEAK SERIAL · OR TYPE NATO WORD
        </span>
        <button
          type="button"
          onClick={() => speakNatoPhrase(serial)}
          className="hw-keycap-secondary flex items-center gap-1.5 px-2.5 py-1 text-[10px]"
        >
          <Volume2 className="h-3.5 w-3.5" />
          SPEAK SERIAL
        </button>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          DECODE SERIAL PLATE ({cursor + 1}/{charIndices.length})
        </div>

        <div className="flex items-center gap-1.5">
          {serial.split('').map((ch, idx) => {
            const isActive = idx === activeSerialIndex;
            const charOrder = charIndices.indexOf(idx);
            const isDone = charOrder !== -1 && charOrder < cursor;
            return (
              <div
                key={`${ch}-${idx}`}
                className={`flex h-14 w-11 items-center justify-center rounded-[2px] border font-mono text-2xl font-bold tabular-nums ${
                  ch === '-'
                    ? 'w-6 border-transparent bg-transparent text-[#888888]'
                    : isActive
                      ? 'border-[#FF5500] bg-[#FF5500] text-black'
                      : isDone
                        ? 'border-[#262626] bg-[#141414] text-[#888888]'
                        : 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5]'
                }`}
              >
                {ch}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {choices.map((entry, idx) => (
          <button
            key={entry.char}
            type="button"
            onClick={() => handleChoice(entry)}
            className="hw-keycap-secondary flex flex-col items-center justify-center py-3 text-xs"
          >
            <span className="text-[10px] text-[#888888]">[{idx + 1}]</span>
            <span className="mt-0.5 text-sm font-bold text-[#F5F5F5]">
              {entry.word.toUpperCase()}
            </span>
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleTypedSubmit(typedWord);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={typedWord}
          onChange={(e) => setTypedWord(e.target.value)}
          placeholder={`TYPE NATO WORD FOR "${targetChar}"...`}
          className="w-full rounded-[2px] border border-[#262626] bg-[#0B0B0B] px-3 py-2 font-mono text-xs uppercase tracking-wider text-[#F5F5F5] outline-none focus:border-[#FF5500]"
        />
        <button type="submit" className="hw-keycap-primary px-4 py-2 text-xs">
          SUBMIT
        </button>
      </form>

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
