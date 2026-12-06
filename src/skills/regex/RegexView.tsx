import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  REGEX_DRILLS,
  REGEX_SAMPLE_LOGS,
  REGEX_TOKENS,
  regexFromItemId,
  type RegexDrillChallenge,
} from './regexData';

interface HighlightSegment {
  text: string;
  matched: boolean;
}

function splitByRegex(
  input: string,
  pattern: string
): { segments: HighlightSegment[]; count: number; error: string | null } {
  if (!pattern) {
    return {
      segments: [{ text: input, matched: false }],
      count: 0,
      error: null,
    };
  }
  try {
    const re = new RegExp(pattern, 'g');
    const segments: HighlightSegment[] = [];
    let lastIndex = 0;
    let count = 0;
    let match: RegExpExecArray | null;

    while ((match = re.exec(input)) !== null) {
      const start = match.index;
      const value = match[0];
      if (start > lastIndex) {
        segments.push({ text: input.slice(lastIndex, start), matched: false });
      }
      if (value.length === 0) {
        segments.push({ text: '│', matched: true });
        re.lastIndex += 1;
        lastIndex = start;
      } else {
        segments.push({ text: value, matched: true });
        lastIndex = start + value.length;
      }
      count += 1;
      if (count > 200) break;
    }
    if (lastIndex < input.length) {
      segments.push({ text: input.slice(lastIndex), matched: false });
    }
    return { segments, count, error: null };
  } catch (err) {
    return {
      segments: [{ text: input, matched: false }],
      count: 0,
      error: err instanceof Error ? err.message : 'INVALID REGEX',
    };
  }
}

function HighlightedText({
  text,
  pattern,
}: {
  text: string;
  pattern: string;
}) {
  const { segments } = useMemo(
    () => splitByRegex(text, pattern),
    [text, pattern]
  );

  return (
    <span className="font-mono text-xs leading-relaxed break-all">
      {segments.map((seg, idx) =>
        seg.matched ? (
          <mark
            key={idx}
            className="rounded-[2px] bg-[#FF5500] px-0.5 font-bold text-black"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={idx} className="text-[#F5F5F5]">
            {seg.text}
          </span>
        )
      )}
    </span>
  );
}

export function RegexBriefing({ onStartDrill }: SkillBriefingProps) {
  const [selectedId, setSelectedId] = useState(REGEX_TOKENS[0].id);
  const spec =
    REGEX_TOKENS.find((t) => t.id === selectedId) ?? REGEX_TOKENS[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {REGEX_TOKENS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSelectedId(t.id);
              }}
              className={
                t.id === spec.id
                  ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
              }
            >
              {t.token}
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

      <div className="hw-well space-y-2 p-3 font-mono">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>TOKEN // {spec.label}</span>
          <span className="text-[#FF5500]">/{spec.examplePattern}/g</span>
        </div>
        <div className="text-xs text-[#F5F5F5]">{spec.meaning}</div>
        <div className="border border-[#262626] bg-[#141414] px-3 py-2 rounded-[2px]">
          <HighlightedText
            text={spec.exampleText}
            pattern={spec.examplePattern}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
        <div className="hw-well p-2.5">
          <div className="text-[#888888]">QUANTIFIER</div>
          <div className="mt-1 font-bold text-[#F5F5F5]">+ (1+), {'{n}'}</div>
        </div>
        <div className="hw-well p-2.5">
          <div className="text-[#888888]">ANCHORS</div>
          <div className="mt-1 font-bold text-[#F5F5F5]">^ START / $ END</div>
        </div>
        <div className="hw-well p-2.5">
          <div className="text-[#888888]">CLASSES</div>
          <div className="mt-1 font-bold text-[#FF5500]">\d [A-Z] (a|b)</div>
        </div>
      </div>
    </div>
  );
}

const SANDBOX_CHIPS = ['\\d+', '^\\d{4}', '401$', '[A-Z]+', '(ERR|WARN)', '\\w+'];

