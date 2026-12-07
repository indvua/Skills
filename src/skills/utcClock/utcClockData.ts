import type { SkillSeedItem } from '../../core/types';

export interface UtcZone {
  offset: number;
  code: string;
  hub: string;
  city: string;
  region: string;
}

export const UTC_ZONES: UtcZone[] = [
  { offset: -8, code: 'PST', hub: 'LAX', city: 'Los Angeles', region: 'US Pacific' },
  { offset: -7, code: 'MST', hub: 'DEN', city: 'Denver', region: 'US Mountain' },
  { offset: -6, code: 'CST', hub: 'ORD', city: 'Chicago', region: 'US Central' },
  { offset: -5, code: 'EST', hub: 'JFK', city: 'New York', region: 'US Eastern' },
  { offset: -4, code: 'AST', hub: 'SJU', city: 'San Juan', region: 'Atlantic' },
  { offset: -3, code: 'BRT', hub: 'GRU', city: 'São Paulo', region: 'South America' },
  { offset: -2, code: 'FNT', hub: 'FNT', city: 'Mid-Atlantic', region: 'Atlantic' },
  { offset: -1, code: 'AZOT', hub: 'PDL', city: 'Azores', region: 'North Atlantic' },
  { offset: 0, code: 'UTC', hub: 'LHR', city: 'London / Zulu', region: 'Prime Meridian' },
  { offset: 1, code: 'CET', hub: 'FRA', city: 'Frankfurt', region: 'Central Europe' },
  { offset: 2, code: 'EET', hub: 'CAI', city: 'Cairo', region: 'Eastern Europe' },
  { offset: 3, code: 'TRT', hub: 'IST', city: 'Istanbul', region: 'Eurasia' },
  { offset: 4, code: 'GST', hub: 'DXB', city: 'Dubai', region: 'Gulf' },
  { offset: 5, code: 'PKT', hub: 'KHI', city: 'Karachi', region: 'West Asia' },
  { offset: 6, code: 'BST', hub: 'DAC', city: 'Dhaka', region: 'South Asia' },
  { offset: 7, code: 'ICT', hub: 'BKK', city: 'Bangkok', region: 'Indochina' },
  { offset: 8, code: 'SGT', hub: 'SIN', city: 'Singapore', region: 'East Asia' },
  { offset: 9, code: 'JST', hub: 'HND', city: 'Tokyo', region: 'Japan / Korea' },
];

export const UTC_ZONE_MAP: Record<number, UtcZone> = Object.fromEntries(
  UTC_ZONES.map((z) => [z.offset, z])
);

export const QUICK_HUB_OFFSETS = [-8, -5, 0, 1, 4, 8, 9] as const;

export function clampOffset(offset: number): number {
  return Math.max(-8, Math.min(9, Math.round(offset)));
}

export function formatOffsetLabel(offset: number): string {
  if (offset === 0) return 'UTC+0';
  return offset > 0 ? `UTC+${offset}` : `UTC${offset}`;
}

