import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  MAJOR_PEG_CASES,
  MAJOR_TABLE,
  caseFromMajorItemId,
  encodeWordTokens,
  type MajorPegCase,
} from './majorSystemData';

export function MajorSystemBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          MAJOR SYSTEM:{' '}
          <strong className="text-[#F5F5F5]">
            DIGITS → CONSONANTS · VOWELS (A E I O U) & H W Y ARE FREE FILLERS
          </strong>
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {MAJOR_TABLE.map((row) => (
          <div
            key={row.digit}
            className="hw-well flex flex-col justify-between p-2.5 font-mono"
          >
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold tabular-nums text-[#FF5500]">
                {row.digit}
              </span>
              <span className="text-xs font-bold text-[#F5F5F5]">
                {row.sounds}
              </span>
            </div>
            <div className="mt-1.5 border-t border-[#262626] pt-1 text-[10px] text-[#888888]">
              {row.mnemonic}
            </div>
          </div>
        ))}
      </div>

      <div className="hw-well p-3 font-mono text-xs text-[#888888]">
        EXAMPLE: PIN <strong className="text-[#F5F5F5]">8410</strong> →{' '}
        <strong className="text-[#FF5500]">F-R-T-S</strong> →{' '}
        <strong className="text-[#F5F5F5]">FORTS</strong>. DOUBLE CONSONANTS
        (TT, SS, BB) COUNT AS ONE SOUND.
      </div>
    </div>
  );
}

