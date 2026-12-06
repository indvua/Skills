import { ASL_MAP, type AslSignSpec, type FingerPose } from './aslData';

interface AslHandSvgProps {
  letter: string;
  size?: number;
  highlightConfusable?: boolean;
}

const FINGER_X = [28, 43, 58, 73];
const FINGER_BASE_Y = 58;

function getFingerRect(
  idx: number,
  pose: FingerPose,
  letter: string
): { x: number; y: number; w: number; h: number; rotate?: number } {
  const baseX = FINGER_X[idx];
  const spreadOffset =
    letter === 'V' || letter === 'W' || letter === 'K'
      ? (idx - 1) * 4
      : 0;

  switch (pose) {
    case 'up':
      return { x: baseX + spreadOffset, y: 16, w: 11, h: 42 };
    case 'bent':
      return { x: baseX, y: 34, w: 11, h: 24 };
    case 'curled':
      return { x: baseX, y: 44, w: 11, h: 14 };
    case 'down':
      return { x: baseX, y: 84, w: 11, h: 30 };
    case 'side':
      return { x: 68, y: 46 + idx * 13, w: 32, h: 10 };
    case 'crossed':
      return {
        x: idx === 0 ? baseX + 5 : baseX - 5,
        y: 18,
        w: 11,
        h: 40,
        rotate: idx === 0 ? 12 : -12,
      };
  }
}

export function AslHandSvg({
  letter,
  size = 110,
  highlightConfusable = false,
}: AslHandSvgProps) {
  const spec: AslSignSpec = ASL_MAP[letter.toUpperCase()] ?? ASL_MAP.A;

  const renderThumb = () => {
    switch (spec.thumb) {
      case 'side':
        return (
          <rect
            x={14}
            y={48}
            width={11}
            height={28}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
      case 'out':
        return (
          <rect
            x={8}
            y={64}
            width={22}
            height={11}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
      case 'across':
        return (
          <rect
            x={26}
            y={56}
            width={44}
            height={10}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
      case 'tucked':
        return (
          <rect
            x={28}
            y={62}
            width={42}
            height={9}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
      case 'between1':
        return (
          <rect
            x={37}
            y={42}
            width={10}
            height={18}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
      case 'between2':
        return (
          <rect
            x={52}
            y={42}
            width={10}
            height={18}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
      case 'between3':
        return (
          <rect
            x={67}
            y={42}
            width={10}
            height={18}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
      case 'circle':
        return (
          <rect
            x={22}
            y={50}
            width={16}
            height={14}
            rx={2}
            fill="#FF5500"
            stroke="#0B0B0B"
            strokeWidth={1}
          />
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 112 118"
      className="select-none"
      aria-label={`ASL handshape for ${spec.letter}`}
    >
      {/* Palm */}
      <rect
        x={26}
        y={FINGER_BASE_Y}
        width={60}
        height={38}
        rx={2}
        fill="#1A1A1A"
        stroke={highlightConfusable && spec.confusableGroup ? '#FF5500' : '#333333'}
        strokeWidth={1.5}
      />

      {/* Wrist */}
      <rect
        x={38}
        y={96}
        width={36}
        height={14}
        rx={2}
        fill="#141414"
        stroke="#262626"
        strokeWidth={1}
      />

      {/* 4 Fingers */}
      {spec.fingers.map((pose, idx) => {
        const rect = getFingerRect(idx, pose, spec.letter);
        const isExtended = pose === 'up' || pose === 'side' || pose === 'down' || pose === 'crossed';
        const fill = isExtended ? '#F5F5F5' : '#262626';
        const transform = rect.rotate
          ? `rotate(${rect.rotate} ${rect.x + rect.w / 2} ${rect.y + rect.h})`
          : undefined;

        return (
          <rect
            key={idx}
            x={rect.x}
            y={rect.y}
            width={rect.w}
            height={rect.h}
            rx={2}
            fill={fill}
            stroke="#0B0B0B"
            strokeWidth={1}
            transform={transform}
          />
        );
      })}

      {/* Thumb (highlighted in #FF5500 for instant M/N/T & A/S/E distinction) */}
      {renderThumb()}

      {/* Motion indicator for J / Z */}
      {spec.motion && (
        <text
          x={96}
          y={24}
          textAnchor="middle"
          fill="#FF5500"
          fontSize="12"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight="700"
        >
          ↻{spec.motion}
        </text>
      )}
    </svg>
  );
}
