import type { SkillSeedItem } from '../../core/types';

export type UnitRuleKey = 'c_to_f' | 'kg_to_lbs' | 'km_to_mi' | 'in_to_cm';

export interface UnitRuleSpec {
  key: UnitRuleKey;
  label: string;
  fromUnit: string;
  toUnit: string;
  formulaText: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
  shortcut: (v: number) => number;
  exact: (v: number) => number;
}

export const UNIT_RULES: Record<UnitRuleKey, UnitRuleSpec> = {
  c_to_f: {
    key: 'c_to_f',
    label: '°C → °F',
    fromUnit: '°C',
    toUnit: '°F',
    formulaText: '× 2 + 30',
    min: -10,
    max: 45,
    step: 1,
    defaultVal: 20,
    shortcut: (c) => c * 2 + 30,
    exact: (c) => +(c * 1.8 + 32).toFixed(1),
  },
  kg_to_lbs: {
    key: 'kg_to_lbs',
    label: 'KG → LBS',
    fromUnit: 'kg',
    toUnit: 'lbs',
    formulaText: '× 2 + 10%',
    min: 5,
    max: 150,
    step: 5,
    defaultVal: 50,
    shortcut: (kg) => +(kg * 2 * 1.1).toFixed(1),
    exact: (kg) => +(kg * 2.20462).toFixed(1),
  },
  km_to_mi: {
    key: 'km_to_mi',
    label: 'KM → MI',
    fromUnit: 'km',
    toUnit: 'mi',
    formulaText: '× 0.6',
    min: 10,
    max: 200,
    step: 10,
    defaultVal: 100,
    shortcut: (km) => +(km * 0.6).toFixed(1),
    exact: (km) => +(km * 0.621371).toFixed(1),
  },
  in_to_cm: {
    key: 'in_to_cm',
    label: 'IN → CM',
    fromUnit: 'in',
    toUnit: 'cm',
    formulaText: '× 2.5',
    min: 2,
    max: 60,
    step: 2,
    defaultVal: 10,
    shortcut: (inch) => +(inch * 2.5).toFixed(1),
    exact: (inch) => +(inch * 2.54).toFixed(1),
  },
};

export interface UnitProblem {
  itemId: string;
  rule: UnitRuleSpec;
  value: number;
  answer: number;
}

const SAMPLE_VALUES: Record<UnitRuleKey, readonly number[]> = {
  c_to_f: [0, 10, 15, 20, 25, 30, 35],
  kg_to_lbs: [10, 20, 30, 50, 60, 80, 100],
  km_to_mi: [10, 20, 40, 50, 80, 100, 120],
  in_to_cm: [4, 6, 8, 10, 12, 20, 30],
};

export const ALL_UNIT_PROBLEMS: readonly UnitProblem[] = (
  Object.keys(UNIT_RULES) as UnitRuleKey[]
).flatMap((key) =>
  SAMPLE_VALUES[key].map((value) => {
    const rule = UNIT_RULES[key];
    return {
      itemId: `unit_${key}_${value}`,
      rule,
      value,
      answer: rule.shortcut(value),
    };
  })
);

export function createUnitSeedItems(): SkillSeedItem[] {
  return ALL_UNIT_PROBLEMS.map((p) => ({
    itemId: p.itemId,
    label: `${p.value}${p.rule.fromUnit} → ${p.answer}${p.rule.toUnit}`,
  }));
}

export function problemFromUnitItemId(itemId: string): UnitProblem {
  return ALL_UNIT_PROBLEMS.find((p) => p.itemId === itemId) ?? ALL_UNIT_PROBLEMS[0];
}