export function MajorSystemSandbox({ onStartDrill }: SkillBriefingProps) {
  const [word, setWord] = useState('LANTERN');
  const [pinFilter, setPinFilter] = useState('8410');

  const tokens = useMemo(() => encodeWordTokens(word), [word]);
  const decodedPin = tokens
    .map((t) => t.digit ?? '')
    .join('');

  const pinSkeleton = useMemo(
    () =>
      pinFilter
        .split('')
        .filter((d) => d >= '0' && d <= '9')
        .map((d) => ({
          digit: d,
          sounds: MAJOR_TABLE[Number(d)]?.sounds ?? '',
        })),
    [pinFilter]
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          LIVE PHONETIC ENCODER · TYPE ANY WORD OR 4–6 DIGIT PIN
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well space-y-3 p-4 font-mono">
          <div className="text-[10px] uppercase tracking-widest text-[#888888]">
            WORD → PIN DECODER
          </div>
          <input
            type="text"
            value={word}
            maxLength={16}
            onChange={(e) => {
              audioEngine.playClick({ frequency: 900 });
              setWord(e.target.value.toUpperCase());
            }}
            placeholder="TYPE PEG WORD..."
            className="w-full rounded-[2px] border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-sm font-bold uppercase text-[#F5F5F5] outline-none focus:border-[#FF5500]"
          />
          <div className="flex flex-wrap gap-1">
            {tokens.map((t, idx) => (
              <div
                key={idx}
                className={`border px-2 py-1 text-center text-xs ${
                  t.digit !== null
                    ? 'border-[#FF5500] bg-[#1A120E] text-[#F5F5F5]'
                    : 'border-[#262626] bg-[#141414] text-[#888888]'
                }`}
              >
                <div className="font-bold">{t.text}</div>
                <div className="text-[10px] text-[#FF5500]">
                  {t.digit ?? '·'}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-[#262626] pt-2 text-xs text-[#888888]">
            DECODED PIN:{' '}
            <span className="text-lg font-bold tabular-nums text-[#FF5500]">
              {decodedPin || '—'}
            </span>
          </div>
        </div>

        <div className="hw-well space-y-3 p-4 font-mono">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#888888]">
              PIN → CONSONANT SKELETON
            </span>
            <button
              type="button"
              onClick={() => {
                const pick =
                  MAJOR_PEG_CASES[
                    Math.floor(Math.random() * MAJOR_PEG_CASES.length)
                  ];
                audioEngine.playClick();
                setPinFilter(pick.pin);
                setWord(pick.word);
              }}
              className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
            >
              RANDOM PEG
            </button>
          </div>
          <input
            type="text"
            value={pinFilter}
            maxLength={6}
            onChange={(e) => {
              audioEngine.playClick({ frequency: 850 });
              setPinFilter(e.target.value.replace(/\D/g, ''));
            }}
            placeholder="4-6 DIGIT PIN..."
            className="w-full rounded-[2px] border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-sm font-bold tabular-nums text-[#F5F5F5] outline-none focus:border-[#FF5500]"
          />
          <div className="space-y-1">
            {pinSkeleton.map((s, i) => (
              <div
                key={i}
                className="flex items-center justify-between border border-[#262626] bg-[#141414] px-2.5 py-1 text-xs"
              >
                <span className="font-bold tabular-nums text-[#FF5500]">
                  {s.digit}
                </span>
                <span className="text-[#F5F5F5]">{s.sounds}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface MajorDrillRound {
  peg: MajorPegCase;
  mode: 'decode' | 'encode';
  choices: MajorPegCase[];
}

function buildRound(peg: MajorPegCase): MajorDrillRound {
  const mode: 'decode' | 'encode' = Math.random() < 0.5 ? 'decode' : 'encode';
  const distractors = MAJOR_PEG_CASES.filter(
    (c) => c.itemId !== peg.itemId
  ).sort(() => Math.random() - 0.5);
  const choices = [peg, ...distractors.slice(0, 3)].sort(
    () => Math.random() - 0.5
  );
  return { peg, mode, choices };
}

export function MajorSystemDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [round, setRound] = useState<MajorDrillRound>(() =>
    buildRound(
      nextDueItem
        ? caseFromMajorItemId(nextDueItem.itemId)
        : MAJOR_PEG_CASES[0]
    )
  );
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    let nextPeg =
      MAJOR_PEG_CASES[Math.floor(Math.random() * MAJOR_PEG_CASES.length)];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = caseFromMajorItemId(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) nextPeg = candidate;
    }
    setRound(buildRound(nextPeg));
    setInput('');
    startRef.current = performance.now();
  }, []);

  const submitDecode = useCallback(() => {
    if (isPaused || !input || round.mode !== 'decode') return;
    const correct = input === round.peg.pin;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: round.peg.itemId,
      prompt: `DECODE ${round.peg.word}`,
      expected: round.peg.pin,
      actual: input,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${round.peg.word} = ${round.peg.pin}`
        : `[MISS] ${round.peg.word} = ${round.peg.pin} (${round.peg.breakdown})`,
    });
    pickNext(round.peg.itemId);
  }, [input, isPaused, onRecordResult, pickNext, round]);

  const submitEncodeChoice = useCallback(
    (choice: MajorPegCase) => {
      if (isPaused || round.mode !== 'encode') return;
      const correct = choice.itemId === round.peg.itemId;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: round.peg.itemId,
        prompt: `ENCODE ${round.peg.pin}`,
        expected: round.peg.word,
        actual: choice.word,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${round.peg.pin} → ${round.peg.word}`
          : `[MISS] ${round.peg.pin} → ${round.peg.word} (${round.peg.breakdown})`,
      });
      pickNext(round.peg.itemId);
    },
    [isPaused, onRecordResult, pickNext, round]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (round.mode === 'decode') {
        if (e.key >= '0' && e.key <= '9') {
          audioEngine.playClick({ frequency: 950 });
          setInput((prev) => (prev.length >= 6 ? prev : prev + e.key));
        } else if (e.key === 'Backspace') {
          setInput((prev) => prev.slice(0, -1));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitDecode();
        }
      } else {
        if (e.key >= '1' && e.key <= '4') {
          const idx = Number(e.key) - 1;
          if (round.choices[idx]) {
            submitEncodeChoice(round.choices[idx]);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, round, submitDecode, submitEncodeChoice]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          {round.mode === 'decode'
            ? 'DECODE PEG WORD → ENTER PIN'
            : 'ENCODE PIN → SELECT MATCHING PEG WORD (KEYS 1–4)'}
        </div>
        <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#F5F5F5]">
          {round.mode === 'decode' ? (
            <>
              {round.peg.word} →{' '}
              <span className="text-[#FF5500]">{input || '____'}</span>
            </>
          ) : (
            <span className="text-[#FF5500]">{round.peg.pin}</span>
          )}
        </div>
      </div>

      {round.mode === 'decode' ? (
        <div className="mx-auto grid w-full max-w-[260px] grid-cols-3 gap-1.5">
          {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                audioEngine.playClick({ frequency: 950 });
                setInput((prev) => (prev.length >= 6 ? prev : prev + k));
              }}
              className="hw-keycap-secondary py-2.5 text-sm font-bold"
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setInput('')}
            className="hw-keycap-secondary py-2.5 text-xs text-[#888888]"
          >
            CLR
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick({ frequency: 950 });
              setInput((prev) => (prev.length >= 6 ? prev : prev + '0'));
            }}
            className="hw-keycap-secondary py-2.5 text-sm font-bold"
          >
            0
          </button>
          <button
            type="button"
            onClick={submitDecode}
            className="hw-keycap-primary py-2.5 text-xs"
          >
            ENT
          </button>
        </div>
      ) : (
        <div className="grid w-full grid-cols-2 gap-2">
          {round.choices.map((c, idx) => (
            <button
              key={c.itemId}
              type="button"
              onClick={() => submitEncodeChoice(c)}
              className="hw-keycap-secondary flex items-center justify-between px-4 py-3 text-sm"
            >
              <span className="text-[#888888]">[{idx + 1}]</span>
              <span className="font-bold">{c.word}</span>
            </button>
          ))}
        </div>
      )}

      {feedback && (
        <div
          className={`w-full rounded-[2px] border px-3 py-2 text-center font-mono text-xs ${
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
