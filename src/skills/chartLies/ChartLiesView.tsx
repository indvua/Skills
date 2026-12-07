import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import { ChartSvg } from './ChartSvg';
import {
  BRIEFING_TRUNCATED_LABELS,
  BRIEFING_TRUNCATED_VALUES,
  CHART_LIE_CASES,
  chartCaseFromItemId,
  DISTORTION_LIST,
  DISTORTION_META_MAP,
  SANDBOX_CHERRY_MONTHS,
  SANDBOX_CHERRY_VALUES,
  SANDBOX_DUAL_A,
  SANDBOX_DUAL_B,
  SANDBOX_DUAL_LABELS,
  type ChartLieCase,
  type ChartRenderSpec,
  type DistortionKind,
} from './chartLiesData';

function buildBriefingChart(
  kind: DistortionKind,
  honest: boolean
): { spec: ChartRenderSpec; deltaMetric: string } {
  if (kind === 'truncated_y') {
    const floor = honest ? 0 : 93;
    const ticks = honest ? [0, 25, 50, 75, 100] : [93, 95, 97, 99];
    const visualRatio =
      (BRIEFING_TRUNCATED_VALUES[3] - floor) /
      Math.max(0.1, BRIEFING_TRUNCATED_VALUES[0] - floor);
    return {
      spec: {
        headline: honest
          ? 'SLA UPTIME STEADY (+2.3% REAL GAIN)'
          : 'SLA UPTIME EXPLODES 300%!',
        subclaim: 'QUARTERLY RELIABILITY (%)',
        chartType: 'bar',
        xLabels: BRIEFING_TRUNCATED_LABELS,
        xRangeNote: 'FULL YEAR Q1–Q4',
        leftAxis: {
          label: 'UPTIME %',
          min: floor,
          max: 100,
          ticks,
          unit: '%',
        },
        seriesA: BRIEFING_TRUNCATED_VALUES,
        seriesALabel: 'UPTIME %',
        calloutBadge: honest ? '0-BASED TRUTH' : 'TRUNCATED AT 93%',
      },
      deltaMetric: honest
        ? 'VISUAL BAR RATIO: 1.02× (MATCHES +2.3% REAL GAIN)'
        : `VISUAL BAR RATIO: ${visualRatio.toFixed(1)}× FOR ONLY +2.3% REAL GAIN`,
    };
  }

  if (kind === 'cherry_picked') {
    const sliceMonths = honest
      ? SANDBOX_CHERRY_MONTHS
      : SANDBOX_CHERRY_MONTHS.slice(4, 9);
    const sliceValues = honest
      ? SANDBOX_CHERRY_VALUES
      : SANDBOX_CHERRY_VALUES.slice(4, 9);
    const pct =
      ((sliceValues[sliceValues.length - 1] - sliceValues[0]) / sliceValues[0]) *
      100;
    return {
      spec: {
        headline: honest
          ? 'FULL-YEAR USERS DOWN −45% DESPITE SUMMER BOUNCE'
          : 'UNSTOPPABLE +48% USER RALLY!',
        subclaim: 'MONTHLY ACTIVE USERS (K)',
        chartType: 'line',
        xLabels: sliceMonths,
        xRangeNote: honest
          ? 'FULL 12 MONTHS JAN–DEC'
          : 'CROPPED: MAY–SEP ONLY (7 MOS HIDDEN)',
        leftAxis: {
          label: 'USERS (K)',
          min: 0,
          max: 100,
          ticks: [0, 25, 50, 75, 100],
          unit: 'K',
        },
        seriesA: sliceValues,
        seriesALabel: 'MAU (K)',
        calloutBadge: honest
          ? `FULL YEAR ${pct.toFixed(0)}%`
          : `CROPPED +${pct.toFixed(0)}%`,
      },
      deltaMetric: honest
        ? 'FULL YEAR: 88K → 48K (−45.5% NET DECLINE)'
        : 'CROPPED MAY–SEP: 46K → 68K (+47.8%) HIDES −45.5% YEAR DROP',
    };
  }

  if (kind === 'dual_axis') {
    return {
      spec: {
        headline: honest
          ? 'AD SPEND UP 4× WHILE RETENTION STAYS FLAT (+1.6pp)'
          : 'AD SPEND & RETENTION TRACK 1:1!',
        subclaim: 'SPEND ($K) VS RETENTION (%)',
        chartType: 'line',
        xLabels: SANDBOX_DUAL_LABELS,
        xRangeNote: 'FULL YEAR JAN–NOV',
        leftAxis: {
          label: 'AD SPEND $K',
          min: 0,
          max: 100,
          ticks: [0, 25, 50, 75, 100],
          unit: 'K',
        },
        rightAxis: honest
          ? {
              label: 'RETENTION %',
              min: 0,
              max: 100,
              ticks: [0, 25, 50, 75, 100],
              unit: '%',
            }
          : {
              label: 'RETENTION %',
              min: 81,
              max: 83,
              ticks: [81, 82, 83],
              unit: '%',
            },
        seriesA: SANDBOX_DUAL_A,
        seriesALabel: 'SPEND $K',
        seriesB: SANDBOX_DUAL_B,
        seriesBLabel: 'RETENTION %',
        calloutBadge: honest ? 'MATCHED 0–100 SCALE' : 'RIGHT AXIS: 81–83%',
      },
      deltaMetric: honest
        ? 'MATCHED 0–100 SCALE: SPEND +300% vs RETENTION +1.9% (FLAT)'
        : 'RIGGED 81–83% RIGHT AXIS STRETCHES +1.6pp OVER +300% SPEND',
    };
  }

  // misleading_pct
  return {
    spec: {
      headline: honest
        ? 'INCIDENT RATE MOVED +1.0 PERCENTAGE POINT (1.0% → 2.0%)'
        : 'INCIDENT RISK DOUBLED (+100%)!',
      subclaim: 'TRIAL GROUP RATE (0–10% SCALE)',
      chartType: 'bar',
      xLabels: ['CONTROL', 'DOSE A', 'DOSE B', 'DOSE C'],
      xRangeNote: 'ALL 4 TRIAL GROUPS',
      leftAxis: {
        label: 'RATE %',
        min: 0,
        max: 10,
        ticks: [0, 2, 4, 6, 8, 10],
        unit: '%',
      },
      seriesA: [1.0, 1.2, 1.6, 2.0],
      seriesALabel: 'RATE %',
      calloutBadge: honest ? '+1.0 PP ABSOLUTE' : '+100% RELATIVE!',
    },
    deltaMetric: honest
      ? 'ABSOLUTE CHANGE: 1.0% → 2.0% = +1.0 PERCENTAGE POINT (98% SAFE)'
      : 'RELATIVE % SPIN: 1% → 2% CALLED "+100% DOUBLED" DESPITE TINY BASE',
  };
}

