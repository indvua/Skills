import type { SkillSeedItem } from '../../core/types';

export type BreakerRating = 15 | 20;
export type CircuitVoltage = 120 | 240;

export interface ApplianceSpec {
  id: string;
  slot: number;
  code: string;
  name: string;
  watts: number;
  duty: 'CONT' | 'INTER';
}

export const APPLIANCES: ApplianceSpec[] = [
  {
    id: 'hair_dryer',
    slot: 1,
    code: 'DRY',
    name: 'Hair Dryer',
    watts: 1800,
    duty: 'INTER',
  },
  {
    id: 'space_heater',
    slot: 2,
    code: 'HTR',
    name: 'Space Heater',
    watts: 1500,
    duty: 'CONT',
  },
  {
    id: 'microwave',
    slot: 3,
    code: 'MWV',
    name: 'Microwave',
    watts: 1200,
    duty: 'INTER',
  },
  {
    id: 'toaster',
    slot: 4,
    code: 'TST',
    name: 'Toaster',
    watts: 900,
    duty: 'INTER',
  },
  {
    id: 'pc_rig',
    slot: 5,
    code: 'PC',
    name: 'PC + Monitor',
    watts: 480,
    duty: 'CONT',
  },
  {
    id: 'mini_fridge',
    slot: 6,
    code: 'FRG',
    name: 'Mini Fridge',
    watts: 180,
    duty: 'CONT',
  },
  {
    id: 'box_fan',
    slot: 7,
    code: 'FAN',
    name: 'Box Fan',
    watts: 120,
    duty: 'CONT',
  },
  {
    id: 'led_light',
    slot: 8,
    code: 'LED',
    name: 'LED Worklight',
    watts: 60,
    duty: 'CONT',
  },
];

export interface BatteryPreset {
  id: string;
  label: string;
  wh: number;
}

export const BATTERY_PRESETS: BatteryPreset[] = [
  { id: 'pack_100', label: '100Wh Pack', wh: 100 },
  { id: 'station_500', label: '500Wh Station', wh: 500 },
  { id: 'lfp_1200', label: '1200Wh LiFePO4', wh: 1200 },
  { id: 'bank_2400', label: '2400Wh Bank', wh: 2400 },
];

export function calcAmps(watts: number, volts: number): number {
  if (volts <= 0) return 0;
  return watts / volts;
}

