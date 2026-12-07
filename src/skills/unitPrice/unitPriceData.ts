import type { SkillSeedItem } from '../../core/types';

export type UnitDimension = 'mass' | 'volume' | 'count';
export type PriceUnit = 'g' | 'kg' | 'oz' | 'mL' | 'L' | 'fl oz' | 'ct';

export interface ShelfTagSpec {
  label: string;
  price: number;
  qty: number;
  unit: PriceUnit;
}

export interface NormalizedTag {
  unitPrice: number;
  canonicalLabel: string;
  canonicalAmount: number;
}

const MASS_TO_G: Record<'g' | 'kg' | 'oz', number> = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
};

const VOL_TO_ML: Record<'mL' | 'L' | 'fl oz', number> = {
  mL: 1,
  L: 1000,
  'fl oz': 29.5735,
};

export function getUnitDimension(unit: PriceUnit): UnitDimension {
  if (unit === 'g' || unit === 'kg' || unit === 'oz') return 'mass';
  if (unit === 'mL' || unit === 'L' || unit === 'fl oz') return 'volume';
  return 'count';
}

export function normalizeShelfTag(tag: ShelfTagSpec): NormalizedTag {
  const safePrice = Math.max(0.01, tag.price);
  const safeQty = Math.max(0.1, tag.qty);
  const dim = getUnitDimension(tag.unit);

  if (dim === 'mass') {
    const grams = safeQty * MASS_TO_G[tag.unit as 'g' | 'kg' | 'oz'];
    return {
      unitPrice: (safePrice / grams) * 100,
      canonicalLabel: '/100g',
      canonicalAmount: grams,
    };
  }

  if (dim === 'volume') {
    const ml = safeQty * VOL_TO_ML[tag.unit as 'mL' | 'L' | 'fl oz'];
    return {
      unitPrice: (safePrice / ml) * 100,
      canonicalLabel: '/100mL',
      canonicalAmount: ml,
    };
  }

  return {
    unitPrice: safePrice / safeQty,
    canonicalLabel: '/ct',
    canonicalAmount: safeQty,
  };
}

export interface UnitPricePreset {
  id: string;
  title: string;
  dimension: UnitDimension;
  a: ShelfTagSpec;
  b: ShelfTagSpec;
}

export const UNIT_PRICE_PRESETS: readonly UnitPricePreset[] = [
  {
    id: '375_500',
    title: '375g vs 500g',
    dimension: 'mass',
    a: { label: 'ODD PACK A', price: 3.6, qty: 375, unit: 'g' },
    b: { label: 'STANDARD B', price: 5.0, qty: 500, unit: 'g' },
  },
  {
    id: '12oz_15l',
    title: '12 fl oz vs 1.5L',
    dimension: 'volume',
    a: { label: 'SINGLE CAN A', price: 1.2, qty: 12, unit: 'fl oz' },
    b: { label: 'BOTTLE B', price: 6.0, qty: 1.5, unit: 'L' },
  },
  {
    id: 'fake_bulk',
    title: 'FAKE BULK',
    dimension: 'count',
    a: { label: '24-PACK A', price: 7.2, qty: 24, unit: 'ct' },
    b: { label: '36-PACK "BULK" B', price: 12.6, qty: 36, unit: 'ct' },
  },
  {
    id: 'shrinkflation',
    title: 'SHRINKFLATION',
    dimension: 'mass',
    a: { label: 'OLD 500g BOX', price: 4.0, qty: 500, unit: 'g' },
    b: { label: 'NEW "DEAL" 375g', price: 3.6, qty: 375, unit: 'g' },
  },
];

export interface UnitPriceCase {
  itemId: string;
  category: 'WEIGHT' | 'VOLUME' | 'PACK' | 'SHRINKFLATION';
  tagA: ShelfTagSpec;
  tagB: ShelfTagSpec;
  cheaper: 'A' | 'B';
  hint: string;
}

function makeCase(
  itemId: string,
  category: UnitPriceCase['category'],
  tagA: ShelfTagSpec,
  tagB: ShelfTagSpec
): UnitPriceCase {
  const nA = normalizeShelfTag(tagA);
  const nB = normalizeShelfTag(tagB);
  const cheaper: 'A' | 'B' = nA.unitPrice <= nB.unitPrice ? 'A' : 'B';
  const hint = `A=$${nA.unitPrice.toFixed(2)}${nA.canonicalLabel} vs B=$${nB.unitPrice.toFixed(2)}${nB.canonicalLabel}`;
  return { itemId, category, tagA, tagB, cheaper, hint };
}

