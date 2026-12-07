import type { SkillSeedItem } from '../../core/types';

export type DivisibilityDivisor = 3 | 4 | 6 | 8 | 9 | 11;

export const DIVISORS: readonly DivisibilityDivisor[] = [3, 4, 6, 8, 9, 11];

export interface DivisorRuleSpec {
  divisor: DivisibilityDivisor;
  shortRule: string;
  mentalHack: string;
  example: string;
}

export const DIVISOR_RULES: readonly DivisorRuleSpec[] = [
  {
    divisor: 3,
    shortRule: 'DIGIT SUM ÷ 3',
    mentalHack: 'Add all digits (cast out 3, 6, 9 pairs as you go).',
    example: '48,312 → 4+8+3+1+2 = 18 (÷3 OK)',
  },
  {
    divisor: 4,
    shortRule: 'LAST 2 DIGITS ÷ 4',
    mentalHack: 'Ignore front digits. Halve last 2 digits twice, or check even-tens + 0/4/8.',
    example: '73,928 → 28 ÷ 4 = 7 (OK)',
  },
  {
    divisor: 6,
    shortRule: 'EVEN + DIGIT SUM ÷ 3',
    mentalHack: 'Must pass BOTH: ends in 0/2/4/6/8 AND digit sum ÷ 3.',
    example: '51,432 → even & sum=15 (OK)',
  },
  {
    divisor: 8,
    shortRule: 'LAST 3 DIGITS ÷ 8',
    mentalHack: 'Even hundreds → check last 2 ÷ 8. Odd hundreds → add 4 to last 2, check ÷ 8.',
    example: '62,512 → odd 5 + 12+4=16 ÷8 (OK)',
  },
  {
    divisor: 9,
    shortRule: 'DIGIT SUM ÷ 9',
    mentalHack: 'Cast out 9s (pairs like 4+5, 7+2). Remaining sum must be 0 or 9.',
    example: '81,594 → 8+1=9, 9=9, 5+4=9 (OK)',
  },
  {
    divisor: 11,
    shortRule: 'ALT-SUM ÷ 11',
    mentalHack: 'Alternate + − + − across digits. Result must be 0, ±11, or ±22.',
    example: '91,828 → 9−1+8−2+8 = 22 (OK)',
  },
];

export interface DivisibilityAnalysis {
  value: number;
  digits: number[];
  divisor: DivisibilityDivisor;
  divisible: boolean;
  remainder: number;
  digitSum: number;
  altSum: number;
  last2Val: number;
  last3Val: number;
  lastDigit: number;
  highlightIndices: Set<number>;
  signs: Array<'+' | '-' | '·'>;
  proofText: string;
}

export function analyzeDivisibility(
  digits: number[],
  divisor: DivisibilityDivisor
): DivisibilityAnalysis {
  const safeDigits = digits.length > 0 ? digits : [0];
  const value = Number(safeDigits.join(''));
  const remainder = value % divisor;
  const divisible = remainder === 0;
  const digitSum = safeDigits.reduce((acc, d) => acc + d, 0);
  const altSum = safeDigits.reduce(
    (acc, d, idx) => acc + (idx % 2 === 0 ? d : -d),
    0
  );
  const n = safeDigits.length;
  const lastDigit = safeDigits[n - 1];
  const last2Val = n >= 2 ? safeDigits[n - 2] * 10 + lastDigit : lastDigit;
  const last3Val =
    n >= 3
      ? safeDigits[n - 3] * 100 + safeDigits[n - 2] * 10 + lastDigit
      : last2Val;

  const highlightIndices = new Set<number>();
  const signs: Array<'+' | '-' | '·'> = safeDigits.map(() => '·');
  let proofText = '';

  switch (divisor) {
    case 3: {
      safeDigits.forEach((_, i) => {
        highlightIndices.add(i);
        signs[i] = '+';
      });
      proofText = `SUM(${safeDigits.join('+')}) = ${digitSum} · ${digitSum} % 3 = ${digitSum % 3}`;
      break;
    }
    case 9: {
      safeDigits.forEach((_, i) => {
        highlightIndices.add(i);
        signs[i] = '+';
      });
      proofText = `SUM(${safeDigits.join('+')}) = ${digitSum} · ${digitSum} % 9 = ${digitSum % 9}`;
      break;
    }
    case 6: {
      safeDigits.forEach((_, i) => {
        highlightIndices.add(i);
        signs[i] = '+';
      });
      const isEven = lastDigit % 2 === 0;
      const mod3 = digitSum % 3;
      proofText = `LAST=${lastDigit} (${isEven ? 'EVEN' : 'ODD'}) · SUM=${digitSum} (MOD3=${mod3})`;
      break;
    }
    case 4: {
      for (let i = Math.max(0, n - 2); i < n; i += 1) {
        highlightIndices.add(i);
      }
      const tail = String(last2Val).padStart(2, '0');
      proofText = `LAST 2 DIGITS = ${tail} · ${last2Val} % 4 = ${last2Val % 4}`;
      break;
    }
    case 8: {
      for (let i = Math.max(0, n - 3); i < n; i += 1) {
        highlightIndices.add(i);
      }
      const tail = String(last3Val).padStart(3, '0');
      const hundreds = n >= 3 ? safeDigits[n - 3] : 0;
      const modTrick = hundreds % 2 === 0 ? `${last2Val}` : `${last2Val}+4=${last2Val + 4}`;
      proofText = `LAST 3 = ${tail} (${hundreds % 2 === 0 ? 'EVEN' : 'ODD'} H → ${modTrick}) · %8 = ${last3Val % 8}`;
      break;
    }
    case 11: {
      safeDigits.forEach((_, i) => {
        highlightIndices.add(i);
        signs[i] = i % 2 === 0 ? '+' : '-';
      });
      const expr = safeDigits
        .map((d, i) => (i === 0 ? `${d}` : i % 2 === 0 ? `+${d}` : `−${d}`))
        .join('');
      proofText = `ALT(${expr}) = ${altSum} · |${altSum}| % 11 = ${Math.abs(altSum) % 11}`;
      break;
    }
  }

  return {
    value,
    digits: safeDigits,
    divisor,
    divisible,
    remainder,
    digitSum,
    altSum,
    last2Val,
    last3Val,
    lastDigit,
    highlightIndices,
    signs,
    proofText,
  };
}

