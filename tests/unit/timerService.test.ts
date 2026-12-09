import { describe, expect, it } from 'vitest';
import {
  createClockSnapshot,
  getExpiredColor,
  INITIAL_TIME_MS,
  pauseClock,
  remainingMsAt,
  startClock,
  switchClock,
} from '../../src/services/timerService';

const START = 1_000_000;

describe('timerService', () => {
  it('starts with two stopped 10-minute clocks', () => {
    const clock = createClockSnapshot();
    expect(clock).toEqual({
      whiteMs: INITIAL_TIME_MS,
      blackMs: INITIAL_TIME_MS,
      running: null,
      startedAt: null,
      started: false,
    });
    expect(remainingMsAt(clock, 'w', START + 60_000)).toBe(INITIAL_TIME_MS);
    expect(getExpiredColor(clock, START + 60_000)).toBeNull();
  });

  it('starts only the opponent clock after the first move', () => {
    const clock = startClock(createClockSnapshot(), 'w', START);
    expect(clock.running).toBe('b');
    expect(clock.startedAt).toBe(START);
    expect(clock.started).toBe(true);
    expect(remainingMsAt(clock, 'w', START + 5_000)).toBe(INITIAL_TIME_MS);
    expect(remainingMsAt(clock, 'b', START + 5_000)).toBe(INITIAL_TIME_MS - 5_000);
  });

  it('switches clocks atomically and never runs both at once', () => {
    let clock = startClock(createClockSnapshot(), 'w', START);
    clock = switchClock(clock, 'b', START + 10_000);
    expect(clock.running).toBe('w');
    expect(clock.blackMs).toBe(INITIAL_TIME_MS - 10_000);
    expect(remainingMsAt(clock, 'b', START + 20_000)).toBe(INITIAL_TIME_MS - 10_000);
    expect(remainingMsAt(clock, 'w', START + 20_000)).toBe(INITIAL_TIME_MS - 10_000);
  });

  it('ignores a switch from a clock that is not running', () => {
    const clock = createClockSnapshot();
    expect(switchClock(clock, 'w', START)).toBe(clock);
  });

  it('freezes the running clock when the game ends', () => {
    let clock = startClock(createClockSnapshot(), 'w', START);
    clock = pauseClock(clock, START + 3_250);
    expect(clock.running).toBeNull();
    expect(clock.startedAt).toBeNull();
    expect(clock.blackMs).toBe(INITIAL_TIME_MS - 3_250);
    expect(remainingMsAt(clock, 'b', START + 100_000)).toBe(INITIAL_TIME_MS - 3_250);
  });

  it('detects expiration and clamps to zero', () => {
    const clock = startClock(createClockSnapshot(), 'w', START);
    const later = START + INITIAL_TIME_MS + 5_000;
    expect(getExpiredColor(clock, later)).toBe('b');
    expect(remainingMsAt(clock, 'b', later)).toBe(0);
    expect(remainingMsAt(clock, 'b', START - 10_000)).toBe(INITIAL_TIME_MS);
  });
});