export const UNIT_PRICE_SEED_CASES: readonly UnitPriceCase[] = [
  makeCase(
    'up_375_500_a',
    'WEIGHT',
    { label: 'PACK A', price: 3.6, qty: 375, unit: 'g' },
    { label: 'PACK B', price: 5.0, qty: 500, unit: 'g' }
  ),
  makeCase(
    'up_375_500_b',
    'WEIGHT',
    { label: 'PACK A', price: 4.5, qty: 375, unit: 'g' },
    { label: 'PACK B', price: 5.2, qty: 500, unit: 'g' }
  ),
  makeCase(
    'up_12oz_15l_a',
    'VOLUME',
    { label: 'CAN', price: 1.2, qty: 12, unit: 'fl oz' },
    { label: 'BOTTLE', price: 6.0, qty: 1.5, unit: 'L' }
  ),
  makeCase(
    'up_12oz_15l_b',
    'VOLUME',
    { label: 'CAN', price: 1.8, qty: 12, unit: 'fl oz' },
    { label: 'BOTTLE', price: 4.5, qty: 1.5, unit: 'L' }
  ),
  makeCase(
    'up_250_400',
    'WEIGHT',
    { label: 'SMALL', price: 2.5, qty: 250, unit: 'g' },
    { label: 'BULK', price: 4.4, qty: 400, unit: 'g' }
  ),
  makeCase(
    'up_750_1kg',
    'WEIGHT',
    { label: '750G BAG', price: 6.0, qty: 750, unit: 'g' },
    { label: '1KG BAG', price: 7.5, qty: 1, unit: 'kg' }
  ),
  makeCase(
    'up_8oz_500g',
    'WEIGHT',
    { label: '8OZ JAR', price: 3.2, qty: 8, unit: 'oz' },
    { label: '500G JAR', price: 6.0, qty: 500, unit: 'g' }
  ),
  makeCase(
    'up_16oz_1kg',
    'WEIGHT',
    { label: '16OZ TUB', price: 4.0, qty: 16, unit: 'oz' },
    { label: '1KG TUB', price: 10.0, qty: 1, unit: 'kg' }
  ),
  makeCase(
    'up_24_36_pack',
    'PACK',
    { label: '24-PACK', price: 7.2, qty: 24, unit: 'ct' },
    { label: '36-PACK', price: 12.6, qty: 36, unit: 'ct' }
  ),
  makeCase(
    'up_18_30_pack',
    'PACK',
    { label: '18-PACK', price: 9.0, qty: 18, unit: 'ct' },
    { label: '30-PACK', price: 13.5, qty: 30, unit: 'ct' }
  ),
  makeCase(
    'up_shrink_500_375',
    'SHRINKFLATION',
    { label: 'OLD BOX', price: 4.0, qty: 500, unit: 'g' },
    { label: 'NEW "DEAL"', price: 3.6, qty: 375, unit: 'g' }
  ),
  makeCase(
    'up_shrink_15l_12l',
    'SHRINKFLATION',
    { label: 'OLD 1.5L', price: 4.5, qty: 1.5, unit: 'L' },
    { label: 'NEW 1.2L', price: 4.2, qty: 1.2, unit: 'L' }
  ),
  makeCase(
    'up_600ml_1l',
    'VOLUME',
    { label: '600ML', price: 2.4, qty: 600, unit: 'mL' },
    { label: '1L', price: 4.5, qty: 1, unit: 'L' }
  ),
  makeCase(
    'up_300_450',
    'WEIGHT',
    { label: '300G', price: 3.3, qty: 300, unit: 'g' },
    { label: '450G', price: 4.5, qty: 450, unit: 'g' }
  ),
  makeCase(
    'up_200_350',
    'WEIGHT',
    { label: '200G', price: 2.4, qty: 200, unit: 'g' },
    { label: '350G', price: 3.5, qty: 350, unit: 'g' }
  ),
  makeCase(
    'up_150_250',
    'WEIGHT',
    { label: '150G', price: 2.25, qty: 150, unit: 'g' },
    { label: '250G', price: 4.25, qty: 250, unit: 'g' }
  ),
];

export function createUnitPriceSeedItems(): SkillSeedItem[] {
  return UNIT_PRICE_SEED_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${c.tagA.qty}${c.tagA.unit} ($${c.tagA.price.toFixed(2)}) vs ${c.tagB.qty}${c.tagB.unit} ($${c.tagB.price.toFixed(2)}) → ${c.cheaper}`,
  }));
}

function maybeSwapCase(c: UnitPriceCase): UnitPriceCase {
  if (Math.random() < 0.5) return c;
  return makeCase(c.itemId, c.category, c.tagB, c.tagA);
}

export function randomUnitPriceCase(preferredItemId?: string): UnitPriceCase {
  if (preferredItemId) {
    const found = UNIT_PRICE_SEED_CASES.find(
      (c) => c.itemId === preferredItemId
    );
    if (found) return maybeSwapCase(found);
  }

  if (Math.random() < 0.65) {
    const picked =
      UNIT_PRICE_SEED_CASES[
        Math.floor(Math.random() * UNIT_PRICE_SEED_CASES.length)
      ];
    return maybeSwapCase(picked);
  }

  // Dynamic mass/volume pair with guaranteed >= 10% spread
  const massPairs = [
    [250, 375],
    [300, 500],
    [375, 500],
    [400, 750],
    [200, 350],
  ];
  const [q1, q2] = massPairs[Math.floor(Math.random() * massPairs.length)];
  const rate1 = (70 + Math.floor(Math.random() * 8) * 10) / 100; // $0.70..$1.40 / 100g
  const delta = Math.random() < 0.5 ? 0.16 : -0.16;
  const rate2 = Math.max(0.5, Math.round((rate1 + delta) * 100) / 100);
  const p1 = Math.round(((q1 / 100) * rate1) * 100) / 100;
  const p2 = Math.round(((q2 / 100) * rate2) * 100) / 100;

  return maybeSwapCase(
    makeCase(
      `up_dyn_${q1}_${p1}_${q2}_${p2}`,
      'WEIGHT',
      { label: 'TAG A', price: p1, qty: q1, unit: 'g' },
      { label: 'TAG B', price: p2, qty: q2, unit: 'g' }
    )
  );
}
