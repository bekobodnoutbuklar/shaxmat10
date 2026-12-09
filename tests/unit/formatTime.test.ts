import { describe, expect, it } from 'vitest';
import { formatTime, isLowTime } from '../../src/utils/formatTime';

describe('formatTime', () => {
  it('formats minutes and seconds with zero padding', () => {
    expect(formatTime(600_000)).toBe('10:00');
    expect(formatTime(61_000)).toBe('01:01');
    expect(formatTime(9_000)).toBe('00:09');
    expect(formatTime(0)).toBe('00:00');
  });

  it('rounds down and clamps invalid values', () => {
    expect(formatTime(59_999)).toBe('00:59');
    expect(formatTime(-5_000)).toBe('00:00');
    expect(formatTime(Number.NaN)).toBe('00:00');
  });

  it('flags the final 30 seconds', () => {
    expect(isLowTime(30_000)).toBe(true);
    expect(isLowTime(1_000)).toBe(true);
    expect(isLowTime(30_001)).toBe(false);
    expect(isLowTime(0)).toBe(false);
  });
});
