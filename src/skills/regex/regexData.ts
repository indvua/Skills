import type { SkillSeedItem } from '../../core/types';

export interface RegexTokenSpec {
  id: string;
  token: string;
  label: string;
  meaning: string;
  examplePattern: string;
  exampleText: string;
}

export const REGEX_TOKENS: RegexTokenSpec[] = [
  {
    id: 'digits',
    token: '\\d+',
    label: 'DIGITS',
    meaning: 'Matches one or more numeric digits (0-9).',
    examplePattern: '\\d+',
    exampleText: 'PORT 8080 READY ON NODE 42',
  },
  {
    id: 'anchor-start',
    token: '^',
    label: 'START',
    meaning: 'Anchors match to the very beginning of a line.',
    examplePattern: '^ERR',
    exampleText: 'ERR disk full | WARN ERR retry',
  },
  {
    id: 'anchor-end',
    token: '$',
    label: 'END',
    meaning: 'Anchors match to the very end of a line.',
    examplePattern: '404$',
    exampleText: 'GET /404/home -> 404',
  },
  {
    id: 'upper-class',
    token: '[A-Z]+',
    label: 'UPPER',
    meaning: 'Matches one or more uppercase ASCII letters.',
    examplePattern: '[A-Z]+',
    exampleText: 'svc=auth STATUS=OK code=200',
  },
  {
    id: 'alternation',
    token: '(ERR|WARN)',
    label: 'OR GROUP',
    meaning: 'Alternation matches either ERR or WARN.',
    examplePattern: '(ERR|WARN)',
    exampleText: 'INFO ok | WARN slow | ERR fail',
  },
  {
    id: 'word',
    token: '\\w+',
    label: 'WORD',
    meaning: 'Matches letters, digits, and underscores.',
    examplePattern: 'user_\\w+',
    exampleText: 'login user_42a from 10.0.0.5',
  },
];

export const REGEX_SAMPLE_LOGS = [
  '2026-12-06 ERR auth_svc: 401 from 10.0.4.22',
  '2026-12-06 WARN db_pool: latency 840ms on NODE_03',
  '2026-12-06 INFO api_gw: 200 OK /v1/health',
  '2026-12-06 ERR payment_api: 502 Bad Gateway',
];

export interface RegexDrillChallenge {
  itemId: string;
  label: string;
  sampleLine: string;
  targetSubstring: string;
  promptPrefix: string;
  promptSuffix: string;
  missingToken: string;
  options: string[];
  explanation: string;
}

export const REGEX_DRILLS: RegexDrillChallenge[] = [
  {
    itemId: 'regex-digits',
    label: 'Match Digits \\d+',
    sampleLine: 'GET /api/v2/users 502 184ms',
    targetSubstring: '502',
    promptPrefix: 'users ',
    promptSuffix: ' ',
    missingToken: '\\d+',
    options: ['\\d+', '[A-Z]+', '^502', '$'],
    explanation: '\\d+ matches one or more digits (502).',
  },
  {
    itemId: 'regex-start',
    label: 'Start Anchor ^',
    sampleLine: 'ERR timeout after ERR retry',
    targetSubstring: 'ERR',
    promptPrefix: '',
    promptSuffix: 'ERR',
    missingToken: '^',
    options: ['^', '$', '\\d+', '(A|B)'],
    explanation: '^ anchors the match to the start of the line.',
  },
  {
    itemId: 'regex-end',
    label: 'End Anchor $',
    sampleLine: 'GET /404/index -> 404',
    targetSubstring: '404',
    promptPrefix: '404',
    promptSuffix: '',
    missingToken: '$',
    options: ['$', '^', '[A-Z]', '\\w+'],
    explanation: '$ anchors the match to the end of the line.',
  },
  {
    itemId: 'regex-upper',
    label: 'Uppercase Class [A-Z]+',
    sampleLine: 'node=04 STATE=FAILED retry=2',
    targetSubstring: 'FAILED',
    promptPrefix: 'STATE=',
    promptSuffix: '',
    missingToken: '[A-Z]+',
    options: ['[A-Z]+', '\\d+', '^FAILED', '(\\d|a)'],
    explanation: '[A-Z]+ matches one or more uppercase letters.',
  },
  {
    itemId: 'regex-alt',
    label: 'Alternation (ERR|WARN)',
    sampleLine: 'INFO ok | WARN slow | ERR down',
    targetSubstring: 'WARN / ERR',
    promptPrefix: '',
    promptSuffix: '',
    missingToken: '(ERR|WARN)',
    options: ['(ERR|WARN)', '[0-9]+', '^INFO', 'ERR$'],
    explanation: '(ERR|WARN) matches either ERR or WARN.',
  },
  {
    itemId: 'regex-date',
    label: 'Year Pattern \\d{4}',
    sampleLine: 'ts=2026-12-06 level=INFO',
    targetSubstring: '2026',
    promptPrefix: 'ts=',
    promptSuffix: '-12-06',
    missingToken: '\\d{4}',
    options: ['\\d{4}', '[A-Z]{4}', '^2026', '2026$'],
    explanation: '\\d{4} matches exactly four consecutive digits.',
  },
  {
    itemId: 'regex-word',
    label: 'Word Token \\w+',
    sampleLine: 'actor=ops_admin_7 status=200',
    targetSubstring: 'ops_admin_7',
    promptPrefix: 'actor=',
    promptSuffix: '',
    missingToken: '\\w+',
    options: ['\\w+', '\\d+', '[A-Z]+', '^ops'],
    explanation: '\\w+ matches letters, digits, and underscores.',
  },
  {
    itemId: 'regex-ip-octet',
    label: 'Escaped Dot \\.',
    sampleLine: 'host 10.0.4.22 connected',
    targetSubstring: '10.0',
    promptPrefix: '\\d+',
    promptSuffix: '\\d+',
    missingToken: '\\.',
    options: ['\\.', '^', '$', '[A-Z]'],
    explanation: '\\. matches a literal period instead of any character.',
  },
];

export function regexFromItemId(itemId: string): RegexDrillChallenge {
  return REGEX_DRILLS.find((d) => d.itemId === itemId) ?? REGEX_DRILLS[0];
}

export function createRegexSeedItems(): SkillSeedItem[] {
  return REGEX_DRILLS.map((d) => ({ itemId: d.itemId, label: d.label }));
}