export function format24h(hour: number, minute: number): string {
  const h = ((hour % 24) + 24) % 24;
  const m = ((minute % 60) + 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatMilitaryCompact(
  hour: number,
  minute: number,
  isZulu = false
): string {
  const h = ((hour % 24) + 24) % 24;
  const m = ((minute % 60) + 60) % 60;
  return `${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}${isZulu ? 'Z' : ' HRS'}`;
}

export function format12h(
  hour: number,
  minute: number
): { label: string; hour12: number; minute: number; period: 'AM' | 'PM' } {
  const h = ((hour % 24) + 24) % 24;
  const m = ((minute % 60) + 60) % 60;
  const period: 'AM' | 'PM' = h < 12 ? 'AM' : 'PM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return {
    label: `${hour12}:${String(m).padStart(2, '0')} ${period}`,
    hour12,
    minute: m,
    period,
  };
}

const NUMBER_WORDS: Record<number, string> = {
  0: 'ZERO',
  1: 'ONE',
  2: 'TWO',
  3: 'THREE',
  4: 'FOUR',
  5: 'FIVE',
  6: 'SIX',
  7: 'SEVEN',
  8: 'EIGHT',
  9: 'NINE',
  10: 'TEN',
  11: 'ELEVEN',
  12: 'TWELVE',
  13: 'THIRTEEN',
  14: 'FOURTEEN',
  15: 'FIFTEEN',
  16: 'SIXTEEN',
  17: 'SEVENTEEN',
  18: 'EIGHTEEN',
  19: 'NINETEEN',
  20: 'TWENTY',
  21: 'TWENTY-ONE',
  22: 'TWENTY-TWO',
  23: 'TWENTY-THREE',
  30: 'THIRTY',
  45: 'FORTY-FIVE',
};

export function militarySpoken(hour: number, minute: number): string {
  const h = ((hour % 24) + 24) % 24;
  const m = ((minute % 60) + 60) % 60;
  const hourPart = h < 10 ? `ZERO-${NUMBER_WORDS[h]}` : (NUMBER_WORDS[h] ?? String(h));
  if (m === 0) {
    return `${hourPart} HUNDRED`;
  }
  const minPart =
    m < 10
      ? `ZERO-${NUMBER_WORDS[m] ?? String(m)}`
      : (NUMBER_WORDS[m] ?? String(m).padStart(2, '0'));
  return `${hourPart} ${minPart}`;
}

export function convertTimezone(
  hour: number,
  minute: number,
  fromOffset: number,
  toOffset: number
): { hour: number; minute: number; dayShift: -1 | 0 | 1; deltaHours: number } {
  const deltaHours = toOffset - fromOffset;
  const totalMin = hour * 60 + minute + deltaHours * 60;
  const dayShift = Math.floor(totalMin / 1440) as -1 | 0 | 1;
  const wrappedMin = ((totalMin % 1440) + 1440) % 1440;
  return {
    hour: Math.floor(wrappedMin / 60),
    minute: wrappedMin % 60,
    dayShift,
    deltaHours,
  };
}

export function formatDayShift(dayShift: -1 | 0 | 1): string {
  if (dayShift === 1) return '+1 DAY';
  if (dayShift === -1) return '-1 DAY';
  return 'SAME DAY';
}

export type UtcDrillMode = 'MIL_TO_12' | '12_TO_MIL' | 'ZULU_CONVERT' | 'CROSS_TZ';

export interface UtcDrillQuestion {
  itemId: string;
  mode: UtcDrillMode;
  categoryLabel: string;
  promptTitle: string;
  originHour: number;
  originMinute: number;
  originOffset: number;
  targetOffset: number;
  originHub: string;
  targetHub: string;
  showAnalogHint: boolean;
  expected: string;
  choices: string[];
  explanation: string;
}

interface UtcSeedSpec {
  itemId: string;
  label: string;
  mode: UtcDrillMode;
}

export const UTC_SEED_SPECS: UtcSeedSpec[] = [
  { itemId: 'utc_mil_midnight', label: '00:xx Midnight 24h', mode: 'MIL_TO_12' },
  { itemId: 'utc_mil_morning', label: 'Morning 24h <-> 12h', mode: '12_TO_MIL' },
  { itemId: 'utc_mil_noon', label: '12:xx Noon 24h', mode: 'MIL_TO_12' },
  { itemId: 'utc_mil_afternoon', label: 'Afternoon +12 Rule (13–17)', mode: 'MIL_TO_12' },
  { itemId: 'utc_mil_evening', label: 'Evening +12 Rule (18–23)', mode: '12_TO_MIL' },
  { itemId: 'utc_to_zulu', label: 'Local -> UTC (Zulu)', mode: 'ZULU_CONVERT' },
  { itemId: 'utc_from_zulu', label: 'UTC (Zulu) -> Local', mode: 'ZULU_CONVERT' },
  { itemId: 'utc_west_to_east', label: 'Americas -> Europe/Gulf', mode: 'CROSS_TZ' },
  { itemId: 'utc_east_to_west', label: 'Asia -> Europe/Americas', mode: 'CROSS_TZ' },
  { itemId: 'utc_rollover_next', label: 'Forward +1 Day Rollover', mode: 'CROSS_TZ' },
  { itemId: 'utc_rollover_prev', label: 'Backward -1 Day Rollover', mode: 'CROSS_TZ' },
  { itemId: 'utc_flight_window', label: 'Global Flight / Meeting Sync', mode: 'CROSS_TZ' },
];

export function createUtcClockSeedItems(): SkillSeedItem[] {
  return UTC_SEED_SPECS.map((s) => ({ itemId: s.itemId, label: s.label }));
}

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildDistinctChoices(
  expected: string,
  candidates: string[],
  fallbackGenerator: () => string
): string[] {
  const unique = new Set<string>([expected]);
  for (const c of candidates) {
    if (unique.size >= 4) break;
    if (c && c !== expected) unique.add(c);
  }
  let guard = 0;
  while (unique.size < 4 && guard < 40) {
    guard += 1;
    const candidate = fallbackGenerator();
    if (candidate && candidate !== expected) unique.add(candidate);
  }
  return Array.from(unique).sort(() => Math.random() - 0.5);
}

const MINUTES_POOL = [0, 15, 30, 45] as const;

export function generateUtcDrillQuestion(itemId?: string): UtcDrillQuestion {
  const spec =
    UTC_SEED_SPECS.find((s) => s.itemId === itemId) ?? pickRandom(UTC_SEED_SPECS);

  const minute = pickRandom(MINUTES_POOL);

  if (spec.mode === 'MIL_TO_12') {
    let hour = 15;
    if (spec.itemId === 'utc_mil_midnight') hour = 0;
    else if (spec.itemId === 'utc_mil_noon') hour = 12;
    else hour = 13 + Math.floor(Math.random() * 11); // 13..23

    const ans = format12h(hour, minute);
    const expected = ans.label;
    const flippedPeriod: 'AM' | 'PM' = ans.period === 'AM' ? 'PM' : 'AM';
    const wrongHour12Plus1 = ans.hour12 === 12 ? 1 : ans.hour12 + 1;
    const wrongHour12Minus1 = ans.hour12 === 1 ? 12 : ans.hour12 - 1;
    const wrongSub10 = hour >= 10 ? hour - 10 : hour + 10;

    const candidates = [
      `${ans.hour12}:${String(minute).padStart(2, '0')} ${flippedPeriod}`,
      `${wrongHour12Plus1}:${String(minute).padStart(2, '0')} ${ans.period}`,
      `${wrongHour12Minus1}:${String(minute).padStart(2, '0')} ${ans.period}`,
      `${wrongSub10 % 12 || 12}:${String(minute).padStart(2, '0')} ${ans.period}`,
    ];

    const choices = buildDistinctChoices(expected, candidates, () => {
      const rh = 1 + Math.floor(Math.random() * 12);
      const rp = Math.random() < 0.5 ? 'AM' : 'PM';
      return `${rh}:${String(minute).padStart(2, '0')} ${rp}`;
    });

    const ruleText =
      hour === 0
        ? '00:XX IS 12:XX AM (MIDNIGHT)'
        : hour === 12
          ? '12:XX IS 12:XX PM (NOON)'
          : `${hour} − 12 = ${ans.hour12} PM`;

    return {
      itemId: spec.itemId,
      mode: 'MIL_TO_12',
      categoryLabel: '24H → 12H CLOCK',
      promptTitle: `CONVERT ${format24h(hour, minute)} MILITARY TO 12-HOUR`,
      originHour: hour,
      originMinute: minute,
      originOffset: 0,
      targetOffset: 0,
      originHub: '24H',
      targetHub: '12H',
      showAnalogHint: true,
      expected,
      choices,
      explanation: `${format24h(hour, minute)} = ${expected} (${ruleText})`,
    };
  }

  if (spec.mode === '12_TO_MIL') {
    let hour = 19;
    if (spec.itemId === 'utc_mil_morning') {
      hour = Math.floor(Math.random() * 12); // 0..11
    } else {
      hour = 18 + Math.floor(Math.random() * 6); // 18..23
    }

    const prompt12 = format12h(hour, minute);
    const expected = format24h(hour, minute);
    const candidates = [
      format24h((hour + 12) % 24, minute),
      format24h((hour + 1) % 24, minute),
      format24h((hour + 23) % 24, minute),
      format24h(prompt12.hour12, minute),
    ];

    const choices = buildDistinctChoices(expected, candidates, () =>
      format24h(Math.floor(Math.random() * 24), minute)
    );

    const ruleText =
      hour === 0
        ? '12 AM MIDNIGHT = 00:XX'
        : hour < 12
          ? 'AM KEEPS SAME HOUR (PAD TO 2 DIGITS)'
          : `${prompt12.hour12} + 12 = ${hour}`;

    return {
      itemId: spec.itemId,
      mode: '12_TO_MIL',
      categoryLabel: '12H → 24H CLOCK',
      promptTitle: `CONVERT ${prompt12.label} TO 24-HOUR MILITARY`,
      originHour: hour,
      originMinute: minute,
      originOffset: 0,
      targetOffset: 0,
      originHub: '12H',
      targetHub: '24H',
      showAnalogHint: false,
      expected,
      choices,
      explanation: `${prompt12.label} = ${expected} (${ruleText})`,
    };
  }

  if (spec.mode === 'ZULU_CONVERT') {
    const nonZeroZones = UTC_ZONES.filter((z) => z.offset !== 0);
    const localZone = pickRandom(nonZeroZones);
    const toZulu = spec.itemId === 'utc_to_zulu';

    const fromOffset = toZulu ? localZone.offset : 0;
    const toOffset = toZulu ? 0 : localZone.offset;
    const originHub = toZulu ? localZone.hub : 'ZULU';
    const targetHub = toZulu ? 'ZULU' : localZone.hub;

    const hour = Math.floor(Math.random() * 24);
    const res = convertTimezone(hour, minute, fromOffset, toOffset);
    const expected = `${format24h(res.hour, res.minute)} (${formatDayShift(res.dayShift)})`;

    // Wrong sign error: subtracting instead of adding or vice versa
    const wrongSign = convertTimezone(hour, minute, toOffset, fromOffset);
    const wrongHourPlus1 = convertTimezone(hour, minute, fromOffset, toOffset + 1);
    const wrongDayFlip: -1 | 0 | 1 = res.dayShift === 0 ? 1 : 0;

    const candidates = [
      `${format24h(wrongSign.hour, wrongSign.minute)} (${formatDayShift(wrongSign.dayShift)})`,
      `${format24h(wrongHourPlus1.hour, wrongHourPlus1.minute)} (${formatDayShift(wrongHourPlus1.dayShift)})`,
      `${format24h(res.hour, res.minute)} (${formatDayShift(wrongDayFlip)})`,
    ];

    const choices = buildDistinctChoices(expected, candidates, () => {
      const rh = Math.floor(Math.random() * 24);
      const ds = pickRandom([-1, 0, 1] as const);
      return `${format24h(rh, minute)} (${formatDayShift(ds)})`;
    });

    const signOp = res.deltaHours >= 0 ? `+${res.deltaHours}H` : `${res.deltaHours}H`;

    return {
      itemId: spec.itemId,
      mode: 'ZULU_CONVERT',
      categoryLabel: 'ZULU (UTC+0) SYNC',
      promptTitle: `${originHub} (${formatOffsetLabel(fromOffset)}) IS ${format24h(hour, minute)} → ${targetHub} (${formatOffsetLabel(toOffset)})?`,
      originHour: hour,
      originMinute: minute,
      originOffset: fromOffset,
      targetOffset: toOffset,
      originHub,
      targetHub,
      showAnalogHint: false,
      expected,
      choices,
      explanation: `${format24h(hour, minute)} ${formatOffsetLabel(fromOffset)} ${signOp} = ${expected}`,
    };
  }

  // CROSS_TZ scenarios
  let fromZone = UTC_ZONE_MAP[-5];
  let toZone = UTC_ZONE_MAP[1];
  let hour = 14;

  if (spec.itemId === 'utc_west_to_east') {
    fromZone = pickRandom(UTC_ZONES.filter((z) => z.offset <= -3));
    toZone = pickRandom(UTC_ZONES.filter((z) => z.offset >= 0 && z.offset <= 4));
    hour = 8 + Math.floor(Math.random() * 9); // 08..16
  } else if (spec.itemId === 'utc_east_to_west') {
    fromZone = pickRandom(UTC_ZONES.filter((z) => z.offset >= 4));
    toZone = pickRandom(UTC_ZONES.filter((z) => z.offset <= 1 && z.offset >= -8));
    hour = 13 + Math.floor(Math.random() * 8); // 13..20
  } else if (spec.itemId === 'utc_rollover_next') {
    fromZone = pickRandom(UTC_ZONES.filter((z) => z.offset <= -4));
    toZone = pickRandom(UTC_ZONES.filter((z) => z.offset >= 4));
    hour = 17 + Math.floor(Math.random() * 6); // 17..22 -> guarantees +1 DAY
  } else if (spec.itemId === 'utc_rollover_prev') {
    fromZone = pickRandom(UTC_ZONES.filter((z) => z.offset >= 5));
    toZone = pickRandom(UTC_ZONES.filter((z) => z.offset <= -5));
    hour = 1 + Math.floor(Math.random() * 6); // 01..06 -> guarantees -1 DAY
  } else {
    fromZone = pickRandom(UTC_ZONES);
    const others = UTC_ZONES.filter((z) => Math.abs(z.offset - fromZone.offset) >= 3);
    toZone = pickRandom(others);
    hour = Math.floor(Math.random() * 24);
  }

  const res = convertTimezone(hour, minute, fromZone.offset, toZone.offset);
  const expected = `${format24h(res.hour, res.minute)} (${formatDayShift(res.dayShift)})`;

  const wrongSign = convertTimezone(hour, minute, toZone.offset, fromZone.offset);
  const wrongOffByOne = convertTimezone(hour, minute, fromZone.offset, toZone.offset + 1);
  const wrongDayShift: -1 | 0 | 1 = res.dayShift === 0 ? 1 : 0;

  const candidates = [
    `${format24h(wrongSign.hour, wrongSign.minute)} (${formatDayShift(wrongSign.dayShift)})`,
    `${format24h(wrongOffByOne.hour, wrongOffByOne.minute)} (${formatDayShift(wrongOffByOne.dayShift)})`,
    `${format24h(res.hour, res.minute)} (${formatDayShift(wrongDayShift)})`,
  ];

  const choices = buildDistinctChoices(expected, candidates, () => {
    const rh = Math.floor(Math.random() * 24);
    const ds = pickRandom([-1, 0, 1] as const);
    return `${format24h(rh, minute)} (${formatDayShift(ds)})`;
  });

  const zulu = convertTimezone(hour, minute, fromZone.offset, 0);
  const deltaStr = res.deltaHours >= 0 ? `+${res.deltaHours}H` : `${res.deltaHours}H`;

  return {
    itemId: spec.itemId,
    mode: 'CROSS_TZ',
    categoryLabel: 'CROSS-TIMEZONE MEETING',
    promptTitle: `MEETING AT ${format24h(hour, minute)} ${fromZone.hub} (${formatOffsetLabel(fromZone.offset)}) → ${toZone.hub} (${formatOffsetLabel(toZone.offset)})`,
    originHour: hour,
    originMinute: minute,
    originOffset: fromZone.offset,
    targetOffset: toZone.offset,
    originHub: fromZone.hub,
    targetHub: toZone.hub,
    showAnalogHint: false,
    expected,
    choices,
    explanation: `ZULU BRIDGE: ${format24h(zulu.hour, zulu.minute)}Z (${deltaStr} NET) → ${expected}`,
  };
}
