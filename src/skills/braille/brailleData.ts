import type { SkillSeedItem } from '../../core/types';

export interface BrailleEntry {
  letter: string;
  dots: readonly number[]; // 1..6
  mask: number; // bit (dot-1)
  group: 'A-J (Base)' | 'K-T (+Dot 3)' | 'U-Z (+Dot 6)';
}

function dotsToMask(dots: readonly number[]): number {
  return dots.reduce((acc, d) => acc | (1 << (d - 1)), 0);
}

const RAW_BRAILLE: Array<[string, number[], BrailleEntry['group']]> = [
  ['A', [1], 'A-J (Base)'],
  ['B', [1, 2], 'A-J (Base)'],
  ['C', [1, 4], 'A-J (Base)'],
  ['D', [1, 4, 5], 'A-J (Base)'],
  ['E', [1, 5], 'A-J (Base)'],
  ['F', [1, 2, 4], 'A-J (Base)'],
  ['G', [1, 2, 4, 5], 'A-J (Base)'],
  ['H', [1, 2, 5], 'A-J (Base)'],
  ['I', [2, 4], 'A-J (Base)'],
  ['J', [2, 4, 5], 'A-J (Base)'],
  ['K', [1, 3], 'K-T (+Dot 3)'],
  ['L', [1, 2, 3], 'K-T (+Dot 3)'],
  ['M', [1, 3, 4], 'K-T (+Dot 3)'],
  ['N', [1, 3, 4, 5], 'K-T (+Dot 3)'],
  ['O', [1, 3, 5], 'K-T (+Dot 3)'],
  ['P', [1, 2, 3, 4], 'K-T (+Dot 3)'],
  ['Q', [1, 2, 3, 4, 5], 'K-T (+Dot 3)'],
  ['R', [1, 2, 3, 5], 'K-T (+Dot 3)'],
  ['S', [2, 3, 4], 'K-T (+Dot 3)'],
  ['T', [2, 3, 4, 5], 'K-T (+Dot 3)'],
  ['U', [1, 3, 6], 'U-Z (+Dot 6)'],
  ['V', [1, 2, 3, 6], 'U-Z (+Dot 6)'],
  ['W', [2, 4, 5, 6], 'U-Z (+Dot 6)'],
  ['X', [1, 3, 4, 6], 'U-Z (+Dot 6)'],
  ['Y', [1, 3, 4, 5, 6], 'U-Z (+Dot 6)'],
  ['Z', [1, 3, 5, 6], 'U-Z (+Dot 6)'],
];

export const BRAILLE_ENTRIES: readonly BrailleEntry[] = RAW_BRAILLE.map(
  ([letter, dots, group]) => ({
    letter,
    dots,
    mask: dotsToMask(dots),
    group,
  })
);

export const BRAILLE_BY_LETTER: Record<string, BrailleEntry> = Object.fromEntries(
  BRAILLE_ENTRIES.map((e) => [e.letter, e])
);

export const BRAILLE_BY_MASK: Record<number, BrailleEntry> = Object.fromEntries(
  BRAILLE_ENTRIES.map((e) => [e.mask, e])
);

/** Keyboard mapping: F D S -> dots 1 2 3 (left col), J K L -> dots 4 5 6 (right col). */
export const BRAILLE_DOT_LAYOUT: ReadonlyArray<{
  dot: number;
  key: string;
  col: 0 | 1;
  row: 0 | 1 | 2;
}> = [
  { dot: 1, key: 'F', col: 0, row: 0 },
  { dot: 4, key: 'J', col: 1, row: 0 },
  { dot: 2, key: 'D', col: 0, row: 1 },
  { dot: 5, key: 'K', col: 1, row: 1 },
  { dot: 3, key: 'S', col: 0, row: 2 },
  { dot: 6, key: 'L', col: 1, row: 2 },
];

export function toggleBrailleDot(mask: number, dot: number): number {
  return mask ^ (1 << (dot - 1));
}

export function isBrailleDotSet(mask: number, dot: number): boolean {
  return ((mask >> (dot - 1)) & 1) === 1;
}

export function createBrailleSeedItems(): SkillSeedItem[] {
  return BRAILLE_ENTRIES.map((e) => ({
    itemId: `braille_${e.letter}`,
    label: `${e.letter} (dots ${e.dots.join(',')})`,
  }));
}

export function letterFromBrailleItemId(itemId: string): string {
  return itemId.replace(/^braille_/, '');
}
