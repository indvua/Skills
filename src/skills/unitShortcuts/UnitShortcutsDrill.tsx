import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  ALL_UNIT_PROBLEMS,
  problemFromUnitItemId,
  UNIT_RULES,
  type UnitProblem,
  type UnitRuleKey,
} from './unitShortcutsData';

export function UnitShortcutsBriefing({ onStartDrill }: SkillBriefingProps) {
  const [ruleKey, setRuleKey] = useState<UnitRuleKey>('c_to_f');
  const rule = UNIT_RULES[ruleKey];
  const [sliderVal, setSliderVal] = useState(rule.defaultVal);

  const handleSelectRule = (key: UnitRuleKey) => {
    audioEngine.playClick();
    setRuleKey(key);
    setSliderVal(UNIT_RULES[key].defaultVal);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(UNIT_RULES) as UnitRuleKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectRule(key)}
              className={
                ruleKey === key
                  ? 'hw-keycap-primary px-2.5 py-1 text-[11px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[11px]'
              }
            >
              {UNIT_RULES[key].label}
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

      {/* Dual-Unit Interactive Slider */}
      <div className="hw-well space-y-4 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4 font-mono tabular-nums">
          <div>
            <div className="text-[10px] uppercase text-[#888888]">INPUT</div>
            <div className="text-3xl font-bold text-[#F5F5F5]">
              {sliderVal} {rule.fromUnit}
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase text-[#888888]">SHORTCUT</div>
            <div className="text-sm font-bold text-[#FF5500]">
              {rule.formulaText}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase text-[#888888]">
              MENTAL ESTIMATE
            </div>
            <div className="text-3xl font-bold text-[#FF5500]">
              {rule.shortcut(sliderVal)} {rule.toUnit}
            </div>
            <div className="text-[10px] text-[#888888]">
              EXACT: {rule.exact(sliderVal)} {rule.toUnit}
            </div>
          </div>
        </div>

        <input
          type="range"
          aria-label="Unit conversion slider"
          min={rule.min}
          max={rule.max}
          step={rule.step}
          value={sliderVal}
          onChange={(e) => setSliderVal(Number(e.target.value))}
          className="w-full accent-[#FF5500]"
        />
      </div>

      <div className="border-t border-[#262626] pt-2 font-mono text-[10px] text-[#888888]">
        °C→°F: ×2+30 | KG→LBS: ×2+10% | KM→MI: ×0.6 | IN→CM: ×2.5
      </div>
    </div>
  );
}

export function UnitShortcutsDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<UnitProblem>(() =>
    nextDueItem
      ? problemFromUnitItemId(nextDueItem.itemId)
      : ALL_UNIT_PROBLEMS[3]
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
    let next =
      ALL_UNIT_PROBLEMS[Math.floor(Math.random() * ALL_UNIT_PROBLEMS.length)];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = problemFromUnitItemId(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setProblem(next);
    setInput('');
    startRef.current = performance.now();
  }, []);

  const appendChar = useCallback(
    (ch: string) => {
      if (isPaused) return;
      audioEngine.playClick({ frequency: 950 });
      setInput((prev) => (prev.length >= 6 ? prev : prev + ch));
    },
    [isPaused]
  );

  const submitAnswer = useCallback(() => {
    if (isPaused || !input) return;
    const actual = Number(input);
    const correct = Math.abs(actual - problem.answer) <= 0.1;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: problem.itemId,
      prompt: `${problem.value}${problem.rule.fromUnit} → ${problem.rule.toUnit}`,
      expected: String(problem.answer),
      actual: input,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${problem.value}${problem.rule.fromUnit} ≈ ${problem.answer}${problem.rule.toUnit}`
        : `[MISS] ${problem.value}${problem.rule.fromUnit} (${problem.rule.formulaText}) = ${problem.answer}${problem.rule.toUnit}`,
    });
    pickNext(problem.itemId);
  }, [input, isPaused, onRecordResult, pickNext, problem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        appendChar(e.key);
      } else if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendChar, isPaused, submitAnswer]);

  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well px-8 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          CONVERT ({problem.rule.formulaText})
        </div>
        <div className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#F5F5F5]">
          {problem.value} {problem.rule.fromUnit} ={' '}
          <span className="text-[#FF5500]">{input || '___'}</span>{' '}
          {problem.rule.toUnit}
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[260px] grid-cols-3 gap-1.5">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => appendChar(k)}
            className="hw-keycap-secondary py-2 text-sm font-bold"
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setInput('')}
          className="hw-keycap-secondary py-2 text-xs text-[#888888]"
        >
          CLR
        </button>
        <button
          type="button"
          onClick={() => appendChar('0')}
          className="hw-keycap-secondary py-2 text-sm font-bold"
        >
          0
        </button>
        <button
          type="button"
          onClick={submitAnswer}
          className="hw-keycap-primary py-2 text-xs"
        >
          ENT
        </button>
      </div>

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
