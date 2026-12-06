import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  PIPE_BLOCKS,
  PIPE_DRILLS,
  pipeFromItemId,
  runPipeline,
  SAMPLE_LOG_LINES,
  type PipeDrillChallenge,
} from './cliPipesData';

export function CliPipesBriefing({ onStartDrill }: SkillBriefingProps) {
  const [selectedId, setSelectedId] = useState(PIPE_BLOCKS[0].id);
  const block = PIPE_BLOCKS.find((b) => b.id === selectedId) ?? PIPE_BLOCKS[0];
  const preview = useMemo(
    () => block.apply(SAMPLE_LOG_LINES.slice(0, 5)),
    [block]
  );

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {PIPE_BLOCKS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSelectedId(b.id);
              }}
              className={
                b.id === block.id
                  ? 'hw-keycap-primary px-2 py-1 text-[10px] normal-case'
                  : 'hw-keycap-secondary px-2 py-1 text-[10px] normal-case'
              }
            >
              {b.cmd}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="hw-well space-y-2 p-3">
        <div className="text-[10px] text-[#888888]">STAGE // {block.cmd}</div>
        <div className="text-xs text-[#F5F5F5]">{block.shortDesc}</div>
        <div className="border border-[#262626] bg-[#141414] p-2.5 text-[11px] text-[#FF5500] rounded-[2px]">
          {preview.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CliPipesSandbox({ onStartDrill }: SkillBriefingProps) {
  const [stages, setStages] = useState<string[]>(['grep-err', 'cut-f3', 'sort', 'uniq-c']);

  const output = useMemo(
    () => runPipeline(SAMPLE_LOG_LINES, stages),
    [stages]
  );

  const addStage = useCallback((id: string) => {
    audioEngine.playClick({ frequency: 1120 });
    setStages((prev) => (prev.length >= 6 ? prev : [...prev, id]));
  }, []);

  const popStage = useCallback(() => {
    audioEngine.playClick({ frequency: 820 });
    setStages((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '8') {
        const block = PIPE_BLOCKS[Number(e.key) - 1];
        if (block) addStage(block.id);
      } else if (e.key === 'Backspace') {
        popStage();
      } else if (e.key.toLowerCase() === 'c') {
        setStages([]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [addStage, popStage]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[10px] text-[#888888]">
          MODULAR PIPE BLOCKS (KEYS 1–8 · BACKSPACE TO POP)
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PIPE_BLOCKS.map((b, idx) => (
          <button
            key={b.id}
            type="button"
            onClick={() => addStage(b.id)}
            className="hw-keycap-secondary px-2 py-1 text-[10px] normal-case"
          >
            <span className="mr-1 text-[#888888]">[{idx + 1}]</span>
            {b.cmd}
          </button>
        ))}
      </div>

      <div className="hw-well space-y-2 p-3">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>ACTIVE PIPELINE</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={popStage}
              className="text-[#888888] hover:text-[#FF5500]"
            >
              [POP]
            </button>
            <button
              type="button"
              onClick={() => setStages([])}
              className="text-[#888888] hover:text-[#FF5500]"
            >
              [CLR]
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border border-[#262626] bg-[#141414] p-2 text-[11px] rounded-[2px]">
          <span className="text-[#888888]">cat app.log</span>
          {stages.map((id, idx) => {
            const cmd = PIPE_BLOCKS.find((b) => b.id === id)?.cmd ?? id;
            return (
              <span key={`${id}-${idx}`} className="flex items-center gap-1.5">
                <span className="text-[#888888]">|</span>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setStages((prev) => prev.filter((_, i) => i !== idx));
                  }}
                  className="border border-[#FF5500] bg-[#1A120E] px-1.5 py-0.5 text-[#FF5500] rounded-[2px]"
                  title="Click to remove stage"
                >
                  {cmd}
                </button>
              </span>
            );
          })}
        </div>
      </div>

      <div className="hw-well space-y-1.5 p-3">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>LIVE STDOUT</span>
          <span className="tabular-nums text-[#F5F5F5]">
            {output.length} LINE{output.length === 1 ? '' : 'S'}
          </span>
        </div>
        <pre className="max-h-36 overflow-y-auto border border-[#262626] bg-[#141414] p-2.5 text-[11px] text-[#F5F5F5] rounded-[2px]">
          {output.length > 0 ? output.join('\n') : '(empty stream)'}
        </pre>
      </div>
    </div>
  );
}

export function CliPipesDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [challenge, setChallenge] = useState<PipeDrillChallenge>(() =>
    nextDueItem ? pipeFromItemId(nextDueItem.itemId) : PIPE_DRILLS[0]
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const expectedOut = useMemo(
    () => runPipeline(SAMPLE_LOG_LINES, challenge.expectedIds),
    [challenge]
  );

  const pickNext = useCallback((currentId: string) => {
    const pool = PIPE_DRILLS.filter((d) => d.itemId !== currentId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? PIPE_DRILLS[0];
    if (nextDueRef.current && Math.random() < 0.6) {
      const due = pipeFromItemId(nextDueRef.current.itemId);
      if (due.itemId !== currentId) next = due;
    }
    setChallenge(next);
    setSelectedIds([]);
    startRef.current = performance.now();
  }, []);

  const submitPipeline = useCallback(() => {
    if (isPaused || selectedIds.length === 0) return;
    const expectedStr = challenge.expectedIds.join('|');
    const actualStr = selectedIds.join('|');
    const correct = actualStr === expectedStr;
    const elapsed = Math.round(performance.now() - startRef.current);

    const expectedCmds = challenge.expectedIds
      .map((id) => PIPE_BLOCKS.find((b) => b.id === id)?.cmd ?? id)
      .join(' | ');

    audioEngine.playFeedback(correct ? 'success' : 'error');
    onRecordResult({
      itemId: challenge.itemId,
      prompt: challenge.label,
      expected: expectedCmds,
      actual: selectedIds
        .map((id) => PIPE_BLOCKS.find((b) => b.id === id)?.cmd ?? id)
        .join(' | '),
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${expectedCmds}`
        : `[MISS] EXPECTED: ${expectedCmds}`,
    });
    pickNext(challenge.itemId);
  }, [challenge, isPaused, onRecordResult, pickNext, selectedIds]);

  const appendBlock = useCallback(
    (id: string) => {
      if (isPaused) return;
      audioEngine.playClick({ frequency: 1050 });
      setSelectedIds((prev) =>
        prev.length >= challenge.expectedIds.length ? prev : [...prev, id]
      );
    },
    [challenge.expectedIds.length, isPaused]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const idx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      if (idx !== -1 && challenge.availableIds[idx]) {
        e.preventDefault();
        appendBlock(challenge.availableIds[idx]);
      } else if (e.key === 'Backspace') {
        setSelectedIds((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitPipeline();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendBlock, challenge.availableIds, isPaused, submitPipeline]);

  return (
    <div className="flex flex-col items-center space-y-3 font-mono">
      <div className="hw-well w-full space-y-2 p-3">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>ASSEMBLE {challenge.expectedIds.length}-STAGE PIPELINE</span>
          <span>TARGET OUTPUT</span>
        </div>
        <div className="text-xs text-[#F5F5F5]">{challenge.goal}</div>
        <pre className="border border-[#262626] bg-[#141414] p-2 text-[10px] text-[#FF5500] rounded-[2px]">
          {expectedOut.join('\n')}
        </pre>
      </div>

      <div className="hw-well w-full p-2.5 text-[11px]">
        <span className="text-[#888888]">cat app.log</span>
        {Array.from({ length: challenge.expectedIds.length }, (_, idx) => {
          const id = selectedIds[idx];
          const cmd = id
            ? PIPE_BLOCKS.find((b) => b.id === id)?.cmd ?? id
            : '___';
          return (
            <span key={idx} className="ml-1.5">
              <span className="text-[#888888]">| </span>
              <span
                className={
                  id
                    ? 'font-bold text-[#FF5500]'
                    : 'text-[#888888]'
                }
              >
                {cmd}
              </span>
            </span>
          );
        })}
      </div>

      <div className="flex w-full flex-wrap gap-1.5">
        {challenge.availableIds.map((id, idx) => {
          const cmd = PIPE_BLOCKS.find((b) => b.id === id)?.cmd ?? id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => appendBlock(id)}
              className="hw-keycap-secondary flex-1 min-w-[120px] px-2.5 py-2 text-[11px] normal-case"
            >
              <span className="mr-1 text-[#888888]">[{idx + 1}]</span>
              {cmd}
            </button>
          );
        })}
      </div>

      <div className="grid w-full grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setSelectedIds([])}
          className="hw-keycap-secondary py-2 text-xs text-[#888888]"
        >
          CLR [BKSP]
        </button>
        <button
          type="button"
          onClick={submitPipeline}
          disabled={selectedIds.length === 0}
          className="hw-keycap-primary py-2 text-xs disabled:opacity-40"
        >
          RUN [ENT]
        </button>
      </div>

      {feedback && (
        <div
          className={`w-full border px-3 py-2 text-center text-xs rounded-[2px] ${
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
