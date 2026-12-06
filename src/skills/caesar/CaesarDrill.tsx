import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  ALPHABET,
  CAESAR_WORDS,
  caesarDecode,
  caesarEncode,
  rotFromCaesarItemId,
} from './caesarData';

function CaesarWheelSvg({ shift }: { shift: number }) {
  const cx = 130;
  const cy = 130;
  const outerR = 108;
  const innerR = 76;
  const innerRotation = -(shift * (360 / 26));

  return (
    <svg
      viewBox="0 0 260 260"
      className="mx-auto h-52 w-52 sm:h-56 sm:w-56"
      role="img"
      aria-label={`Caesar cipher wheel at ROT-${shift}`}
    >
      {/* Outer Fixed Ring (Plaintext) */}
      <circle cx={cx} cy={cy} r={122} fill="#0B0B0B" stroke="#262626" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={94} fill="#141414" stroke="#262626" strokeWidth="1.5" />

      {/* Top Index Marker */}
      <line x1={cx} y1={6} x2={cx} y2={20} stroke="#FF5500" strokeWidth="2.5" />

      {ALPHABET.split('').map((ch, idx) => {
        const angleRad = ((idx * 360) / 26 - 90) * (Math.PI / 180);
        const x = cx + outerR * Math.cos(angleRad);
        const y = cy + outerR * Math.sin(angleRad);
        return (
          <text
            key={`outer-${ch}`}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={idx === 0 ? '#FF5500' : '#F5F5F5'}
            fontSize="10"
            fontWeight="700"
            fontFamily="ui-monospace, monospace"
          >
            {ch}
          </text>
        );
      })}

      {/* Rotating Inner Ring (Ciphertext) */}
      <g
        transform={`rotate(${innerRotation} ${cx} ${cy})`}
        className="transition-transform duration-150"
      >
        <circle cx={cx} cy={cy} r={60} fill="#0B0B0B" stroke="#FF5500" strokeWidth="1" />
        {ALPHABET.split('').map((ch, idx) => {
          const angleRad = ((idx * 360) / 26 - 90) * (Math.PI / 180);
          const x = cx + innerR * Math.cos(angleRad);
          const y = cy + innerR * Math.sin(angleRad);
          return (
            <text
              key={`inner-${ch}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={idx === shift ? '#FF5500' : '#888888'}
              fontSize="9.5"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
            >
              {ch}
            </text>
          );
        })}
      </g>

      {/* Center Hub */}
      <text
        x={cx}
        y={cy - 6}
        textAnchor="middle"
        fill="#888888"
        fontSize="9"
        fontFamily="ui-monospace, monospace"
      >
        SHIFT
      </text>
      <text
        x={cx}
        y={cy + 10}
        textAnchor="middle"
        fill="#FF5500"
        fontSize="16"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        ROT-{shift}
      </text>
    </svg>
  );
}

export function CaesarBriefing({ onStartDrill }: SkillBriefingProps) {
  const [shift, setShift] = useState(3);
  const [word, setWord] = useState('ECHO');

  const stepShift = useCallback((delta: number) => {
    audioEngine.playClick({ frequency: 900 });
    setShift((prev) => {
      const next = prev + delta;
      if (next < 1) return 25;
      if (next > 25) return 1;
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepShift(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepShift(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepShift]);

  const encoded = caesarEncode(word, shift);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          USE <strong className="text-[#F5F5F5]">← / → ARROWS</strong> TO ROTATE WHEEL (ROT-1 TO ROT-25)
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-[auto_1fr]">
        <div className="hw-well flex flex-col items-center gap-2 p-3">
          <CaesarWheelSvg shift={shift} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepShift(-1)}
              aria-label="Decrease shift"
              className="hw-keycap-secondary px-3 py-1 text-xs"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[68px] text-center font-mono text-xs font-bold text-[#FF5500]">
              ROT-{shift}
            </span>
            <button
              type="button"
              onClick={() => stepShift(1)}
              aria-label="Increase shift"
              className="hw-keycap-secondary px-3 py-1 text-xs"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="hw-well space-y-3 p-4">
          <div className="font-mono text-[10px] uppercase text-[#888888]">
            LIVE CODEWORD CONVERSION
          </div>
          <input
            type="text"
            maxLength={8}
            value={word}
            onChange={(e) =>
              setWord(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))
            }
            aria-label="Plaintext codeword"
            className="w-full rounded-[2px] border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-lg font-bold tracking-widest text-[#F5F5F5] outline-none focus:border-[#FF5500]"
          />
          <div className="flex items-center justify-between border-t border-[#262626] pt-2.5 font-mono">
            <span className="text-xs text-[#888888]">CIPHERTEXT</span>
            <span className="text-xl font-bold tracking-widest text-[#FF5500]">
              {encoded || '----'}
            </span>
          </div>
          <div className="font-mono text-[10px] text-[#888888]">
            DECODE RULE: SUBTRACT {shift} FROM CIPHER LETTER (A + {shift} →{' '}
            {caesarEncode('A', shift)})
          </div>
        </div>
      </div>
    </div>
  );
}

export function CaesarDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [plainWord, setPlainWord] = useState<string>(() => CAESAR_WORDS[0]);
  const [shift, setShift] = useState<number>(() =>
    nextDueItem ? rotFromCaesarItemId(nextDueItem.itemId) : 3
  );
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback(() => {
    const nextWord =
      CAESAR_WORDS[Math.floor(Math.random() * CAESAR_WORDS.length)];
    let nextRot = 1 + Math.floor(Math.random() * 12);
    if (nextDueRef.current && Math.random() < 0.6) {
      nextRot = rotFromCaesarItemId(nextDueRef.current.itemId);
    }
    setPlainWord(nextWord);
    setShift(nextRot);
    setGuess('');
    startRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (!isPaused) inputRef.current?.focus();
  }, [isPaused, plainWord]);

  const cipherWord = caesarEncode(plainWord, shift);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPaused) return;
    const cleaned = guess.toUpperCase().replace(/[^A-Z]/g, '');
    if (!cleaned) return;

    const decoded = caesarDecode(cipherWord, shift);
    const correct = cleaned === decoded;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: `caesar_rot_${Math.min(12, shift)}`,
      prompt: `${cipherWord} (ROT-${shift})`,
      expected: decoded,
      actual: cleaned,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${cipherWord} → ${decoded} (ROT-${shift})`
        : `[MISS] ${cipherWord} AT ROT-${shift} IS ${decoded}`,
    });
    pickNext();
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well px-8 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          DECODE CIPHERTEXT AT <span className="text-[#FF5500]">ROT-{shift}</span>
        </div>
        <div className="mt-2 font-mono text-4xl font-bold tracking-[0.25em] text-[#FF5500]">
          {cipherWord}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex w-full max-w-xs gap-2">
        <input
          ref={inputRef}
          type="text"
          maxLength={6}
          value={guess}
          onChange={(e) => setGuess(e.target.value.toUpperCase())}
          placeholder="4-LETTER WORD"
          className="flex-1 rounded-[2px] border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-center font-mono text-lg font-bold uppercase tracking-widest text-[#F5F5F5] outline-none focus:border-[#FF5500]"
        />
        <button type="submit" className="hw-keycap-primary px-4 py-2 text-xs">
          DECODE
        </button>
      </form>

      {feedback && (
        <div
          className={`w-full border px-3 py-2 text-center font-mono text-xs rounded-[2px] ${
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
