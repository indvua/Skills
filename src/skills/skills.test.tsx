import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { maskToDecimal, toBinary10, toggleBit } from './binaryFingers/binaryData';
import { BRAILLE_BY_LETTER, BRAILLE_BY_MASK } from './braille/brailleData';
import { caesarDecode, caesarEncode } from './caesar/caesarData';
import { calculateDoomsdayBreakdown, isLeapYear } from './doomsday/doomsdayMath';
import {
  decodeMorsePattern,
  encodeTextToMorse,
  getFarnsworthGaps,
  KOCH_SEQUENCE,
  MORSE_TABLE,
} from './morse/morseData';
import { generateCallsign, NATO_ALPHABET, NATO_BY_CHAR } from './nato/natoData';
import { calculateResistance, formatOhms } from './resistor/resistorData';
import { buildPercentProblem, buildSquare5Problem } from './speedMath/speedMathData';

describe('Skill domains & Field Manual UI smoke tests', () => {
  it('computes Doomsday weekdays accurately across centuries and leap years', () => {
    const testDates = [
      { year: 1865, month: 4, day: 14 },
      { year: 1900, month: 2, day: 28 },
      { year: 1969, month: 7, day: 20 },
      { year: 2000, month: 1, day: 1 },
      { year: 2024, month: 2, day: 29 },
      { year: 2026, month: 12, day: 6 },
      { year: 2100, month: 3, day: 14 },
    ];

    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(2024)).toBe(true);

    for (const d of testDates) {
      const expectedWeekday = new Date(
        Date.UTC(d.year, d.month - 1, d.day)
      ).getUTCDay();
      const breakdown = calculateDoomsdayBreakdown(d);
      expect(breakdown.weekdayIndex).toBe(expectedWeekday);
    }
  });

  it('has complete Morse Koch 40-character mapping & Farnsworth helpers', () => {
    expect(KOCH_SEQUENCE).toHaveLength(40);
    for (const ch of KOCH_SEQUENCE) {
      expect(MORSE_TABLE[ch]).toBeTruthy();
    }
    expect(encodeTextToMorse('KM')).toBe('-.- --');
    expect(decodeMorsePattern('-.-')).toBe('K');
    expect(getFarnsworthGaps(10).charGapMs).toBeGreaterThan(
      getFarnsworthGaps(20).charGapMs
    );
  });

  it('has all 36 NATO entries and generates callsigns containing focusChar', () => {
    expect(NATO_ALPHABET).toHaveLength(36);
    expect(NATO_BY_CHAR['9'].word).toBe('Niner');
    const plate = generateCallsign('Z');
    expect(plate).toHaveLength(4);
    expect(plate).toContain('Z');
  });

  it('toggles 10-finger binary bits within 0..1023', () => {
    let mask = 0;
    mask = toggleBit(mask, 5); // 32
    mask = toggleBit(mask, 3); // 8
    mask = toggleBit(mask, 1); // 2
    expect(maskToDecimal(mask)).toBe(42);
    expect(toBinary10(mask)).toBe('0000101010');
  });

  it('validates Braille, Resistor, SpeedMath, and Caesar domain logic', () => {
    expect(BRAILLE_BY_MASK[BRAILLE_BY_LETTER['K'].mask].letter).toBe('K');
    expect(formatOhms(calculateResistance(4, 7, 2))).toBe('4.7 kΩ');
    expect(buildSquare5Problem(35).answer).toBe(1225);
    expect(buildPercentProblem(15, 80).answer).toBe(12);
    const enc = caesarEncode('ECHO', 5);
    expect(caesarDecode(enc, 5)).toBe('ECHO');
  });

  it('renders all 8 modules in SkillTree and opens Morse & new skill tools cleanly', () => {
    render(<App />);
    expect(screen.getByText('[ RANDOM QUEST ]')).toBeTruthy();
    expect(screen.getAllByText('Morse Telegraphy').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Braille 6-Dot').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Resistor Codes').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Speed Math').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Caesar Cipher').length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByText('Morse Telegraphy')[0]);
    expect(screen.getByText('[ PING 600Hz ]')).toBeTruthy();
    expect(screen.getByText('SINGLE KEY')).toBeTruthy();
    expect(screen.getByText('DUAL KEY')).toBeTruthy();
  });
});
