import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { maskToDecimal, toBinary10, toggleBit } from './binaryFingers/binaryData';
import { calculateDoomsdayBreakdown, isLeapYear } from './doomsday/doomsdayMath';
import {
  decodeMorsePattern,
  encodeTextToMorse,
  getFarnsworthGaps,
  KOCH_SEQUENCE,
  MORSE_TABLE,
} from './morse/morseData';
import { generateCallsign, NATO_ALPHABET, NATO_BY_CHAR } from './nato/natoData';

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

  it('renders hardware SkillTree schematic and opens Morse & Doomsday interactive tools directly', () => {
    render(<App />);
    expect(screen.getByText('[ RANDOM QUEST ]')).toBeTruthy();
    expect(screen.getAllByText('Morse Telegraphy').length).toBeGreaterThan(0);

    // Click Morse node -> telegraph key & waveform bar appear immediately (no slideshow)
    fireEvent.click(screen.getAllByText('Morse Telegraphy')[0]);
    expect(screen.getByText('TELEGRAPH KEY')).toBeTruthy();
    expect(screen.getByText('WAVEFORM // 600HZ SIDETONE')).toBeTruthy();

    // Return to tree and open Doomsday -> 3 clickable calculation chips appear immediately
    fireEvent.click(screen.getByText('TREE'));
    fireEvent.click(screen.getAllByText('Doomsday Calendar')[0]);
    expect(screen.getByText('01 // CENTURY ANCHOR')).toBeTruthy();
    fireEvent.click(screen.getByText('01 // CENTURY ANCHOR'));
    expect(screen.getByText(/TUE \(2\)/)).toBeTruthy();
  });
});
