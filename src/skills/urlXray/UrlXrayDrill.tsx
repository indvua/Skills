import { useCallback, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  URL_CASES,
  urlCaseFromItemId,
  type UrlCase,
  type UrlSegmentRole,
} from './urlXrayData';

export function UrlXrayBriefing({ onStartDrill }: SkillBriefingProps) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [inspectedRole, setInspectedRole] = useState<UrlSegmentRole>('root');
  const currentCase = URL_CASES[caseIdx];

  const activeSeg =
    currentCase.segments.find((s) => s.role === inspectedRole) ??
    currentCase.segments[2];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[#888888]">
          CLICK ANY URL SEGMENT TO INSPECT ITS ROLE
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setCaseIdx((i) => (i + 1) % URL_CASES.length);
            }}
            className="hw-keycap-secondary px-3 py-1 text-[10px]"
          >
            [ NEXT CASE ]
          </button>
          <button
            type="button"
            onClick={onStartDrill}
            className="hw-keycap-primary px-3 py-1 text-[10px]"
          >
            [ 60S DRILL ]
          </button>
        </div>
      </div>

      {/* Browser Address Bar */}
      <div className="hw-well flex flex-wrap items-center gap-1 p-3 font-mono text-sm">
        {currentCase.segments.map((seg) => (
          <button
            key={`${currentCase.itemId}-${seg.role}`}
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setInspectedRole(seg.role);
            }}
            className={`rounded-[2px] border px-2 py-1.5 transition active:translate-y-[1px] ${
              inspectedRole === seg.role
                ? 'border-[#FF5500] bg-[#FF5500] font-bold text-black'
                : 'border-[#262626] bg-[#141414] text-[#F5F5F5] hover:border-[#FF5500]'
            }`}
          >
            {seg.text}
          </button>
        ))}
      </div>

      <div className="hw-well p-3.5 font-mono text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#FF5500]">
            SEGMENT: {activeSeg.label} ({activeSeg.text})
          </span>
          <span
            className={
              activeSeg.role === currentCase.dangerRole
                ? 'text-[#FF5500]'
                : 'text-[#888888]'
            }
          >
            {activeSeg.role === currentCase.dangerRole
              ? '[SPOOF / RISK]'
              : '[STRUCTURAL]'}
          </span>
        </div>
        <p className="mt-1.5 text-[#F5F5F5]">{currentCase.explanation}</p>
      </div>
    </div>
  );
}

export function UrlXrayDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [currentCase, setCurrentCase] = useState<UrlCase>(() =>
    nextDueItem ? urlCaseFromItemId(nextDueItem.itemId) : URL_CASES[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    const pool = URL_CASES.filter((c) => c.itemId !== excludeId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? URL_CASES[0];
    if (nextDueRef.current && Math.random() < 0.55) {
      const candidate = urlCaseFromItemId(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setCurrentCase(next);
    startRef.current = performance.now();
  }, []);

  const handleSegmentClick = (role: UrlSegmentRole, text: string) => {
    if (isPaused) return;
    const correct = role === currentCase.dangerRole;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: currentCase.itemId,
      prompt: currentCase.segments.map((s) => s.text).join(''),
      expected: currentCase.dangerRole,
      actual: `${role} (${text})`,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${currentCase.explanation}`
        : `[MISS] ${currentCase.explanation}`,
    });
    pickNext(currentCase.itemId);
  };

  return (
    <div className="space-y-4">
      <div className="text-center font-mono text-[11px] uppercase tracking-wider text-[#888888]">
        CLICK THE SPOOFED OR DANGEROUS URL SEGMENT
      </div>

      <div className="hw-well flex flex-wrap items-center justify-center gap-1.5 p-4 font-mono text-base">
        {currentCase.segments.map((seg) => (
          <button
            key={`${currentCase.itemId}-${seg.role}`}
            type="button"
            onClick={() => handleSegmentClick(seg.role, seg.text)}
            className="hw-keycap-secondary px-2.5 py-2 text-sm normal-case tracking-normal"
          >
            {seg.text}
          </button>
        ))}
      </div>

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
