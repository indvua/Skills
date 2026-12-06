import type { SkillSeedItem } from '../../core/types';

export interface FingerSpec {
  bitIndex: number; // 9 (MSB, 512) down to 0 (LSB, 1)
  weight: number;
  hand: 'left' | 'right';
  name: string;
  shortcut: string;
}

/** Ordered left-to-right across two hands facing downward (thumbs inward). */
export const FINGERS_LEFT_TO_RIGHT: readonly FingerSpec[] = [
  { bitIndex: 9, weight: 512, hand: 'left', name: 'L Pinky', shortcut: '1' },
  { bitIndex: 8, weight: 256, hand: 'left', name: 'L Ring', shortcut: '2' },
  { bitIndex: 7, weight: 128, hand: 'left', name: 'L Middle', shortcut: '3' },
  { bitIndex: 6, weight: 64, hand: 'left', name: 'L Index', shortcut: '4' },
  { bitIndex: 5, weight: 32, hand: 'left', name: 'L Thumb', shortcut: '5' },
  { bitIndex: 4, weight: 16, hand: 'right', name: 'R Thumb', shortcut: '6' },
  { bitIndex: 3, weight: 8, hand: 'right', name: 'R Index', shortcut: '7' },
  { bitIndex: 2, weight: 4, hand: 'right', name: 'R Middle', shortcut: '8' },
  { bitIndex: 1, weight: 2, hand: 'right', name: 'R Ring', shortcut: '9' },
  { bitIndex: 0, weight: 1, hand: 'right', name: 'R Pinky', shortcut: '0' },
];

export function maskToDecimal(mask: number): number {
  return mask & 0x3ff;
}

export function isBitSet(mask: number, bitIndex: number): boolean {
  return ((mask >> bitIndex) & 1) === 1;
}

export function toggleBit(mask: number, bitIndex: number): number {
  return (mask ^ (1 << bitIndex)) & 0x3ff;
}

export function toBinary10(value: number): string {
  return (value & 0x3ff).toString(2).padStart(10, '0');
}

/** Curated FSRS items: single powers of 2 plus classic multi-bit combos up to 1023. */
export const BINARY_CHALLENGE_VALUES: readonly number[] = [
  1, 2, 4, 8, 16, 32, 64, 128, 256, 512,
  3, 5, 6, 9, 10, 12, 15, 21, 27, 31,
  42, 55, 63, 73, 85, 99, 127, 170, 200, 255,
  314, 404, 511, 666, 768, 1023,
];

export function createBinarySeedItems(): SkillSeedItem[] {
  return BINARY_CHALLENGE_VALUES.map((val) => ({
    itemId: `bin_${val}`,
    label: `${val} (${toBinary10(val)})`,
  }));
}

export function valueFromBinaryItemId(itemId: string): number {
  const n = Number(itemId.replace(/^bin_/, ''));
  return Number.isFinite(n) && n >= 0 && n <= 1023 ? n : 42;
}
