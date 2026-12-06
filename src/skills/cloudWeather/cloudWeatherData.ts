import type { SkillSeedItem } from '../../core/types';

export type CloudTypeId =
  | 'cumulonimbus'
  | 'cirrus'
  | 'nimbostratus'
  | 'cumulus'
  | 'stratus';

export type BarometerTrend = 'RISING' | 'STEADY' | 'FALLING';

export interface CloudProfile {
  id: CloudTypeId;
  code: string;
  name: string;
  altitudeKm: string;
  minKm: number;
  maxKm: number;
  appearance: string;
  defaultTrend: BarometerTrend;
  forecastByTrend: Record<BarometerTrend, string>;
}

export interface WeatherForecastCase {
  itemId: string;
  label: string;
  cloudId: CloudTypeId;
  trend: BarometerTrend;
  pressureHpa: number;
  options: string[];
  correctIndex: number;
  rationale: string;
}

export const CLOUD_PROFILES: CloudProfile[] = [
  {
    id: 'cumulonimbus',
    code: 'CB',
    name: 'Cumulonimbus',
    altitudeKm: '1–14 km',
    minKm: 1,
    maxKm: 12,
    appearance: 'Towering dense anvil cloud with dark flat base',
    defaultTrend: 'FALLING',
    forecastByTrend: {
      FALLING: 'Severe thunderstorm, sudden wind gusts & heavy rain within 1–3h.',
      STEADY: 'Localized storm cell active; squall & lightning hazard nearby.',
      RISING: 'Storm cell dissipating or passing; gusty outflow then clearing.',
    },
  },
  {
    id: 'cirrus',
    code: 'CI',
    name: 'Cirrus',
    altitudeKm: '6–12 km',
    minKm: 7.5,
    maxKm: 11.5,
    appearance: 'Thin, wispy ice-crystal filaments ("mares’ tails")',
    defaultTrend: 'FALLING',
    forecastByTrend: {
      FALLING: 'Warm front approaching: steady rain likely in 12–24h.',
      STEADY: 'Fair weather continuing; watch for thickening into cirrostratus.',
      RISING: 'High-altitude moisture clearing; dry, stable conditions ahead.',
    },
  },
  {
    id: 'nimbostratus',
    code: 'NS',
    name: 'Nimbostratus',
    altitudeKm: '0.5–3 km',
    minKm: 0.8,
    maxKm: 3.5,
    appearance: 'Thick, dark gray featureless sheet blocking the sun',
    defaultTrend: 'FALLING',
    forecastByTrend: {
      FALLING: 'Prolonged steady rain or snow for the next 6–12h.',
      STEADY: 'Persistent overcast precipitation; slow-moving front.',
      RISING: 'Precipitation tapering off over next 3–6h as front exits.',
    },
  },
  {
    id: 'cumulus',
    code: 'CU',
    name: 'Cumulus',
    altitudeKm: '0.6–2 km',
    minKm: 1,
    maxKm: 2.8,
    appearance: 'Puffy white cotton domes with flat horizontal bases',
    defaultTrend: 'STEADY',
    forecastByTrend: {
      FALLING: 'Vertical buildup possible: watch for afternoon showers/storms.',
      STEADY: 'Fair weather & light winds for the next 6–12h.',
      RISING: 'High pressure locked in: clear skies and calm conditions.',
    },
  },
  {
    id: 'stratus',
    code: 'ST',
    name: 'Stratus',
    altitudeKm: '0–1.5 km',
    minKm: 0.2,
    maxKm: 1.6,
    appearance: 'Uniform low gray blanket (elevated fog layer)',
    defaultTrend: 'STEADY',
    forecastByTrend: {
      FALLING: 'Light drizzle, fog thickening & low visibility next 6–12h.',
      STEADY: 'Overcast, cool, misty or light drizzle persisting.',
      RISING: 'Marine/fog layer burning off; clearing skies expected.',
    },
  },
];

export const CLOUD_BY_ID: Record<CloudTypeId, CloudProfile> = Object.fromEntries(
  CLOUD_PROFILES.map((c) => [c.id, c])
) as Record<CloudTypeId, CloudProfile>;

export const WEATHER_CASES: WeatherForecastCase[] = [
  {
    itemId: 'wx_ci_falling',
    label: 'Cirrus + Falling Barometer',
    cloudId: 'cirrus',
    trend: 'FALLING',
    pressureHpa: 1006,
    options: [
      'Warm front approaching: rain/weather shift in 12–24h',
      'Clear dry high-pressure lock for 48h',
      'Immediate tornado & hail within 15 minutes',
      'Dense ground fog only, no frontal shift',
    ],
    correctIndex: 0,
    rationale: 'High Cirrus + falling pressure signals an advancing warm front 12–24h out.',
  },
  {
    itemId: 'wx_cb_falling',
    label: 'Cumulonimbus + Rapid Drop',
    cloudId: 'cumulonimbus',
    trend: 'FALLING',
    pressureHpa: 996,
    options: [
      'Gentle drizzle with zero wind shift',
      'Thunderstorm, lightning & sudden squall gusts within 1–3h',
      'Dry frost overnight with clear skies',
      'Steady fair-weather thermal breeze',
    ],
    correctIndex: 1,
    rationale: 'Anvil-topped Cumulonimbus produces lightning, downdraft gusts, and heavy rain.',
  },
  {
    itemId: 'wx_cu_steady',
    label: 'Cumulus + Steady/Rising',
    cloudId: 'cumulus',
    trend: 'STEADY',
    pressureHpa: 1021,
    options: [
      'Prolonged 12-hour freezing rain',
      'Approaching hurricane eye wall',
      'Fair weather & stable skies for next 6–12h',
      'Severe blizzard conditions',
    ],
    correctIndex: 2,
    rationale: 'Small flat-based Cumulus under steady high pressure indicates fair weather.',
  },
  {
    itemId: 'wx_ns_falling',
    label: 'Nimbostratus + Falling',
    cloudId: 'nimbostratus',
    trend: 'FALLING',
    pressureHpa: 1001,
    options: [
      'Brief 5-minute sunshower then clear',
      'Prolonged steady rain or snow for 6–12h',
      'Clear starlight within 1 hour',
      'Dry desert heatwave',
    ],
    correctIndex: 1,
    rationale: 'Nimbostratus is the classic continuous-precipitation frontal cloud deck.',
  },
  {
    itemId: 'wx_st_rising',
    label: 'Stratus + Rising Barometer',
    cloudId: 'stratus',
    trend: 'RISING',
    pressureHpa: 1018,
    options: [
      'Low overcast/fog lifting and clearing over next few hours',
      'Explosive supercell thunderstorm forming',
      '12-hour torrential downpour starting',
      'Sudden 30-knot gale-force squall',
    ],
    correctIndex: 0,
    rationale: 'Rising pressure under a Stratus deck signals subsidence and layer breakup.',
  },
  {
    itemId: 'wx_cu_falling',
    label: 'Towering Cumulus + Falling',
    cloudId: 'cumulus',
    trend: 'FALLING',
    pressureHpa: 1004,
    options: [
      'Stable fog bank with zero convection',
      'Vertical growth likely: afternoon showers or storms',
      'Guaranteed dry clear skies for 24h',
      'High-altitude ice crystals only',
    ],
    correctIndex: 1,
    rationale: 'Falling pressure destabilizes Cumulus, allowing vertical growth into showers/CB.',
  },
];

export function createCloudWeatherSeedItems(): SkillSeedItem[] {
  return WEATHER_CASES.map((c) => ({
    itemId: c.itemId,
    label: c.label,
  }));
}
