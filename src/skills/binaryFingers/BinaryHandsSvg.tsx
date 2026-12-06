import { FINGERS_LEFT_TO_RIGHT, isBitSet, type FingerSpec } from './binaryData';

interface BinaryHandsSvgProps {
  mask: number;
  interactive?: boolean;
  onToggleBit?: (bitIndex: number) => void;
  showWeights?: boolean;
}

interface FingerGeometry {
  x: number;
  baseY: number;
  extendedLen: number;
  curledLen: number;
  width: number;
  tiltDeg: number;
}

const GEOMETRY_BY_BIT: Record<number, FingerGeometry> = {
  // Left Hand (bits 9..5)
  9: { x: 46, baseY: 132, extendedLen: 64, curledLen: 26, width: 22, tiltDeg: -10 },
  8: { x: 78, baseY: 122, extendedLen: 76, curledLen: 30, width: 24, tiltDeg: -4 },
  7: { x: 112, baseY: 118, extendedLen: 84, curledLen: 32, width: 25, tiltDeg: 0 },
  6: { x: 146, baseY: 123, extendedLen: 76, curledLen: 30, width: 24, tiltDeg: 5 },
  5: { x: 186, baseY: 160, extendedLen: 56, curledLen: 26, width: 26, tiltDeg: 28 },

  // Right Hand (bits 4..0)
  4: { x: 294, baseY: 160, extendedLen: 56, curledLen: 26, width: 26, tiltDeg: -28 },
  3: { x: 334, baseY: 123, extendedLen: 76, curledLen: 30, width: 24, tiltDeg: -5 },
  2: { x: 368, baseY: 118, extendedLen: 84, curledLen: 32, width: 25, tiltDeg: 0 },
  1: { x: 402, baseY: 122, extendedLen: 76, curledLen: 30, width: 24, tiltDeg: 4 },
  0: { x: 434, baseY: 132, extendedLen: 64, curledLen: 26, width: 22, tiltDeg: 10 },
};

function FingerSvg({
  spec,
  active,
  interactive,
  showWeights,
  onToggle,
}: {
  spec: FingerSpec;
  active: boolean;
  interactive: boolean;
  showWeights: boolean;
  onToggle?: (bitIndex: number) => void;
}) {
  const geo = GEOMETRY_BY_BIT[spec.bitIndex];
  const len = active ? geo.extendedLen : geo.curledLen;
  const topY = geo.baseY - len;

  return (
    <g
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={`${spec.name} (${spec.weight})`}
      aria-pressed={interactive ? active : undefined}
      onClick={() => interactive && onToggle?.(spec.bitIndex)}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onToggle?.(spec.bitIndex);
        }
      }}
      transform={`rotate(${geo.tiltDeg} ${geo.x} ${geo.baseY})`}
      className={interactive ? 'cursor-pointer select-none outline-none' : 'select-none'}
    >
      {/* Mechanical Finger Block */}
      <rect
        x={geo.x - geo.width / 2}
        y={topY}
        width={geo.width}
        height={len + 6}
        rx={2}
        fill={active ? '#FF5500' : '#141414'}
        stroke={active ? '#FF5500' : '#262626'}
        strokeWidth={1.5}
        className="transition-all duration-100"
      />

      {/* Tip Notch */}
      <rect
        x={geo.x - geo.width / 2 + 4}
        y={topY + 4}
        width={geo.width - 8}
        height={Math.min(10, len * 0.35)}
        rx={1}
        fill={active ? '#0B0B0B' : '#262626'}
        opacity={active ? 0.5 : 0.7}
      />

      {/* Bit state badge (0 or 1) */}
      <text
        x={geo.x}
        y={topY - 9}
        textAnchor="middle"
        fill={active ? '#FF5500' : '#888888'}
        fontSize="12"
        fontWeight="700"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {active ? '1' : '0'}
      </text>

      {showWeights && (
        <text
          x={geo.x}
          y={topY - 23}
          textAnchor="middle"
          fill={active ? '#F5F5F5' : '#888888'}
          fontSize="10"
          fontWeight="600"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {spec.weight}
        </text>
      )}
    </g>
  );
}

export function BinaryHandsSvg({
  mask,
  interactive = true,
  onToggleBit,
  showWeights = true,
}: BinaryHandsSvgProps) {
  return (
    <svg
      viewBox="0 0 480 245"
      className="mx-auto w-full max-w-xl"
      role="img"
      aria-label="10-finger binary counter hands"
    >
      {/* Left Palm */}
      <rect
        x="40"
        y="128"
        width="138"
        height="88"
        rx="2"
        fill="#141414"
        stroke="#262626"
        strokeWidth="1.5"
      />
      <text
        x="109"
        y="182"
        textAnchor="middle"
        fill="#888888"
        fontSize="10"
        fontWeight="700"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        letterSpacing="1"
      >
        LEFT (512-32)
      </text>

      {/* Right Palm */}
      <rect
        x="302"
        y="128"
        width="138"
        height="88"
        rx="2"
        fill="#141414"
        stroke="#262626"
        strokeWidth="1.5"
      />
      <text
        x="371"
        y="182"
        textAnchor="middle"
        fill="#888888"
        fontSize="10"
        fontWeight="700"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        letterSpacing="1"
      >
        RIGHT (16-1)
      </text>

      {/* Render all 10 interactive fingers */}
      {FINGERS_LEFT_TO_RIGHT.map((spec) => (
        <FingerSvg
          key={spec.bitIndex}
          spec={spec}
          active={isBitSet(mask, spec.bitIndex)}
          interactive={interactive}
          showWeights={showWeights}
          onToggle={onToggleBit}
        />
      ))}
    </svg>
  );
}
