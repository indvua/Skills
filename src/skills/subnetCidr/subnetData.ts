import type { SkillSeedItem } from '../../core/types';

export interface CidrSpec {
  itemId: string;
  prefix: number; // 24..30
  hostBits: number;
  blockSize: number;
  usableHosts: number;
  mask: string;
}

export const CIDR_SPECS: readonly CidrSpec[] = [24, 25, 26, 27, 28, 29, 30].map(
  (prefix) => {
    const hostBits = 32 - prefix;
    const blockSize = Math.pow(2, hostBits);
    const usableHosts = blockSize - 2;
    const lastOctet = 256 - blockSize;
    return {
      itemId: `cidr_${prefix}`,
      prefix,
      hostBits,
      blockSize,
      usableHosts,
      mask: `255.255.255.${lastOctet}`,
    };
  }
);

export function createSubnetSeedItems(): SkillSeedItem[] {
  return CIDR_SPECS.map((c) => ({
    itemId: c.itemId,
    label: `/${c.prefix} (${c.usableHosts} hosts)`,
  }));
}

export function cidrFromItemId(itemId: string): CidrSpec {
  return CIDR_SPECS.find((c) => c.itemId === itemId) ?? CIDR_SPECS[0];
}
