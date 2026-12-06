import type { SkillSeedItem } from '../../core/types';

export type HashFormat = 'MD5' | 'SHA-256' | 'bcrypt' | 'Base64' | 'JWT';

export interface FormatSpec {
  format: HashFormat;
  signature: string;
  lengthRule: string;
  sample: string;
  notes: string;
}

export const FORMAT_SPECS: FormatSpec[] = [
  {
    format: 'MD5',
    signature: '32 lowercase/uppercase hex chars (128-bit)',
    lengthRule: '32 chars [0-9a-f]',
    sample: '5d41402abc4b2a76b9719d911017c592',
    notes: 'Broken for passwords/collision resistance; legacy checksums only.',
  },
  {
    format: 'SHA-256',
    signature: '64 hex chars (256-bit)',
    lengthRule: '64 chars [0-9a-f]',
    sample: '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
    notes: 'Standard cryptographic digest for integrity & signatures.',
  },
  {
    format: 'bcrypt',
    signature: '$2a$ / $2b$ / $2y$ + cost + 53-char salt+hash',
    lengthRule: '60 chars total',
    sample: '$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW',
    notes: 'Adaptive slow password hash with built-in salt & work factor.',
  },
  {
    format: 'Base64',
    signature: 'A-Z, a-z, 0-9, +, / often ending with = or ==',
    lengthRule: 'Multiple of 4 chars',
    sample: 'YWRtaW46c3VwZXJzZWNyZXQ=',
    notes: 'Reversible encoding, NOT encryption or hashing.',
  },
  {
    format: 'JWT',
    signature: '3 dot-separated Base64URL parts (header.payload.sig)',
    lengthRule: 'Often starts with eyJ',
    sample: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyXzEifQ.SflKxwRJSMeKKF2QT4fw',
    notes: 'Signed token; header & payload are readable Base64URL.',
  },
];

export function computeEntropy(password: string): {
  length: number;
  charsetSize: number;
  bits: number;
  crackTime: string;
  tier: 'WEAK' | 'FAIR' | 'STRONG' | 'HARDENED';
} {
  const length = password.length;
  if (length === 0) {
    return {
      length: 0,
      charsetSize: 0,
      bits: 0,
      crackTime: '0 sec',
      tier: 'WEAK',
    };
  }

  let r = 0;
  if (/[a-z]/.test(password)) r += 26;
  if (/[A-Z]/.test(password)) r += 26;
  if (/[0-9]/.test(password)) r += 10;
  if (/[^a-zA-Z0-9]/.test(password)) r += 33;

  const bits = length * Math.log2(Math.max(1, r));
  // 10^10 guesses/sec (modern GPU cluster)
  const guessesPerSec = 1e10;
  const seconds = Math.pow(2, bits) / guessesPerSec;

  let crackTime = '< 1 sec';
  if (seconds >= 3.15e16) crackTime = '> 1B years';
  else if (seconds >= 3.15e10) crackTime = `${Math.round(seconds / 3.15e7).toLocaleString()} years`;
  else if (seconds >= 3.15e7) crackTime = `${(seconds / 3.15e7).toFixed(1)} years`;
  else if (seconds >= 86400) crackTime = `${Math.round(seconds / 86400)} days`;
  else if (seconds >= 3600) crackTime = `${Math.round(seconds / 3600)} hours`;
  else if (seconds >= 60) crackTime = `${Math.round(seconds / 60)} mins`;
  else if (seconds >= 1) crackTime = `${Math.round(seconds)} secs`;

  const tier =
    bits >= 80 ? 'HARDENED' : bits >= 60 ? 'STRONG' : bits >= 40 ? 'FAIR' : 'WEAK';

  return { length, charsetSize: r, bits: Math.round(bits * 10) / 10, crackTime, tier };
}

export function detectFormat(raw: string): {
  format: HashFormat | 'UNKNOWN';
  reason: string;
} {
  const s = raw.trim();
  if (!s) return { format: 'UNKNOWN', reason: 'Empty input' };
  if (/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(s)) {
    return { format: 'bcrypt', reason: 'Prefix $2a$/$2b$/$2y$ + cost + 53-char body (60 chars)' };
  }
  if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(s)) {
    return { format: 'JWT', reason: '3 dot-separated Base64URL segments (header.payload.sig)' };
  }
  if (/^[0-9a-fA-F]{32}$/.test(s)) {
    return { format: 'MD5', reason: '32 hexadecimal characters (128-bit digest)' };
  }
  if (/^[0-9a-fA-F]{64}$/.test(s)) {
    return { format: 'SHA-256', reason: '64 hexadecimal characters (256-bit digest)' };
  }
  if (s.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(s)) {
    return { format: 'Base64', reason: 'Base64 alphabet with 4-byte padding alignment' };
  }
  return { format: 'UNKNOWN', reason: 'Does not match MD5, SHA-256, bcrypt, Base64, or JWT' };
}

