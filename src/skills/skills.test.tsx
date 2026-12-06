import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { maskToDecimal, toBinary10, toggleBit } from './binaryFingers/binaryData';
import { calculateDoomsdayBreakdown, isLeapYear } from './doomsday/doomsdayMath';
import { KOCH_SEQUENCE, MORSE_TABLE } from './morse/morseData';
import { generateCallsign, NATO_ALPHABET, NATO_BY_CHAR } from './nato/natoData';

describe('Skill domains & App smoke tests', () => {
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

  it('has complete Morse Koch 40-character mapping', () => {
    expect(KOCH_SEQUENCE).toHaveLength(40);
    for (const ch of KOCH_SEQUENCE) {
      expect(MORSE_TABLE[ch]).toBeTruthy();
    }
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

  it('renders the SkillTree with all four skill modules and Random Side-Quest button', () => {
    render(<App />);
    expect(screen.getByText('Side-Quest Skill Tree')).toBeTruthy();
    expect(screen.getByText('Random Side-Quest')).toBeTruthy();
    expect(screen.getAllByText('Morse Telegraphy').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Doomsday Calendar').length).toBeGreaterThan(0);
    expect(screen.getAllByText('NATO Phonetic Comms').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Binary Finger Counter').length).toBeGreaterThan(0);
  });
});
