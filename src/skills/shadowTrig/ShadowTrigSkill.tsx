import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  SHADOW_TRIG_SEED_CASES,
  TRIANGLE_PRESETS,
  randomShadowTrigCase,
  type ShadowTrigCase,
} from './shadowTrigData';

function TactileNumpad({
  onDigit,
  onClear,
  onEnter,
}: {
  onDigit: (d: string) => void;
  onClear: () => void;
  onEnter: () => void;
}) {
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
  return (
    <div className="mx-auto grid w-full max-w-[260px] grid-cols-3 gap-1.5">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onDigit(k)}
          className="hw-keycap-secondary py-2.5 text-sm font-bold"
        >
          {k}
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="hw-keycap-secondary py-2.5 text-xs text-[#888888]"
      >
        CLR
      </button>
      <button
        type="button"
        onClick={() => onDigit('0')}
        className="hw-keycap-secondary py-2.5 text-sm font-bold"
      >
        0
      </button>
      <button
        type="button"
        onClick={onEnter}
        className="hw-keycap-primary py-2.5 text-xs"
      >
        ENT
      </button>
    </div>
  );
}

function RightTriangleProtractorSvg({
  angleDeg,
  runLen,
  stickHeight = 2,
}: {
  angleDeg: number;
  runLen: number;
  stickHeight?: number;
}) {
  const rad = (angleDeg * Math.PI) / 180;
  const tanVal = Math.tan(rad);
  const riseLen = runLen * tanVal;
  const hypLen = Math.hypot(runLen, riseLen);
  const stickShadow = stickHeight / tanVal;

  // Map triangle cleanly into SVG viewport (340 x 190)
  const originX = 48; // bottom-left vertex (angle vertex)
  const originY = 160;
  const maxDrawW = 220;
  const maxDrawH = 125;
  const scale = Math.min(
    maxDrawW / Math.max(1, runLen),
    maxDrawH / Math.max(1, riseLen)
  );
  const pxRun = Math.max(50, runLen * scale);
  const pxRise = Math.max(24, riseLen * scale);

  const cornerX = originX + pxRun;
  const cornerY = originY;
  const topX = cornerX;
  const topY = originY - pxRise;

  // Protractor arc around (originX, originY)
  const arcR = 44;
  const arcEndX = originX + arcR * Math.cos(rad);
  const arcEndY = originY - arcR * Math.sin(rad);

  // Reference stick (proportional, clamped visually)
  const stickScale = pxRise * 0.28;
  const stickPxH = Math.max(14, Math.min(34, stickScale));
  const stickPxS = stickPxH / Math.max(0.25, tanVal);
  const stickBaseX = originX + Math.min(pxRun * 0.45, Math.max(18, stickPxS));

  return (
    <svg
      viewBox="0 0 340 190"
      className="w-full border border-[#262626] bg-[#0B0B0B]"
      aria-label="Interactive right-triangle protractor"
    >
      {/* Subtle protractor semi-arc */}
      <path
        d={`M ${originX + arcR} ${originY} A ${arcR} ${arcR} 0 0 0 ${originX} ${originY - arcR}`}
        fill="none"
        stroke="#262626"
        strokeWidth={1}
        strokeDasharray="3 3"
      />

      {/* Active angle arc */}
      <path
        d={`M ${originX + arcR} ${originY} A ${arcR} ${arcR} 0 0 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
        fill="none"
        stroke="#FF5500"
        strokeWidth={2}
      />

      {/* Right angle corner box */}
      <rect
        x={cornerX - 10}
        y={cornerY - 10}
        width={10}
        height={10}
        fill="none"
        stroke="#F5F5F5"
        strokeWidth={1.2}
      />

      {/* Triangle sides */}
      <line
        x1={originX}
        y1={originY}
        x2={cornerX}
        y2={cornerY}
        stroke="#F5F5F5"
        strokeWidth={2}
      />
      <line
        x1={cornerX}
        y1={cornerY}
        x2={topX}
        y2={topY}
        stroke="#FF5500"
        strokeWidth={2.5}
      />
      <line
        x1={originX}
        y1={originY}
        x2={topX}
        y2={topY}
        stroke="#888888"
        strokeWidth={1.5}
        strokeDasharray="4 2"
      />

      {/* Similar reference stick */}
      {stickBaseX < cornerX - 18 && (
        <g>
          <line
            x1={stickBaseX}
            y1={originY}
            x2={stickBaseX}
            y2={originY - stickPxH}
            stroke="#F5F5F5"
            strokeWidth={1.5}
          />
          <text
            x={stickBaseX + 4}
            y={originY - stickPxH + 8}
            fill="#888888"
            fontSize="8"
            fontFamily="ui-monospace, monospace"
          >
            h={stickHeight}m ({stickShadow.toFixed(1)}m)
          </text>
        </g>
      )}

      {/* Angle label */}
      <text
        x={originX + 52}
        y={originY - 8}
        fill="#FF5500"
        fontSize="11"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {angleDeg.toFixed(1)}°
      </text>

      {/* Run / Shadow label */}
      <text
        x={(originX + cornerX) / 2}
        y={originY + 16}
        textAnchor="middle"
        fill="#F5F5F5"
        fontSize="10"
        fontFamily="ui-monospace, monospace"
      >
        ADJ / SHADOW = {runLen.toFixed(1)}m
      </text>

      {/* Rise / Height label */}
      <text
        x={cornerX + 8}
        y={(cornerY + topY) / 2 + 4}
        fill="#FF5500"
        fontSize="10"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {riseLen.toFixed(1)}m
      </text>

      {/* Hypotenuse label */}
      <text
        x={(originX + topX) / 2 - 14}
        y={(originY + topY) / 2 - 8}
        textAnchor="middle"
        fill="#888888"
        fontSize="10"
        fontFamily="ui-monospace, monospace"
      >
        HYP {hypLen.toFixed(1)}m
      </text>
    </svg>
  );
}

function PitchGaugeSvg({ rise, run }: { rise: number; run: number }) {
  const gradePct = (rise / run) * 100;
  const angleDeg = (Math.atan(rise / run) * 180) / Math.PI;
  const drawW = 240;
  const drawH = Math.min(82, Math.max(12, (rise / run) * 240));
  const x0 = 28;
  const y0 = 104;

  return (
    <svg
      viewBox="0 0 300 124"
      className="w-full border border-[#262626] bg-[#0B0B0B]"
      aria-label="Rise over run pitch gauge"
    >
      <line x1={x0} y1={y0} x2={x0 + drawW} y2={y0} stroke="#262626" strokeWidth={2} />
      <line
        x1={x0 + drawW}
        y1={y0}
        x2={x0 + drawW}
        y2={y0 - drawH}
        stroke="#FF5500"
        strokeWidth={2}
      />
      <line
        x1={x0}
        y1={y0}
        x2={x0 + drawW}
        y2={y0 - drawH}
        stroke="#F5F5F5"
        strokeWidth={2}
      />
      <text
        x={x0 + 6}
        y={20}
        fill="#FF5500"
        fontSize="11"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        GRADE {gradePct.toFixed(1)}% · {angleDeg.toFixed(1)}°
      </text>
      <text
        x={x0 + drawW / 2}
        y={y0 + 14}
        textAnchor="middle"
        fill="#888888"
        fontSize="10"
        fontFamily="ui-monospace, monospace"
      >
        RUN = {run}
      </text>
      <text
        x={x0 + drawW - 6}
        y={y0 - drawH / 2 + 3}
        textAnchor="end"
        fill="#FF5500"
        fontSize="10"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        RISE {rise}
      </text>
    </svg>
  );
}

export function ShadowTrigBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          FIELD TRIG:{' '}
          <strong className="text-[#F5F5F5]">
            SHADOW RATIO (H/S = h/s) · 3-4-5 CORNER · RISE ÷ RUN %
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
            01 · SHADOW SIMILARITY
          </div>
          <p className="text-[#F5F5F5]">
            Measure a stick&apos;s height &amp; shadow. Multiply tower shadow by{' '}
            <code className="text-[#FF5500]">(h ÷ s)</code>.
          </p>
          <p className="text-[11px] text-[#888888]">
            Ex: 2m stick → 3m shadow; 27m tower shadow → 27×(2/3) = 18m.
          </p>
        </div>

        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            02 · 90° CORNER TRIPLES
          </div>
          <p className="text-[#F5F5F5]">
            Check square corners with{' '}
            <strong className="text-[#FF5500]">3-4-5</strong> (6-8-10, 9-12-15)
            or <strong className="text-[#FF5500]">5-12-13</strong>.
          </p>
          <p className="text-[11px] text-[#888888]">
            30-60-90 sides: 1 : 1.73 : 2. 45° sun means height = shadow.
          </p>
        </div>

        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            03 · RISE / RUN GRADE
          </div>
          <p className="text-[#F5F5F5]">
            Slope % = <code className="text-[#FF5500]">(Rise ÷ Run) × 100</code>.
          </p>
          <p className="text-[11px] text-[#888888]">
            Ex: 3m rise over 25m run = 12% grade. 1:12 ADA ramp ≈ 8.3%.
          </p>
        </div>
      </div>

      <RightTriangleProtractorSvg angleDeg={36.87} runLen={20} />
    </div>
  );
}

export function ShadowTrigSandbox({ onStartDrill }: SkillBriefingProps) {
  const [angleDeg, setAngleDeg] = useState(36.87);
  const [runLen, setRunLen] = useState(20);
  const [activePreset, setActivePreset] = useState('345');
  const [rise, setRise] = useState(3);
  const [pitchRun, setPitchRun] = useState(25);

  const selectPreset = useCallback((id: string) => {
    const p = TRIANGLE_PRESETS.find((t) => t.id === id);
    if (!p) return;
    audioEngine.playClick({ frequency: 920 });
    setActivePreset(p.id);
    setAngleDeg(p.angleDeg);
    setRunLen(p.base);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (TRIANGLE_PRESETS[idx]) selectPreset(TRIANGLE_PRESETS[idx].id);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 880 });
        setActivePreset('custom');
        setAngleDeg((a) => Math.min(75, Math.round((a + 1) * 10) / 10));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 760 });
        setActivePreset('custom');
        setAngleDeg((a) => Math.max(15, Math.round((a - 1) * 10) / 10));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setRise((r) => Math.min(12, r + 1));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setRise((r) => Math.max(1, r - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectPreset]);

  const rad = (angleDeg * Math.PI) / 180;
  const opp = runLen * Math.tan(rad);
  const hyp = Math.hypot(runLen, opp);

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          KEYS <strong className="text-[#F5F5F5]">1–4</strong> PRESETS ·{' '}
          <strong className="text-[#F5F5F5]">←/→</strong> ANGLE ·{' '}
          <strong className="text-[#F5F5F5]">↑/↓</strong> PITCH RISE
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr]">
        <div className="hw-well space-y-2.5 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
              SVG RIGHT-TRIANGLE PROTRACTOR
            </span>
            <div className="flex flex-wrap gap-1">
              {TRIANGLE_PRESETS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p.id)}
                  className={
                    activePreset === p.id
                      ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                      : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                  }
                >
                  [{idx + 1}] {p.label}
                </button>
              ))}
            </div>
          </div>

          <RightTriangleProtractorSvg angleDeg={angleDeg} runLen={runLen} />

          <div className="grid gap-2 font-mono text-[11px] sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-[#888888]">
                <span>ELEVATION ANGLE</span>
                <span className="tabular-nums text-[#FF5500]">
                  {angleDeg.toFixed(1)}°
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={75}
                step={1}
                value={Math.round(angleDeg)}
                onChange={(e) => {
                  audioEngine.playClick({ frequency: 850 });
                  setActivePreset('custom');
                  setAngleDeg(Number(e.target.value));
                }}
                className="w-full accent-[#FF5500]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[#888888]">
                <span>SHADOW / BASE RUN</span>
                <span className="tabular-nums text-[#F5F5F5]">
                  {runLen}m
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={40}
                step={2}
                value={runLen}
                onChange={(e) => {
                  audioEngine.playClick({ frequency: 800 });
                  setRunLen(Number(e.target.value));
                }}
                className="w-full accent-[#FF5500]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 border-t border-[#262626] pt-2 text-center font-mono text-[11px] tabular-nums">
            <div className="border border-[#262626] bg-[#141414] py-1">
              <div className="text-[9px] text-[#888888]">OPP (RISE)</div>
              <div className="font-bold text-[#FF5500]">{opp.toFixed(1)}m</div>
            </div>
            <div className="border border-[#262626] bg-[#141414] py-1">
              <div className="text-[9px] text-[#888888]">HYP (DIAG)</div>
              <div className="font-bold text-[#F5F5F5]">{hyp.toFixed(1)}m</div>
            </div>
            <div className="border border-[#262626] bg-[#141414] py-1">
              <div className="text-[9px] text-[#888888]">TAN θ (RATIO)</div>
              <div className="font-bold text-[#F5F5F5]">
                {Math.tan(rad).toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        <div className="hw-well flex flex-col justify-between space-y-2.5 p-3.5 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#888888]">
              RISE-OVER-RUN PITCH GAUGE
            </span>
            <span className="font-bold tabular-nums text-[#FF5500]">
              {rise}:{pitchRun}
            </span>
          </div>

          <PitchGaugeSvg rise={rise} run={pitchRun} />

          <div className="space-y-2 text-[11px]">
            <div>
              <div className="flex justify-between text-[#888888]">
                <span>RISE</span>
                <span className="tabular-nums text-[#FF5500]">{rise}</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={rise}
                onChange={(e) => {
                  audioEngine.playClick({ frequency: 900 });
                  setRise(Number(e.target.value));
                }}
                className="w-full accent-[#FF5500]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[#888888]">
                <span>RUN</span>
                <span className="tabular-nums text-[#F5F5F5]">{pitchRun}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {[12, 20, 25, 50, 100].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setPitchRun(r);
                    }}
                    className={
                      pitchRun === r
                        ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                        : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                    }
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#262626] pt-2 text-[11px] text-[#888888]">
            GRADE = {((rise / pitchRun) * 100).toFixed(1)}% · ANGLE ≈{' '}
            {((Math.atan(rise / pitchRun) * 180) / Math.PI).toFixed(1)}°
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShadowTrigDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<ShadowTrigCase>(() =>
    nextDueItem
      ? randomShadowTrigCase(nextDueItem.itemId)
      : SHADOW_TRIG_SEED_CASES[0]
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
    let next = randomShadowTrigCase();
    if (nextDueRef.current && Math.random() < 0.45) {
      const candidate = randomShadowTrigCase(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setProblem(next);
    setInput('');
    startRef.current = performance.now();
  }, []);

  const appendDigit = useCallback(
    (d: string) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      audioEngine.playClick({ frequency: 950 });
      setInput((prev) => (prev.length >= 5 ? prev : prev + d));
    },
    [isPaused]
  );

  const submitAnswer = useCallback(() => {
    if (isPaused || !input) return;
    const actual = Number(input);
    const correct = actual === problem.answer;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: problem.itemId,
      prompt: problem.prompt,
      expected: `${problem.answer}${problem.unit}`,
      actual: `${input}${problem.unit}`,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${problem.answer}${problem.unit} (${problem.hint})`
        : `[MISS] EXPECTED ${problem.answer}${problem.unit} · ${problem.hint}`,
    });
    pickNext(problem.itemId);
  }, [input, isPaused, onRecordResult, pickNext, problem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '0' && e.key <= '9') {
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, isPaused, submitAnswer]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-6 py-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">
          {problem.kind.toUpperCase()} · ENTER NUMERIC RESULT
        </div>
        <div className="mt-2 font-mono text-lg font-bold text-[#F5F5F5] sm:text-xl">
          {problem.prompt}
        </div>
        <div className="mt-2 flex items-center justify-center gap-2 font-mono text-3xl font-bold tabular-nums text-[#FF5500]">
          <span>
            {input || '___'} {problem.unit}
          </span>
          {input && (
            <button
              type="button"
              onClick={() => setInput((p) => p.slice(0, -1))}
              className="hw-keycap-secondary px-2 py-0.5 text-xs"
              aria-label="Backspace"
            >
              ⌫
            </button>
          )}
        </div>
      </div>

      <TactileNumpad
        onDigit={appendDigit}
        onClear={() => setInput('')}
        onEnter={submitAnswer}
      />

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