export function RegexSandbox({ onStartDrill }: SkillBriefingProps) {
  const [pattern, setPattern] = useState('(ERR|WARN)');
  const [sampleText, setSampleText] = useState(REGEX_SAMPLE_LOGS.join('\n'));

  const lines = useMemo(() => sampleText.split('\n'), [sampleText]);

  const analysis = useMemo(() => {
    let totalMatches = 0;
    let syntaxError: string | null = null;
    const perLine = lines.map((line) => {
      const res = splitByRegex(line, pattern);
      totalMatches += res.count;
      if (res.error) syntaxError = res.error;
      return res.segments;
    });
    return { perLine, totalMatches, syntaxError };
  }, [lines, pattern]);

  const appendToken = (tok: string) => {
    audioEngine.playClick({ frequency: 1100 });
    setPattern((prev) => prev + tok);
  };

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SANDBOX_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setPattern(chip);
              }}
              className={
                pattern === chip
                  ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2 py-1 text-[10px]'
              }
            >
              {chip}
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
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-[#888888]">PATTERN INPUT (/.../g)</span>
          <span
            className={
              analysis.syntaxError ? 'text-[#FF5500]' : 'text-[#F5F5F5] tabular-nums'
            }
          >
            {analysis.syntaxError
              ? 'SYNTAX ERROR'
              : `${analysis.totalMatches} MATCH${analysis.totalMatches === 1 ? '' : 'ES'}`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center border border-[#262626] bg-[#141414] px-2.5 py-1.5 rounded-[2px]">
            <span className="text-xs text-[#888888]">/</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              aria-label="Regex pattern"
              className="w-full bg-transparent px-1 font-mono text-xs text-[#FF5500] outline-none"
            />
            <span className="text-xs text-[#888888]">/g</span>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setPattern('');
            }}
            className="hw-keycap-secondary px-2.5 py-1.5 text-[10px]"
          >
            CLR
          </button>
        </div>

        <div className="flex flex-wrap gap-1 pt-1">
          {['\\d+', '^', '$', '[A-Z]', '(a|b)', '\\w+', '\\.'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => appendToken(t)}
              className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
            >
              +{t}
            </button>
          ))}
        </div>
      </div>

      <div className="hw-well space-y-1.5 p-3">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>LIVE HIGHLIGHT STREAM</span>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setSampleText(REGEX_SAMPLE_LOGS.join('\n'));
            }}
            className="text-[10px] text-[#888888] hover:text-[#FF5500]"
          >
            [RESET LOGS]
          </button>
        </div>
        <div className="space-y-1 border border-[#262626] bg-[#141414] p-2.5 rounded-[2px]">
          {analysis.perLine.map((segments, lineIdx) => (
            <div key={lineIdx} className="text-xs leading-relaxed break-all">
              {segments.map((seg, segIdx) =>
                seg.matched ? (
                  <mark
                    key={segIdx}
                    className="rounded-[2px] bg-[#FF5500] px-0.5 font-bold text-black"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={segIdx} className="text-[#F5F5F5]">
                    {seg.text}
                  </span>
                )
              )}
            </div>
          ))}
        </div>
        <textarea
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          rows={3}
          spellCheck={false}
          aria-label="Test text input"
          className="w-full resize-none border border-[#262626] bg-[#0B0B0B] p-2 font-mono text-[11px] text-[#888888] outline-none focus:border-[#FF5500] rounded-[2px]"
        />
      </div>
    </div>
  );
}

export function RegexDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [challenge, setChallenge] = useState<RegexDrillChallenge>(() =>
    nextDueItem ? regexFromItemId(nextDueItem.itemId) : REGEX_DRILLS[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((currentId: string) => {
    const pool = REGEX_DRILLS.filter((d) => d.itemId !== currentId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? REGEX_DRILLS[0];
    if (nextDueRef.current && Math.random() < 0.6) {
      const due = regexFromItemId(nextDueRef.current.itemId);
      if (due.itemId !== currentId) next = due;
    }
    setChallenge(next);
    startRef.current = performance.now();
  }, []);

  const submitOption = useCallback(
    (selected: string) => {
      if (isPaused) return;
      const correct = selected === challenge.missingToken;
      const elapsed = Math.round(performance.now() - startRef.current);

      audioEngine.playFeedback(correct ? 'success' : 'error');
      onRecordResult({
        itemId: challenge.itemId,
        prompt: `${challenge.promptPrefix}___${challenge.promptSuffix}`,
        expected: challenge.missingToken,
        actual: selected,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${challenge.missingToken} — ${challenge.explanation}`
          : `[MISS] EXPECTED ${challenge.missingToken} — ${challenge.explanation}`,
      });
      pickNext(challenge.itemId);
    },
    [challenge, isPaused, onRecordResult, pickNext]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1 && challenge.options[idx]) {
        e.preventDefault();
        submitOption(challenge.options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [challenge, isPaused, submitOption]);

  return (
    <div className="flex flex-col items-center space-y-4 font-mono">
      <div className="hw-well w-full space-y-2 p-4">
        <div className="flex items-center justify-between text-[10px] text-[#888888]">
          <span>COMPLETE PATTERN TO MATCH TARGET</span>
          <span className="text-[#FF5500]">TARGET: {challenge.targetSubstring}</span>
        </div>
        <div className="border border-[#262626] bg-[#141414] px-3 py-2 text-xs text-[#F5F5F5] rounded-[2px]">
          {challenge.sampleLine}
        </div>
        <div className="pt-1 text-center text-lg font-bold tracking-wide text-[#F5F5F5]">
          /{challenge.promptPrefix}
          <span className="mx-0.5 rounded-[2px] border border-[#FF5500] bg-[#1A120E] px-2 py-0.5 text-[#FF5500]">
            ___
          </span>
          {challenge.promptSuffix}/
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2">
        {challenge.options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => submitOption(opt)}
            className="hw-keycap-secondary flex items-center justify-between px-3 py-2.5 text-xs normal-case"
          >
            <span className="text-[10px] text-[#888888]">[{idx + 1}]</span>
            <span className="font-bold text-[#F5F5F5]">{opt}</span>
            <span className="w-4" />
          </button>
        ))}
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
