import type { SkillSeedItem } from '../../core/types';

export type Hemisphere = 'N' | 'S';

export interface SunScenario {
  itemId: string;
  label: string;
  hour24: number;
  minute: number;
  hemisphere: Hemisphere;
  /** Compass-screen angle (0=top, 90=right, 180=bottom, 270=left) where the sun is positioned */
  sunScreenDeg: number;
  /** Target bearing to find: True North, or a specific landmark bearing relative to True North */
  questionType: 'north' | 'bearing';
  landmarkName?: string;
  landmarkScreenDeg?: number;
}

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function shortestAngularDiff(a: number, b: number): number {
  const diff = normalizeDeg(a - b);
  return diff > 180 ? 360 - diff : diff;
}

export function formatTime24(hour24: number, minute: number): string {
  const hh = String(hour24).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Returns the clockwise angle (0..360) on the watch dial for the hour hand.
 */
export function getWatchHourAngle(hour24: number, minute: number): number {
  return normalizeDeg(((hour24 % 12) + minute / 60) * 30);
}

/**
 * Returns the clockwise angle (0..360) on the watch dial that corresponds to True North
 * once the watch is properly aligned with the sun.
 *
 * Northern Hemisphere: point hour hand at sun -> bisector between hour hand & 12 is South; North is opposite (+180).
 * Southern Hemisphere: point 12 o'clock at sun -> bisector between 12 & hour hand is North.
 */
export function getNorthOnWatchDeg(
  hour24: number,
  minute: number,
  hemisphere: Hemisphere
): number {
  const decimalHour = hour24 + minute / 60;
  const northInNorth = normalizeDeg(decimalHour * 15);
  return hemisphere === 'N' ? northInNorth : normalizeDeg(northInNorth + 180);
}

/**
 * Computes the screen angle (0=top, clockwise) of True North when the watch is aligned to the sun.
 */
export function getTrueNorthScreenDeg(
  hour24: number,
  minute: number,
  hemisphere: Hemisphere,
  sunScreenDeg: number
): number {
  const watchAlignMark = hemisphere === 'N' ? getWatchHourAngle(hour24, minute) : 0;
  const alignedDialRotation = normalizeDeg(sunScreenDeg - watchAlignMark);
  const northOnWatch = getNorthOnWatchDeg(hour24, minute, hemisphere);
  return normalizeDeg(alignedDialRotation + northOnWatch);
}

/**
 * Given a screen angle for a landmark and the screen angle of True North,
 * returns the true compass bearing (0..360, where True North = 0°).
 */
export function getCompassBearing(
  landmarkScreenDeg: number,
  trueNorthScreenDeg: number
): number {
  return normalizeDeg(landmarkScreenDeg - trueNorthScreenDeg);
}

export function degToCardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(normalizeDeg(deg) / 45) % 8;
  return dirs[idx];
}

export const SUN_SCENARIOS: SunScenario[] = [
  {
    itemId: 'sun_n_0900',
    label: '09:00 Northern Hemisphere',
    hour24: 9,
    minute: 0,
    hemisphere: 'N',
    sunScreenDeg: 135,
    questionType: 'north',
  },
  {
    itemId: 'sun_n_1500',
    label: '15:00 Northern Hemisphere',
    hour24: 15,
    minute: 0,
    hemisphere: 'N',
    sunScreenDeg: 225,
    questionType: 'north',
  },
  {
    itemId: 'sun_n_0600',
    label: '06:00 Northern Hemisphere',
    hour24: 6,
    minute: 0,
    hemisphere: 'N',
    sunScreenDeg: 90,
    questionType: 'north',
  },
  {
    itemId: 'sun_n_1800',
    label: '18:00 Northern Hemisphere',
    hour24: 18,
    minute: 0,
    hemisphere: 'N',
    sunScreenDeg: 270,
    questionType: 'north',
  },
  {
    itemId: 'sun_s_0900',
    label: '09:00 Southern Hemisphere',
    hour24: 9,
    minute: 0,
    hemisphere: 'S',
    sunScreenDeg: 45,
    questionType: 'north',
  },
  {
    itemId: 'sun_s_1500',
    label: '15:00 Southern Hemisphere',
    hour24: 15,
    minute: 0,
    hemisphere: 'S',
    sunScreenDeg: 315,
    questionType: 'north',
  },
  {
    itemId: 'sun_bearing_ridge',
    label: 'Ridge Bearing (14:00 N)',
    hour24: 14,
    minute: 0,
    hemisphere: 'N',
    sunScreenDeg: 210,
    questionType: 'bearing',
    landmarkName: 'RIDGE PEAK',
    landmarkScreenDeg: 90,
  },
  {
    itemId: 'sun_bearing_camp',
    label: 'Basecamp Bearing (10:00 S)',
    hour24: 10,
    minute: 0,
    hemisphere: 'S',
    sunScreenDeg: 60,
    questionType: 'bearing',
    landmarkName: 'BASECAMP',
    landmarkScreenDeg: 240,
  },
];

export function createSunCompassSeedItems(): SkillSeedItem[] {
  return SUN_SCENARIOS.map((s) => ({
    itemId: s.itemId,
    label: s.label,
  }));
}
