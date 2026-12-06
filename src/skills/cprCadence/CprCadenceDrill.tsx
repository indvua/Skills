import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  calculateBpmFromTimestamps,
  CPR_MAX_BPM,
  CPR_MIN_BPM,
  TRIAGE_CARDS,
  type TriageCard,
} from './cprData';

function BpmNeedleBar({ bpm }: { bpm: number | null }) {
  const clamped = bpm === null ? 60 : Math.max(60, Math.min(160, bpm));
  const needlePct = ((clamped - 60) / 100) * 100;
  const inZone = bpm !== null && bpm >= CPR_MIN_BPM && bpm <= CPR_MAX_BPM;

  return (
    <div className="hw-well p-3">
      <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums">
        <span className="text-[#888888]">
          PACE:{' '}
          <strong className={inZone ? 'text-[#FF5500]' : 'text-[#F5F5F5]'}>
            {bpm ? `${bpm} BPM` : '--- BPM'}
          </strong>
        </span>
        <span className={inZone ? 'text-[#FF5500]' : 'text-[#888888]'}>
          {inZone ? '[ IN 100-120 ZONE ]' : 'TARGET: 100–120 BPM'}
        </span>
      </div>

      {/* 60..160 BPM scale; 100..120 is 40%..60% */}
      <div className="relative h-4 w-full border border-[#262626] bg-[#141414]">
        <div
          className="absolute top-0 bottom-0 bg-[#FF5500]/25 border-x border-[#FF5500]"
          style={{ left: '40%', width: '20%' }}
        />
        {bpm !== null && (
          <div
            className="absolute top-0 bottom-0 w-[3px] bg-[#FF5500]"
            style={{ left: `calc(${needlePct}% - 1.5px)` }}
          />
        )}
      </div>

      <div className="mt-1 flex justify-between font-mono text-[9px] text-[#888888]">
        <span>60</span>
        <span className="text-[#FF5500]">100–120</span>
        <span>160</span>
      </div>
    </div>
  );
}

