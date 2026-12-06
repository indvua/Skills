import type { SkillSeedItem } from '../../core/types';

export interface LuhnCell {
  index: number;
  digit: number;
  doubled: boolean;
  rawDoubled: number;
  contribution: number;
}

export function analyzeLuhn(digits: number[]): {
  cells: LuhnCell[];
  sum: number;
  valid: boolean;
} {
  const len = digits.length;
  const cells: LuhnCell[] = digits.map((digit, index) => {
    const posFromRight = len - 1 - index;
    const doubled = posFromRight % 2 === 1;
    const rawDoubled = doubled ? digit * 2 : digit;
    const contribution = doubled && rawDoubled > 9 ? rawDoubled - 9 : rawDoubled;
    return { index, digit, doubled, rawDoubled, contribution };
  });
  const sum = cells.reduce((acc, c) => acc + c.contribution, 0);
  return { cells, sum, valid: sum % 10 === 0 };
}

export function computeLuhnCheckDigit(prefix15: number[]): number {
  const withZero = [...prefix15, 0];
  const { sum } = analyzeLuhn(withZero);
  return (10 - (sum % 10)) % 10;
}

export function generateValidLuhn16(): number[] {
  const prefix: number[] = [4]; // Visa-style prefix
  for (let i = 1; i < 15; i += 1) {
    prefix.push(Math.floor(Math.random() * 10));
  }
  return [...prefix, computeLuhnCheckDigit(prefix)];
}

export function formatDigits4(digits: number[]): string {
  return digits
    .map((d, i) => (i > 0 && i % 4 === 0 ? ` ${d}` : String(d)))
    .join('');
}

export interface LuhnDrillCase {
  itemId: string;
  mode: 'checkDigit' | 'validate';
  digits: number[]; // 16 digits (last is check digit; in checkDigit mode, last is expected)
  isValid: boolean;
}

export const LUHN_SEED_CASES: readonly LuhnDrillCase[] = [
  {
    itemId: 'luhn_check_4532015112830366',
    mode: 'checkDigit',
    digits: [4, 5, 3, 2, 0, 1, 5, 1, 1, 2, 8, 3, 0, 3, 6, 6],
    isValid: true,
  },
  {
    itemId: 'luhn_check_4916338506082832',
    mode: 'checkDigit',
    digits: [4, 9, 1, 6, 3, 3, 8, 5, 0, 6, 0, 8, 2, 8, 3, 2],
    isValid: true,
  },
  {
    itemId: 'luhn_check_5425233430109903',
    mode: 'checkDigit',
    digits: [5, 4, 2, 5, 2, 3, 3, 4, 3, 0, 1, 0, 9, 9, 0, 3],
    isValid: true,
  },
  {
    itemId: 'luhn_val_4111111111111111',
    mode: 'validate',
    digits: [4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    isValid: true,
  },
  {
    itemId: 'luhn_val_4111111111111112',
    mode: 'validate',
    digits: [4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    isValid: false,
  },
  {
    itemId: 'luhn_val_5500000000000004',
    mode: 'validate',
    digits: [5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4],
    isValid: true,
  },
  {
    itemId: 'luhn_val_5500000000000009',
    mode: 'validate',
    digits: [5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9],
    isValid: false,
  },
  {
    itemId: 'luhn_check_4000000000000002',
    mode: 'checkDigit',
    digits: [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
    isValid: true,
  },
];

export function createLuhnSeedItems(): SkillSeedItem[] {
  return LUHN_SEED_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${formatDigits4(c.digits)} (${c.isValid ? 'VALID' : 'INVALID'})`,
  }));
}

export function randomLuhnCase(preferredItemId?: string): LuhnDrillCase {
  if (preferredItemId) {
    const found = LUHN_SEED_CASES.find((c) => c.itemId === preferredItemId);
    if (found) return found;
  }
  const mode: 'checkDigit' | 'validate' =
    Math.random() < 0.5 ? 'checkDigit' : 'validate';
  const validDigits = generateValidLuhn16();
  if (mode === 'checkDigit') {
    return {
      itemId: `luhn_check_${validDigits.join('')}`,
      mode: 'checkDigit',
      digits: validDigits,
      isValid: true,
    };
  }
  const makeValid = Math.random() < 0.5;
  if (makeValid) {
    return {
      itemId: `luhn_val_${validDigits.join('')}`,
      mode: 'validate',
      digits: validDigits,
      isValid: true,
    };
  }
  const corrupted = [...validDigits];
  const errIdx = Math.floor(Math.random() * 16);
  corrupted[errIdx] = (corrupted[errIdx] + 1 + Math.floor(Math.random() * 8)) % 10;
  return {
    itemId: `luhn_val_${corrupted.join('')}`,
    mode: 'validate',
    digits: corrupted,
    isValid: false,
  };
}
