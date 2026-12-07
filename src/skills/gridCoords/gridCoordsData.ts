import type { SkillSeedItem } from '../../core/types';

export type MapScale = 25000 | 50000;

export interface GridPoint {
  /** Easting in tenths (420..449 represents 42.0..44.9 -> 6-digit prefix 420..449) */
  e: number;
  /** Northing in tenths (180..209 represents 18.0..20.9 -> 6-digit suffix 180..209) */
  n: number;
}

export const GRID_MIN_E = 42;
export const GRID_SPAN = 3; // 42, 43, 44 -> lines 42..45
export const GRID_MIN_N = 18; // 18, 19, 20 -> lines 18..21

export function clampGridPoint(pt: GridPoint): GridPoint {
  return {
    e: Math.max(GRID_MIN_E * 10, Math.min((GRID_MIN_E + GRID_SPAN) * 10 - 1, Math.round(pt.e))),
    n: Math.max(GRID_MIN_N * 10, Math.min((GRID_MIN_N + GRID_SPAN) * 10 - 1, Math.round(pt.n))),
  };
}

export function formatSixDigit(pt: GridPoint): string {
  const clamped = clampGridPoint(pt);
  return `${String(clamped.e).padStart(3, '0')} ${String(clamped.n).padStart(3, '0')}`;
}

export function compactSixDigit(pt: GridPoint): string {
  const clamped = clampGridPoint(pt);
  return `${String(clamped.e).padStart(3, '0')}${String(clamped.n).padStart(3, '0')}`;
}

export function parseSixDigit(raw: string): GridPoint | null {
  const clean = raw.replace(/\s+/g, '');
  if (clean.length !== 6 || !/^\d{6}$/.test(clean)) return null;
  return {
    e: Number(clean.slice(0, 3)),
    n: Number(clean.slice(3, 6)),
  };
}

export function gridParts(pt: GridPoint) {
  const c = clampGridPoint(pt);
  return {
    eLine: Math.floor(c.e / 10),
    eTenth: c.e % 10,
    nLine: Math.floor(c.n / 10),
    nTenth: c.n % 10,
  };
}

export function mapCmToGroundMeters(cm: number, scale: MapScale): number {
  return Math.round((cm * scale) / 100);
}

export function groundMetersToMapCm(meters: number, scale: MapScale): number {
  return (meters * 100) / scale;
}

export function gridDistanceMeters(a: GridPoint, b: GridPoint): number {
  const de = (b.e - a.e) * 100;
  const dn = (b.n - a.n) * 100;
  return Math.round(Math.hypot(de, dn));
}

export function gridBearingDeg(a: GridPoint, b: GridPoint): number {
  const de = b.e - a.e;
  const dn = b.n - a.n;
  if (de === 0 && dn === 0) return 0;
  return Math.round(((Math.atan2(de, dn) * 180) / Math.PI + 360) % 360);
}

export type GridDrillKind = 'plot' | 'read' | 'distance';

export interface GridDrillCase {
  itemId: string;
  label: string;
  kind: GridDrillKind;
  target?: GridPoint;
  scale?: MapScale;
  mapCm?: number;
  pointA?: GridPoint;
  pointB?: GridPoint;
  metersAnswer?: number;
  prompt: string;
  hint: string;
}

