export interface FingerSpec {
  bitIndex: number;
  weight: number;
  name: string;
  keyLabel: string;
}

export const FINGERS_LEFT_TO_RIGHT: FingerSpec[] = [
  { bitIndex: 9, weight: 512, name: 'Left Pinky', keyLabel: 'A' },
  { bitIndex: 8, weight: 256, name: 'Left Ring', keyLabel: 'S' },
  { bitIndex: 7, weight: 128, name: 'Left Middle', keyLabel: 'D' },
  { bitIndex: 6, weight: 64, name: 'Left Index', keyLabel: 'F' },
  { bitIndex: 5, weight: 32, name: 'Left Thumb', keyLabel: 'G' },
  { bitIndex: 4, weight: 16, name: 'Right Thumb', keyLabel: 'H' },
  { bitIndex: 3, weight: 8, name: 'Right Index', keyLabel: 'J' },
  { bitIndex: 2, weight: 4, name: 'Right Middle', keyLabel: 'K' },
  { bitIndex: 1, weight: 2, name: 'Right Ring', keyLabel: 'L' },
  { bitIndex: 0, weight: 1, name: 'Right Pinky', keyLabel: ';' },
];

export function isBitSet(mask: number, bitIndex: number): boolean {
  return (mask & (1 << bitIndex)) !== 0;
}

export function toggleBit(mask: number, bitIndex: number): number {
  return (mask ^ (1 << bitIndex)) & 0x3ff;
}

export function maskToDecimal(mask: number): number {
  return mask & 0x3ff;
}

export function toBinary10(mask: number): string {
  return (mask & 0x3ff).toString(2).padStart(10, '0');
}
