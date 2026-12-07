import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  clampGridPoint,
  compactSixDigit,
  formatSixDigit,
  GRID_DRILL_BY_ID,
  GRID_DRILL_CASES,
  GRID_MIN_E,
  GRID_MIN_N,
  GRID_SPAN,
  gridBearingDeg,
  gridDistanceMeters,
  gridParts,
  groundMetersToMapCm,
  mapCmToGroundMeters,
  parseSixDigit,
  type GridDrillCase,
  type GridPoint,
  type MapScale,
} from './gridCoordsData';

const PLOT_X = 40;
const PLOT_Y = 20;
const PLOT_SIZE = 240;
const CELL_PX = PLOT_SIZE / GRID_SPAN; // 80px per 1km square
const TENTH_PX = CELL_PX / 10; // 8px per 100m tenth

function pointToSvg(pt: GridPoint) {
  const c = clampGridPoint(pt);
  return {
    x: PLOT_X + (c.e - GRID_MIN_E * 10) * TENTH_PX,
    y: PLOT_Y + PLOT_SIZE - (c.n - GRID_MIN_N * 10) * TENTH_PX,
  };
}

function TopoGridSvg({
  primaryPoint,
  secondaryPoint,
  onPrimaryChange,
  onWaypointChange,
  onSelectActiveWaypoint,
  activeWaypoint = 'A',
  scale,
  showRoamerGuide = true,
  hideRoamerNumbers = false,
  hideCursorText = false,
  showGridSpanLine = false,
  disabled = false,
}: {
  primaryPoint: GridPoint;
  secondaryPoint?: GridPoint;
  onPrimaryChange?: (pt: GridPoint) => void;
  onWaypointChange?: (wp: 'A' | 'B', pt: GridPoint) => void;
  onSelectActiveWaypoint?: (wp: 'A' | 'B') => void;
  activeWaypoint?: 'A' | 'B';
  scale: MapScale;
  showRoamerGuide?: boolean;
  hideRoamerNumbers?: boolean;
  hideCursorText?: boolean;
  showGridSpanLine?: boolean;
  disabled?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const dragWpRef = useRef<'A' | 'B'>(activeWaypoint);
  const lastKeyRef = useRef('');
  const canDrag = Boolean(onPrimaryChange || onWaypointChange);

  const pointerToGrid = (clientX: number, clientY: number): GridPoint => {
    const svg = svgRef.current;
    if (!svg) return primaryPoint;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * 300;
    const sy = ((clientY - rect.top) / rect.height) * 300;
    const e = GRID_MIN_E * 10 + Math.round((sx - PLOT_X) / TENTH_PX);
    const n =
      GRID_MIN_N * 10 + Math.round((PLOT_Y + PLOT_SIZE - sy) / TENTH_PX);
    return clampGridPoint({ e, n });
  };

  const emitChange = (wp: 'A' | 'B', pt: GridPoint, playSound: boolean) => {
    if (!canDrag) return;
    const key = `${wp}-${pt.e}-${pt.n}`;
    if (key !== lastKeyRef.current) {
      lastKeyRef.current = key;
      if (playSound) audioEngine.playFeedback('spin');
      if (onWaypointChange) {
        onWaypointChange(wp, pt);
      } else if (onPrimaryChange) {
        onPrimaryChange(pt);
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled || !canDrag) return;
    void audioEngine.unlockAudio();
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    const pt = pointerToGrid(e.clientX, e.clientY);

    let targetWp: 'A' | 'B' = activeWaypoint;
    if (secondaryPoint && onSelectActiveWaypoint) {
      const distA = Math.hypot(pt.e - primaryPoint.e, pt.n - primaryPoint.n);
      const distB = Math.hypot(
        pt.e - secondaryPoint.e,
        pt.n - secondaryPoint.n
      );
      if (distB < 2.2 && distB < distA) {
        targetWp = 'B';
      } else if (distA < 2.2 && distA < distB) {
        targetWp = 'A';
      }
      if (targetWp !== activeWaypoint) {
        onSelectActiveWaypoint(targetWp);
      }
    }
    dragWpRef.current = targetWp;
    emitChange(targetWp, pt, true);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled || !draggingRef.current || !canDrag) return;
    emitChange(dragWpRef.current, pointerToGrid(e.clientX, e.clientY), true);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingRef.current) {
      draggingRef.current = false;
      svgRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  const pPos = pointToSvg(primaryPoint);
  const sPos = secondaryPoint ? pointToSvg(secondaryPoint) : null;
  const roamerPoint =
    secondaryPoint && activeWaypoint === 'B' ? secondaryPoint : primaryPoint;
  const rPos = pointToSvg(roamerPoint);
  const parts = gridParts(roamerPoint);
  const squareLeftX = PLOT_X + (parts.eLine - GRID_MIN_E) * CELL_PX;
  const squareBottomY =
    PLOT_Y + PLOT_SIZE - (parts.nLine - GRID_MIN_N) * CELL_PX;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 300 300"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`mx-auto w-full max-w-[300px] border border-[#262626] bg-[#0B0B0B] rounded-[2px] ${
        canDrag && !disabled ? 'cursor-crosshair touch-none select-none' : ''
      }`}
      role="img"
      aria-label="Topographic 6-digit coordinate grid"
    >
      {/* Map Background */}
      <rect
        x={PLOT_X}
        y={PLOT_Y}
        width={PLOT_SIZE}
        height={PLOT_SIZE}
        fill="#111111"
        stroke="#333333"
        strokeWidth={1}
      />

      {/* Topographic Elevation Contours (Vector Hardware Lines) */}
      <g fill="none" stroke="#1F1F1F" strokeWidth={1}>
        <ellipse cx={142} cy={132} rx={72} ry={52} />
        <ellipse cx={142} cy={132} rx={48} ry={34} />
        <ellipse cx={142} cy={132} rx={24} ry={16} />
        <path d="M 60 220 Q 120 198, 178 212 T 264 176" />
        <path d="M 54 64 Q 112 44, 174 56 T 258 84" />
        <path
          d="M 52 246 L 122 184 L 188 138 L 266 54"
          stroke="#262626"
          strokeDasharray="3 3"
        />
      </g>

      {/* Halfway 0.5km Sub-Grid Crosshairs */}
      {Array.from({ length: GRID_SPAN }, (_, i) => {
        const cx = PLOT_X + i * CELL_PX + CELL_PX / 2;
        const cy = PLOT_Y + i * CELL_PX + CELL_PX / 2;
        return (
          <g key={`mid-${i}`} stroke="#1C1C1C" strokeWidth={1} strokeDasharray="2 3">
            <line x1={cx} y1={PLOT_Y} x2={cx} y2={PLOT_Y + PLOT_SIZE} />
            <line x1={PLOT_X} y1={cy} x2={PLOT_X + PLOT_SIZE} y2={cy} />
          </g>
        );
      })}

      {/* Outer Axis Tenth Ticks */}
      {Array.from({ length: GRID_SPAN * 10 + 1 }, (_, t) => {
        const isMajor = t % 10 === 0;
        const isHalf = t % 5 === 0 && !isMajor;
        const x = PLOT_X + t * TENTH_PX;
        const y = PLOT_Y + PLOT_SIZE - t * TENTH_PX;
        const len = isMajor ? 6 : isHalf ? 5 : 3;
        return (
          <g key={`tick-${t}`}>
            <line
              x1={x}
              y1={PLOT_Y + PLOT_SIZE}
              x2={x}
              y2={PLOT_Y + PLOT_SIZE + len}
              stroke={isMajor ? '#FF5500' : isHalf ? '#666666' : '#333333'}
              strokeWidth={1}
            />
            <line
              x1={PLOT_X - len}
              y1={y}
              x2={PLOT_X}
              y2={y}
              stroke={isMajor ? '#FF5500' : isHalf ? '#666666' : '#333333'}
              strokeWidth={1}
            />
          </g>
        );
      })}

      {/* Major 1km Grid Lines + Labels */}
      {Array.from({ length: GRID_SPAN + 1 }, (_, i) => {
        const x = PLOT_X + i * CELL_PX;
        const y = PLOT_Y + PLOT_SIZE - i * CELL_PX;
        return (
          <g key={`grid-${i}`}>
            <line
              x1={x}
              y1={PLOT_Y}
              x2={x}
              y2={PLOT_Y + PLOT_SIZE}
              stroke="#2C2C2C"
              strokeWidth={1}
            />
            <line
              x1={PLOT_X}
              y1={y}
              x2={PLOT_X + PLOT_SIZE}
              y2={y}
              stroke="#2C2C2C"
              strokeWidth={1}
            />
            <text
              x={x}
              y={276}
              textAnchor="middle"
              fill="#F5F5F5"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {GRID_MIN_E + i}
            </text>
            <text
              x={22}
              y={y + 3}
              textAnchor="middle"
              fill="#F5F5F5"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {GRID_MIN_N + i}
            </text>
          </g>
        );
      })}

      {/* Axis Legend Labels */}
      <text x={PLOT_X + PLOT_SIZE / 2} y={13} textAnchor="middle" fill="#666666" fontSize="8" fontFamily="monospace">
        EASTING (READ RIGHT →)
      </text>
      <text
        x={10}
        y={PLOT_Y + PLOT_SIZE / 2}
        textAnchor="middle"
        fill="#666666"
        fontSize="8"
        fontFamily="monospace"
        transform={`rotate(-90 10 ${PLOT_Y + PLOT_SIZE / 2})`}
      >
        NORTHING (THEN UP ↑)
      </text>

      {/* Active 1km Square Roamer Ticks + Read Right Then Up Guide */}
      {showRoamerGuide && (
        <g>
          <rect
            x={squareLeftX}
            y={squareBottomY - CELL_PX}
            width={CELL_PX}
            height={CELL_PX}
            fill="none"
            stroke="#444444"
            strokeWidth={1}
          />
          {/* 10-division roamer ticks inside active square */}
          {Array.from({ length: 10 }, (_, k) => (
            <g key={`roam-${k}`}>
              <line
                x1={squareLeftX + k * TENTH_PX}
                y1={squareBottomY - 3}
                x2={squareLeftX + k * TENTH_PX}
                y2={squareBottomY + 3}
                stroke={k === parts.eTenth ? '#FF5500' : '#666666'}
                strokeWidth={k === parts.eTenth ? 1.5 : 1}
              />
              <line
                x1={squareLeftX - 3}
                y1={squareBottomY - k * TENTH_PX}
                x2={squareLeftX + 3}
                y2={squareBottomY - k * TENTH_PX}
                stroke={k === parts.nTenth ? '#FF5500' : '#666666'}
                strokeWidth={k === parts.nTenth ? 1.5 : 1}
              />
            </g>
          ))}
          {/* Right then Up vector lines */}
          <line
            x1={squareLeftX}
            y1={squareBottomY}
            x2={rPos.x}
            y2={squareBottomY}
            stroke="#FF5500"
            strokeWidth={1.5}
          />
          <line
            x1={rPos.x}
            y1={squareBottomY}
            x2={rPos.x}
            y2={rPos.y}
            stroke="#FF5500"
            strokeWidth={1.5}
            strokeDasharray="3 2"
          />
          {!hideRoamerNumbers && (
            <>
              <text
                x={(squareLeftX + rPos.x) / 2}
                y={squareBottomY - 4}
                textAnchor="middle"
                fill="#FF5500"
                fontSize="8"
                fontWeight="bold"
                fontFamily="monospace"
              >
                +{parts.eTenth}
              </text>
              <text
                x={rPos.x + 10}
                y={(squareBottomY + rPos.y) / 2 + 3}
                fill="#FF5500"
                fontSize="8"
                fontWeight="bold"
                fontFamily="monospace"
              >
                +{parts.nTenth}
              </text>
            </>
          )}
        </g>
      )}

      {/* Route / Span Vector Line between A & B */}
      {sPos && (showGridSpanLine || secondaryPoint) && (
        <line
          x1={pPos.x}
          y1={pPos.y}
          x2={sPos.x}
          y2={sPos.y}
          stroke="#FF5500"
          strokeWidth={1.5}
          strokeDasharray="4 2"
        />
      )}

      {/* Secondary Marker (WP-B) */}
      {sPos && (
        <g>
          <rect
            x={sPos.x - 6}
            y={sPos.y - 6}
            width={12}
            height={12}
            fill={activeWaypoint === 'B' ? '#FF5500' : '#141414'}
            stroke="#F5F5F5"
            strokeWidth={1.5}
          />
          <text
            x={sPos.x}
            y={sPos.y + 3}
            textAnchor="middle"
            fill={activeWaypoint === 'B' ? '#000000' : '#F5F5F5'}
            fontSize="8"
            fontWeight="bold"
            fontFamily="monospace"
          >
            B
          </text>
        </g>
      )}

      {/* Primary Crosshair Marker */}
      <g>
        <line
          x1={pPos.x - 10}
          y1={pPos.y}
          x2={pPos.x + 10}
          y2={pPos.y}
          stroke="#FF5500"
          strokeWidth={1.5}
        />
        <line
          x1={pPos.x}
          y1={pPos.y - 10}
          x2={pPos.x}
          y2={pPos.y + 10}
          stroke="#FF5500"
          strokeWidth={1.5}
        />
        <rect
          x={pPos.x - 5}
          y={pPos.y - 5}
          width={10}
          height={10}
          fill={secondaryPoint && activeWaypoint === 'A' ? '#FF5500' : '#0B0B0B'}
          stroke="#FF5500"
          strokeWidth={1.5}
        />
        {secondaryPoint && (
          <text
            x={pPos.x}
            y={pPos.y + 3}
            textAnchor="middle"
            fill={activeWaypoint === 'A' ? '#000000' : '#FF5500'}
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace"
          >
            A
          </text>
        )}
      </g>

      {/* Bottom Telemetry Bar */}
      <text x={14} y={293} fill="#888888" fontSize="8" fontFamily="monospace">
        SCALE 1:{scale.toLocaleString()} (1SQ=1KM)
      </text>
      <text
        x={286}
        y={293}
        textAnchor="end"
        fill="#FF5500"
        fontSize="8"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {hideCursorText ? 'READ RIGHT -> UP' : `GRID ${formatSixDigit(roamerPoint)}`}
      </text>
    </svg>
  );
}

function ScaleRulerSvg({
  cm,
  scale,
  onChangeCm,
  hideGroundReadout = false,
}: {
  cm: number;
  scale: MapScale;
  onChangeCm?: (nextCm: number) => void;
  hideGroundReadout?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const lastCmRef = useRef(cm);

  const maxCm = 10;
  const startX = 20;
  const spanW = 280; // 28px per cm

  const pointerToCm = (clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return cm;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * 320;
    const raw = (sx - startX) / (spanW / maxCm);
    const snapped = Math.round(raw * 2) / 2;
    return Math.max(0.5, Math.min(maxCm, snapped));
  };

  const emitCm = (next: number) => {
    if (!onChangeCm) return;
    if (next !== lastCmRef.current) {
      lastCmRef.current = next;
      audioEngine.playFeedback('spin');
      onChangeCm(next);
    }
  };

  const meters = mapCmToGroundMeters(cm, scale);
  const kmText = (meters / 1000).toFixed(2);
  const barW = (cm / maxCm) * spanW;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 108"
      onPointerDown={(e) => {
        if (!onChangeCm) return;
        void audioEngine.unlockAudio();
        svgRef.current?.setPointerCapture(e.pointerId);
        draggingRef.current = true;
        emitCm(pointerToCm(e.clientX));
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current || !onChangeCm) return;
        emitCm(pointerToCm(e.clientX));
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          draggingRef.current = false;
          svgRef.current?.releasePointerCapture(e.pointerId);
        }
      }}
      className={`w-full border border-[#262626] bg-[#0B0B0B] rounded-[2px] ${
        onChangeCm ? 'cursor-ew-resize touch-none select-none' : ''
      }`}
      role="img"
      aria-label={`Map scale ruler 1:${scale}`}
    >
      <rect x={8} y={8} width={304} height={92} fill="#141414" stroke="#262626" strokeWidth={1} />
      <text x={18} y={24} fill="#888888" fontSize="8" fontFamily="monospace">
        MAP SCALE RULER // 1:{scale.toLocaleString()}
      </text>
      <text x={302} y={24} textAnchor="end" fill="#FF5500" fontSize="8" fontWeight="bold" fontFamily="monospace">
        {scale === 25000 ? '1cm = 250m (4cm = 1km)' : '1cm = 500m (2cm = 1km)'}
      </text>

      {/* Ruler baseline & ticks */}
      <line x1={startX} y1={54} x2={startX + spanW} y2={54} stroke="#444444" strokeWidth={1} />
      {Array.from({ length: maxCm * 2 + 1 }, (_, idx) => {
        const val = idx * 0.5;
        const x = startX + (val / maxCm) * spanW;
        const isWhole = idx % 2 === 0;
        return (
          <g key={idx}>
            <line
              x1={x}
              y1={isWhole ? 40 : 46}
              x2={x}
              y2={54}
              stroke={isWhole ? '#F5F5F5' : '#666666'}
              strokeWidth={1}
            />
            {isWhole && (
              <text
                x={x}
                y={37}
                textAnchor="middle"
                fill="#888888"
                fontSize="7"
                fontFamily="monospace"
              >
                {val}
              </text>
            )}
          </g>
        );
      })}

      {/* Caliper Span Bar */}
      <rect x={startX} y={58} width={spanW} height={14} fill="#0B0B0B" stroke="#262626" strokeWidth={1} />
      <rect x={startX} y={59} width={Math.max(4, barW)} height={12} fill="#FF5500" />
      <rect
        x={startX + barW - 3}
        y={55}
        width={6}
        height={20}
        fill="#F5F5F5"
        stroke="#0B0B0B"
        strokeWidth={1}
      />

      <text x={18} y={90} fill="#F5F5F5" fontSize="9" fontWeight="bold" fontFamily="monospace">
        MAP SPAN: {cm.toFixed(1)} cm
      </text>
      <text
        x={302}
        y={90}
        textAnchor="end"
        fill="#FF5500"
        fontSize="9"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {hideGroundReadout ? 'GROUND: ??? m' : `GROUND: ${meters} m (${kmText} km)`}
      </text>
    </svg>
  );
}

export function GridCoordsBriefing({ onStartDrill }: SkillBriefingProps) {
  const [point, setPoint] = useState<GridPoint>({ e: 437, n: 194 });
  const [scale, setScale] = useState<MapScale>(25000);
  const [rulerCm, setRulerCm] = useState(4);
  const [showRoamer, setShowRoamer] = useState(true);

  const parts = gridParts(point);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 5 : 1;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        setPoint((p) => clampGridPoint({ e: p.e - step, n: p.n }));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        setPoint((p) => clampGridPoint({ e: p.e + step, n: p.n }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        setPoint((p) => clampGridPoint({ e: p.e, n: p.n + step }));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        audioEngine.playFeedback('spin');
        setPoint((p) => clampGridPoint({ e: p.e, n: p.n - step }));
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        audioEngine.playClick();
        setScale((s) => (s === 25000 ? 50000 : 25000));
      } else if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        audioEngine.playClick();
        setShowRoamer((r) => !r);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {([25000, 50000] as const).map((sc) => (
            <button
              key={sc}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setScale(sc);
              }}
              className={
                scale === sc
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              1:{sc.toLocaleString()}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setShowRoamer((r) => !r);
            }}
            className={
              showRoamer
                ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
            }
          >
            ROAMER: {showRoamer ? 'ON' : 'OFF'}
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
        <TopoGridSvg
          primaryPoint={point}
          onPrimaryChange={setPoint}
          scale={scale}
          showRoamerGuide={showRoamer}
        />

        <div className="flex flex-col justify-between gap-2.5 font-mono text-xs tabular-nums">
          <div className="hw-well space-y-2 p-3">
            <div className="flex items-center justify-between text-[10px] text-[#888888]">
              <span>6-DIGIT GRID (&quot;READ RIGHT, THEN UP&quot;)</span>
              <span className="text-[#FF5500]">100m PRECISION</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="border border-[#262626] bg-[#141414] p-2 rounded-[2px]">
                <div className="text-[10px] text-[#888888]">1. EASTING →</div>
                <div className="text-2xl font-bold text-[#FF5500]">
                  {String(point.e).padStart(3, '0')}
                </div>
                <div className="text-[10px] text-[#888888]">
                  LINE {parts.eLine} + {parts.eTenth}/10 RIGHT
                </div>
              </div>
              <div className="border border-[#262626] bg-[#141414] p-2 rounded-[2px]">
                <div className="text-[10px] text-[#888888]">2. NORTHING ↑</div>
                <div className="text-2xl font-bold text-[#F5F5F5]">
                  {String(point.n).padStart(3, '0')}
                </div>
                <div className="text-[10px] text-[#888888]">
                  LINE {parts.nLine} + {parts.nTenth}/10 UP
                </div>
              </div>
            </div>
          </div>

          <ScaleRulerSvg
            cm={rulerCm}
            scale={scale}
            onChangeCm={setRulerCm}
          />

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playFeedback('spin');
                setRulerCm((c) => Math.max(0.5, c - 0.5));
              }}
              className="hw-keycap-secondary flex-1 py-1.5 text-[10px]"
            >
              RULER -0.5cm
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playFeedback('spin');
                setRulerCm((c) => Math.min(10, c + 0.5));
              }}
              className="hw-keycap-secondary flex-1 py-1.5 text-[10px]"
            >
              RULER +0.5cm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GridCoordsSandbox(_props: SkillBriefingProps) {
  const [wpA, setWpA] = useState<GridPoint>({ e: 424, n: 186 });
  const [wpB, setWpB] = useState<GridPoint>({ e: 444, n: 201 });
  const [activeWp, setActiveWp] = useState<'A' | 'B'>('A');
  const [scale, setScale] = useState<MapScale>(25000);

  const groundMeters = gridDistanceMeters(wpA, wpB);
  const mapSpanCm = groundMetersToMapCm(groundMeters, scale);
  const bearing = gridBearingDeg(wpA, wpB);

  const handleWaypointChange = useCallback(
    (wp: 'A' | 'B', pt: GridPoint) => {
      if (wp === 'A') {
        setWpA(pt);
      } else {
        setWpB(pt);
      }
    },
    []
  );

  const handlePrimaryChange = useCallback(
    (pt: GridPoint) => {
      handleWaypointChange(activeWp, pt);
    },
    [activeWp, handleWaypointChange]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 5 : 1;
      const move = (de: number, dn: number) => {
        audioEngine.playFeedback('spin');
        if (activeWp === 'A') {
          setWpA((p) => clampGridPoint({ e: p.e + de, n: p.n + dn }));
        } else {
          setWpB((p) => clampGridPoint({ e: p.e + de, n: p.n + dn }));
        }
      };

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        move(-step, 0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        move(step, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        move(0, step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        move(0, -step);
      } else if (e.key.toLowerCase() === 'w') {
        e.preventDefault();
        audioEngine.playClick();
        setActiveWp((w) => (w === 'A' ? 'B' : 'A'));
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        audioEngine.playClick();
        setScale((s) => (s === 25000 ? 50000 : 25000));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWp]);

  const activePoint = activeWp === 'A' ? wpA : wpB;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <TopoGridSvg
        primaryPoint={wpA}
        secondaryPoint={wpB}
        activeWaypoint={activeWp}
        onSelectActiveWaypoint={setActiveWp}
        onWaypointChange={handleWaypointChange}
        scale={scale}
        showRoamerGuide
        showGridSpanLine
      />

      <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs tabular-nums">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-[#888888]">ACTIVE PIN (KEY W)</span>
            <div className="flex gap-1.5">
              {(['A', 'B'] as const).map((wp) => (
                <button
                  key={wp}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setActiveWp(wp);
                  }}
                  className={
                    activeWp === wp
                      ? 'hw-keycap-primary px-3 py-1 text-[10px]'
                      : 'hw-keycap-secondary px-3 py-1 text-[10px]'
                  }
                >
                  WP-{wp}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-[#888888]">MAP SCALE (KEY S)</span>
            <div className="flex gap-1.5">
              {([25000, 50000] as const).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setScale(sc);
                  }}
                  className={
                    scale === sc
                      ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                  }
                >
                  1:{sc.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="border border-[#262626] bg-[#141414] p-2 rounded-[2px]">
              <div className="text-[10px] text-[#888888]">WAYPOINT A</div>
              <div className="text-base font-bold text-[#FF5500]">
                {formatSixDigit(wpA)}
              </div>
            </div>
            <div className="border border-[#262626] bg-[#141414] p-2 rounded-[2px]">
              <div className="text-[10px] text-[#888888]">WAYPOINT B</div>
              <div className="text-base font-bold text-[#F5F5F5]">
                {formatSixDigit(wpB)}
              </div>
            </div>
          </div>

          {/* Mobile / Arrow Nudge Pad for Active Pin */}
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => handlePrimaryChange(clampGridPoint({ e: activePoint.e - 1, n: activePoint.n }))}
              className="hw-keycap-secondary py-2 text-[10px]"
            >
              E -1 [←]
            </button>
            <button
              type="button"
              onClick={() => handlePrimaryChange(clampGridPoint({ e: activePoint.e + 1, n: activePoint.n }))}
              className="hw-keycap-secondary py-2 text-[10px]"
            >
              E +1 [→]
            </button>
            <button
              type="button"
              onClick={() => handlePrimaryChange(clampGridPoint({ e: activePoint.e, n: activePoint.n + 1 }))}
              className="hw-keycap-secondary py-2 text-[10px]"
            >
              N +1 [↑]
            </button>
            <button
              type="button"
              onClick={() => handlePrimaryChange(clampGridPoint({ e: activePoint.e, n: activePoint.n - 1 }))}
              className="hw-keycap-secondary py-2 text-[10px]"
            >
              N -1 [↓]
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-1 border-t border-[#262626] pt-2.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-[#888888]">GROUND DISTANCE (A→B):</span>
            <span className="font-bold text-[#FF5500]">
              {groundMeters} m ({(groundMeters / 1000).toFixed(2)} km)
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888888]">PAPER RULER @ 1:{scale.toLocaleString()}:</span>
            <span className="text-[#F5F5F5]">{mapSpanCm.toFixed(1)} cm</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888888]">GRID AZIMUTH (A→B):</span>
            <span className="text-[#F5F5F5]">{bearing}°</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TactileGridNumpad({
  onDigit,
  onClear,
  onEnter,
  enterLabel = 'ENT',
}: {
  onDigit: (d: string) => void;
  onClear: () => void;
  onEnter: () => void;
  enterLabel?: string;
}) {
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
  return (
    <div className="mx-auto grid w-full max-w-[260px] grid-cols-3 gap-1.5">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onDigit(k)}
          className="hw-keycap-secondary py-2 text-sm font-bold"
        >
          {k}
        </button>
      ))}
      <button
        type="button"
        onClick={() => {
          void audioEngine.unlockAudio();
          audioEngine.playClick({ frequency: 700 });
          onClear();
        }}
        className="hw-keycap-secondary py-2 text-xs text-[#888888]"
      >
        CLR
      </button>
      <button
        type="button"
        onClick={() => onDigit('0')}
        className="hw-keycap-secondary py-2 text-sm font-bold"
      >
        0
      </button>
      <button
        type="button"
        onClick={onEnter}
        className="hw-keycap-primary py-2 text-xs"
      >
        {enterLabel}
      </button>
    </div>
  );
}

export function GridCoordsDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [current, setCurrent] = useState<GridDrillCase>(() =>
    nextDueItem && GRID_DRILL_BY_ID[nextDueItem.itemId]
      ? GRID_DRILL_BY_ID[nextDueItem.itemId]
      : GRID_DRILL_CASES[0]
  );
  const [plotCursor, setPlotCursor] = useState<GridPoint>({ e: 420, n: 180 });
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const advanceCase = useCallback((excludeId?: string) => {
    const pool = GRID_DRILL_CASES.filter((c) => c.itemId !== excludeId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? GRID_DRILL_CASES[0];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = GRID_DRILL_BY_ID[nextDueRef.current.itemId];
      if (candidate && candidate.itemId !== excludeId) {
        next = candidate;
      }
    }
    setCurrent(next);
    setPlotCursor({ e: 420, n: 180 });
    setInput('');
    startRef.current = performance.now();
  }, []);

  const appendDigit = useCallback(
    (d: string) => {
      if (isPaused || current.kind === 'plot') return;
      void audioEngine.unlockAudio();
      audioEngine.playClick({ frequency: 980 });
      const maxLen = current.kind === 'read' ? 6 : 5;
      setInput((prev) => (prev.length >= maxLen ? prev : prev + d));
    },
    [current.kind, isPaused]
  );

  const submitAnswer = useCallback(() => {
    if (isPaused) return;
    void audioEngine.unlockAudio();
    const elapsed = Math.round(performance.now() - startRef.current);

    if (current.kind === 'plot' && current.target) {
      const de = Math.abs(plotCursor.e - current.target.e);
      const dn = Math.abs(plotCursor.n - current.target.n);
      const correct = de <= 1 && dn <= 1;
      const errMeters = gridDistanceMeters(plotCursor, current.target);

      onRecordResult({
        itemId: current.itemId,
        prompt: current.prompt,
        expected: formatSixDigit(current.target),
        actual: formatSixDigit(plotCursor),
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] PLOTTED ${formatSixDigit(plotCursor)} (${errMeters === 0 ? 'EXACT' : `ERR ${errMeters}m`})`
          : `[MISS] TARGET WAS ${formatSixDigit(current.target)} (YOU SET ${formatSixDigit(plotCursor)})`,
      });
      advanceCase(current.itemId);
    } else if (current.kind === 'read' && current.target) {
      const parsed = parseSixDigit(input);
      if (!parsed) return;
      const expectedStr = compactSixDigit(current.target);
      const actualStr = compactSixDigit(parsed);
      const correct = actualStr === expectedStr;

      onRecordResult({
        itemId: current.itemId,
        prompt: `READ ${formatSixDigit(current.target)}`,
        expected: formatSixDigit(current.target),
        actual: formatSixDigit(parsed),
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] BEACON LOCKED AT ${formatSixDigit(current.target)}`
          : `[MISS] BEACON WAS ${formatSixDigit(current.target)} (${current.hint})`,
      });
      advanceCase(current.itemId);
    } else if (current.kind === 'distance' && current.metersAnswer !== undefined) {
      if (!input) return;
      const actualMeters = Number(input);
      if (Number.isNaN(actualMeters)) return;
      const correct = actualMeters === current.metersAnswer;

      onRecordResult({
        itemId: current.itemId,
        prompt: current.prompt,
        expected: `${current.metersAnswer} m`,
        actual: `${actualMeters} m`,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${current.hint}`
          : `[MISS] ${current.hint}`,
      });
      advanceCase(current.itemId);
    }
  }, [advanceCase, current, input, isPaused, onRecordResult, plotCursor]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (current.kind === 'plot') {
        const step = e.shiftKey ? 5 : 1;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          audioEngine.playFeedback('spin');
          setPlotCursor((p) => clampGridPoint({ e: p.e - step, n: p.n }));
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          audioEngine.playFeedback('spin');
          setPlotCursor((p) => clampGridPoint({ e: p.e + step, n: p.n }));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          audioEngine.playFeedback('spin');
          setPlotCursor((p) => clampGridPoint({ e: p.e, n: p.n + step }));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          audioEngine.playFeedback('spin');
          setPlotCursor((p) => clampGridPoint({ e: p.e, n: p.n - step }));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitAnswer();
        }
      } else {
        if (e.key >= '0' && e.key <= '9') {
          e.preventDefault();
          appendDigit(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          setInput((prev) => prev.slice(0, -1));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitAnswer();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, current.kind, isPaused, submitAnswer]);

  const formattedSixInput =
    input.length > 3 ? `${input.slice(0, 3)} ${input.slice(3)}` : input;

  return (
    <div className="space-y-3 font-mono">
      <div className="grid items-center gap-3 md:grid-cols-2">
        {current.kind === 'distance' && current.mapCm !== undefined && current.scale ? (
          <ScaleRulerSvg
            cm={current.mapCm}
            scale={current.scale}
            hideGroundReadout
          />
        ) : (
          <TopoGridSvg
            primaryPoint={
              current.kind === 'distance' && current.pointA
                ? current.pointA
                : current.kind === 'read' && current.target
                ? current.target
                : plotCursor
            }
            secondaryPoint={current.pointB}
            onPrimaryChange={current.kind === 'plot' ? setPlotCursor : undefined}
            scale={current.scale ?? 25000}
            showRoamerGuide={current.kind === 'read'}
            hideRoamerNumbers={current.kind === 'read'}
            hideCursorText={current.kind === 'plot' || current.kind === 'read'}
            showGridSpanLine={current.kind === 'distance'}
            disabled={isPaused || current.kind !== 'plot'}
          />
        )}

        <div className="space-y-3">
          <div className="hw-well p-3.5 text-center">
            <div className="text-[10px] uppercase tracking-widest text-[#888888]">
              {current.kind === 'plot' && 'TAP/DRAG CROSSHAIR (±100m)'}
              {current.kind === 'read' && 'ENTER 6-DIGIT GRID (RIGHT, THEN UP)'}
              {current.kind === 'distance' && 'COMPUTE REAL GROUND DISTANCE'}
            </div>

            {current.kind === 'plot' && (
              <div className="mt-1.5 text-2xl font-bold text-[#FF5500] tabular-nums">
                {current.prompt}
              </div>
            )}

            {current.kind === 'read' && (
              <div className="mt-1.5 text-2xl font-bold text-[#F5F5F5] tabular-nums">
                GRID:{' '}
                <span className="text-[#FF5500]">
                  {formattedSixInput || '___ ___'}
                </span>
              </div>
            )}

            {current.kind === 'distance' && (
              <div className="mt-1.5 text-lg font-bold text-[#F5F5F5] tabular-nums">
                {(() => {
                  const [before, after = ''] = current.prompt.split('___');
                  return (
                    <span>
                      {before}
                      <span className="text-[#FF5500]">{input || '___'}</span>
                      {after}
                    </span>
                  );
                })()}
              </div>
            )}
          </div>

          {current.kind === 'plot' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playFeedback('spin');
                    setPlotCursor((p) => clampGridPoint({ e: p.e - 1, n: p.n }));
                  }}
                  className="hw-keycap-secondary py-2.5 text-xs"
                >
                  ← E
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playFeedback('spin');
                    setPlotCursor((p) => clampGridPoint({ e: p.e + 1, n: p.n }));
                  }}
                  className="hw-keycap-secondary py-2.5 text-xs"
                >
                  E →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playFeedback('spin');
                    setPlotCursor((p) => clampGridPoint({ e: p.e, n: p.n + 1 }));
                  }}
                  className="hw-keycap-secondary py-2.5 text-xs"
                >
                  N ↑
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playFeedback('spin');
                    setPlotCursor((p) => clampGridPoint({ e: p.e, n: p.n - 1 }));
                  }}
                  className="hw-keycap-secondary py-2.5 text-xs"
                >
                  N ↓
                </button>
              </div>
              <button
                type="button"
                onClick={submitAnswer}
                className="hw-keycap-primary w-full py-3.5 text-xs"
              >
                LOCK COORDINATE [ENTER]
              </button>
            </div>
          ) : (
            <TactileGridNumpad
              onDigit={appendDigit}
              onClear={() => setInput('')}
              onEnter={submitAnswer}
            />
          )}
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