export function ChartLiesBriefing({ onStartDrill }: SkillBriefingProps) {
  const [activeKind, setActiveKind] = useState<DistortionKind>('truncated_y');
  const [honest, setHonest] = useState(false);

  const stepKind = useCallback((delta: number) => {
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 980, durationMs: 14 });
    setActiveKind((prev) => {
      const idx = DISTORTION_LIST.findIndex((d) => d.kind === prev);
      const nextIdx =
        (idx + delta + DISTORTION_LIST.length) % DISTORTION_LIST.length;
      return DISTORTION_LIST[nextIdx].kind;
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
      if (e.key >= '1' && e.key <= '4') {
        const picked = DISTORTION_LIST[Number(e.key) - 1];
        if (picked) {
          e.preventDefault();
          audioEngine.playClick();
          setActiveKind(picked.kind);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepKind(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepKind(1);
      } else if (e.code === 'Space' || e.key.toLowerCase() === 't') {
        e.preventDefault();
        audioEngine.playClick({ frequency: 1200, durationMs: 16 });
        setHonest((h) => !h);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepKind]);

  const meta = DISTORTION_META_MAP[activeKind];
  const { spec, deltaMetric } = useMemo(
    () => buildBriefingChart(activeKind, honest),
    [activeKind, honest]
  );

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {DISTORTION_LIST.map((d) => (
            <button
              key={d.kind}
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playClick();
                setActiveKind(d.kind);
              }}
              className={
                d.kind === activeKind
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              [{d.hotkey}] {d.shortLabel}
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

      <div className="grid gap-3 md:grid-cols-[1.25fr_1fr]">
        <div className="hw-well flex flex-col gap-2 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <span
              className={`font-bold ${honest ? 'text-[#F5F5F5]' : 'text-[#FF5500]'}`}
            >
              {honest ? 'VIEW: HONEST BASELINE' : 'VIEW: MANIPULATED PITCH'}
            </span>
            <button
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playClick({ frequency: 1200, durationMs: 16 });
                setHonest((h) => !h);
              }}
              className={
                honest
                  ? 'hw-keycap-primary inline-flex items-center gap-1 px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[10px]'
              }
            >
              <Eye className="h-3 w-3" />
              {honest ? 'SHOW MANIPULATED [SPACE]' : 'REVEAL HONEST [SPACE]'}
            </button>
          </div>

          <div className="text-xs font-bold text-[#F5F5F5]">{spec.headline}</div>
          <ChartSvg spec={spec} truthMode={honest} />
          <div className="border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-[10px] text-[#FF5500] rounded-[2px]">
            {deltaMetric}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2.5">
          <div className="hw-well space-y-2.5 p-3.5 text-[11px]">
            <div className="flex items-center justify-between border-b border-[#262626] pb-1.5">
              <span className="font-bold text-[#FF5500]">{meta.title.toUpperCase()}</span>
              <span className="text-[10px] text-[#888888]">ZONE: {meta.zoneLabel}</span>
            </div>

            <div>
              <div className="text-[9px] uppercase text-[#888888]">HOW THE LIE WORKS</div>
              <p className="mt-1 leading-relaxed text-[#F5F5F5]">{meta.rule}</p>
            </div>

            <div>
              <div className="text-[9px] uppercase text-[#888888]">WHAT TO CHECK FIRST</div>
              <p className="mt-1 leading-relaxed text-[#FF5500]">{meta.spotCue}</p>
            </div>

            <div>
              <div className="text-[9px] uppercase text-[#888888]">NEUTRALIZE / FIX</div>
              <p className="mt-1 leading-relaxed text-[#888888]">{meta.fixRule}</p>
            </div>
          </div>

          <div className="hw-well px-3 py-2 text-[10px] text-[#888888]">
            KEYS: <strong className="text-[#F5F5F5]">[1–4]</strong> PATTERN ·{' '}
            <strong className="text-[#F5F5F5]">[SPACE]</strong> TOGGLE TRUTH VS PITCH
          </div>
        </div>
      </div>
    </div>
  );
}

type DualPreset = 'honest' | 'moderate' | 'rigged' | 'inverted';

export function ChartLiesSandbox({ onStartDrill }: SkillBriefingProps) {
  const [mode, setMode] = useState<DistortionKind>('truncated_y');

  // Mode 1 state: Y floor (0..93)
  const [yFloor, setYFloor] = useState(90);

  // Mode 2 state: Cherry-picked window indices inside 12 months (0..11)
  const [cropStart, setCropStart] = useState(4); // MAY
  const [cropEnd, setCropEnd] = useState(8); // SEP

  // Mode 3 state: Dual-axis right scale preset
  const [dualPreset, setDualPreset] = useState<DualPreset>('rigged');

  // Mode 4 state: Small-base % trap
  const [pctStart, setPctStart] = useState(1);
  const [pctEnd, setPctEnd] = useState(2);

  const resetHonest = useCallback(() => {
    void audioEngine.unlockAudio();
    audioEngine.playClick({ frequency: 1200, durationMs: 16 });
    if (mode === 'truncated_y') setYFloor(0);
    else if (mode === 'cherry_picked') {
      setCropStart(0);
      setCropEnd(11);
    } else if (mode === 'dual_axis') {
      setDualPreset('honest');
    } else {
      setPctStart(20);
      setPctEnd(21);
    }
  }, [mode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        const picked = DISTORTION_LIST[Number(e.key) - 1];
        if (picked) {
          e.preventDefault();
          audioEngine.playClick();
          setMode(picked.kind);
        }
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        resetHonest();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetHonest]);

  const sandboxDisplay = useMemo<{
    spec: ChartRenderSpec;
    metricA: string;
    metricB: string;
  }>(() => {
    if (mode === 'truncated_y') {
      const span = 100 - yFloor;
      const step = span / 4;
      const ticks = [0, 1, 2, 3, 4].map(
        (i) => Math.round((yFloor + step * i) * 10) / 10
      );
      const q1H = BRIEFING_TRUNCATED_VALUES[0] - yFloor;
      const q4H = BRIEFING_TRUNCATED_VALUES[3] - yFloor;
      const visualMult = q4H / Math.max(0.1, q1H);
      const trueMult =
        BRIEFING_TRUNCATED_VALUES[3] / BRIEFING_TRUNCATED_VALUES[0];
      const inflation = visualMult / trueMult;

      return {
        spec: {
          headline:
            yFloor === 0
              ? 'HONEST 0-BASED AXIS: REAL DIFFERENCE IS +2.3%'
              : `TRUNCATED AT ${yFloor}%: Q4 BAR LOOKS ${visualMult.toFixed(1)}× TALLER`,
          subclaim: 'ADJUST Y-AXIS FLOOR TO TEST VISUAL INFLATION',
          chartType: 'bar',
          xLabels: BRIEFING_TRUNCATED_LABELS,
          xRangeNote: `Y-FLOOR = ${yFloor}% (0–${yFloor}% HIDDEN)`,
          leftAxis: {
            label: 'SCORE %',
            min: yFloor,
            max: 100,
            ticks,
            unit: '%',
          },
          seriesA: BRIEFING_TRUNCATED_VALUES,
          seriesALabel: 'SCORE %',
          calloutBadge: `${visualMult.toFixed(1)}× VISUAL BAR`,
        },
        metricA: `VISUAL BAR RATIO: ${visualMult.toFixed(2)}×`,
        metricB: `REAL RATIO: ${trueMult.toFixed(2)}× (INFLATED ${inflation.toFixed(1)}×)`,
      };
    }

    if (mode === 'cherry_picked') {
      const xSlice = SANDBOX_CHERRY_MONTHS.slice(cropStart, cropEnd + 1);
      const ySlice = SANDBOX_CHERRY_VALUES.slice(cropStart, cropEnd + 1);
      const windowPct =
        ((ySlice[ySlice.length - 1] - ySlice[0]) / ySlice[0]) * 100;
      const fullPct =
        ((SANDBOX_CHERRY_VALUES[11] - SANDBOX_CHERRY_VALUES[0]) /
          SANDBOX_CHERRY_VALUES[0]) *
        100;
      const isFull = cropStart === 0 && cropEnd === 11;

      return {
        spec: {
          headline: isFull
            ? `FULL YEAR JAN–DEC: ${fullPct.toFixed(1)}% OVERALL`
            : `CROPPED ${xSlice[0]}–${xSlice[xSlice.length - 1]}: CLAIMS ${windowPct >= 0 ? '+' : ''}${windowPct.toFixed(1)}%`,
          subclaim: '12-MONTH USER DATASET (46K–88K)',
          chartType: 'line',
          xLabels: xSlice,
          xRangeNote: isFull
            ? 'ALL 12 MONTHS SHOWN'
            : `SHOWING ${xSlice.length}/12 MONTHS (${12 - xSlice.length} HIDDEN)`,
          leftAxis: {
            label: 'USERS (K)',
            min: 0,
            max: 100,
            ticks: [0, 25, 50, 75, 100],
            unit: 'K',
          },
          seriesA: ySlice,
          seriesALabel: 'USERS (K)',
          calloutBadge: `${windowPct >= 0 ? '+' : ''}${windowPct.toFixed(1)}% WINDOW`,
        },
        metricA: `WINDOW DELTA: ${windowPct >= 0 ? '+' : ''}${windowPct.toFixed(1)}%`,
        metricB: `TRUE FULL-YEAR DELTA: ${fullPct.toFixed(1)}%`,
      };
    }

    if (mode === 'dual_axis') {
      const presetMap: Record<
        DualPreset,
        { min: number; max: number; ticks: number[]; label: string; badge: string }
      > = {
        honest: {
          min: 0,
          max: 100,
          ticks: [0, 25, 50, 75, 100],
          label: 'MATCHED 0–100%',
          badge: 'HONEST 0–100%',
        },
        moderate: {
          min: 70,
          max: 90,
          ticks: [70, 75, 80, 85, 90],
          label: 'SHIFTED 70–90%',
          badge: 'MODERATE SKEW',
        },
        rigged: {
          min: 81,
          max: 83,
          ticks: [81, 81.5, 82, 82.5, 83],
          label: 'RIGGED 81–83%',
          badge: 'FAKE 1:1 TRACK',
        },
        inverted: {
          min: 83,
          max: 81,
          ticks: [83, 82.5, 82, 81.5, 81],
          label: 'INVERTED 83→81%',
          badge: 'INVERTED AXIS!',
        },
      };
      const cfg = presetMap[dualPreset];

      return {
        spec: {
          headline: `RIGHT AXIS [${cfg.label}] VS AD SPEND (0–100K)`,
          subclaim: 'AD SPEND (+300%) VS RETENTION (+1.9%)',
          chartType: 'line',
          xLabels: SANDBOX_DUAL_LABELS,
          xRangeNote: 'FULL YEAR JAN–NOV',
          leftAxis: {
            label: 'SPEND $K',
            min: 0,
            max: 100,
            ticks: [0, 25, 50, 75, 100],
            unit: 'K',
          },
          rightAxis: {
            label: 'RETENTION %',
            min: cfg.min,
            max: cfg.max,
            ticks: cfg.ticks,
            unit: '%',
          },
          seriesA: SANDBOX_DUAL_A,
          seriesALabel: 'SPEND $K',
          seriesB: SANDBOX_DUAL_B,
          seriesBLabel: 'RETENTION %',
          calloutBadge: cfg.badge,
        },
        metricA: `LEFT SPAN: 0–100K (4.0× REAL GROWTH)`,
        metricB: `RIGHT SPAN: ${cfg.min}–${cfg.max}% (+1.6pp REAL)`,
      };
    }

    // misleading_pct sandbox
    const relPct = ((pctEnd - pctStart) / Math.max(0.1, pctStart)) * 100;
    const absPp = pctEnd - pctStart;
    return {
      spec: {
        headline: `${pctStart}% → ${pctEnd}%: RELATIVE "${relPct >= 0 ? '+' : ''}${relPct.toFixed(0)}%" VS ABSOLUTE ${absPp >= 0 ? '+' : ''}${absPp}pp`,
        subclaim: 'SMALL BASELINES AMPLIFY RELATIVE PERCENTAGES',
        chartType: 'bar',
        xLabels: ['BEFORE', 'AFTER'],
        xRangeNote: 'HONEST 0–25% SCALE',
        leftAxis: {
          label: 'RATE %',
          min: 0,
          max: 25,
          ticks: [0, 5, 10, 15, 20, 25],
          unit: '%',
        },
        seriesA: [pctStart, pctEnd],
        seriesALabel: 'RATE %',
        calloutBadge: `${relPct >= 0 ? '+' : ''}${relPct.toFixed(0)}% REL`,
      },
      metricA: `HEADLINE RELATIVE: ${relPct >= 0 ? '+' : ''}${relPct.toFixed(0)}%`,
      metricB: `ABSOLUTE SHIFT: ${absPp >= 0 ? '+' : ''}${absPp.toFixed(1)} PERCENTAGE POINTS`,
    };
  }, [cropEnd, cropStart, dualPreset, mode, pctEnd, pctStart, yFloor]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {DISTORTION_LIST.map((d) => (
            <button
              key={d.kind}
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playClick();
                setMode(d.kind);
              }}
              className={
                mode === d.kind
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              [{d.hotkey}] {d.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resetHonest}
            className="hw-keycap-secondary px-2.5 py-1 text-[10px]"
          >
            [ FIX HONEST (R) ]
          </button>
          <button
            type="button"
            onClick={onStartDrill}
            className="hw-keycap-primary px-2.5 py-1 text-[10px]"
          >
            [ 60S DRILL ]
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.3fr_1fr]">
        <div className="hw-well flex flex-col gap-2 p-3">
          <div className="text-xs font-bold text-[#F5F5F5]">
            {sandboxDisplay.spec.headline}
          </div>
          <ChartSvg spec={sandboxDisplay.spec} />
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-[#FF5500] rounded-[2px]">
              {sandboxDisplay.metricA}
            </div>
            <div className="border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-[#F5F5F5] rounded-[2px]">
              {sandboxDisplay.metricB}
            </div>
          </div>
        </div>

        {/* Mode-specific tactile distortion controls */}
        <div className="hw-well flex flex-col justify-between gap-3 p-3.5 text-xs">
          {mode === 'truncated_y' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-[#888888]">Y-AXIS FLOOR</span>
                <span className="font-bold text-[#FF5500]">{yFloor}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={93}
                step={1}
                value={yFloor}
                onChange={(e) => {
                  audioEngine.playFeedback('spin');
                  setYFloor(Number(e.target.value));
                }}
                aria-label="Y-Axis Floor"
                className="w-full accent-[#FF5500]"
              />
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 50, 85, 93].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setYFloor(v);
                    }}
                    className={
                      yFloor === v
                        ? 'hw-keycap-primary py-1.5 text-[10px]'
                        : 'hw-keycap-secondary py-1.5 text-[10px]'
                    }
                  >
                    {v === 0 ? '0% HONEST' : `${v}%`}
                  </button>
                ))}
              </div>
              <p className="text-[11px] leading-relaxed text-[#888888]">
                Slide from <strong className="text-[#F5F5F5]">0%</strong> up to{' '}
                <strong className="text-[#FF5500]">93%</strong> and watch identical
                numbers morph from flat bars into an artificial 4× rocket.
              </p>
            </div>
          )}

          {mode === 'cherry_picked' && (
            <div className="space-y-3">
              <div className="text-[10px] text-[#888888]">
                CROP WINDOW ({SANDBOX_CHERRY_MONTHS[cropStart]} –{' '}
                {SANDBOX_CHERRY_MONTHS[cropEnd]})
              </div>

              {/* 12-Month Context Bar */}
              <div className="grid grid-cols-12 gap-1 rounded-[2px] border border-[#262626] bg-[#141414] p-2">
                {SANDBOX_CHERRY_MONTHS.map((m, i) => {
                  const inside = i >= cropStart && i <= cropEnd;
                  const hPct = Math.round((SANDBOX_CHERRY_VALUES[i] / 100) * 38);
                  return (
                    <div key={m} className="flex flex-col items-center gap-1">
                      <div className="flex h-10 w-full items-end">
                        <div
                          className={`w-full ${inside ? 'bg-[#FF5500]' : 'bg-[#262626]'}`}
                          style={{ height: `${hPct}px` }}
                        />
                      </div>
                      <span
                        className={`text-[8px] ${inside ? 'text-[#FF5500]' : 'text-[#555555]'}`}
                      >
                        {m[0]}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <div className="text-[9px] text-[#888888]">START MONTH</div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      disabled={cropStart <= 0}
                      onClick={() => {
                        audioEngine.playClick();
                        setCropStart((s) => Math.max(0, s - 1));
                      }}
                      className="hw-keycap-secondary px-2 py-1 text-[10px] disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="font-bold text-[#F5F5F5]">
                      {SANDBOX_CHERRY_MONTHS[cropStart]}
                    </span>
                    <button
                      type="button"
                      disabled={cropStart >= cropEnd - 2}
                      onClick={() => {
                        audioEngine.playClick();
                        setCropStart((s) => Math.min(cropEnd - 2, s + 1));
                      }}
                      className="hw-keycap-secondary px-2 py-1 text-[10px] disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[9px] text-[#888888]">END MONTH</div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      disabled={cropEnd <= cropStart + 2}
                      onClick={() => {
                        audioEngine.playClick();
                        setCropEnd((e) => Math.max(cropStart + 2, e - 1));
                      }}
                      className="hw-keycap-secondary px-2 py-1 text-[10px] disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="font-bold text-[#F5F5F5]">
                      {SANDBOX_CHERRY_MONTHS[cropEnd]}
                    </span>
                    <button
                      type="button"
                      disabled={cropEnd >= 11}
                      onClick={() => {
                        audioEngine.playClick();
                        setCropEnd((e) => Math.min(11, e + 1));
                      }}
                      className="hw-keycap-secondary px-2 py-1 text-[10px] disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setCropStart(4);
                    setCropEnd(8);
                  }}
                  className="hw-keycap-secondary py-1 text-[10px]"
                >
                  CHERRY MAY–SEP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setCropStart(0);
                    setCropEnd(11);
                  }}
                  className="hw-keycap-secondary py-1 text-[10px]"
                >
                  FULL JAN–DEC
                </button>
              </div>
            </div>
          )}

          {mode === 'dual_axis' && (
            <div className="space-y-3">
              <div className="text-[10px] text-[#888888]">
                RIGHT Y-AXIS CALIBRATION
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['honest', 'HONEST 0–100%'],
                    ['moderate', 'SHIFTED 70–90%'],
                    ['rigged', 'RIGGED 81–83%'],
                    ['inverted', 'INVERTED 83→81%'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setDualPreset(key);
                    }}
                    className={
                      dualPreset === key
                        ? 'hw-keycap-primary px-2 py-2 text-[10px]'
                        : 'hw-keycap-secondary px-2 py-2 text-[10px]'
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] leading-relaxed text-[#888888]">
                Notice <strong className="text-[#F5F5F5]">Retention</strong> only
                nudged from <strong className="text-[#F5F5F5]">81.2% → 82.8%</strong>.
                Zooming or inverting the right axis fabricates correlation or
                crossover out of thin air.
              </p>
            </div>
          )}

          {mode === 'misleading_pct' && (
            <div className="space-y-3">
              <div className="text-[10px] text-[#888888]">
                ADJUST BASELINE VS NEW RATE
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[2px] border border-[#262626] bg-[#141414] p-2">
                  <div className="text-[9px] text-[#888888]">BEFORE %</div>
                  <div className="mt-1 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setPctStart((v) => Math.max(1, v - 1));
                      }}
                      className="hw-keycap-secondary px-2 py-0.5 text-xs"
                    >
                      −
                    </button>
                    <span className="font-bold text-[#F5F5F5]">{pctStart}%</span>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setPctStart((v) => Math.min(20, v + 1));
                      }}
                      className="hw-keycap-secondary px-2 py-0.5 text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="rounded-[2px] border border-[#262626] bg-[#141414] p-2">
                  <div className="text-[9px] text-[#888888]">AFTER %</div>
                  <div className="mt-1 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setPctEnd((v) => Math.max(1, v - 1));
                      }}
                      className="hw-keycap-secondary px-2 py-0.5 text-xs"
                    >
                      −
                    </button>
                    <span className="font-bold text-[#FF5500]">{pctEnd}%</span>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setPctEnd((v) => Math.min(25, v + 1));
                      }}
                      className="hw-keycap-secondary px-2 py-0.5 text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setPctStart(1);
                    setPctEnd(2);
                  }}
                  className="hw-keycap-secondary py-1.5 text-[10px]"
                >
                  1% → 2% (+100% SPIN)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setPctStart(15);
                    setPctEnd(16);
                  }}
                  className="hw-keycap-secondary py-1.5 text-[10px]"
                >
                  15% → 16% (+6.7%)
                </button>
              </div>
              <p className="text-[11px] leading-relaxed text-[#888888]">
                Both moves add <strong className="text-[#F5F5F5]">+1.0 pp</strong>,
                yet starting from 1% lets headlines scream{' '}
                <strong className="text-[#FF5500]">+100% DOUBLED</strong>.
              </p>
            </div>
          )}

          <div className="border-t border-[#262626] pt-2 text-[10px] text-[#888888]">
            KEYS: <strong className="text-[#F5F5F5]">[1–4]</strong> MODE ·{' '}
            <strong className="text-[#F5F5F5]">[R]</strong> HONEST RESET
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChartLiesDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [currentCase, setCurrentCase] = useState<ChartLieCase>(() =>
    nextDueItem ? chartCaseFromItemId(nextDueItem.itemId) : CHART_LIE_CASES[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const scheduledRef = useRef(scheduledItems);
  scheduledRef.current = scheduledItems;

  const pickNext = useCallback((excludeId: string) => {
    const dueSorted = [...scheduledRef.current].sort(
      (a, b) => new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
    );
    let nextCase =
      CHART_LIE_CASES.filter((c) => c.itemId !== excludeId)[
        Math.floor(Math.random() * (CHART_LIE_CASES.length - 1))
      ] ?? CHART_LIE_CASES[0];

    if (dueSorted.length > 0 && Math.random() < 0.65) {
      const candidate = chartCaseFromItemId(
        dueSorted.find((d) => d.itemId !== excludeId)?.itemId ?? dueSorted[0].itemId
      );
      if (candidate.itemId !== excludeId) {
        nextCase = candidate;
      }
    }

    setCurrentCase(nextCase);
    startRef.current = performance.now();
  }, []);

  const submitDistortion = useCallback(
    (guess: DistortionKind) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();

      const expectedMeta = DISTORTION_META_MAP[currentCase.distortion];
      const guessMeta = DISTORTION_META_MAP[guess];
      const correct = guess === currentCase.distortion;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: currentCase.itemId,
        prompt: currentCase.label,
        expected: expectedMeta.title,
        actual: guessMeta.title,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${expectedMeta.shortLabel} — ${currentCase.explanation}`
          : `[MISS] ${currentCase.label.toUpperCase()} WAS ${expectedMeta.shortLabel} — ${currentCase.explanation}`,
      });

      pickNext(currentCase.itemId);
    },
    [currentCase, isPaused, onRecordResult, pickNext]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1 && DISTORTION_LIST[idx]) {
        e.preventDefault();
        submitDistortion(DISTORTION_LIST[idx].kind);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, submitDistortion]);

  return (
    <div className="space-y-3.5 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-2 text-[11px]">
        <span className="text-[#FF5500] font-bold">
          CLICK THE EXACT DISTORTION ON THE CHART OR PRESS [1–4]
        </span>
        <span className="text-[#888888]">{currentCase.chart.subclaim}</span>
      </div>

      <div className="hw-well space-y-2 p-3">
        <div className="text-center text-sm font-bold text-[#F5F5F5]">
          “{currentCase.chart.headline}”
        </div>

        <div className="mx-auto max-w-xl">
          <ChartSvg
            spec={currentCase.chart}
            interactiveZones
            onSelectZone={submitDistortion}
          />
        </div>
      </div>

      {/* 4 Direct Zone / Distortion Keycaps */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DISTORTION_LIST.map((d) => (
          <button
            key={d.kind}
            type="button"
            onClick={() => submitDistortion(d.kind)}
            className="hw-keycap-secondary flex flex-col items-start gap-0.5 px-3 py-2.5 text-left"
          >
            <div className="flex w-full items-center justify-between text-[9px] text-[#888888]">
              <span>{d.zoneLabel}</span>
              <span className="text-[#FF5500]">[{d.hotkey}]</span>
            </div>
            <span className="text-[11px] font-bold text-[#F5F5F5]">
              {d.shortLabel}
            </span>
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`rounded-[2px] border px-3 py-2 text-center text-xs ${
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