export const GRID_DRILL_CASES: GridDrillCase[] = [
  // Plot 6-digit coordinates (Eastings 420..449, Northings 180..209)
  {
    itemId: 'gc_plot_437194',
    label: 'Plot Grid 437 194',
    kind: 'plot',
    target: { e: 437, n: 194 },
    prompt: 'PLOT 6-DIGIT GRID: 437 194',
    hint: 'Right to line 43 + 7/10, then up to line 19 + 4/10',
  },
  {
    itemId: 'gc_plot_423206',
    label: 'Plot Grid 423 206',
    kind: 'plot',
    target: { e: 423, n: 206 },
    prompt: 'PLOT 6-DIGIT GRID: 423 206',
    hint: 'Right to line 42 + 3/10, then up to line 20 + 6/10',
  },
  {
    itemId: 'gc_plot_448185',
    label: 'Plot Grid 448 185',
    kind: 'plot',
    target: { e: 448, n: 185 },
    prompt: 'PLOT 6-DIGIT GRID: 448 185',
    hint: 'Right to line 44 + 8/10, then up to line 18 + 5/10',
  },
  {
    itemId: 'gc_plot_429192',
    label: 'Plot Grid 429 192',
    kind: 'plot',
    target: { e: 429, n: 192 },
    prompt: 'PLOT 6-DIGIT GRID: 429 192',
    hint: 'Right to line 42 + 9/10, then up to line 19 + 2/10',
  },
  {
    itemId: 'gc_plot_432201',
    label: 'Plot Grid 432 201',
    kind: 'plot',
    target: { e: 432, n: 201 },
    prompt: 'PLOT 6-DIGIT GRID: 432 201',
    hint: 'Right to line 43 + 2/10, then up to line 20 + 1/10',
  },
  {
    itemId: 'gc_plot_444198',
    label: 'Plot Grid 444 198',
    kind: 'plot',
    target: { e: 444, n: 198 },
    prompt: 'PLOT 6-DIGIT GRID: 444 198',
    hint: 'Right to line 44 + 4/10, then up to line 19 + 8/10',
  },

  // Read 6-digit coordinates from beacon
  {
    itemId: 'gc_read_425195',
    label: 'Read Beacon 425 195',
    kind: 'read',
    target: { e: 425, n: 195 },
    prompt: 'READ 6-DIGIT GRID AT BEACON',
    hint: 'Line 42 + 5 right = 425; Line 19 + 5 up = 195',
  },
  {
    itemId: 'gc_read_438182',
    label: 'Read Beacon 438 182',
    kind: 'read',
    target: { e: 438, n: 182 },
    prompt: 'READ 6-DIGIT GRID AT BEACON',
    hint: 'Line 43 + 8 right = 438; Line 18 + 2 up = 182',
  },
  {
    itemId: 'gc_read_442204',
    label: 'Read Beacon 442 204',
    kind: 'read',
    target: { e: 442, n: 204 },
    prompt: 'READ 6-DIGIT GRID AT BEACON',
    hint: 'Line 44 + 2 right = 442; Line 20 + 4 up = 204',
  },
  {
    itemId: 'gc_read_422188',
    label: 'Read Beacon 422 188',
    kind: 'read',
    target: { e: 422, n: 188 },
    prompt: 'READ 6-DIGIT GRID AT BEACON',
    hint: 'Line 42 + 2 right = 422; Line 18 + 8 up = 188',
  },
  {
    itemId: 'gc_read_436208',
    label: 'Read Beacon 436 208',
    kind: 'read',
    target: { e: 436, n: 208 },
    prompt: 'READ 6-DIGIT GRID AT BEACON',
    hint: 'Line 43 + 6 right = 436; Line 20 + 8 up = 208',
  },
  {
    itemId: 'gc_read_447191',
    label: 'Read Beacon 447 191',
    kind: 'read',
    target: { e: 447, n: 191 },
    prompt: 'READ 6-DIGIT GRID AT BEACON',
    hint: 'Line 44 + 7 right = 447; Line 19 + 1 up = 191',
  },

  // Ground Distance (Scale Ruler & Grid Span)
  {
    itemId: 'gc_dist_4cm_25k',
    label: 'Distance: 4cm @ 1:25,000',
    kind: 'distance',
    scale: 25000,
    mapCm: 4,
    metersAnswer: 1000,
    prompt: '4 cm ON 1:25,000 MAP = ___ m',
    hint: '1:25,000 -> 1cm = 250m -> 4 × 250m = 1000m',
  },
  {
    itemId: 'gc_dist_6cm_25k',
    label: 'Distance: 6cm @ 1:25,000',
    kind: 'distance',
    scale: 25000,
    mapCm: 6,
    metersAnswer: 1500,
    prompt: '6 cm ON 1:25,000 MAP = ___ m',
    hint: '1:25,000 -> 1cm = 250m -> 6 × 250m = 1500m',
  },
  {
    itemId: 'gc_dist_3cm_50k',
    label: 'Distance: 3cm @ 1:50,000',
    kind: 'distance',
    scale: 50000,
    mapCm: 3,
    metersAnswer: 1500,
    prompt: '3 cm ON 1:50,000 MAP = ___ m',
    hint: '1:50,000 -> 1cm = 500m -> 3 × 500m = 1500m',
  },
  {
    itemId: 'gc_dist_5cm_50k',
    label: 'Distance: 5cm @ 1:50,000',
    kind: 'distance',
    scale: 50000,
    mapCm: 5,
    metersAnswer: 2500,
    prompt: '5 cm ON 1:50,000 MAP = ___ m',
    hint: '1:50,000 -> 1cm = 500m -> 5 × 500m = 2500m',
  },
  {
    itemId: 'gc_dist_25mm_50k',
    label: 'Distance: 2.5cm @ 1:50,000',
    kind: 'distance',
    scale: 50000,
    mapCm: 2.5,
    metersAnswer: 1250,
    prompt: '2.5 cm ON 1:50,000 MAP = ___ m',
    hint: '1:50,000 -> 1cm = 500m -> 2.5 × 500m = 1250m',
  },
  {
    itemId: 'gc_dist_grid_ew',
    label: 'Grid Span: 423 190 → 443 190',
    kind: 'distance',
    pointA: { e: 423, n: 190 },
    pointB: { e: 443, n: 190 },
    metersAnswer: 2000,
    prompt: 'GRID 423 190 → 443 190 = ___ m',
    hint: 'ΔE = 20 tenths (2.0 grid squares) × 100m = 2000m',
  },
  {
    itemId: 'gc_dist_grid_ns',
    label: 'Grid Span: 430 185 → 430 200',
    kind: 'distance',
    pointA: { e: 430, n: 185 },
    pointB: { e: 430, n: 200 },
    metersAnswer: 1500,
    prompt: 'GRID 430 185 → 430 200 = ___ m',
    hint: 'ΔN = 15 tenths (1.5 grid squares) × 100m = 1500m',
  },
];

export const GRID_DRILL_BY_ID: Record<string, GridDrillCase> = Object.fromEntries(
  GRID_DRILL_CASES.map((c) => [c.itemId, c])
);

export function createGridCoordsSeedItems(): SkillSeedItem[] {
  return GRID_DRILL_CASES.map((c) => ({
    itemId: c.itemId,
    label: c.label,
  }));
}
