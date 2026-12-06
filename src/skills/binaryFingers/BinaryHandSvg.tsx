import { FINGER_BITS, type FingerBit } from './binaryFingersData';

interface BinaryHandSvgProps {
  value: number;
  onToggleBit: (bitValue: number) => void;
}

interface FingerGeometry {
  x: number;
  y: number;
  w: number;
  h: number;
}

const FINGER_GEOMETRY: Record<number, FingerGeometry> = {
  // Left hand (512..32)
  512: { x: 24, y: 54, w: 30, h: 86 },
  256: { x: 60, y: 34, w: 30, h: 106 },
  128: { x: 96, y: 24, w: 30, h: 116 },
  64: { x: 132, y: 36, w: 30, h: 104 },
  32: { x: 168, y: 84, w: 34, h: 66 },
  // Right hand (16..1)
  16: { x: 258, y: 84, w: 34, h: 66 },
  8: { x: 298, y: 36, w: 30, h: 104 },
  4: { x: 334, y: 24, w: 30, h: 116 },
  2: { x: 370, y: 34, w: 30, h: 106 },
  1: { x: 406, y: 54, w: 30, h: 86 },
};

export function BinaryHandSvg({ value, onToggleBit }: BinaryHandSvgProps) {
  const renderFinger = (bit: FingerBit) => {
    const geom = FINGER_GEOMETRY[bit.value];
    const isUp = (value & bit.value) !== 0;
    const activeHeight = geom.h;
    const curledHeight = Math.round(geom.h * 0.42);
    const barY = isUp ? geom.y : geom.y + (activeHeight - curledHeight);
    const barH = isUp ? activeHeight : curledHeight;

    return (
      <g
        key={bit.value}
        role="button"
        tabIndex={0}
        aria-label={`${bit.hand === 'L' ? 'Left' : 'Right'} ${bit.finger} (${bit.value})`}
        aria-pressed={isUp}
        onClick={() => onToggleBit(bit.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleBit(bit.value);
          }
        }}
        className="cursor-pointer outline-none"
      >
        {/* Guide rail for curled position */}
        <rect
          x={geom.x}
          y={geom.y}
          width={geom.w}
          height={activeHeight}
          rx={2}
          fill="#0B0B0B"
          stroke="#262626"
          strokeWidth={1}
        />

        {/* Active / Curled Finger */}
        <rect
          x={geom.x}
          y={barY}
          width={geom.w}
          height={barH}
          rx={2}
          fill={isUp ? '#FF5500' : '#1A1A1A'}
          stroke={isUp ? '#FF5500' : '#333333'}
          strokeWidth={1}
        />

        {/* Bit value inside/above finger */}
        <text
          x={geom.x + geom.w / 2}
          y={geom.y - 7}
          textAnchor="middle"
          fill={isUp ? '#FF5500' : '#888888'}
          fontSize="10"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight="700"
        >
          {bit.value}
        </text>

        {/* Key shortcut badge */}
        <text
          x={geom.x + geom.w / 2}
          y={barY + barH - 7}
          textAnchor="middle"
          fill={isUp ? '#000000' : '#F5F5F5'}
          fontSize="11"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight="700"
        >
          {bit.keyLabel}
        </text>
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 460 220"
      className="h-auto w-full max-w-[540px] select-none"
      aria-label="10-finger binary hand rig"
    >
      {/* Left Palm */}
      <rect
        x={24}
        y={144}
        width={178}
        height={56}
        rx={2}
        fill="#141414"
        stroke="#262626"
        strokeWidth={1}
      />
      <text
        x={113}
        y={176}
        textAnchor="middle"
        fill="#888888"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontWeight="700"
      >
        LEFT HAND (512..32)
      </text>

      {/* Right Palm */}
      <rect
        x={258}
        y={144}
        width={178}
        height={56}
        rx={2}
        fill="#141414"
        stroke="#262626"
        strokeWidth={1}
      />
      <text
        x={347}
        y={176}
        textAnchor="middle"
        fill="#888888"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontWeight="700"
      >
        RIGHT HAND (16..1)
      </text>

      {/* Center Divider */}
      <line
        x1={230}
        y1={20}
        x2={230}
        y2={200}
        stroke="#262626"
        strokeDasharray="4 4"
        strokeWidth={1}
      />

      {FINGER_BITS.map(renderFinger)}
    </svg>
  );
}
