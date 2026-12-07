import { useRef } from 'react';
import {
  clampOffset,
  format24h,
  formatOffsetLabel,
  UTC_ZONES,
} from './utcClockData';

interface DualRingClockSvgProps {
  hour: number;
  minute: number;
  interactive?: boolean;
  onSelectHour?: (hour: number) => void;
  size?: number;
  label?: string;
}

export function DualRingClockSvg({
  hour,
  minute,
  interactive = false,
  onSelectHour,
  size = 256,
  label,
}: DualRingClockSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const lastHourRef = useRef(hour);
  lastHourRef.current = hour;

  const cx = 140;
  const cy = 140;
  const outerRingR = 112;
  const innerRingR = 78;
  const isPm = hour >= 12;

  const hourAngleDeg = ((hour % 12) + minute / 60) * 30 - 90;
  const hourAngleRad = (hourAngleDeg * Math.PI) / 180;
  const hourHandLen = isPm ? 96 : 62;
  const hx = cx + hourHandLen * Math.cos(hourAngleRad);
  const hy = cy + hourHandLen * Math.sin(hourAngleRad);

  const minAngleDeg = minute * 6 - 90;
  const minAngleRad = (minAngleDeg * Math.PI) / 180;
  const mx = cx + 92 * Math.cos(minAngleRad);
  const my = cy + 92 * Math.sin(minAngleRad);

  const resolvePointerHour = (clientX: number, clientY: number) => {
    if (!svgRef.current || !onSelectHour) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 280 / rect.width;
    const scaleY = 280 / rect.height;
    const px = (clientX - rect.left) * scaleX - cx;
    const py = (clientY - rect.top) * scaleY - cy;
    const dist = Math.hypot(px, py);
    if (dist < 18) return;

    const rawDeg = (Math.atan2(py, px) * 180) / Math.PI + 90;
    const normDeg = ((rawDeg % 360) + 360) % 360;
    const sector = Math.round(normDeg / 30) % 12;
    const pickedHour = dist >= 95 ? sector + 12 : sector;
    if (pickedHour !== lastHourRef.current) {
      onSelectHour(pickedHour);
    }
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 280 280"
      width={size}
      height={size}
      className={`select-none ${interactive ? 'touch-none cursor-pointer' : ''}`}
      role="img"
      aria-label={label ?? `Dual-ring 24h clock set to ${format24h(hour, minute)}`}
      onPointerDown={(e) => {
        if (!interactive || !onSelectHour) return;
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        resolvePointerHour(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!interactive || !draggingRef.current) return;
        resolvePointerHour(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (!interactive) return;
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
    >
      {/* Outer Bezel */}
      <circle
        cx={cx}
        cy={cy}
        r={132}
        fill="#0B0B0B"
        stroke={isPm ? '#FF5500' : '#262626'}
        strokeWidth="1.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r={95}
        fill="#141414"
        stroke={!isPm ? '#FF5500' : '#262626'}
        strokeWidth="1.25"
      />
      <circle cx={cx} cy={cy} r={54} fill="#0B0B0B" stroke="#262626" strokeWidth="1" />

      {/* 60 Minute Tick Marks */}
      {Array.from({ length: 60 }, (_, idx) => {
        const rad = ((idx * 6 - 90) * Math.PI) / 180;
        const major = idx % 5 === 0;
        const r1 = major ? 125 : 128;
        const r2 = 131;
        return (
          <line
            key={idx}
            x1={cx + r1 * Math.cos(rad)}
            y1={cy + r1 * Math.sin(rad)}
            x2={cx + r2 * Math.cos(rad)}
            y2={cy + r2 * Math.sin(rad)}
            stroke={major ? '#888888' : '#262626'}
            strokeWidth={major ? '1.5' : '1'}
          />
        );
      })}

      {/* Ring Tags */}
      <text
        x={cx}
        y={16}
        textAnchor="middle"
        fill="#888888"
        fontSize="7.5"
        fontFamily="ui-monospace, monospace"
      >
        OUTER: 12–23 PM
      </text>
      <text
        x={cx}
        y={98}
        textAnchor="middle"
        fill="#888888"
        fontSize="7"
        fontFamily="ui-monospace, monospace"
      >
        INNER: 00–11 AM
      </text>

      {/* Outer Ring Stations (12..23) */}
      {Array.from({ length: 12 }, (_, idx) => {
        const h24 = idx + 12;
        const rad = ((idx * 30 - 90) * Math.PI) / 180;
        const x = cx + outerRingR * Math.cos(rad);
        const y = cy + outerRingR * Math.sin(rad);
        const active = hour === h24;
        return (
          <g
            key={h24}
            onClick={(e) => {
              if (!interactive || !onSelectHour) return;
              e.stopPropagation();
              onSelectHour(h24);
            }}
          >
            <rect
              x={x - 11}
              y={y - 9}
              width={22}
              height={18}
              rx={2}
              fill={active ? '#FF5500' : 'transparent'}
              stroke={active ? '#FF5500' : 'transparent'}
            />
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={active ? '#000000' : isPm ? '#F5F5F5' : '#888888'}
              fontSize="10.5"
              fontWeight={active ? '700' : '600'}
              fontFamily="ui-monospace, monospace"
            >
              {String(h24).padStart(2, '0')}
            </text>
          </g>
        );
      })}

      {/* Inner Ring Stations (00..11) */}
      {Array.from({ length: 12 }, (_, idx) => {
        const h24 = idx;
        const rad = ((idx * 30 - 90) * Math.PI) / 180;
        const x = cx + innerRingR * Math.cos(rad);
        const y = cy + innerRingR * Math.sin(rad);
        const active = hour === h24;
        return (
          <g
            key={h24}
            onClick={(e) => {
              if (!interactive || !onSelectHour) return;
              e.stopPropagation();
              onSelectHour(h24);
            }}
          >
            <rect
              x={x - 10}
              y={y - 8}
              width={20}
              height={16}
              rx={2}
              fill={active ? '#FF5500' : 'transparent'}
              stroke={active ? '#FF5500' : 'transparent'}
            />
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={active ? '#000000' : !isPm ? '#F5F5F5' : '#888888'}
              fontSize="9.5"
              fontWeight={active ? '700' : '600'}
              fontFamily="ui-monospace, monospace"
            >
              {String(h24).padStart(2, '0')}
            </text>
          </g>
        );
      })}

      {/* Minute Hand */}
      <line
        x1={cx}
        y1={cy}
        x2={mx}
        y2={my}
        stroke="#F5F5F5"
        strokeWidth="1.75"
        strokeLinecap="square"
      />

      {/* Hour Hand */}
      <line
        x1={cx}
        y1={cy}
        x2={hx}
        y2={hy}
        stroke="#FF5500"
        strokeWidth="3.25"
        strokeLinecap="square"
      />

      {/* Center Digital Hub */}
      <rect
        x={cx - 24}
        y={cy - 12}
        width={48}
        height={24}
        rx={2}
        fill="#141414"
        stroke="#FF5500"
        strokeWidth="1.25"
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#F5F5F5"
        fontSize="11"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {format24h(hour, minute)}
      </text>
    </svg>
  );
}

interface UtcOffsetDialSvgProps {
  originOffset: number;
  targetOffset: number;
  onSelectTargetOffset: (offset: number) => void;
}

export function UtcOffsetDialSvg({
  originOffset,
  targetOffset,
  onSelectTargetOffset,
}: UtcOffsetDialSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const lastOffsetRef = useRef(targetOffset);
  lastOffsetRef.current = targetOffset;

  const cx = 170;
  const cy = 148;
  const arcR = 114;

  // Map -8..+9 onto -162deg..-18deg (semicircular arc above pivot)
  const offsetToAngleRad = (offset: number) => {
    const t = (offset + 8) / 17; // 0..1
    const deg = -164 + t * 148; // -164° to -16°
    return (deg * Math.PI) / 180;
  };

  const resolveOffsetFromPointer = (clientX: number, clientY: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 340 / rect.width;
    const scaleY = 175 / rect.height;
    const px = (clientX - rect.left) * scaleX - cx;
    const py = (clientY - rect.top) * scaleY - cy;
    let deg = (Math.atan2(py, px) * 180) / Math.PI;
    if (deg > 90) deg = -164;
    else if (deg > -16) deg = -16;
    else if (deg < -164) deg = -164;
    const t = (deg + 164) / 148;
    const nextOffset = clampOffset(-8 + t * 17);
    if (nextOffset !== lastOffsetRef.current) {
      onSelectTargetOffset(nextOffset);
    }
  };

  const targetRad = offsetToAngleRad(targetOffset);
  const originRad = offsetToAngleRad(originOffset);
  const tx = cx + (arcR - 16) * Math.cos(targetRad);
  const ty = cy + (arcR - 16) * Math.sin(targetRad);
  const ox = cx + (arcR - 24) * Math.cos(originRad);
  const oy = cy + (arcR - 24) * Math.sin(originRad);

  const delta = targetOffset - originOffset;
  const deltaStr = delta === 0 ? '±0H' : delta > 0 ? `+${delta}H` : `${delta}H`;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 340 175"
      className="w-full max-w-[360px] select-none touch-none cursor-pointer"
      role="img"
      aria-label={`Global UTC Offset Dial from UTC-8 to UTC+9, target ${formatOffsetLabel(targetOffset)}`}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        resolveOffsetFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        resolveOffsetFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
    >
      <rect
        x={2}
        y={2}
        width={336}
        height={171}
        rx={2}
        fill="#0B0B0B"
        stroke="#262626"
        strokeWidth="1"
      />

      {/* Base Semicircular Track */}
      <path
        d={`M ${cx + arcR * Math.cos(offsetToAngleRad(-8))} ${cy + arcR * Math.sin(offsetToAngleRad(-8))} A ${arcR} ${arcR} 0 0 1 ${cx + arcR * Math.cos(offsetToAngleRad(9))} ${cy + arcR * Math.sin(offsetToAngleRad(9))}`}
        fill="none"
        stroke="#262626"
        strokeWidth="2"
      />

      {/* 18 Detent Stations (-8 .. +9) */}
      {UTC_ZONES.map((z) => {
        const rad = offsetToAngleRad(z.offset);
        const rInner = arcR - 7;
        const rOuter = arcR + 4;
        const rLabel = arcR + 17;
        const x1 = cx + rInner * Math.cos(rad);
        const y1 = cy + rInner * Math.sin(rad);
        const x2 = cx + rOuter * Math.cos(rad);
        const y2 = cy + rOuter * Math.sin(rad);
        const lx = cx + rLabel * Math.cos(rad);
        const ly = cy + rLabel * Math.sin(rad);

        const isTarget = z.offset === targetOffset;
        const isOrigin = z.offset === originOffset;
        const showLabel =
          z.offset === -8 ||
          z.offset === -5 ||
          z.offset === 0 ||
          z.offset === 4 ||
          z.offset === 9 ||
          isTarget ||
          isOrigin;

        return (
          <g
            key={z.offset}
            onClick={(e) => {
              e.stopPropagation();
              onSelectTargetOffset(z.offset);
            }}
          >
            <circle cx={lx} cy={ly} r={10} fill="transparent" />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={
                isTarget ? '#FF5500' : isOrigin ? '#F5F5F5' : z.offset === 0 ? '#888888' : '#3A3A3A'
              }
              strokeWidth={isTarget || isOrigin || z.offset === 0 ? '2.2' : '1.2'}
            />
            {showLabel && (
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isTarget ? '#FF5500' : isOrigin ? '#F5F5F5' : '#888888'}
                fontSize={isTarget ? '9' : '7.5'}
                fontWeight={isTarget || isOrigin ? '700' : '500'}
                fontFamily="ui-monospace, monospace"
              >
                {z.offset === 0 ? 'Z' : z.offset > 0 ? `+${z.offset}` : z.offset}
              </text>
            )}
          </g>
        );
      })}

      {/* Origin Marker Needle (subtle white) */}
      <line
        x1={cx}
        y1={cy}
        x2={ox}
        y2={oy}
        stroke="#F5F5F5"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />

      {/* Target Marker Needle (Hardware Orange) */}
      <line
        x1={cx}
        y1={cy}
        x2={tx}
        y2={ty}
        stroke="#FF5500"
        strokeWidth="2.75"
      />

      {/* Pivot Readout Box */}
      <rect
        x={cx - 56}
        y={cy - 26}
        width={112}
        height={34}
        rx={2}
        fill="#141414"
        stroke="#FF5500"
        strokeWidth="1"
      />
      <text
        x={cx}
        y={cy - 14}
        textAnchor="middle"
        fill="#888888"
        fontSize="8"
        fontFamily="ui-monospace, monospace"
      >
        TARGET // DELTA {deltaStr}
      </text>
      <text
        x={cx}
        y={cy - 1}
        textAnchor="middle"
        fill="#FF5500"
        fontSize="12"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {formatOffsetLabel(targetOffset)}
      </text>
    </svg>
  );
}