export interface EntropyDrillItem {
  itemId: string;
  label: string;
  category: 'FORMAT' | 'ENTROPY';
  prompt: string;
  artifact: string;
  expected: string;
  options: string[];
  explanation: string;
}

export const ENTROPY_DRILLS: EntropyDrillItem[] = [
  {
    itemId: 'eh-md5',
    label: 'Identify MD5',
    category: 'FORMAT',
    prompt: 'IDENTIFY STRING FORMAT',
    artifact: 'e99a18c428cb38d5f260853678922e03',
    expected: 'MD5',
    options: ['MD5', 'SHA-256', 'bcrypt', 'Base64', 'JWT'],
    explanation: '32 hex characters = 128-bit MD5 digest.',
  },
  {
    itemId: 'eh-sha256',
    label: 'Identify SHA-256',
    category: 'FORMAT',
    prompt: 'IDENTIFY STRING FORMAT',
    artifact: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    expected: 'SHA-256',
    options: ['MD5', 'SHA-256', 'bcrypt', 'Base64', 'JWT'],
    explanation: '64 hex characters = 256-bit SHA-256 digest.',
  },
  {
    itemId: 'eh-bcrypt',
    label: 'Identify bcrypt',
    category: 'FORMAT',
    prompt: 'IDENTIFY STRING FORMAT',
    artifact: '$2b$12$WAp2f5/2p9x7q8L0mN3kOeQ9Z8X7Y6V5U4T3S2R1Q0P9O8N7M6L5K',
    expected: 'bcrypt',
    options: ['MD5', 'SHA-256', 'bcrypt', 'Base64', 'JWT'],
    explanation: '$2b$12$ prefix + 53-char salt/hash = bcrypt.',
  },
  {
    itemId: 'eh-base64',
    label: 'Identify Base64',
    category: 'FORMAT',
    prompt: 'IDENTIFY STRING FORMAT',
    artifact: 'dG9rZW49OTg3NjU0MzIxMA==',
    expected: 'Base64',
    options: ['MD5', 'SHA-256', 'bcrypt', 'Base64', 'JWT'],
    explanation: 'Alphanumeric + == padding = Base64 encoding (reversible).',
  },
  {
    itemId: 'eh-jwt',
    label: 'Identify JWT',
    category: 'FORMAT',
    prompt: 'IDENTIFY STRING FORMAT',
    artifact: 'eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYWRtaW4ifQ.8xK2mN9pQ4rT7vW1zA',
    expected: 'JWT',
    options: ['MD5', 'SHA-256', 'bcrypt', 'Base64', 'JWT'],
    explanation: '3 dot-separated Base64URL segments starting with eyJ = JWT.',
  },
  {
    itemId: 'eh-pin-entropy',
    label: '6-digit PIN entropy',
    category: 'ENTROPY',
    prompt: 'APPROXIMATE ENTROPY: 6-DIGIT PIN (R=10, L=6)',
    artifact: 'H = 6 × log2(10) ≈ 6 × 3.32',
    expected: '~20 bits',
    options: ['~20 bits', '~40 bits', '~60 bits', '~80 bits', '~128 bits'],
    explanation: '10^6 combinations ≈ 2^20 (20 bits — cracked in <1ms).',
  },
  {
    itemId: 'eh-lower8-entropy',
    label: '8-char lowercase entropy',
    category: 'ENTROPY',
    prompt: 'APPROXIMATE ENTROPY: 8 LOWERCASE (R=26, L=8)',
    artifact: 'H = 8 × log2(26) ≈ 8 × 4.70',
    expected: '~38 bits',
    options: ['~20 bits', '~38 bits', '~64 bits', '~95 bits', '~128 bits'],
    explanation: '26^8 ≈ 2^37.6 bits — weak against GPU brute force.',
  },
  {
    itemId: 'eh-strong14-entropy',
    label: '14-char alnum+sym entropy',
    category: 'ENTROPY',
    prompt: 'APPROXIMATE ENTROPY: 14 FULL ASCII (R=95, L=14)',
    artifact: 'H = 14 × log2(95) ≈ 14 × 6.57',
    expected: '~92 bits',
    options: ['~32 bits', '~52 bits', '~92 bits', '~128 bits', '~256 bits'],
    explanation: '95^14 ≈ 2^92 bits — hardened against brute force.',
  },
];

export function entropyFromItemId(itemId: string): EntropyDrillItem {
  return ENTROPY_DRILLS.find((d) => d.itemId === itemId) ?? ENTROPY_DRILLS[0];
}

export function createEntropyHashSeedItems(): SkillSeedItem[] {
  return ENTROPY_DRILLS.map((d) => ({ itemId: d.itemId, label: d.label }));
}
