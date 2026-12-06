import type { SkillSeedItem } from '../../core/types';

export interface ResistorColor {
  digit: number;
  name: string;
  hex: string;
  textHex: string;
  multiplierLabel: string;
}

export const RESISTOR_COLORS: readonly ResistorColor[] = [
  { digit: 0, name: 'BLACK', hex: '#111111', textHex: '#F5F5F5', multiplierLabel: '×1Ω' },
  { digit: 1, name: 'BROWN', hex: '#78350F', textHex: '#F5F5F5', multiplierLabel: '×10Ω' },
  { digit: 2, name: 'RED', hex: '#DC2626', textHex: '#F5F5F5', multiplierLabel: '×100Ω' },
  { digit: 3, name: 'ORANGE', hex: '#FF5500', textHex: '#000000', multiplierLabel: '×1kΩ' },
  { digit: 4, name: 'YELLOW', hex: '#EAB308', textHex: '#000000', multiplierLabel: '×10kΩ' },
  { digit: 5, name: 'GREEN', hex: '#16A34A', textHex: '#000000', multiplierLabel: '×100kΩ' },
  { digit: 6, name: 'BLUE', hex: '#2563EB', textHex: '#F5F5F5', multiplierLabel: '×1MΩ' },
  { digit: 7, name: 'VIOLET', hex: '#7C3AED', textHex: '#F5F5F5', multiplierLabel: '×10MΩ' },
  { digit: 8, name: 'GRAY', hex: '#6B7280', textHex: '#000000', multiplierLabel: '×100MΩ' },
  { digit: 9, name: 'WHITE', hex: '#F5F5F5', textHex: '#000000', multiplierLabel: '×1GΩ' },
];

export interface ResistorSpec {
  b1: number;
  b2: number;
  mult: number;
}

export const STANDARD_RESISTORS: readonly ResistorSpec[] = [
  { b1: 1, b2: 0, mult: 1 }, // 100 Ω
  { b1: 2, b2: 2, mult: 1 }, // 220 Ω
  { b1: 3, b2: 3, mult: 1 }, // 330 Ω
  { b1: 4, b2: 7, mult: 1 }, // 470 Ω
  { b1: 1, b2: 0, mult: 2 }, // 1 kΩ
  { b1: 2, b2: 2, mult: 2 }, // 2.2 kΩ
  { b1: 4, b2: 7, mult: 2 }, // 4.7 kΩ
  { b1: 1, b2: 0, mult: 3 }, // 10 kΩ
  { b1: 4, b2: 7, mult: 3 }, // 47 kΩ
  { b1: 1, b2: 0, mult: 4 }, // 100 kΩ
  { b1: 1, b2: 0, mult: 5 }, // 1 MΩ
  { b1: 4, b2: 7, mult: 5 }, // 4.7 MΩ
];

export function calculateResistance(b1: number, b2: number, mult: number): number {
  return (b1 * 10 + b2) * Math.pow(10, mult);
}

export function formatOhms(ohms: number): string {
  if (ohms >= 1_000_000_000) {
    return `${+(ohms / 1_000_000_000).toFixed(2)} GΩ`;
  }
  if (ohms >= 1_000_000) {
    return `${+(ohms / 1_000_000).toFixed(2)} MΩ`;
  }
  if (ohms >= 1_000) {
    return `${+(ohms / 1_000).toFixed(2)} kΩ`;
  }
  return `${ohms} Ω`;
}

export function createResistorSeedItems(): SkillSeedItem[] {
  return STANDARD_RESISTORS.map((r) => {
    const ohms = calculateResistance(r.b1, r.b2, r.mult);
    return {
      itemId: `res_${r.b1}_${r.b2}_${r.mult}`,
      label: formatOhms(ohms),
    };
  });
}

export function specFromResistorItemId(itemId: string): ResistorSpec {
  const parts = itemId.replace(/^res_/, '').split('_').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return { b1: parts[0], b2: parts[1], mult: parts[2] };
  }
  return STANDARD_RESISTORS[0];
}