export function CprCadenceBriefing({ onStartDrill }: SkillBriefingProps) {
  const [taps, setTaps] = useState<number[]>([]);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [triageIdx, setTriageIdx] = useState(0);

  useEffect(() => {
    if (!metronomeOn) return;
    // 110 BPM = 545ms interval
    const id = window.setInterval(() => {
      audioEngine.playClick({ frequency: 1100, durationMs: 20, gain: 0.14 });
    }, 545);
    return () => window.clearInterval(id);
  }, [metronomeOn]);

  const handleTap = useCallback(() => {
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 880, durationMs: 22, gain: 0.14 });
    const now = performance.now();
    setTaps((prev) => {
      const recent = prev.length > 0 && now - prev[prev.length - 1] > 2000 ? [] : prev;
      return [...recent.slice(-7), now];
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTap]);

  const bpm = calculateBpmFromTimestamps(taps);
  const card = TRIAGE_CARDS[triageIdx];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            void audioEngine.unlockAudio();
            setMetronomeOn((m) => !m);
          }}
          className={
            metronomeOn
              ? 'hw-keycap-primary px-3 py-1 text-[10px]'
              : 'hw-keycap-secondary px-3 py-1 text-[10px]'
          }
        >
          {metronomeOn ? '[ METRONOME: ON 110 BPM ]' : '[ METRONOME: OFF ]'}
        </button>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-2.5">
          <BpmNeedleBar bpm={bpm} />
          <button
            type="button"
            onPointerDown={handleTap}
            className="hw-keycap-secondary min-h-[82px] py-4 text-xs font-bold"
          >
            TAP COMPRESSION [SPACE]
          </button>
        </div>

        <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs">
          <div>
            <div className="flex items-center justify-between text-[10px] text-[#888888]">
              <span>TRIAGE CARD {triageIdx + 1}/{TRIAGE_CARDS.length}</span>
              <button
                type="button"
                onClick={() => setTriageIdx((i) => (i + 1) % TRIAGE_CARDS.length)}
                className="text-[#FF5500]"
              >
                [ NEXT ]
              </button>
            </div>
            <div className="mt-1.5 font-bold text-[#F5F5F5]">{card.scenario}</div>
            <div className="mt-2 text-[#FF5500]">
              ACTION: {card.options[card.correctIndex]}
            </div>
          </div>
          <div className="mt-2 border-t border-[#262626] pt-2 text-[10px] text-[#888888]">
            {card.rationale}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CprCadenceDrill({ isPaused, onRecordResult }: SkillDrillProps) {
  const [roundType, setRoundType] = useState<'tempo' | 'triage'>('tempo');
  const [taps, setTaps] = useState<number[]>([]);
  const [triageCard, setTriageCard] = useState<TriageCard>(TRIAGE_CARDS[0]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());

  const nextRound = useCallback(() => {
    if (Math.random() < 0.5) {
      setRoundType('tempo');
      setTaps([]);
    } else {
      setRoundType('triage');
      setTriageCard(
        TRIAGE_CARDS[Math.floor(Math.random() * TRIAGE_CARDS.length)]
      );
    }
    startRef.current = performance.now();
  }, []);

  const handleTap = useCallback(() => {
    if (isPaused || roundType !== 'tempo') return;
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 880, durationMs: 22, gain: 0.14 });
    const now = performance.now();

    setTaps((prev) => {
      const next = [...prev, now];
      if (next.length >= 5) {
        const bpm = calculateBpmFromTimestamps(next) ?? 0;
        const correct = bpm >= CPR_MIN_BPM && bpm <= CPR_MAX_BPM;
        const elapsed = Math.round(now - startRef.current);

        onRecordResult({
          itemId: 'cpr_tempo_110',
          prompt: 'CPR PACE (100–120 BPM)',
          expected: '100–120 BPM',
          actual: `${bpm} BPM`,
          correct,
          responseTimeMs: elapsed,
        });

        setFeedback({
          correct,
          message: correct
            ? `[HIT] LOCKED ${bpm} BPM IN TARGET ZONE`
            : `[MISS] ${bpm} BPM (TARGET 100–120 BPM)`,
        });
        window.setTimeout(() => nextRound(), 120);
        return [];
      }
      return next;
    });
  }, [isPaused, nextRound, onRecordResult, roundType]);

  const handleTriageChoice = (idx: number) => {
    if (isPaused || roundType !== 'triage') return;
    const correct = idx === triageCard.correctIndex;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: triageCard.itemId,
      prompt: triageCard.scenario,
      expected: triageCard.options[triageCard.correctIndex],
      actual: triageCard.options[idx],
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${triageCard.rationale}`
        : `[MISS] ${triageCard.rationale}`,
    });
    nextRound();
  };

  useEffect(() => {
    if (roundType !== 'tempo') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isPaused && e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTap, isPaused, roundType]);

  const bpm = calculateBpmFromTimestamps(taps);

  return (
    <div className="space-y-4">
      {roundType === 'tempo' ? (
        <div className="mx-auto max-w-md space-y-4 text-center">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
            TAP 5 COMPRESSIONS AT 100–120 BPM ({taps.length}/5)
          </div>
          <BpmNeedleBar bpm={bpm} />
          <button
            type="button"
            onPointerDown={handleTap}
            className="hw-keycap-primary w-full py-6 text-sm"
          >
            COMPRESS [SPACE OR TAP]
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="hw-well p-4 text-center font-mono">
            <div className="text-[10px] uppercase text-[#888888]">
              FIRST-AID TRIAGE
            </div>
            <div className="mt-1 text-base font-bold text-[#F5F5F5]">
              {triageCard.scenario}
            </div>
          </div>
          <div className="grid gap-2">
            {triageCard.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleTriageChoice(idx)}
                className="hw-keycap-secondary px-4 py-3 text-left text-xs normal-case tracking-normal"
              >
                <span className="mr-2 text-[#FF5500]">[{idx + 1}]</span>
                {opt}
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
