import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  EXPECTED_VALUE_CASES,
  computeBayesGrid,
  randomExpectedValueCase,
  type EvCase,
} from './expectedValueData';

function BayesGrid10x10({
  baseRate,
  fpr,
  sensitivity,
}: {
  baseRate: number;
  fpr: number;
  sensitivity: number;
}) {
  const summary = useMemo(
    () => computeBayesGrid(baseRate, fpr, sensitivity),
    [baseRate, fpr, sensitivity]
  );

  // Build 100 cells: TP first, then FN, then FP, then TN
  const cells = useMemo(() => {
    const arr: Array<'TP' | 'FN' | 'FP' | 'TN'> = [];
    for (let i = 0; i < summary.tp; i += 1) arr.push('TP');
    for (let i = 0; i < summary.fn; i += 1) arr.push('FN');
    for (let i = 0; i < summary.fp; i += 1) arr.push('FP');
    while (arr.length < 100) arr.push('TN');
    return arr.slice(0, 100);
  }, [summary.fn, summary.fp, summary.tp]);

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-10 gap-1 border border-[#262626] bg-[#0B0B0B] p-2">
        {cells.map((kind, idx) => (
          <div
            key={idx}
            title={kind}
            className={`aspect-square rounded-[1px] border ${
              kind === 'TP'
                ? 'border-[#FF5500] bg-[#FF5500]'
                : kind === 'FP'
                  ? 'border-[#F5F5F5] bg-[#1A120E]'
                  : kind === 'FN'
                    ? 'border-[#FF5500] bg-[#0B0B0B]'
                    : 'border-[#262626] bg-[#141414]'
            }`}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#888888]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 bg-[#FF5500]" />
            TP ({summary.tp})
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 border border-[#F5F5F5] bg-[#1A120E]" />
            FP ({summary.fp})
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 border border-[#262626] bg-[#141414]" />
            TN ({summary.tn})
          </span>
        </div>
        <span className="font-bold tabular-nums text-[#FF5500]">
          P(REAL | +TEST) = {summary.ppvGridPct.toFixed(0)}% (BAYES{' '}
          {summary.ppvExactPct.toFixed(1)}%)
        </span>
      </div>
    </div>
  );
}

function EvBalanceScaleSvg({
  winProbPct,
  winGain,
  lossCost,
}: {
  winProbPct: number;
  winGain: number;
  lossCost: number;
}) {
  const pWin = winProbPct / 100;
  const pLoss = 1 - pWin;
  const gainPart = pWin * winGain;
  const lossPart = pLoss * lossCost;
  const ev = gainPart - lossPart;

  // Positive EV tilts right side down (+deg), negative tilts left side down (-deg)
  const tiltDeg = Math.max(-18, Math.min(18, ev * 0.9));
  const tiltRad = (tiltDeg * Math.PI) / 180;
  const cx = 150;
  const cy = 62;
  const arm = 95;
  const lx = cx - arm * Math.cos(tiltRad);
  const ly = cy - arm * Math.sin(tiltRad);
  const rx = cx + arm * Math.cos(tiltRad);
  const ry = cy + arm * Math.sin(tiltRad);

  return (
    <svg
      viewBox="0 0 300 120"
      className="w-full border border-[#262626] bg-[#0B0B0B]"
      aria-label="Expected Value balance scale"
    >
      {/* Fulcrum */}
      <polygon
        points="138,104 162,104 150,66"
        fill="#141414"
        stroke="#262626"
        strokeWidth={1.5}
      />
      <line x1={80} y1={104} x2={220} y2={104} stroke="#262626" strokeWidth={2} />

      {/* Beam */}
      <line
        x1={lx}
        y1={ly}
        x2={rx}
        y2={ry}
        stroke={ev >= 0 ? '#FF5500' : '#F5F5F5'}
        strokeWidth={3}
      />
      <rect x={cx - 4} y={cy - 4} width={8} height={8} rx={1} fill="#FF5500" />

      {/* Left pan (-LOSS) */}
      <rect
        x={lx - 34}
        y={ly + 6}
        width={68}
        height={22}
        rx={2}
        fill={ev < 0 ? '#1A120E' : '#141414'}
        stroke={ev < 0 ? '#FF5500' : '#262626'}
        strokeWidth={1.2}
      />
      <text
        x={lx}
        y={ly + 20}
        textAnchor="middle"
        fill="#F5F5F5"
        fontSize="10"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        −${lossPart.toFixed(1)}
      </text>

      {/* Right pan (+GAIN) */}
      <rect
        x={rx - 34}
        y={ry + 6}
        width={68}
        height={22}
        rx={2}
        fill={ev > 0 ? '#1A120E' : '#141414'}
        stroke={ev > 0 ? '#FF5500' : '#262626'}
        strokeWidth={1.2}
      />
      <text
        x={rx}
        y={ry + 20}
        textAnchor="middle"
        fill="#FF5500"
        fontSize="10"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        +${gainPart.toFixed(1)}
      </text>

      <text
        x={150}
        y={22}
        textAnchor="middle"
        fill={ev >= 0 ? '#FF5500' : '#F5F5F5'}
        fontSize="12"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        EV = {ev >= 0 ? '+' : '−'}${Math.abs(ev).toFixed(2)} (
        {ev > 0.01 ? '+EV TAKE' : ev < -0.01 ? '-EV PASS' : 'FAIR 0'})
      </text>
    </svg>
  );
}

export function ExpectedValueBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          ODDS &amp; BAYES:{' '}
          <strong className="text-[#F5F5F5]">
            EV = Σ P·PAYOFF · ODDS A:B = B/(A+B) · PPV = TP/(TP+FP)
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

      <div className="grid gap-3 md:grid-cols-3">
        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            01 · EXPECTED VALUE
          </div>
          <p className="text-[#F5F5F5]">
            Weight every gain &amp; loss by its probability:{' '}
            <code className="text-[#FF5500]">P(W)×Gain − P(L)×Cost</code>.
          </p>
          <p className="text-[11px] text-[#888888]">
            25% win +$50 / 75% lose $10 → 12.50 − 7.50 = +$5 (+EV).
          </p>
        </div>

        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            02 · FRACTIONAL ODDS
          </div>
          <p className="text-[#F5F5F5]">
            Odds <strong className="text-[#FF5500]">A:B</strong> against mean
            break-even probability = <code className="text-[#FF5500]">B÷(A+B)</code>.
          </p>
          <p className="text-[11px] text-[#888888]">
            3:1 → 1/4 = 25% · 4:1 → 1/5 = 20% · 3:2 → 2/5 = 40%.
          </p>
        </div>

        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            03 · BAYES BASE-RATE TRAP
          </div>
          <p className="text-[#F5F5F5]">
            When a condition is rare (1–5%), false alarms outnumber real hits.
          </p>
          <p className="text-[11px] text-[#888888]">
            1% sick + 10% false pos = 1 TP vs ~10 FP → only ~9% real!
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well p-3">
          <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#888888]">
            10×10 BASE-RATE DEMO (1% PREVALENCE · 10% FALSE POSITIVE)
          </div>
          <BayesGrid10x10 baseRate={1} fpr={10} sensitivity={100} />
        </div>
        <div className="hw-well p-3">
          <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#888888]">
            EV SCALE DEMO (25% WIN +$50 / 75% LOSE $10)
          </div>
          <EvBalanceScaleSvg winProbPct={25} winGain={50} lossCost={10} />
        </div>
      </div>
    </div>
  );
}

export function ExpectedValueSandbox({ onStartDrill }: SkillBriefingProps) {
  const [baseRate, setBaseRate] = useState(2);
  const [fpr, setFpr] = useState(10);
  const [sensitivity, setSensitivity] = useState(100);

  const [winProbPct, setWinProbPct] = useState(30);
  const [winGain, setWinGain] = useState(30);
  const [lossCost, setLossCost] = useState(10);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 900 });
        setWinProbPct((p) => Math.min(90, p + 5));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 760 });
        setWinProbPct((p) => Math.max(10, p - 5));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setWinGain((g) => Math.min(100, g + 5));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setWinGain((g) => Math.max(5, g - 5));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const breakEvenOdds =
    winProbPct > 0 ? ((100 - winProbPct) / winProbPct).toFixed(2) : '∞';

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          <strong className="text-[#F5F5F5]">←/→</strong> WIN PROBABILITY ·{' '}
          <strong className="text-[#F5F5F5]">↑/↓</strong> WIN PAYOUT · CLICK
          BAYES RATES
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
        <div className="hw-well space-y-3 p-3.5 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#FF5500]">
              10×10 BAYES FALSE-POSITIVE GRID
            </span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSensitivity((s) => (s === 100 ? 90 : 100));
              }}
              className="hw-keycap-secondary px-2 py-0.5 text-[10px]"
            >
              SENS {sensitivity}%
            </button>
          </div>

          <BayesGrid10x10
            baseRate={baseRate}
            fpr={fpr}
            sensitivity={sensitivity}
          />

          <div className="grid grid-cols-2 gap-2 border-t border-[#262626] pt-2 text-[11px]">
            <div>
              <div className="text-[10px] text-[#888888]">BASE RATE</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {[1, 2, 5, 10, 20].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setBaseRate(r);
                    }}
                    className={
                      baseRate === r
                        ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                        : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                    }
                  >
                    {r}%
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#888888]">FALSE POS RATE</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {[2, 5, 10, 20].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setFpr(f);
                    }}
                    className={
                      fpr === f
                        ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                        : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                    }
                  >
                    {f}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hw-well flex flex-col justify-between space-y-3 p-3.5 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#FF5500]">
              EXPECTED VALUE BALANCE SCALE
            </span>
            <span className="text-[10px] tabular-nums text-[#888888]">
              FAIR ODDS {breakEvenOdds}:1
            </span>
          </div>

          <EvBalanceScaleSvg
            winProbPct={winProbPct}
            winGain={winGain}
            lossCost={lossCost}
          />

          <div className="space-y-2 border-t border-[#262626] pt-2 text-[11px]">
            <div>
              <div className="flex justify-between text-[#888888]">
                <span>WIN PROBABILITY</span>
                <span className="tabular-nums text-[#FF5500]">
                  {winProbPct}% (LOSS {100 - winProbPct}%)
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                step={5}
                value={winProbPct}
                onChange={(e) => {
                  audioEngine.playClick({ frequency: 880 });
                  setWinProbPct(Number(e.target.value));
                }}
                className="w-full accent-[#FF5500]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-[#888888]">
                  <span>WIN GAIN</span>
                  <span className="tabular-nums text-[#FF5500]">
                    +${winGain}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={winGain}
                  onChange={(e) => {
                    audioEngine.playClick({ frequency: 920 });
                    setWinGain(Number(e.target.value));
                  }}
                  className="w-full accent-[#FF5500]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[#888888]">
                  <span>LOSS STAKE</span>
                  <span className="tabular-nums text-[#F5F5F5]">
                    -${lossCost}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={lossCost}
                  onChange={(e) => {
                    audioEngine.playClick({ frequency: 750 });
                    setLossCost(Number(e.target.value));
                  }}
                  className="w-full accent-[#FF5500]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExpectedValueDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<EvCase>(() =>
    nextDueItem
      ? randomExpectedValueCase(nextDueItem.itemId)
      : EXPECTED_VALUE_CASES[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    let next = randomExpectedValueCase();
    if (nextDueRef.current && Math.random() < 0.5) {
      const candidate = randomExpectedValueCase(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setProblem(next);
    startRef.current = performance.now();
  }, []);

  const submitChoice = useCallback(
    (idx: number) => {
      if (isPaused || idx < 0 || idx >= problem.choices.length) return;
      void audioEngine.unlockAudio();
      const correct = idx === problem.answerIdx;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: problem.itemId,
        prompt: problem.prompt,
        expected: problem.choices[problem.answerIdx],
        actual: problem.choices[idx],
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${problem.choices[problem.answerIdx]} (${problem.hint})`
          : `[MISS] EXPECTED ${problem.choices[problem.answerIdx]} · ${problem.hint}`,
      });
      pickNext(problem.itemId);
    },
    [isPaused, onRecordResult, pickNext, problem]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (idx < problem.choices.length) {
          e.preventDefault();
          submitChoice(idx);
        }
      } else if (problem.kind === 'evSign') {
        if (e.key === '+' || e.key === '=' || e.key.toLowerCase() === 'y') {
          e.preventDefault();
          submitChoice(0);
        } else if (e.key === '-' || e.key.toLowerCase() === 'n') {
          e.preventDefault();
          submitChoice(1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, problem.choices.length, problem.kind, submitChoice]);

  const kindLabel =
    problem.kind === 'evSign'
      ? 'EVALUATE +EV VS -EV (KEYS [1]/[2] OR [+]/[-])'
      : problem.kind === 'evCalc'
        ? 'EXPECTED VALUE CALCULATION (KEYS 1–4)'
        : problem.kind === 'odds'
          ? 'FRACTIONAL ODDS → IMPLIED % (KEYS 1–4)'
          : 'BAYES FALSE-POSITIVE BASE RATE (KEYS 1–4)';

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-5 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          {kindLabel}
        </div>
        <div className="mt-2 font-mono text-lg font-bold text-[#F5F5F5] sm:text-xl">
          {problem.prompt}
        </div>
      </div>

      <div
        className={`grid w-full gap-2.5 ${
          problem.choices.length === 2
            ? 'max-w-md grid-cols-2'
            : 'max-w-xl grid-cols-2'
        }`}
      >
        {problem.choices.map((choice, idx) => (
          <button
            key={choice}
            type="button"
            onClick={() => submitChoice(idx)}
            className={
              problem.kind === 'evSign' && idx === 0
                ? 'hw-keycap-primary flex items-center justify-between px-4 py-3.5 text-xs'
                : 'hw-keycap-secondary flex items-center justify-between px-4 py-3.5 text-xs'
            }
          >
            <span className="opacity-70">[{idx + 1}]</span>
            <span className="font-bold tabular-nums">{choice}</span>
          </button>
        ))}
      </div>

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
