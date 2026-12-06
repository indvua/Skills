import { SEMAPHORE_ANGLES, type SemaphoreAngle } from './semaphoreData';

interface SemaphoreSvgProps {
  armA: SemaphoreAngle;
  armB: SemaphoreAngle;
  interactive?: boolean;
  onSelectAngle?: (angle: SemaphoreAngle) => void;
  size?: number;
}

/**
 * Convert semaphore angle (0° = down 6 o'clock, clockwise in 45° steps)
 * into SVG coordinates around a center point.
 */
function angleToPoint(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg + 90) * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * radius,
    y: cy + Math.sin(rad) * radius,
  };
}

export function SemaphoreSvg({
  armA,
  armB,
  interactive = false,
  onSelectAngle,
  size = 240,
}: SemaphoreSvgProps) {
  const cx = 120;
  const cy = 120;
  const armLen = 68;
  const stationRadius = 92;

  const renderArm = (angle: SemaphoreAngle, isPrimary: boolean) => {
    const end = angleToPoint(cx, cy, armLen, angle);
    const flagMid = angleToPoint(cx, cy, armLen - 18, angle);
    // Perpendicular offset for flag cloth
    const perpRad = ((angle + 180) * Math.PI) / 180;
    const fx = Math.cos(perpRad) * 16;
    const fy = Math.sin(perpRad) * 16;

    return (
      <g key={`${isPrimary ? 'A' : 'B'}-${angle}`}>
        <line
          x1={cx}
          y1={cy}
          x2={end.x}
          y2={end.y}
          stroke={isPrimary ? '#FF5500' : '#F5F5F5'}
          strokeWidth={3.5}
          strokeLinecap="square"
        />
        {/* Semaphore Flag (split diagonal) */}
        <polygon
          points={`${end.x},${end.y} ${flagMid.x},${flagMid.y} ${flagMid.x + fx},${flagMid.y + fy} ${end.x + fx},${end.y + fy}`}
          fill={isPrimary ? '#FF5500' : '#F5F5F5'}
          stroke="#0B0B0B"
          strokeWidth={1}
        />
        <polygon
          points={`${end.x},${end.y} ${flagMid.x + fx},${flagMid.y + fy} ${end.x + fx},${end.y + fy}`}
          fill={isPrimary ? '#F5F5F5' : '#FF5500'}
        />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      className="select-none"
      aria-label={`Semaphore flags at ${armA} degrees and ${armB} degrees`}
    >
      {/* Compass Ring */}
      <circle
        cx={cx}
        cy={cy}
        r={stationRadius}
        fill="none"
        stroke="#262626"
        strokeWidth={1}
        strokeDasharray="3 3"
      />

      {/* Compass Stations (0..315 in 45° steps) */}
      {SEMAPHORE_ANGLES.map((angle) => {
        const pt = angleToPoint(cx, cy, stationRadius, angle);
        const isArmA = armA === angle;
        const isArmB = armB === angle;
        const active = isArmA || isArmB;

        return (
          <g
            key={angle}
            onClick={interactive && onSelectAngle ? () => onSelectAngle(angle) : undefined}
            className={interactive ? 'cursor-pointer' : undefined}
          >
            <rect
              x={pt.x - 13}
              y={pt.y - 10}
              width={26}
              height={20}
              rx={2}
              fill={isArmA ? '#FF5500' : isArmB ? '#F5F5F5' : '#141414'}
              stroke={active ? '#FF5500' : '#262626'}
              strokeWidth={1}
            />
            <text
              x={pt.x}
              y={pt.y + 3.5}
              textAnchor="middle"
              fill={active ? '#000000' : '#888888'}
              fontSize="9"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fontWeight="700"
            >
              {angle}°
            </text>
          </g>
        );
      })}

      {/* Flag Arms */}
      {renderArm(armA, true)}
      {renderArm(armB, false)}

      {/* Signaler Silhouette */}
      <rect
        x={cx - 10}
        y={cy - 10}
        width={20}
        height={28}
        rx={2}
        fill="#141414"
        stroke="#333333"
        strokeWidth={1.5}
      />
      <rect
        x={cx - 7}
        y={cy - 26}
        width={14}
        height={13}
        rx={2}
        fill="#141414"
        stroke="#F5F5F5"
        strokeWidth={1.5}
      />
    </svg>
  );
}
