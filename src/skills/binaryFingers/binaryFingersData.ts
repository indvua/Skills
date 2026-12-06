import type { SkillSeedItem } from '../../core/types';

export interface FingerBit {
  bitIndex: number;
  value: number;
  hand: 'L' | 'R';
  finger: string;
  keyLabel: string;
  keyCode: string;
}

export const FINGER_BITS: FingerBit[] = [
  { bitIndex: 9, value: 512, hand: 'L', finger: 'Pinky', keyLabel: 'A', keyCode: 'KeyA' },
  { bitIndex: 8, value: 256, hand: 'L', finger: 'Ring', keyLabel: 'S', keyCode: 'KeyS' },
  { bitIndex: 7, value: 128, hand: 'L', finger: 'Middle', keyLabel: 'D', keyCode: 'KeyD' },
  { bitIndex: 6, value: 64, hand: 'L', finger: 'Index', keyLabel: 'F', keyCode: 'KeyF' },
  { bitIndex: 5, value: 32, hand: 'L', finger: 'Thumb', keyLabel: 'G', keyCode: 'KeyG' },
  { bitIndex: 4, value: 16, hand: 'R', finger: 'Thumb', keyLabel: 'H', keyCode: 'KeyH' },
  { bitIndex: 3, value: 8, hand: 'R', finger: 'Index', keyLabel: 'J', keyCode: 'KeyJ' },
  { bitIndex: 2, value: 4, hand: 'R', finger: 'Middle', keyLabel: 'K', keyCode: 'KeyK' },
  { bitIndex: 1, value: 2, hand: 'R', finger: 'Ring', keyLabel: 'L', keyCode: 'KeyL' },
  { bitIndex: 0, value: 1, hand: 'R', finger: 'Pinky', keyLabel: ';', keyCode: 'Semicolon' },
];

export const SEED_TARGETS = [
  1, 2, 4, 8, 16, 32, 64, 128, 256, 512,
  3, 5, 10, 15, 21, 31, 42, 63, 85, 127,
  170, 255, 300, 404, 511, 682, 768, 999, 1023,
];

export function createBinaryFingersSeedItems(): SkillSeedItem[] {
  return SEED_TARGETS.map((n) => ({
    itemId: `bin_${n}`,
    label: `${n} (0x${n.toString(16).toUpperCase().padStart(2, '0')})`,
  }));
}

export function valueFromBinaryItemId(itemId: string): number {
  const parsed = Number(itemId.replace('bin_', ''));
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 1023 ? parsed : 42;
}

export function formatBinary10(value: number): string {
  const bin = value.toString(2).padStart(10, '0');
  return `${bin.slice(0, 5)} ${bin.slice(5)}`;
}

export function formatHex3(value: number): string {
  return `0x${value.toString(16).toUpperCase().padStart(3, '0')}`;
}
