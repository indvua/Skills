import type {
  ChartAxisSpec,
  ChartRenderSpec,
  DistortionKind,
} from './chartLiesData';

interface ChartSvgProps {
  spec: ChartRenderSpec;
  interactiveZones?: boolean;
  highlightedZone?: DistortionKind | null;
  truthMode?: boolean;
  onSelectZone?: (zone: DistortionKind) => void;
}

function normalizeAxis(val: number, axis: ChartAxisSpec): number {
  const rawSpan = axis.max - axis.min;
  if (Math.abs(rawSpan) < 0.0001) return 0.5;
  return Math.max(0, Math.min(1, (val - axis.min) / rawSpan));
}

export function ChartSvg({
  spec,
  interactiveZones = false,
  highlightedZone = null,
  truthMode = false,
  onSelectZone,
}: ChartSvgProps) {
  const svgW = 460;
  const svgH = 250;
  const plotL = 78;
  const plotR = 382;
  const plotT = 48;
  const plotB = 194;
  const plotW = plotR - plotL;
  const plotH = plotB - plotT;

  const normalizeA = (val: number) => normalizeAxis(val, spec.leftAxis);
  const normalizeB = (val: number) =>
    normalizeAxis(val, spec.rightAxis ?? spec.leftAxis);

  const count = spec.xLabels.length;
  const xAt = (idx: number) => {
    if (spec.chartType === 'bar') {
      const slotW = plotW / count;
      return plotL + slotW * idx + slotW / 2;
    }
    if (count <= 1) return plotL + plotW / 2;
    return plotL + (idx * plotW) / (count - 1);
  };

  const yFromNorm = (n: number) => plotB - n * plotH;

  const linePointsA = spec.seriesA
    .map((v, i) => `${xAt(i)},${yFromNorm(normalizeA(v))}`)
    .join(' ');
  const linePointsB = spec.seriesB
    ?.map((v, i) => `${xAt(i)},${yFromNorm(normalizeB(v))}`)
    .join(' ');

  const zoneStroke = (kind: DistortionKind) =>
    highlightedZone === kind ? '#FF5500' : '#262626';

  const zoneFill = (kind: DistortionKind) =>
    highlightedZone === kind ? '#1A120E' : 'transparent';

  return (
    <svg
      viewBox={`0 0 ${svgW} ${svgH}`}
      className="w-full select-none rounded-[2px] border border-[#262626] bg-[#0B0B0B]"
      role="img"
      aria-label={`${spec.headline} — ${spec.subclaim}`}
    >
      {/* Background gridlines */}
      {spec.leftAxis.ticks.map((tick) => {
        const y = yFromNorm(normalizeA(tick));
        return (
          <line
            key={`grid-${tick}`}
            x1={plotL}
            y1={y}
            x2={plotR}
            y2={y}
            stroke="#1C1C1C"
            strokeWidth="1"
          />
        );
      })}

      {/* Plot Well Frame */}
      <rect
        x={plotL}
        y={plotT}
        width={plotW}
        height={plotH}
        fill="none"
        stroke="#262626"
        strokeWidth="1"
      />

      {/* Truncation warning sawtooth indicator when Y > 0 in briefing/sandbox truth vs lie */}
      {spec.leftAxis.min > 0 && !truthMode && !interactiveZones && (
        <path
          d={`M ${plotL - 4} ${plotB - 10} L ${plotL + 4} ${plotB - 6} L ${plotL - 4} ${plotB - 2}`}
          fill="none"
          stroke="#FF5500"
          strokeWidth="1.5"
        />
      )}

      {/* Left Y-Axis Ticks & Labels */}
      {spec.leftAxis.ticks.map((tick) => {
        const y = yFromNorm(normalizeA(tick));
        return (
          <g key={`ly-${tick}`}>
            <line
              x1={plotL - 4}
              y1={y}
              x2={plotL}
              y2={y}
              stroke="#888888"
              strokeWidth="1"
            />
            <text
              x={plotL - 7}
              y={y}
              textAnchor="end"
              dominantBaseline="central"
              fill={
                highlightedZone === 'truncated_y'
                  ? '#FF5500'
                  : tick === spec.leftAxis.min && spec.leftAxis.min > 0
                    ? '#F5F5F5'
                    : '#888888'
              }
              fontSize="9"
              fontWeight={tick === spec.leftAxis.min ? '700' : '500'}
              fontFamily="ui-monospace, monospace"
            >
              {tick}
              {spec.leftAxis.unit}
            </text>
          </g>
        );
      })}
      <text
        x={10}
        y={plotT - 10}
        fill="#888888"
        fontSize="8"
        fontFamily="ui-monospace, monospace"
      >
        {spec.leftAxis.label}
      </text>

      {/* Right Y-Axis Ticks & Labels (if present) */}
      {spec.rightAxis && (
        <>
          {spec.rightAxis.ticks.map((tick) => {
            const y = yFromNorm(normalizeB(tick));
            return (
              <g key={`ry-${tick}`}>
                <line
                  x1={plotR}
                  y1={y}
                  x2={plotR + 4}
                  y2={y}
                  stroke="#FF5500"
                  strokeWidth="1"
                />
                <text
                  x={plotR + 7}
                  y={y}
                  textAnchor="start"
                  dominantBaseline="central"
                  fill={highlightedZone === 'dual_axis' ? '#FF5500' : '#F5F5F5'}
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="ui-monospace, monospace"
                >
                  {tick}
                  {spec.rightAxis?.unit}
                </text>
              </g>
            );
          })}
          <text
            x={svgW - 10}
            y={plotT - 10}
            textAnchor="end"
            fill="#FF5500"
            fontSize="8"
            fontFamily="ui-monospace, monospace"
          >
            {spec.rightAxis.label}
          </text>
        </>
      )}

      {/* X-Axis Labels */}
      {spec.xLabels.map((lbl, idx) => (
        <text
          key={`${lbl}-${idx}`}
          x={xAt(idx)}
          y={plotB + 14}
          textAnchor="middle"
          fill={highlightedZone === 'cherry_picked' ? '#FF5500' : '#F5F5F5'}
          fontSize="9"
          fontWeight="600"
          fontFamily="ui-monospace, monospace"
        >
          {lbl}
        </text>
      ))}
      <text
        x={(plotL + plotR) / 2}
        y={plotB + 30}
        textAnchor="middle"
        fill={highlightedZone === 'cherry_picked' ? '#FF5500' : '#888888'}
        fontSize="8.5"
        fontFamily="ui-monospace, monospace"
      >
        {spec.xRangeNote}
      </text>

      {/* Series Rendering: Bar or Line */}
      {spec.chartType === 'bar'
        ? spec.seriesA.map((val, idx) => {
            const slotW = plotW / count;
            const hasB = Boolean(spec.seriesB);
            const barW = hasB
              ? Math.min(20, slotW * 0.34)
              : Math.min(34, slotW * 0.56);
            const cx = xAt(idx);
            const yA = yFromNorm(normalizeA(val));
            const hA = Math.max(2, plotB - yA);
            const xA = hasB ? cx - barW - 2 : cx - barW / 2;

            const valB = spec.seriesB?.[idx];
            const yB = valB !== undefined ? yFromNorm(normalizeB(valB)) : plotB;
            const hB = valB !== undefined ? Math.max(2, plotB - yB) : 0;

            return (
              <g key={`bar-${idx}`}>
                <rect
                  x={xA}
                  y={yA}
                  width={barW}
                  height={hA}
                  fill={truthMode ? '#F5F5F5' : '#FF5500'}
                />
                <text
                  x={xA + barW / 2}
                  y={Math.max(plotT + 9, yA - 5)}
                  textAnchor="middle"
                  fill="#F5F5F5"
                  fontSize="8"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                >
                  {val}
                </text>
                {valB !== undefined && (
                  <>
                    <rect
                      x={cx + 2}
                      y={yB}
                      width={barW}
                      height={hB}
                      fill="#555555"
                    />
                    <text
                      x={cx + 2 + barW / 2}
                      y={Math.max(plotT + 9, yB - 5)}
                      textAnchor="middle"
                      fill="#888888"
                      fontSize="7.5"
                      fontFamily="ui-monospace, monospace"
                    >
                      {valB}
                    </text>
                  </>
                )}
              </g>
            );
          })
        : (
          <>
            <polyline
              fill="none"
              stroke="#F5F5F5"
              strokeWidth="2.25"
              points={linePointsA}
            />
            {spec.seriesA.map((val, idx) => {
              const cx = xAt(idx);
              const cy = yFromNorm(normalizeA(val));
              return (
                <g key={`ptA-${idx}`}>
                  <rect
                    x={cx - 3}
                    y={cy - 3}
                    width={6}
                    height={6}
                    fill="#F5F5F5"
                  />
                  {(idx === 0 || idx === spec.seriesA.length - 1) && (
                    <text
                      x={cx}
                      y={Math.max(plotT + 10, cy - 8)}
                      textAnchor="middle"
                      fill="#F5F5F5"
                      fontSize="8"
                      fontWeight="700"
                      fontFamily="ui-monospace, monospace"
                    >
                      {val}
                    </text>
                  )}
                </g>
              );
            })}

            {linePointsB && spec.seriesB && (
              <>
                <polyline
                  fill="none"
                  stroke="#FF5500"
                  strokeWidth="2.25"
                  strokeDasharray="5 3"
                  points={linePointsB}
                />
                {spec.seriesB.map((val, idx, arr) => {
                  const cx = xAt(idx);
                  const cy = yFromNorm(normalizeB(val));
                  return (
                    <g key={`ptB-${idx}`}>
                      <rect
                        x={cx - 3}
                        y={cy - 3}
                        width={6}
                        height={6}
                        fill="#FF5500"
                      />
                      {(idx === 0 || idx === arr.length - 1) && (
                        <text
                          x={cx}
                          y={Math.min(plotB - 6, cy + 12)}
                          textAnchor="middle"
                          fill="#FF5500"
                          fontSize="8"
                          fontWeight="700"
                          fontFamily="ui-monospace, monospace"
                        >
                          {val}
                        </text>
                      )}
                    </g>
                  );
                })}
              </>
            )}
          </>
        )}

      {/* Top Callout Badge & Legend */}
      <rect
        x={84}
        y={8}
        width={292}
        height={28}
        rx={2}
        fill="#141414"
        stroke={highlightedZone === 'misleading_pct' ? '#FF5500' : '#262626'}
        strokeWidth="1"
      />
      <text
        x={92}
        y={22}
        dominantBaseline="central"
        fill="#F5F5F5"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {spec.seriesALabel}
        {spec.seriesBLabel ? ` vs ${spec.seriesBLabel}` : ''}
      </text>
      <text
        x={368}
        y={22}
        textAnchor="end"
        dominantBaseline="central"
        fill="#FF5500"
        fontSize="9"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {spec.calloutBadge}
      </text>

      {/* Interactive Forensic Hotspots (Drill mode: click directly on distortion!) */}
      {interactiveZones && onSelectZone && (
        <>
          {/* [1] Left Y-Axis Hotspot */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Left Y-Axis for Truncated Y-Axis"
            className="cursor-pointer group"
            onClick={() => onSelectZone('truncated_y')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectZone('truncated_y');
              }
            }}
          >
            <rect
              x={4}
              y={44}
              width={70}
              height={156}
              rx={2}
              fill={zoneFill('truncated_y')}
              fillOpacity={0.25}
              stroke={zoneStroke('truncated_y')}
              strokeWidth="1.25"
              strokeDasharray="4 3"
              className="transition-colors group-hover:stroke-[#FF5500]"
            />
            <text
              x={39}
              y={208}
              textAnchor="middle"
              fill="#FF5500"
              fontSize="7.5"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
            >
              [1] Y-AXIS
            </text>
          </g>

          {/* [2] X-Axis Window Hotspot */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect X-Axis Window for Cherry-Picked Range"
            className="cursor-pointer group"
            onClick={() => onSelectZone('cherry_picked')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectZone('cherry_picked');
              }
            }}
          >
            <rect
              x={78}
              y={197}
              width={304}
              height={48}
              rx={2}
              fill={zoneFill('cherry_picked')}
              fillOpacity={0.25}
              stroke={zoneStroke('cherry_picked')}
              strokeWidth="1.25"
              strokeDasharray="4 3"
              className="transition-colors group-hover:stroke-[#FF5500]"
            />
            <text
              x={84}
              y={239}
              fill="#FF5500"
              fontSize="7.5"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
            >
              [2] X-RANGE
            </text>
          </g>

          {/* [3] Right / Dual-Axis Hotspot */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Right Axis for Dual-Axis Skew"
            className="cursor-pointer group"
            onClick={() => onSelectZone('dual_axis')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectZone('dual_axis');
              }
            }}
          >
            <rect
              x={386}
              y={44}
              width={70}
              height={156}
              rx={2}
              fill={zoneFill('dual_axis')}
              fillOpacity={0.25}
              stroke={zoneStroke('dual_axis')}
              strokeWidth="1.25"
              strokeDasharray="4 3"
              className="transition-colors group-hover:stroke-[#FF5500]"
            />
            <text
              x={421}
              y={208}
              textAnchor="middle"
              fill="#FF5500"
              fontSize="7.5"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
            >
              [3] 2ND AXIS
            </text>
            {!spec.rightAxis && (
              <text
                x={421}
                y={122}
                textAnchor="middle"
                fill="#444444"
                fontSize="7.5"
                fontFamily="ui-monospace, monospace"
              >
                NO 2ND AXIS
              </text>
            )}
          </g>

          {/* [4] Callout / % Claim Hotspot */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Headline Callout for Misleading Percentage"
            className="cursor-pointer group"
            onClick={() => onSelectZone('misleading_pct')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectZone('misleading_pct');
              }
            }}
          >
            <rect
              x={82}
              y={6}
              width={296}
              height={32}
              rx={2}
              fill={zoneFill('misleading_pct')}
              fillOpacity={0.25}
              stroke={zoneStroke('misleading_pct')}
              strokeWidth="1.25"
              strokeDasharray="4 3"
              className="transition-colors group-hover:stroke-[#FF5500]"
            />
            <text
              x={421}
              y={22}
              textAnchor="middle"
              fill="#FF5500"
              fontSize="7.5"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
            >
              [4] % CLAIM
            </text>
          </g>
        </>
      )}
    </svg>
  );
}
