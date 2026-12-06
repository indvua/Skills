import type { SkillSeedItem } from '../../core/types';

export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const SHORT_WEEKDAYS = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export interface DoomsdayDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface DoomsdayBreakdown {
  centuryAnchor: number;
  yy: number;
  twelves: number;
  remainder: number;
  fours: number;
  yearDoomsday: number;
  monthAnchorDay: number;
  dayOffset: number;
  weekdayIndex: number;
  weekdayName: string;
  isLeap: boolean;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month - 1] ?? 30;
}

export function getCenturyAnchor(year: number): number {
  const century = Math.floor(year / 100);
  return (5 * (century % 4) + 2) % 7;
}

export function getMonthAnchorDay(month: number, year: number): number {
  const leap = isLeapYear(year);
  switch (month) {
    case 1:
      return leap ? 4 : 3;
    case 2:
      return leap ? 29 : 28;
    case 3:
      return 14;
    case 4:
      return 4;
    case 5:
      return 9;
    case 6:
      return 6;
    case 7:
      return 11;
    case 8:
      return 8;
    case 9:
      return 5;
    case 10:
      return 10;
    case 11:
      return 7;
    case 12:
      return 12;
    default:
      return 14;
  }
}

export function calculateDoomsdayBreakdown({
  year,
  month,
  day,
}: DoomsdayDate): DoomsdayBreakdown {
  const centuryAnchor = getCenturyAnchor(year);
  const yy = year % 100;
  const twelves = Math.floor(yy / 12);
  const remainder = yy % 12;
  const fours = Math.floor(remainder / 4);
  const yearDoomsday = (centuryAnchor + twelves + remainder + fours) % 7;

  const monthAnchorDay = getMonthAnchorDay(month, year);
  const dayOffset = day - monthAnchorDay;
  const weekdayIndex = (((yearDoomsday + dayOffset) % 7) + 7) % 7;

  return {
    centuryAnchor,
    yy,
    twelves,
    remainder,
    fours,
    yearDoomsday,
    monthAnchorDay,
    dayOffset,
    weekdayIndex,
    weekdayName: WEEKDAYS[weekdayIndex],
    isLeap: isLeapYear(year),
  };
}

export function formatDoomsdayDate({ year, month, day }: DoomsdayDate): string {
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

export function generateRandomDate(options?: {
  minYear?: number;
  maxYear?: number;
  targetMonth?: number;
}): DoomsdayDate {
  const minYear = options?.minYear ?? 1900;
  const maxYear = options?.maxYear ?? 2099;
  const year = minYear + Math.floor(Math.random() * (maxYear - minYear + 1));
  const month = options?.targetMonth ?? 1 + Math.floor(Math.random() * 12);
  const maxDay = getDaysInMonth(year, month);
  const day = 1 + Math.floor(Math.random() * maxDay);
  return { year, month, day };
}

/** 12 month-anchor FSRS items so every month's anchor date is tracked. */
export function createDoomsdaySeedItems(): SkillSeedItem[] {
  return MONTH_NAMES.map((name, idx) => ({
    itemId: `doomsday_month_${idx + 1}`,
    label: `${name} Anchor`,
  }));
}

export function monthFromDoomsdayItemId(itemId: string): number {
  const parsed = Number(itemId.replace(/^doomsday_month_/, ''));
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 12 ? parsed : 1;
}
