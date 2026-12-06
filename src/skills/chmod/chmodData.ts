import type { SkillSeedItem } from '../../core/types';

export type PermMatrix = [
  [boolean, boolean, boolean], // Owner: R, W, X
  [boolean, boolean, boolean], // Group: R, W, X
  [boolean, boolean, boolean], // Public: R, W, X
];

export interface ChmodScenario {
  itemId: string;
  label: string;
  octal: string;
  scenario: string;
  note: string;
}

export const CHMOD_SCENARIOS: ChmodScenario[] = [
  {
    itemId: 'chmod-755',
    label: '755 Executable',
    octal: '755',
    scenario: 'Web server directory or deploy script executable by everyone, writable only by owner',
    note: 'Owner rwx (7), Group r-x (5), Public r-x (5)',
  },
  {
    itemId: 'chmod-644',
    label: '644 Standard File',
    octal: '644',
    scenario: 'Static HTML/CSS file: owner can read/write, group and public can only read',
    note: 'Owner rw- (6), Group r-- (4), Public r-- (4)',
  },
  {
    itemId: 'chmod-600',
    label: '600 Private Key',
    octal: '600',
    scenario: 'SSH private key (~/.ssh/id_rsa): owner read/write only, zero group or public access',
    note: 'Owner rw- (6), Group --- (0), Public --- (0)',
  },
  {
    itemId: 'chmod-700',
    label: '700 Private Dir',
    octal: '700',
    scenario: 'Private ~/.ssh directory: owner full rwx, nobody else can list or enter',
    note: 'Owner rwx (7), Group --- (0), Public --- (0)',
  },
  {
    itemId: 'chmod-400',
    label: '400 Read-Only Key',
    octal: '400',
    scenario: 'AWS .pem key file: owner read-only to prevent accidental edits, zero other access',
    note: 'Owner r-- (4), Group --- (0), Public --- (0)',
  },
  {
    itemId: 'chmod-640',
    label: '640 Team Config',
    octal: '640',
    scenario: 'App .env config: owner read/write, service group read-only, public blocked',
    note: 'Owner rw- (6), Group r-- (4), Public --- (0)',
  },
  {
    itemId: 'chmod-750',
    label: '750 Group Script',
    octal: '750',
    scenario: 'Internal ops script: owner full rwx, ops group can read/execute, public blocked',
    note: 'Owner rwx (7), Group r-x (5), Public --- (0)',
  },
  {
    itemId: 'chmod-775',
    label: '775 Shared Team Dir',
    octal: '775',
    scenario: 'Shared team build folder: owner and group rwx, public read/execute only',
    note: 'Owner rwx (7), Group rwx (7), Public r-x (5)',
  },
];

export function octalToMatrix(octal: string): PermMatrix {
  const digits = octal.padStart(3, '0').slice(0, 3).split('').map(Number);
  return digits.map((d) => [
    Boolean(d & 4),
    Boolean(d & 2),
    Boolean(d & 1),
  ]) as PermMatrix;
}

export function matrixToOctal(matrix: PermMatrix): string {
  return matrix
    .map(([r, w, x]) => (r ? 4 : 0) + (w ? 2 : 0) + (x ? 1 : 0))
    .join('');
}

export function matrixToSymbolic(matrix: PermMatrix): string {
  return (
    '-' +
    matrix
      .map(([r, w, x]) => `${r ? 'r' : '-'}${w ? 'w' : '-'}${x ? 'x' : '-'}`)
      .join('')
  );
}

export function chmodFromItemId(itemId: string): ChmodScenario {
  return CHMOD_SCENARIOS.find((c) => c.itemId === itemId) ?? CHMOD_SCENARIOS[0];
}

export function createChmodSeedItems(): SkillSeedItem[] {
  return CHMOD_SCENARIOS.map((c) => ({ itemId: c.itemId, label: c.label }));
}
