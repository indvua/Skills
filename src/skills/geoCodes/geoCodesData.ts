import type { SkillSeedItem } from '../../core/types';

export type GeoCodeKind = 'IATA' | 'ISO';

export interface GeoCodeEntry {
  code: string;
  kind: GeoCodeKind;
  label: string;
  region: string;
  note: string;
}

export const GEO_CODE_ENTRIES: GeoCodeEntry[] = [
  // IATA 3-letter airport codes
  { code: 'ORD', kind: 'IATA', label: 'Chicago O’Hare (US)', region: 'North America', note: 'Former Orchard Field (ORD)' },
  { code: 'YYZ', kind: 'IATA', label: 'Toronto Pearson (CA)', region: 'North America', note: 'Canadian Y-prefix + Malton rail YZ' },
  { code: 'JFK', kind: 'IATA', label: 'New York Kennedy (US)', region: 'North America', note: 'Renamed from Idlewild in 1963' },
  { code: 'LAX', kind: 'IATA', label: 'Los Angeles (US)', region: 'North America', note: 'LA + filler X from 2-letter era' },
  { code: 'SFO', kind: 'IATA', label: 'San Francisco (US)', region: 'North America', note: 'San Francisco International' },
  { code: 'MCO', kind: 'IATA', label: 'Orlando (US)', region: 'North America', note: 'Former McCoy Air Force Base' },
  { code: 'LHR', kind: 'IATA', label: 'London Heathrow (GB)', region: 'Europe', note: 'London + Heathrow' },
  { code: 'CDG', kind: 'IATA', label: 'Paris Charles de Gaulle (FR)', region: 'Europe', note: 'Charles de Gaulle' },
  { code: 'FRA', kind: 'IATA', label: 'Frankfurt (DE)', region: 'Europe', note: 'Frankfurt am Main' },
  { code: 'AMS', kind: 'IATA', label: 'Amsterdam Schiphol (NL)', region: 'Europe', note: 'Amsterdam' },
  { code: 'ZRH', kind: 'IATA', label: 'Zurich (CH)', region: 'Europe', note: 'Zürich Airport' },
  { code: 'IST', kind: 'IATA', label: 'Istanbul (TR)', region: 'Europe / Asia', note: 'Istanbul Airport' },
  { code: 'NRT', kind: 'IATA', label: 'Tokyo Narita (JP)', region: 'Asia', note: 'Narita, Greater Tokyo' },
  { code: 'HND', kind: 'IATA', label: 'Tokyo Haneda (JP)', region: 'Asia', note: 'Haneda, Central Tokyo' },
  { code: 'ICN', kind: 'IATA', label: 'Seoul Incheon (KR)', region: 'Asia', note: 'Incheon International' },
  { code: 'SIN', kind: 'IATA', label: 'Singapore Changi (SG)', region: 'Asia', note: 'Singapore' },
  { code: 'DXB', kind: 'IATA', label: 'Dubai (AE)', region: 'Middle East', note: 'Dubai International' },
  { code: 'BOM', kind: 'IATA', label: 'Mumbai (IN)', region: 'Asia', note: 'Historical Bombay code' },
  { code: 'SYD', kind: 'IATA', label: 'Sydney (AU)', region: 'Oceania', note: 'Sydney Kingsford Smith' },
  { code: 'GRU', kind: 'IATA', label: 'São Paulo Guarulhos (BR)', region: 'South America', note: 'Guarulhos District' },

  // ISO-3166 2-letter / TLD codes
  { code: 'CH', kind: 'ISO', label: 'Switzerland', region: 'Europe', note: 'Confoederatio Helvetica (Latin)' },
  { code: 'DE', kind: 'ISO', label: 'Germany', region: 'Europe', note: 'Deutschland' },
  { code: 'ES', kind: 'ISO', label: 'Spain', region: 'Europe', note: 'España' },
  { code: 'NL', kind: 'ISO', label: 'Netherlands', region: 'Europe', note: 'Nederland' },
  { code: 'SE', kind: 'ISO', label: 'Sweden', region: 'Europe', note: 'Sverige' },
  { code: 'PL', kind: 'ISO', label: 'Poland', region: 'Europe', note: 'Polska' },
  { code: 'FR', kind: 'ISO', label: 'France', region: 'Europe', note: 'République française' },
  { code: 'GB', kind: 'ISO', label: 'United Kingdom', region: 'Europe', note: 'Great Britain (TLD .uk / .gb)' },
  { code: 'IT', kind: 'ISO', label: 'Italy', region: 'Europe', note: 'Italia' },
  { code: 'TR', kind: 'ISO', label: 'Turkey', region: 'Europe / Asia', note: 'Türkiye' },
  { code: 'JP', kind: 'ISO', label: 'Japan', region: 'Asia', note: 'Japan (.jp)' },
  { code: 'KR', kind: 'ISO', label: 'South Korea', region: 'Asia', note: 'Republic of Korea' },
  { code: 'SG', kind: 'ISO', label: 'Singapore', region: 'Asia', note: 'Republic of Singapore' },
  { code: 'IN', kind: 'ISO', label: 'India', region: 'Asia', note: 'Republic of India' },
  { code: 'AE', kind: 'ISO', label: 'United Arab Emirates', region: 'Middle East', note: 'Arab Emirates' },
  { code: 'ZA', kind: 'ISO', label: 'South Africa', region: 'Africa', note: 'Zuid-Afrika (Dutch)' },
  { code: 'BR', kind: 'ISO', label: 'Brazil', region: 'South America', note: 'Brasil' },
  { code: 'MX', kind: 'ISO', label: 'Mexico', region: 'North America', note: 'México' },
  { code: 'CA', kind: 'ISO', label: 'Canada', region: 'North America', note: 'Canada (.ca)' },
  { code: 'AU', kind: 'ISO', label: 'Australia', region: 'Oceania', note: 'Commonwealth of Australia' },
];

export const GEO_CODE_MAP: Record<string, GeoCodeEntry> = Object.fromEntries(
  GEO_CODE_ENTRIES.map((e) => [e.code, e])
);

export function createGeoCodesSeedItems(): SkillSeedItem[] {
  return GEO_CODE_ENTRIES.map((e) => ({
    itemId: `geo_${e.code}`,
    label: `${e.code} — ${e.label}`,
  }));
}

export function codeFromGeoItemId(itemId: string): string {
  return itemId.replace('geo_', '');
}

export function getGeoChoices(target: GeoCodeEntry): GeoCodeEntry[] {
  const sameKind = GEO_CODE_ENTRIES.filter(
    (e) => e.kind === target.kind && e.code !== target.code
  );
  const picks = [...sameKind].sort(() => Math.random() - 0.5).slice(0, 3);
  return [target, ...picks].sort(() => Math.random() - 0.5);
}
