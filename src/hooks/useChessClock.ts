import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import {
  createClockSnapshot,
  getExpiredColor,
  pauseClock,
  remainingMsAt,
  startClock,
  switchClock,
  type ClockSnapshot,
} from '../services/timerService';

export interface ChessClockApi {
  whiteMs: number;
  blackMs: number;
  runningColor: Color | null;
  started: boolean;
  expiredColor: Color | null;
  startAfter: (mover: Color) => void;
  switchAfter: (mover: Color) => void;
  pause: () => void;
  reset: () => void;
  snapshot: ClockSnapshot;
}

/**
 * Timestamp-based chess clock. Only one clock can run at a time, and elapsed
 * time is always derived from Date.now() so throttled/background tabs cannot
 * make a clock "gain" time.
 */
export function useChessClock(): ChessClockApi {
  const [snapshot, setSnapshot] = useState<ClockSnapshot>(createClockSnapshot);
  const [now, setNow] = useState(() => Date.now());
  const [expiredColor, setExpiredColor] = useState<Color | null>(null);
  const flaggedRef = useRef<Color | null>(null);

  useEffect(() => {
    if (snapshot.running === null) return;
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 70);
    const refresh = () => setNow(Date.now());
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [snapshot.running, snapshot.startedAt]);

  const whiteMs = useMemo(() => remainingMsAt(snapshot, 'w', now), [snapshot, now]);
  const blackMs = useMemo(() => remainingMsAt(snapshot, 'b', now), [snapshot, now]);

  useEffect(() => {
    const expired = getExpiredColor(snapshot, now);
    if (!expired || flaggedRef.current !== null) return;
    flaggedRef.current = expired;
    setSnapshot((current) => ({
      ...current,
      [expired === 'w' ? 'whiteMs' : 'blackMs']: 0,
      running: null,
      startedAt: null,
    }));
    setExpiredColor(expired);
  }, [snapshot, now]);

  const startAfter = useCallback((mover: Color) => {
    const timestamp = Date.now();
    setNow(timestamp);
    setSnapshot((current) => startClock(current, mover, timestamp));
  }, []);

  const switchAfter = useCallback((mover: Color) => {
    const timestamp = Date.now();
    setNow(timestamp);
    setSnapshot((current) => switchClock(current, mover, timestamp));
  }, []);

  const pause = useCallback(() => {
    const timestamp = Date.now();
    setNow(timestamp);
    setSnapshot((current) => pauseClock(current, timestamp));
  }, []);

  const reset = useCallback(() => {
    const timestamp = Date.now();
    flaggedRef.current = null;
    setNow(timestamp);
    setExpiredColor(null);
    setSnapshot(createClockSnapshot());
  }, []);

  return {
    whiteMs,
    blackMs,
    runningColor: snapshot.running,
    started: snapshot.started,
    expiredColor,
    startAfter,
    switchAfter,
    pause,
    reset,
    snapshot,
  };
}