export function makeDigitsDivisible(
  digits: number[],
  divisor: DivisibilityDivisor
): number[] {
  const len = Math.max(4, Math.min(6, digits.length));
  const minVal = Math.pow(10, len - 1);
  const maxVal = Math.pow(10, len) - 1;
  const val = Number(digits.slice(0, len).join(''));
  const rem = val % divisor;
  if (rem === 0) return digits.slice(0, len);
  const up = val + (divisor - rem);
  const target = up <= maxVal ? up : Math.max(minVal, val - rem);
  return String(target)
    .padStart(len, '0')
    .split('')
    .map((ch) => Number(ch));
}

export function formatGroupedNumber(digits: number[]): string {
  const s = digits.join('');
  return Number(s).toLocaleString('en-US');
}

export interface DivisibilityCase {
  itemId: string;
  digits: number[];
  divisor: DivisibilityDivisor;
  divisible: boolean;
  proof: string;
}

function buildSeedCase(
  itemId: string,
  numStr: string,
  divisor: DivisibilityDivisor
): DivisibilityCase {
  const digits = numStr.split('').map((c) => Number(c));
  const analysis = analyzeDivisibility(digits, divisor);
  return {
    itemId,
    digits,
    divisor,
    divisible: analysis.divisible,
    proof: analysis.proofText,
  };
}

export const DIVISIBILITY_SEED_CASES: readonly DivisibilityCase[] = [
  buildSeedCase('div_3_48312', '48312', 3),
  buildSeedCase('div_3_75214', '75214', 3),
  buildSeedCase('div_3_194802', '194802', 3),
  buildSeedCase('div_4_7928', '7928', 4),
  buildSeedCase('div_4_65314', '65314', 4),
  buildSeedCase('div_4_814096', '814096', 4),
  buildSeedCase('div_6_51432', '51432', 6),
  buildSeedCase('div_6_42718', '42718', 6),
  buildSeedCase('div_6_31941', '31941', 6),
  buildSeedCase('div_8_62512', '62512', 8),
  buildSeedCase('div_8_47316', '47316', 8),
  buildSeedCase('div_8_91824', '91824', 8),
  buildSeedCase('div_9_81594', '81594', 9),
  buildSeedCase('div_9_74215', '74215', 9),
  buildSeedCase('div_9_369450', '369450', 9),
  buildSeedCase('div_11_91828', '91828', 11),
  buildSeedCase('div_11_64925', '64925', 11),
  buildSeedCase('div_11_483912', '483912', 11),
];

export function createDivisibilitySeedItems(): SkillSeedItem[] {
  return DIVISIBILITY_SEED_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${formatGroupedNumber(c.digits)} ÷ ${c.divisor} (${c.divisible ? 'YES' : 'NO'})`,
  }));
}

export function randomDivisibilityCase(
  preferredItemId?: string
): DivisibilityCase {
  if (preferredItemId) {
    const found = DIVISIBILITY_SEED_CASES.find(
      (c) => c.itemId === preferredItemId
    );
    if (found) return found;
  }

  const divisor = DIVISORS[Math.floor(Math.random() * DIVISORS.length)];
  const len = 4 + Math.floor(Math.random() * 3); // 4..6 digits
  const minVal = Math.pow(10, len - 1);
  const maxVal = Math.pow(10, len) - 1;
  const wantDivisible = Math.random() < 0.5;

  let base =
    minVal + Math.floor(Math.random() * (maxVal - minVal + 1));
  const rem = base % divisor;
  if (wantDivisible) {
    base = base - rem;
    if (base < minVal) base += divisor;
  } else {
    // Craft realistic non-divisible near-misses (especially even numbers for ÷4, ÷6, ÷8)
    if (divisor === 6) {
      // Ensure even last digit 75% of the time so user checks digit sum
      const makeEven = Math.random() < 0.75;
      base = base - rem + (makeEven ? 2 : 1);
    } else if (divisor === 4 || divisor === 8) {
      const offsets = divisor === 4 ? [2] : [2, 4, 6];
      const delta = offsets[Math.floor(Math.random() * offsets.length)];
      base = base - rem + (Math.random() < 0.75 ? delta : 1);
    } else {
      const delta = 1 + Math.floor(Math.random() * (divisor - 1));
      base = base - rem + delta;
    }
    if (base > maxVal) base -= divisor;
    if (base < minVal) base += divisor;
    if (base % divisor === 0) {
      base = base + 1 <= maxVal ? base + 1 : base - 1;
    }
  }

  const digits = String(base)
    .split('')
    .map((c) => Number(c));
  const analysis = analyzeDivisibility(digits, divisor);
  return {
    itemId: `div_${divisor}_${base}`,
    digits,
    divisor,
    divisible: analysis.divisible,
    proof: analysis.proofText,
  };
}
