import { useCallback, useEffect, useRef, useState } from 'react';
import type { SoundName } from '../types/chess';

const STORAGE_KEY = 'nihola.sound.enabled';

function readPreference(): boolean {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === null ? true : value === 'true';
  } catch {
    return true;
  }
}

interface Tone {
  frequency: number;
  endFrequency?: number;
  start: number;
  duration: number;
  type: OscillatorType;
  volume: number;
}

/** Small, entirely synthesised sound signatures — no external audio assets. */
const SIGNATURES: Record<SoundName, Tone[]> = {
  move: [
    { frequency: 420, endFrequency: 300, start: 0, duration: 0.085, type: 'sine', volume: 0.16 },
  ],
  capture: [
    { frequency: 240, endFrequency: 90, start: 0, duration: 0.14, type: 'triangle', volume: 0.2 },
    { frequency: 520, endFrequency: 300, start: 0.02, duration: 0.09, type: 'sine', volume: 0.1 },
  ],
  check: [
    { frequency: 660, start: 0, duration: 0.09, type: 'sine', volume: 0.16 },
    { frequency: 880, start: 0.09, duration: 0.13, type: 'sine', volume: 0.16 },
  ],
  checkmate: [
    { frequency: 523, start: 0, duration: 0.1, type: 'triangle', volume: 0.17 },
    { frequency: 659, start: 0.1, duration: 0.1, type: 'triangle', volume: 0.17 },
    { frequency: 784, start: 0.2, duration: 0.1, type: 'triangle', volume: 0.17 },
    { frequency: 1046, start: 0.3, duration: 0.28, type: 'sine', volume: 0.19 },
  ],
  start: [
    { frequency: 392, start: 0, duration: 0.09, type: 'sine', volume: 0.14 },
    { frequency: 523, start: 0.09, duration: 0.09, type: 'sine', volume: 0.14 },
    { frequency: 659, start: 0.18, duration: 0.18, type: 'sine', volume: 0.16 },
  ],
  end: [
    { frequency: 659, start: 0, duration: 0.11, type: 'sine', volume: 0.15 },
    { frequency: 523, start: 0.11, duration: 0.11, type: 'sine', volume: 0.15 },
    { frequency: 392, start: 0.22, duration: 0.24, type: 'sine', volume: 0.16 },
  ],
};

export function useSound() {
  const [soundEnabled, setSoundEnabled] = useState(readPreference);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(soundEnabled));
    } catch {
      // Sound preference storage is optional; the game works without it.
    }
  }, [soundEnabled]);

  useEffect(
    () => () => {
      void contextRef.current?.close();
      contextRef.current = null;
    },
    [],
  );

  const playSound = useCallback(
    (name: SoundName) => {
      if (!soundEnabled) return;
      try {
        const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!contextRef.current) contextRef.current = new AudioContextClass();
        const context = contextRef.current;
        if (context.state === 'suspended') void context.resume().catch(() => undefined);
        if (context.state === 'closed') return;

        const now = context.currentTime;
        for (const tone of SIGNATURES[name]) {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = tone.type;
          oscillator.frequency.setValueAtTime(tone.frequency, now + tone.start);
          if (tone.endFrequency !== undefined) {
            oscillator.frequency.exponentialRampToValueAtTime(
              tone.endFrequency,
              now + tone.start + tone.duration,
            );
          }
          gain.gain.setValueAtTime(0.0001, now + tone.start);
          gain.gain.exponentialRampToValueAtTime(tone.volume, now + tone.start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.start + tone.duration);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(now + tone.start);
          oscillator.stop(now + tone.start + tone.duration + 0.01);
        }
      } catch {
        // Audio is a progressive enhancement: never let it break the game.
      }
    },
    [soundEnabled],
  );

  const toggleSound = useCallback(() => setSoundEnabled((enabled) => !enabled), []);

  return { soundEnabled, toggleSound, playSound };
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