export function formatAmps(amps: number): string {
  const rounded = Math.round(amps * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}.0` : String(rounded);
}

export function calcSafeContinuousAmps(breakerAmps: BreakerRating): number {
  return breakerAmps * 0.8;
}

export function calcRuntimeHours(
  wh: number,
  watts: number,
  efficiency = 1
): number {
  if (watts <= 0) return 0;
  return (wh * efficiency) / watts;
}

export function formatRuntimeHours(hours: number): string {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0 ? `${h}h 00m` : `${h}h ${String(m).padStart(2, '0')}m`;
}

export type CircuitDrillKind = 'amps' | 'watts' | 'runtime' | 'trip';

export interface CircuitDrillCase {
  itemId: string;
  label: string;
  kind: CircuitDrillKind;
  prompt: string;
  unit: string;
  volts: CircuitVoltage;
  breakerAmps?: BreakerRating;
  watts?: number;
  amps?: number;
  wh?: number;
  appliancesLabel?: string[];
  numericAnswer?: number;
  tripExpected?: 'SAFE' | 'TRIPS';
  formulaHint: string;
}

export const CIRCUIT_DRILL_CASES: CircuitDrillCase[] = [
  // Amps: I = P / V
  {
    itemId: 'cl_amps_1500_120',
    label: 'Amps: 1500W @ 120V',
    kind: 'amps',
    prompt: '1500W HEATER ON 120V = ___ A',
    unit: 'A',
    volts: 120,
    watts: 1500,
    numericAnswer: 12.5,
    formulaHint: 'I = 1500W ÷ 120V = 12.5A',
  },
  {
    itemId: 'cl_amps_1800_120',
    label: 'Amps: 1800W @ 120V',
    kind: 'amps',
    prompt: '1800W DRYER ON 120V = ___ A',
    unit: 'A',
    volts: 120,
    watts: 1800,
    numericAnswer: 15,
    formulaHint: 'I = 1800W ÷ 120V = 15A',
  },
  {
    itemId: 'cl_amps_900_120',
    label: 'Amps: 900W @ 120V',
    kind: 'amps',
    prompt: '900W TOASTER ON 120V = ___ A',
    unit: 'A',
    volts: 120,
    watts: 900,
    numericAnswer: 7.5,
    formulaHint: 'I = 900W ÷ 120V = 7.5A',
  },
  {
    itemId: 'cl_amps_600_120',
    label: 'Amps: 600W @ 120V',
    kind: 'amps',
    prompt: '600W BREWER ON 120V = ___ A',
    unit: 'A',
    volts: 120,
    watts: 600,
    numericAnswer: 5,
    formulaHint: 'I = 600W ÷ 120V = 5A',
  },
  {
    itemId: 'cl_amps_2400_240',
    label: 'Amps: 2400W @ 240V',
    kind: 'amps',
    prompt: '2400W PUMP ON 240V = ___ A',
    unit: 'A',
    volts: 240,
    watts: 2400,
    numericAnswer: 10,
    formulaHint: 'I = 2400W ÷ 240V = 10A',
  },
  {
    itemId: 'cl_amps_3600_240',
    label: 'Amps: 3600W @ 240V',
    kind: 'amps',
    prompt: '3600W HEATER ON 240V = ___ A',
    unit: 'A',
    volts: 240,
    watts: 3600,
    numericAnswer: 15,
    formulaHint: 'I = 3600W ÷ 240V = 15A',
  },

  // Watts: P = V * I
  {
    itemId: 'cl_watts_120_15',
    label: 'Watts: 120V × 15A',
    kind: 'watts',
    prompt: '120V × 15A MAX BREAKER = ___ W',
    unit: 'W',
    volts: 120,
    amps: 15,
    numericAnswer: 1800,
    formulaHint: 'P = 120V × 15A = 1800W',
  },
  {
    itemId: 'cl_watts_120_20',
    label: 'Watts: 120V × 20A',
    kind: 'watts',
    prompt: '120V × 20A MAX BREAKER = ___ W',
    unit: 'W',
    volts: 120,
    amps: 20,
    numericAnswer: 2400,
    formulaHint: 'P = 120V × 20A = 2400W',
  },
  {
    itemId: 'cl_watts_120_12',
    label: 'Watts: 120V × 12A (80% Rule)',
    kind: 'watts',
    prompt: '120V × 12A (80% SAFE LIMIT) = ___ W',
    unit: 'W',
    volts: 120,
    amps: 12,
    numericAnswer: 1440,
    formulaHint: 'P = 120V × 12A = 1440W (80% of 1800W)',
  },
  {
    itemId: 'cl_watts_120_16',
    label: 'Watts: 120V × 16A (80% Rule)',
    kind: 'watts',
    prompt: '120V × 16A (80% SAFE LIMIT) = ___ W',
    unit: 'W',
    volts: 120,
    amps: 16,
    numericAnswer: 1920,
    formulaHint: 'P = 120V × 16A = 1920W (80% of 2400W)',
  },
  {
    itemId: 'cl_watts_240_15',
    label: 'Watts: 240V × 15A',
    kind: 'watts',
    prompt: '240V × 15A CIRCUIT = ___ W',
    unit: 'W',
    volts: 240,
    amps: 15,
    numericAnswer: 3600,
    formulaHint: 'P = 240V × 15A = 3600W',
  },

  // Battery Runtime: t = Wh / W
  {
    itemId: 'cl_rt_600_150',
    label: 'Runtime: 600Wh @ 150W',
    kind: 'runtime',
    prompt: '600Wh BATTERY @ 150W LOAD = ___ h',
    unit: 'h',
    volts: 120,
    wh: 600,
    watts: 150,
    numericAnswer: 4,
    formulaHint: 't = 600Wh ÷ 150W = 4h',
  },
  {
    itemId: 'cl_rt_1200_300',
    label: 'Runtime: 1200Wh @ 300W',
    kind: 'runtime',
    prompt: '1200Wh BANK @ 300W LOAD = ___ h',
    unit: 'h',
    volts: 120,
    wh: 1200,
    watts: 300,
    numericAnswer: 4,
    formulaHint: 't = 1200Wh ÷ 300W = 4h',
  },
  {
    itemId: 'cl_rt_500_200',
    label: 'Runtime: 500Wh @ 200W',
    kind: 'runtime',
    prompt: '500Wh STATION @ 200W LOAD = ___ h',
    unit: 'h',
    volts: 120,
    wh: 500,
    watts: 200,
    numericAnswer: 2.5,
    formulaHint: 't = 500Wh ÷ 200W = 2.5h',
  },
  {
    itemId: 'cl_rt_1000_80',
    label: 'Runtime: 1000Wh @ 80W',
    kind: 'runtime',
    prompt: '1000Wh BANK @ 80W FRIDGE = ___ h',
    unit: 'h',
    volts: 120,
    wh: 1000,
    watts: 80,
    numericAnswer: 12.5,
    formulaHint: 't = 1000Wh ÷ 80W = 12.5h',
  },
  {
    itemId: 'cl_rt_2400_400',
    label: 'Runtime: 2400Wh @ 400W',
    kind: 'runtime',
    prompt: '2400Wh BANK @ 400W LOAD = ___ h',
    unit: 'h',
    volts: 120,
    wh: 2400,
    watts: 400,
    numericAnswer: 6,
    formulaHint: 't = 2400Wh ÷ 400W = 6h',
  },

  // Breaker Trip Checks
  {
    itemId: 'cl_trip_15a_heater_micro',
    label: '15A Breaker: 1500W + 1200W',
    kind: 'trip',
    prompt: '15A / 120V BREAKER: 1500W HEATER + 1200W MICROWAVE',
    unit: '',
    volts: 120,
    breakerAmps: 15,
    watts: 2700,
    appliancesLabel: ['1500W HEATER', '1200W MICROWAVE'],
    tripExpected: 'TRIPS',
    formulaHint: '2700W ÷ 120V = 22.5A > 15A -> TRIPS',
  },
  {
    itemId: 'cl_trip_20a_micro_toaster',
    label: '20A Breaker: 1200W + 900W',
    kind: 'trip',
    prompt: '20A / 120V BREAKER: 1200W MICROWAVE + 900W TOASTER',
    unit: '',
    volts: 120,
    breakerAmps: 20,
    watts: 2100,
    appliancesLabel: ['1200W MICROWAVE', '900W TOASTER'],
    tripExpected: 'SAFE',
    formulaHint: '2100W ÷ 120V = 17.5A <= 20A -> HOLDS',
  },
  {
    itemId: 'cl_trip_15a_pc_fridge_fan',
    label: '15A Breaker: 480W + 180W + 120W',
    kind: 'trip',
    prompt: '15A / 120V BREAKER: 480W PC + 180W FRIDGE + 120W FAN',
    unit: '',
    volts: 120,
    breakerAmps: 15,
    watts: 780,
    appliancesLabel: ['480W PC', '180W FRIDGE', '120W FAN'],
    tripExpected: 'SAFE',
    formulaHint: '780W ÷ 120V = 6.5A <= 15A -> SAFE',
  },
  {
    itemId: 'cl_trip_20a_heater_micro',
    label: '20A Breaker: 1500W + 1200W',
    kind: 'trip',
    prompt: '20A / 120V BREAKER: 1500W HEATER + 1200W MICROWAVE',
    unit: '',
    volts: 120,
    breakerAmps: 20,
    watts: 2700,
    appliancesLabel: ['1500W HEATER', '1200W MICROWAVE'],
    tripExpected: 'TRIPS',
    formulaHint: '2700W ÷ 120V = 22.5A > 20A -> TRIPS',
  },
];

export const CIRCUIT_DRILL_BY_ID: Record<string, CircuitDrillCase> =
  Object.fromEntries(CIRCUIT_DRILL_CASES.map((c) => [c.itemId, c]));

export function createCircuitLoadSeedItems(): SkillSeedItem[] {
  return CIRCUIT_DRILL_CASES.map((c) => ({
    itemId: c.itemId,
    label: c.label,
  }));
}
