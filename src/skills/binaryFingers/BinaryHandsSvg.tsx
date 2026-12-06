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
      {/* Active glow halo */}
      {active && (
        <rect
          x={geo.x - geo.width / 2 - 4}
          y={topY - 4}
          width={geo.width + 8}
          height={len + 10}
          rx={(geo.width + 8) / 2}
          fill="rgba(139, 92, 246, 0.25)"
        />
      )}

      {/* Finger body */}
      <rect
        x={geo.x - geo.width / 2}
        y={topY}
        width={geo.width}
        height={len + 6}
        rx={geo.width / 2}
        fill={active ? '#8b5cf6' : '#1e293b'}
        stroke={active ? '#c4b5fd' : '#475569'}
        strokeWidth={2}
        className="transition-all duration-150"
      />

      {/* Fingernail / knuckle detail */}
      <rect
        x={geo.x - geo.width / 2 + 4}
        y={topY + 4}
        width={geo.width - 8}
        height={Math.min(12, len * 0.4)}
        rx={4}
        fill={active ? '#ddd6fe' : '#334155'}
        opacity={active ? 0.75 : 0.45}
      />

      {/* Bit state badge (0 or 1) */}
      <text
        x={geo.x}
        y={topY - 10}
        textAnchor="middle"
        fill={active ? '#e9d5ff' : '#64748b'}
        fontSize="12"
        fontWeight="700"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {active ? '1' : '0'}
      </text>

      {showWeights && (
        <text
          x={geo.x}
          y={topY - 24}
          textAnchor="middle"
          fill={active ? '#22d3ee' : '#94a3b8'}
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
      viewBox="0 0 480 250"
      className="mx-auto w-full max-w-xl drop-shadow-xl"
      role="img"
      aria-label="10-finger binary counter hands"
    >
      {/* Left Palm */}
      <path
        d="M 42 135 Q 40 118 112 118 Q 168 118 176 146 L 182 188 Q 178 220 112 222 Q 46 220 42 186 Z"
        fill="#0f172a"
        stroke="#334155"
        strokeWidth="2"
      />
      <text
        x="110"
        y="184"
        textAnchor="middle"
        fill="#64748b"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1.5"
      >
        LEFT (512–32)
      </text>

      {/* Right Palm */}
      <path
        d="M 438 135 Q 440 118 368 118 Q 312 118 304 146 L 298 188 Q 302 220 368 222 Q 434 220 438 186 Z"
        fill="#0f172a"
        stroke="#334155"
        strokeWidth="2"
      />
      <text
        x="370"
        y="184"
        textAnchor="middle"
        fill="#64748b"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1.5"
      >
        RIGHT (16–1)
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
