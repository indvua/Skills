import type { SkillSeedItem } from '../../core/types';

export interface MajorPegDigit {
  digit: string;
  sounds: string;
  mnemonic: string;
}

export const MAJOR_TABLE: readonly MajorPegDigit[] = [
  { digit: '0', sounds: 'S, Z, soft C', mnemonic: 'Zero starts with Z' },
  { digit: '1', sounds: 'T, D, TH', mnemonic: '1 downstroke like T/D' },
  { digit: '2', sounds: 'N', mnemonic: 'n has 2 downstrokes' },
  { digit: '3', sounds: 'M', mnemonic: 'm has 3 downstrokes' },
  { digit: '4', sounds: 'R', mnemonic: 'fouR ends in R' },
  { digit: '5', sounds: 'L', mnemonic: 'Roman L = 50 (5 fingers)' },
  { digit: '6', sounds: 'J, SH, CH, soft G', mnemonic: '6 looks like J flipped' },
  { digit: '7', sounds: 'K, hard C, hard G', mnemonic: 'K built from two 7s' },
  { digit: '8', sounds: 'F, V', mnemonic: '8 resembles cursive f' },
  { digit: '9', sounds: 'P, B', mnemonic: '9 flipped looks like P/b' },
];

export interface MajorPegCase {
  itemId: string;
  pin: string;
  word: string;
  breakdown: string;
  imagery: string;
}

export const MAJOR_PEG_CASES: readonly MajorPegCase[] = [
  {
    itemId: 'major_8410',
    pin: '8410',
    word: 'FORTS',
    breakdown: 'F(8) · R(4) · T(1) · S(0)',
    imagery: 'Stone FORTS guarding your PIN vault',
  },
  {
    itemId: 'major_1041',
    pin: '1041',
    word: 'DESERT',
    breakdown: 'D(1) · S(0) · R(4) · T(1)',
    imagery: 'Hot sand DESERT with a lone cactus',
  },
  {
    itemId: 'major_3215',
    pin: '3215',
    word: 'MANTLE',
    breakdown: 'M(3) · N(2) · T(1) · L(5)',
    imagery: 'Fireplace MANTLE holding brass keys',
  },
  {
    itemId: 'major_8514',
    pin: '8514',
    word: 'FILTER',
    breakdown: 'F(8) · L(5) · T(1) · R(4)',
    imagery: 'Coffee FILTER dripping black ink',
  },
  {
    itemId: 'major_4910',
    pin: '4910',
    word: 'RABBITS',
    breakdown: 'R(4) · BB(9) · T(1) · S(0)',
    imagery: 'White RABBITS hopping out of a safe',
  },
  {
    itemId: 'major_3140',
    pin: '3140',
    word: 'MATTRESS',
    breakdown: 'M(3) · TT(1) · R(4) · SS(0)',
    imagery: 'Cash stashed under a thick MATTRESS',
  },
  {
    itemId: 'major_6410',
    pin: '6410',
    word: 'SHIRTS',
    breakdown: 'SH(6) · R(4) · T(1) · S(0)',
    imagery: 'Crisp orange SHIRTS on a rack',
  },
  {
    itemId: 'major_9471',
    pin: '9471',
    word: 'BRACKET',
    breakdown: 'B(9) · R(4) · CK(7) · T(1)',
    imagery: 'Steel wall BRACKET bolted to concrete',
  },
  {
    itemId: 'major_52142',
    pin: '52142',
    word: 'LANTERN',
    breakdown: 'L(5) · N(2) · T(1) · R(4) · N(2)',
    imagery: 'Glowing brass LANTERN in a dark tunnel',
  },
  {
    itemId: 'major_7921',
    pin: '7921',
    word: 'CABINET',
    breakdown: 'C(7) · B(9) · N(2) · T(1)',
    imagery: 'Locked steel filing CABINET',
  },
  {
    itemId: 'major_9521',
    pin: '9521',
    word: 'PLANET',
    breakdown: 'P(9) · L(5) · N(2) · T(1)',
    imagery: 'Ringed PLANET spinning in orbit',
  },
  {
    itemId: 'major_1472',
    pin: '1472',
    word: 'DRAGON',
    breakdown: 'D(1) · R(4) · G(7) · N(2)',
    imagery: 'Iron DRAGON coiled around a lock',
  },
  {
    itemId: 'major_4710',
    pin: '4710',
    word: 'ROCKETS',
    breakdown: 'R(4) · CK(7) · T(1) · S(0)',
    imagery: 'Twin ROCKETS launching from a pad',
  },
  {
    itemId: 'major_3721',
    pin: '3721',
    word: 'MAGNET',
    breakdown: 'M(3) · G(7) · N(2) · T(1)',
    imagery: 'Giant horseshoe MAGNET pulling bolts',
  },
  {
    itemId: 'major_0584',
    pin: '0584',
    word: 'SILVER',
    breakdown: 'S(0) · L(5) · V(8) · R(4)',
    imagery: 'Heavy SILVER bullion bar',
  },
];

export interface EncodedToken {
  text: string;
  digit: string | null;
}

/**
 * Deterministic phonetic Major System encoder for sandbox live preview.
 */
export function encodeWordTokens(raw: string): EncodedToken[] {
  const clean = raw.toUpperCase().replace(/[^A-Z]/g, '');
  const tokens: EncodedToken[] = [];
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    const next = clean[i + 1] ?? '';
    const pair = ch + next;

    // Digraphs
    if (pair === 'SH' || pair === 'CH' || pair === 'DG') {
      tokens.push({ text: pair, digit: '6' });
      i += 2;
      continue;
    }
    if (pair === 'TH') {
      tokens.push({ text: pair, digit: '1' });
      i += 2;
      continue;
    }
    if (pair === 'PH') {
      tokens.push({ text: pair, digit: '8' });
      i += 2;
      continue;
    }
    if (pair === 'CK') {
      tokens.push({ text: pair, digit: '7' });
      i += 2;
      continue;
    }
    if (pair === 'QU') {
      tokens.push({ text: pair, digit: '7' });
      i += 2;
      continue;
    }

    // Collapse double identical consonants (e.g. TT, SS, BB)
    let consumed = ch;
    if (next === ch && !'AEIOUHWY'.includes(ch)) {
      consumed = pair;
      i += 2;
    } else {
      i += 1;
    }

    let digit: string | null = null;
    if (ch === 'S' || ch === 'Z') digit = '0';
    else if (ch === 'C') digit = 'EIY'.includes(next) ? '0' : '7';
    else if (ch === 'T' || ch === 'D') digit = '1';
    else if (ch === 'N') digit = '2';
    else if (ch === 'M') digit = '3';
    else if (ch === 'R') digit = '4';
    else if (ch === 'L') digit = '5';
    else if (ch === 'J') digit = '6';
    else if (ch === 'G') digit = 'EIY'.includes(next) ? '6' : '7';
    else if (ch === 'K') digit = '7';
    else if (ch === 'F' || ch === 'V') digit = '8';
    else if (ch === 'P' || ch === 'B') digit = '9';

    tokens.push({ text: consumed, digit });
  }

  return tokens;
}

export function createMajorSystemSeedItems(): SkillSeedItem[] {
  return MAJOR_PEG_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${c.pin} ↔ ${c.word}`,
  }));
}

export function caseFromMajorItemId(itemId: string): MajorPegCase {
  return (
    MAJOR_PEG_CASES.find((c) => c.itemId === itemId) ?? MAJOR_PEG_CASES[0]
  );
}
