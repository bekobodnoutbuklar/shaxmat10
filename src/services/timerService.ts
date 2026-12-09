import type { Color } from 'chess.js';
import { oppositeColor } from './chessService';

export const INITIAL_TIME_MS = 10 * 60 * 1000;

export interface ClockSnapshot {
  /** Milliseconds left at the moment this side's clock last stopped (or at start). */
  whiteMs: number;
  blackMs: number;
  /** The only clock that is currently running; null means both are stopped. */
  running: Color | null;
  /** Timestamp at which the running clock started, or null when stopped. */
  startedAt: number | null;
  /** False until the first legal move has been played. */
  started: boolean;
}

export function createClockSnapshot(): ClockSnapshot {
  return {
    whiteMs: INITIAL_TIME_MS,
    blackMs: INITIAL_TIME_MS,
    running: null,
    startedAt: null,
    started: false,
  };
}

/** Remaining time derived from a timestamp, never from counted intervals. */
export function remainingMsAt(snapshot: ClockSnapshot, color: Color, now: number): number {
  const base = color === 'w' ? snapshot.whiteMs : snapshot.blackMs;
  if (snapshot.running !== color || snapshot.startedAt === null) return Math.max(0, base);
  const elapsed = Math.max(0, now - snapshot.startedAt);
  return Math.max(0, base - elapsed);
}

/** Start the opponent's clock after the first legal move. */
export function startClock(snapshot: ClockSnapshot, firstMover: Color, now: number): ClockSnapshot {
  return {
    ...snapshot,
    running: oppositeColor(firstMover),
    startedAt: now,
    started: true,
  };
}

/** Stop the mover's clock and start the opponent's, in one atomic update. */
export function switchClock(snapshot: ClockSnapshot, mover: Color, now: number): ClockSnapshot {
  if (snapshot.running !== mover) return snapshot;
  const remaining = remainingMsAt(snapshot, mover, now);
  return {
    ...snapshot,
    [mover === 'w' ? 'whiteMs' : 'blackMs']: remaining,
    running: oppositeColor(mover),
    startedAt: now,
    started: true,
  };
}

/** Freeze both clocks (used when the game ends). */
export function pauseClock(snapshot: ClockSnapshot, now: number): ClockSnapshot {
  if (snapshot.running === null) return snapshot;
  const remaining = remainingMsAt(snapshot, snapshot.running, now);
  return {
    ...snapshot,
    [snapshot.running === 'w' ? 'whiteMs' : 'blackMs']: remaining,
    running: null,
    startedAt: null,
  };
}

/** Which clock has flagged at this instant, if any. */
export function getExpiredColor(snapshot: ClockSnapshot, now: number): Color | null {
  if (snapshot.running === null) return null;
  return remainingMsAt(snapshot, snapshot.running, now) <= 0 ? snapshot.running : null;
}
