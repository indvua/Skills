import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  degToCardinal,
  formatTime24,
  getCompassBearing,
  getNorthOnWatchDeg,
  getTrueNorthScreenDeg,
  getWatchHourAngle,
  normalizeDeg,
  shortestAngularDiff,
  SUN_SCENARIOS,
  type Hemisphere,
  type SunScenario,
} from './sunCompassData';

interface WatchDialProps {
  hour24: number;
  minute: number;
  hemisphere: Hemisphere;
  sunScreenDeg: number;
  dialRotation: number;
  onDialRotationChange: (deg: number) => void;
  northGuessDeg?: number;
  onNorthGuessChange?: (deg: number) => void;
  showGuide?: boolean;
  landmarkScreenDeg?: number;
  landmarkName?: string;
  disabled?: boolean;
}

function polarToXY(cx: number, cy: number, r: number, degFromTop: number) {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function WatchSunDialSvg({
  hour24,
  minute,
  hemisphere,
  sunScreenDeg,
  dialRotation,
  onDialRotationChange,
  northGuessDeg,
  onNorthGuessChange,
  showGuide = true,
  landmarkScreenDeg,
  landmarkName,
  disabled = false,
}: WatchDialProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragModeRef = useRef<'dial' | 'north' | null>(null);
  const lastStepRef = useRef<number>(Math.round(dialRotation / 15));

  const cx = 150;
  const cy = 150;
  const watchHourDeg = getWatchHourAngle(hour24, minute);
  const watchMinuteDeg = normalizeDeg(minute * 6);
  const northOnWatchDeg = getNorthOnWatchDeg(hour24, minute, hemisphere);
  const currentNorthScreenDeg = normalizeDeg(dialRotation + northOnWatchDeg);

  const watchAlignMark = hemisphere === 'N' ? watchHourDeg : 0;
  const alignError = shortestAngularDiff(
    normalizeDeg(dialRotation + watchAlignMark),
    sunScreenDeg
  );
  const isAligned = alignError <= 8;

  const getPointerAngle = (clientX: number, clientY: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 300 - cx;
    const y = ((clientY - rect.top) / rect.height) * 300 - cy;
    const deg = (Math.atan2(y, x) * 180) / Math.PI + 90;
    return normalizeDeg(deg);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled) return;
    void audioEngine.unlockAudio();
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture(e.pointerId);

    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 300 - cx;
    const y = ((e.clientY - rect.top) / rect.height) * 300 - cy;
    const dist = Math.hypot(x, y);

    if (onNorthGuessChange && dist > 98) {
      dragModeRef.current = 'north';
      const angle = Math.round(getPointerAngle(e.clientX, e.clientY) / 5) * 5;
      onNorthGuessChange(normalizeDeg(angle));
    } else {
      dragModeRef.current = 'dial';
      const angle = getPointerAngle(e.clientX, e.clientY);
      const next = normalizeDeg(Math.round((angle - watchAlignMark) / 5) * 5);
      onDialRotationChange(next);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled || !dragModeRef.current) return;
    const angle = getPointerAngle(e.clientX, e.clientY);
    if (dragModeRef.current === 'north' && onNorthGuessChange) {
      const snapped = normalizeDeg(Math.round(angle / 5) * 5);
      onNorthGuessChange(snapped);
      const step = Math.round(snapped / 15);
      if (step !== lastStepRef.current) {
        lastStepRef.current = step;
        audioEngine.playFeedback('spin');
      }
    } else if (dragModeRef.current === 'dial') {
      const next = normalizeDeg(Math.round((angle - watchAlignMark) / 5) * 5);
      onDialRotationChange(next);
      const step = Math.round(next / 15);
      if (step !== lastStepRef.current) {
        lastStepRef.current = step;
        audioEngine.playFeedback('spin');
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragModeRef.current) {
      dragModeRef.current = null;
      svgRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  const sunPos = polarToXY(cx, cy, 128, sunScreenDeg);
  const landmarkPos =
    landmarkScreenDeg !== undefined
      ? polarToXY(cx, cy, 128, landmarkScreenDeg)
      : null;
  const guessPos =
    northGuessDeg !== undefined
      ? polarToXY(cx, cy, 114, northGuessDeg)
      : null;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 300 300"
      className="mx-auto w-full max-w-[290px] touch-none select-none border border-[#262626] bg-[#0B0B0B] rounded-[2px]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      role="img"
      aria-label="Analog Watch Sun-Compass Dial"
    >
      {/* Outer 0-360 Azimuth Ring */}
      <circle
        cx={cx}
        cy={cy}
        r={118}
        fill="none"
        stroke="#262626"
        strokeWidth={16}
      />
      <circle
        cx={cx}
        cy={cy}
        r={126}
        fill="none"
        stroke="#262626"
        strokeWidth={1}
      />
      <circle
        cx={cx}
        cy={cy}
        r={110}
        fill="none"
        stroke="#262626"
        strokeWidth={1}
      />

      {Array.from({ length: 24 }, (_, i) => {
        const deg = i * 15;
        const major = deg % 30 === 0;
        const p1 = polarToXY(cx, cy, major ? 110 : 114, deg);
        const p2 = polarToXY(cx, cy, 126, deg);
        const labelPos = polarToXY(cx, cy, 138, deg);
        return (
          <g key={deg}>
            <line
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={deg % 90 === 0 ? '#FF5500' : '#444444'}
              strokeWidth={major ? 1.5 : 1}
            />
            {deg % 90 === 0 && (
              <text
                x={labelPos.x}
                y={labelPos.y + 3}
                textAnchor="middle"
                fill="#888888"
                fontSize="8"
                fontFamily="monospace"
              >
                {deg}°
              </text>
            )}
          </g>
        );
      })}

      {/* Sun Marker */}
      <g>
        <line
          x1={cx}
          y1={cy}
          x2={sunPos.x}
          y2={sunPos.y}
          stroke="#FF5500"
          strokeWidth={1}
          strokeDasharray="3 3"
          opacity={0.45}
        />
        <circle
          cx={sunPos.x}
          cy={sunPos.y}
          r={9}
          fill="#FF5500"
          stroke="#0B0B0B"
          strokeWidth={2}
        />
        <text
          x={sunPos.x}
          y={sunPos.y + 3}
          textAnchor="middle"
          fill="#000000"
          fontSize="8"
          fontWeight="bold"
          fontFamily="monospace"
        >
          SUN
        </text>
      </g>

      {/* Landmark Marker (for bearing questions) */}
      {landmarkPos && (
        <g>
          <line
            x1={cx}
            y1={cy}
            x2={landmarkPos.x}
            y2={landmarkPos.y}
            stroke="#F5F5F5"
            strokeWidth={1}
            strokeDasharray="2 2"
            opacity={0.4}
          />
          <rect
            x={landmarkPos.x - 7}
            y={landmarkPos.y - 7}
            width={14}
            height={14}
            fill="#141414"
            stroke="#F5F5F5"
            strokeWidth={1.5}
          />
          <text
            x={landmarkPos.x}
            y={landmarkPos.y + 3}
            textAnchor="middle"
            fill="#F5F5F5"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {landmarkName ? landmarkName.slice(0, 2) : 'LM'}
          </text>
        </g>
      )}

      {/* Rotatable Analog Watch Dial */}
      <g transform={`rotate(${dialRotation} ${cx} ${cy})`}>
        <circle
          cx={cx}
          cy={cy}
          r={92}
          fill="#141414"
          stroke={isAligned ? '#FF5500' : '#333333'}
          strokeWidth={2}
        />
        <circle
          cx={cx}
          cy={cy}
          r={84}
          fill="#0B0B0B"
          stroke="#262626"
          strokeWidth={1}
        />

        {/* 12-hour ticks & numerals */}
        {Array.from({ length: 12 }, (_, idx) => {
          const hr = idx === 0 ? 12 : idx;
          const deg = idx * 30;
          const p1 = polarToXY(cx, cy, 76, deg);
          const p2 = polarToXY(cx, cy, 84, deg);
          const lp = polarToXY(cx, cy, 66, deg);
          return (
            <g key={hr}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={hr === 12 ? '#FF5500' : '#666666'}
                strokeWidth={hr % 3 === 0 ? 2 : 1}
              />
              <text
                x={lp.x}
                y={lp.y + 3}
                textAnchor="middle"
                fill={hr === 12 ? '#FF5500' : '#888888'}
                fontSize="9"
                fontWeight={hr === 12 ? 'bold' : 'normal'}
                fontFamily="monospace"
                transform={`rotate(${-dialRotation} ${lp.x} ${lp.y})`}
              >
                {hr}
              </text>
            </g>
          );
        })}

        {/* True North Guide Vector (in Briefing/Sandbox) */}
        {showGuide && (
          <g>
            {(() => {
              const nPos = polarToXY(cx, cy, 88, northOnWatchDeg);
              const sPos = polarToXY(cx, cy, 78, normalizeDeg(northOnWatchDeg + 180));
              return (
                <>
                  <line
                    x1={sPos.x}
                    y1={sPos.y}
                    x2={nPos.x}
                    y2={nPos.y}
                    stroke="#FF5500"
                    strokeWidth={1.5}
                    strokeDasharray="4 2"
                  />
                  <polygon
                    points={`${nPos.x},${nPos.y - 5} ${nPos.x - 4},${nPos.y + 4} ${nPos.x + 4},${nPos.y + 4}`}
                    fill="#FF5500"
                    transform={`rotate(${northOnWatchDeg} ${nPos.x} ${nPos.y})`}
                  />
                  <text
                    x={nPos.x}
                    y={nPos.y - 8}
                    textAnchor="middle"
                    fill="#FF5500"
                    fontSize="8"
                    fontWeight="bold"
                    fontFamily="monospace"
                    transform={`rotate(${-dialRotation} ${nPos.x} ${nPos.y - 8})`}
                  >
                    N
                  </text>
                </>
              );
            })()}
          </g>
        )}

        {/* Minute Hand */}
        {(() => {
          const mp = polarToXY(cx, cy, 62, watchMinuteDeg);
          return (
            <line
              x1={cx}
              y1={cy}
              x2={mp.x}
              y2={mp.y}
              stroke="#666666"
              strokeWidth={2}
              strokeLinecap="square"
            />
          );
        })()}

        {/* Hour Hand (highlighted in N hemisphere) */}
        {(() => {
          const hp = polarToXY(cx, cy, 48, watchHourDeg);
          return (
            <line
              x1={cx}
              y1={cy}
              x2={hp.x}
              y2={hp.y}
              stroke={hemisphere === 'N' ? '#FF5500' : '#F5F5F5'}
              strokeWidth={4}
              strokeLinecap="square"
            />
          );
        })()}

        <circle cx={cx} cy={cy} r={4} fill="#FF5500" />
      </g>

      {/* User North Pointer on Azimuth Ring (Drill mode) */}
      {guessPos && (
        <g>
          <line
            x1={cx}
            y1={cy}
            x2={guessPos.x}
            y2={guessPos.y}
            stroke="#F5F5F5"
            strokeWidth={1.5}
          />
          <circle
            cx={guessPos.x}
            cy={guessPos.y}
            r={7}
            fill="#F5F5F5"
            stroke="#0B0B0B"
            strokeWidth={1.5}
          />
          <text
            x={guessPos.x}
            y={guessPos.y + 3}
            textAnchor="middle"
            fill="#000000"
            fontSize="8"
            fontWeight="bold"
            fontFamily="monospace"
          >
            N?
          </text>
        </g>
      )}

      {/* Center telemetry badge */}
      <text
        x={12}
        y={292}
        fill="#888888"
        fontSize="8"
        fontFamily="monospace"
      >
        {isAligned ? 'SUN-ALIGNED' : `ALIGN ERR ${Math.round(alignError)}°`}
      </text>
      {showGuide && (
        <text
          x={288}
          y={292}
          textAnchor="end"
          fill="#FF5500"
          fontSize="8"
          fontFamily="monospace"
        >
          TRUE N: {Math.round(currentNorthScreenDeg)}°
        </text>
      )}
    </svg>
  );
}

export function SunCompassBriefing({ onStartDrill }: SkillBriefingProps) {
  const [hemisphere, setHemisphere] = useState<Hemisphere>('N');
  const [hour24, setHour24] = useState(9);
  const [dialRotation, setDialRotation] = useState(0);
  const sunScreenDeg = 135;

  const snapAlign = () => {
    void audioEngine.unlockAudio();
    audioEngine.playFeedback('success');
    const mark = hemisphere === 'N' ? getWatchHourAngle(hour24, 0) : 0;
    setDialRotation(normalizeDeg(sunScreenDeg - mark));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setHemisphere('N');
            }}
            className={
              hemisphere === 'N'
                ? 'hw-keycap-primary px-3 py-1 text-[10px]'
                : 'hw-keycap-secondary px-3 py-1 text-[10px]'
            }
          >
            NORTH HEMISPHERE
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setHemisphere('S');
            }}
            className={
              hemisphere === 'S'
                ? 'hw-keycap-primary px-3 py-1 text-[10px]'
                : 'hw-keycap-secondary px-3 py-1 text-[10px]'
            }
          >
            SOUTH HEMISPHERE
          </button>
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <WatchSunDialSvg
          hour24={hour24}
          minute={0}
          hemisphere={hemisphere}
          sunScreenDeg={sunScreenDeg}
          dialRotation={dialRotation}
          onDialRotationChange={setDialRotation}
          showGuide
        />

        <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs">
          <div className="space-y-2.5">
            <div className="text-[10px] uppercase tracking-widest text-[#888888]">
              ANALOG WATCH METHOD ({hemisphere === 'N' ? 'NORTHERN' : 'SOUTHERN'})
            </div>
            {hemisphere === 'N' ? (
              <div className="space-y-1.5 text-[#F5F5F5]">
                <div>1. Point the <span className="text-[#FF5500] font-bold">HOUR HAND</span> at the Sun.</div>
                <div>2. Bisect the angle between the hour hand and <span className="text-[#FF5500] font-bold">12</span> = <span className="font-bold">SOUTH</span>.</div>
                <div>3. Opposite direction (+180°) = <span className="text-[#FF5500] font-bold">TRUE NORTH</span>.</div>
              </div>
            ) : (
              <div className="space-y-1.5 text-[#F5F5F5]">
                <div>1. Point <span className="text-[#FF5500] font-bold">12 O&apos;CLOCK</span> at the Sun.</div>
                <div>2. Bisect the angle between <span className="text-[#FF5500] font-bold">12</span> and the hour hand = <span className="text-[#FF5500] font-bold">TRUE NORTH</span>.</div>
                <div>3. Opposite direction (+180°) = <span className="font-bold">SOUTH</span>.</div>
              </div>
            )}
          </div>

          <div className="mt-3 space-y-2 border-t border-[#262626] pt-3">
            <div className="flex items-center justify-between text-[10px] text-[#888888]">
              <span>TEST TIME: {formatTime24(hour24, 0)}</span>
              <div className="flex gap-1">
                {[6, 9, 15, 18].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setHour24(h);
                    }}
                    className={
                      hour24 === h
                        ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                        : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                    }
                  >
                    {formatTime24(h, 0)}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={snapAlign}
              className="hw-keycap-secondary w-full py-2 text-[10px]"
            >
              [ AUTO-ALIGN WATCH TO SUN ]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SunCompassSandbox(_props: SkillBriefingProps) {
  const [hemisphere, setHemisphere] = useState<Hemisphere>('N');
  const [hour24, setHour24] = useState(14);
  const [minute, setMinute] = useState(0);
  const [sunScreenDeg, setSunScreenDeg] = useState(210);
  const [dialRotation, setDialRotation] = useState(0);

  const trueNorthDeg = getTrueNorthScreenDeg(hour24, minute, hemisphere, sunScreenDeg);
  const northOnWatch = getNorthOnWatchDeg(hour24, minute, hemisphere);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 15 : 5;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        setDialRotation((d) => normalizeDeg(d - step));
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        setDialRotation((d) => normalizeDeg(d + step));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <WatchSunDialSvg
        hour24={hour24}
        minute={minute}
        hemisphere={hemisphere}
        sunScreenDeg={sunScreenDeg}
        dialRotation={dialRotation}
        onDialRotationChange={setDialRotation}
        showGuide
      />

      <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs tabular-nums">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-[#888888]">HEMISPHERE</span>
            <div className="flex gap-1.5">
              {(['N', 'S'] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setHemisphere(h);
                  }}
                  className={
                    hemisphere === h
                      ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                  }
                >
                  {h === 'N' ? 'NORTH' : 'SOUTH'}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between text-[10px] text-[#888888]">
              <span>LOCAL SOLAR TIME</span>
              <span className="text-[#F5F5F5]">{formatTime24(hour24, minute)}</span>
            </div>
            <input
              type="range"
              min={360}
              max={1080}
              step={15}
              value={hour24 * 60 + minute}
              onChange={(e) => {
                const total = Number(e.target.value);
                setHour24(Math.floor(total / 60));
                setMinute(total % 60);
              }}
              className="w-full accent-[#FF5500]"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-[10px] text-[#888888]">
              <span>SUN AZIMUTH ON DIAL</span>
              <span className="text-[#FF5500]">{sunScreenDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={355}
              step={5}
              value={sunScreenDeg}
              onChange={(e) => setSunScreenDeg(Number(e.target.value))}
              className="w-full accent-[#FF5500]"
            />
          </label>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playFeedback('spin');
                setDialRotation((d) => normalizeDeg(d - 15));
              }}
              className="hw-keycap-secondary flex-1 py-1.5 text-[10px]"
            >
              ROTATE -15° [←]
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playFeedback('spin');
                setDialRotation((d) => normalizeDeg(d + 15));
              }}
              className="hw-keycap-secondary flex-1 py-1.5 text-[10px]"
            >
              ROTATE +15° [→]
            </button>
          </div>
        </div>

        <div className="mt-3 border-t border-[#262626] pt-2.5 text-[11px] space-y-1">
          <div className="flex justify-between">
            <span className="text-[#888888]">NORTH ON WATCH:</span>
            <span className="text-[#F5F5F5]">{Math.round(northOnWatch)}°</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888888]">ALIGNED TRUE NORTH:</span>
            <span className="text-[#FF5500] font-bold">
              {Math.round(trueNorthDeg)}° ({degToCardinal(trueNorthDeg)})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SunCompassDrill({ isPaused, onRecordResult }: SkillDrillProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [dialRotation, setDialRotation] = useState(0);
  const [northGuessDeg, setNorthGuessDeg] = useState(0);
  const [bearingInput, setBearingInput] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const startRef = useRef(performance.now());

  const scenario: SunScenario = SUN_SCENARIOS[scenarioIdx % SUN_SCENARIOS.length];

  const advanceScenario = useCallback(() => {
    setScenarioIdx((i) => (i + 1) % SUN_SCENARIOS.length);
    setDialRotation(Math.floor(Math.random() * 12) * 30);
    setNorthGuessDeg(0);
    setBearingInput('');
    startRef.current = performance.now();
  }, []);

  const expectedTrueNorth = getTrueNorthScreenDeg(
    scenario.hour24,
    scenario.minute,
    scenario.hemisphere,
    scenario.sunScreenDeg
  );

  const expectedBearing =
    scenario.questionType === 'bearing' && scenario.landmarkScreenDeg !== undefined
      ? getCompassBearing(scenario.landmarkScreenDeg, expectedTrueNorth)
      : expectedTrueNorth;

  const submitAnswer = useCallback(() => {
    if (isPaused) return;
    void audioEngine.unlockAudio();
    const elapsed = Math.round(performance.now() - startRef.current);

    if (scenario.questionType === 'north') {
      const diff = shortestAngularDiff(northGuessDeg, expectedTrueNorth);
      const correct = diff <= 15;
      onRecordResult({
        itemId: scenario.itemId,
        prompt: `${formatTime24(scenario.hour24, scenario.minute)} (${scenario.hemisphere}) SUN@${scenario.sunScreenDeg}° -> TRUE N`,
        expected: `${Math.round(expectedTrueNorth)}°`,
        actual: `${Math.round(northGuessDeg)}°`,
        correct,
        responseTimeMs: elapsed,
      });
      setFeedback({
        correct,
        message: correct
          ? `[HIT] TRUE NORTH AT ${Math.round(expectedTrueNorth)}° (ERR ${Math.round(diff)}°)`
          : `[MISS] TRUE NORTH WAS ${Math.round(expectedTrueNorth)}° (YOU SET ${Math.round(northGuessDeg)}°)`,
      });
    } else {
      const parsed = Number(bearingInput);
      const valid = bearingInput.trim() !== '' && !Number.isNaN(parsed);
      const diff = valid ? shortestAngularDiff(parsed, expectedBearing) : 180;
      const correct = valid && diff <= 15;
      onRecordResult({
        itemId: scenario.itemId,
        prompt: `${scenario.landmarkName} BEARING @ ${formatTime24(scenario.hour24, scenario.minute)} (${scenario.hemisphere})`,
        expected: `${Math.round(expectedBearing)}°`,
        actual: valid ? `${Math.round(normalizeDeg(parsed))}°` : 'NONE',
        correct,
        responseTimeMs: elapsed,
      });
      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${scenario.landmarkName} BEARING ${Math.round(expectedBearing)}° (${degToCardinal(expectedBearing)})`
          : `[MISS] TRUE BEARING WAS ${Math.round(expectedBearing)}° (${degToCardinal(expectedBearing)})`,
      });
    }
    advanceScenario();
  }, [
    advanceScenario,
    bearingInput,
    expectedBearing,
    expectedTrueNorth,
    isPaused,
    northGuessDeg,
    onRecordResult,
    scenario,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const step = e.shiftKey ? 15 : 5;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        if (scenario.questionType === 'north') {
          setNorthGuessDeg((d) => normalizeDeg(d - step));
        } else {
          setDialRotation((d) => normalizeDeg(d - step));
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        if (scenario.questionType === 'north') {
          setNorthGuessDeg((d) => normalizeDeg(d + step));
        } else {
          setDialRotation((d) => normalizeDeg(d + step));
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, scenario.questionType, submitAnswer]);

  return (
    <div className="space-y-3 font-mono">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 p-3 text-xs tabular-nums">
        <div>
          <span className="text-[#888888]">TIME: </span>
          <strong className="text-[#F5F5F5]">
            {formatTime24(scenario.hour24, scenario.minute)}
          </strong>
          <span className="mx-2 text-[#262626]">|</span>
          <span className="text-[#888888]">HEMISPHERE: </span>
          <strong className="text-[#FF5500]">
            {scenario.hemisphere === 'N' ? 'NORTH' : 'SOUTH'}
          </strong>
        </div>
        <div className="text-[#FF5500] font-bold">
          {scenario.questionType === 'north'
            ? 'DRAG OUTER RING [N?] TO TRUE NORTH (±15°)'
            : `ENTER ${scenario.landmarkName} COMPASS BEARING (0–360°)`}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 items-center">
        <WatchSunDialSvg
          hour24={scenario.hour24}
          minute={scenario.minute}
          hemisphere={scenario.hemisphere}
          sunScreenDeg={scenario.sunScreenDeg}
          dialRotation={dialRotation}
          onDialRotationChange={setDialRotation}
          northGuessDeg={scenario.questionType === 'north' ? northGuessDeg : undefined}
          onNorthGuessChange={
            scenario.questionType === 'north' ? setNorthGuessDeg : undefined
          }
          showGuide={false}
          landmarkScreenDeg={scenario.landmarkScreenDeg}
          landmarkName={scenario.landmarkName}
          disabled={isPaused}
        />

        <div className="space-y-3">
          {scenario.questionType === 'north' ? (
            <div className="hw-well p-3 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#888888]">SELECTED NORTH:</span>
                <span className="text-[#FF5500] font-bold">
                  {northGuessDeg}° ({degToCardinal(northGuessDeg)})
                </span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playFeedback('spin');
                    setNorthGuessDeg((d) => normalizeDeg(d - 15));
                  }}
                  className="hw-keycap-secondary flex-1 py-2 text-[10px]"
                >
                  N? -15° [←]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playFeedback('spin');
                    setNorthGuessDeg((d) => normalizeDeg(d + 15));
                  }}
                  className="hw-keycap-secondary flex-1 py-2 text-[10px]"
                >
                  N? +15° [→]
                </button>
              </div>
            </div>
          ) : (
            <div className="hw-well p-3 space-y-2 text-xs tabular-nums">
              <div className="text-[10px] text-[#888888]">
                ALIGN WATCH TO SUN, THEN READ {scenario.landmarkName} BEARING FROM TRUE NORTH:
              </div>
              <input
                type="number"
                min={0}
                max={360}
                value={bearingInput}
                onChange={(e) => setBearingInput(e.target.value)}
                placeholder="0 - 360"
                className="w-full border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-sm text-[#F5F5F5] outline-none focus:border-[#FF5500] rounded-[2px]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={submitAnswer}
            className="hw-keycap-primary w-full py-3 text-xs"
          >
            LOCK BEARING [ENTER]
          </button>
        </div>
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
