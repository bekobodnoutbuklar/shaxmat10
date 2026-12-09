import { act, renderHook } from '@testing-library/react';
import type { Square } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import { useChessGame } from '../../src/hooks/useChessGame';

function setup() {
  const playSound = vi.fn();
  const hook = renderHook(() => useChessGame({ playSound }));
  return { ...hook, playSound };
}

function click(hook: ReturnType<typeof setup>, square: Square) {
  act(() => hook.result.current.handleSquareClick(square));
}

describe('useChessGame', () => {
  it('starts a standard game with stopped clocks at 10:00', () => {
    const hook = setup();
    expect(hook.result.current.phase).toBe('home');

    act(() => hook.result.current.startGame());

    const state = hook.result.current;
    expect(state.phase).toBe('playing');
    expect(state.game.fen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(state.clock.whiteMs).toBe(600_000);
    expect(state.clock.blackMs).toBe(600_000);
    expect(state.clock.runningColor).toBeNull();
    expect(state.clock.started).toBe(false);
    expect(hook.playSound).toHaveBeenCalledWith('start');
  });

  it('executes a legal move, records SAN and switches the clock', () => {
    const hook = setup();
    act(() => hook.result.current.startGame());
    act(() => hook.result.current.handleSquareClick('e2'));
    expect(hook.result.current.selected).toBe('e2');
    expect(hook.result.current.legalTargets).toContain('e4');
    act(() => hook.result.current.handleSquareClick('e4'));

    const state = hook.result.current;
    expect(state.history.map((move) => move.san)).toEqual(['e4']);
    expect(state.game.turn()).toBe('b');
    expect(state.clock.started).toBe(true);
    expect(state.clock.runningColor).toBe('b');
    expect(state.clock.whiteMs).toBe(600_000);
    expect(state.lastMove).toMatchObject({ from: 'e2', to: 'e4', san: 'e4' });
    expect(hook.playSound).toHaveBeenCalledWith('move');
  });

  it('ignores illegal attempts and does not change selection or timer', () => {
    const hook = setup();
    act(() => hook.result.current.startGame());
    act(() => hook.result.current.handleSquareClick('a7'));
    expect(hook.result.current.selected).toBeNull();
    expect(hook.result.current.history).toHaveLength(0);
    expect(hook.result.current.clock.started).toBe(false);
    expect(hook.result.current.clock.runningColor).toBeNull();

    act(() => hook.result.current.handleSquareClick('e2'));
    act(() => hook.result.current.handleSquareClick('e5'));
    expect(hook.result.current.history).toHaveLength(0);
    expect(hook.result.current.game.turn()).toBe('w');
    expect(hook.result.current.clock.started).toBe(false);
  });

  it('changes selection when another own piece is clicked', () => {
    const hook = setup();
    act(() => hook.result.current.startGame());
    act(() => hook.result.current.handleSquareClick('e2'));
    act(() => hook.result.current.handleSquareClick('d2'));
    expect(hook.result.current.selected).toBe('d2');
    act(() => hook.result.current.handleSquareClick('d2'));
    expect(hook.result.current.selected).toBeNull();
  });

  it('detects checkmate and stops the game', () => {
    const hook = setup();
    act(() => hook.result.current.startGame());
    for (const square of ['f2', 'f3', 'e7', 'e5', 'g2', 'g4', 'd8', 'h4'] as const) {
      click(hook, square);
    }
    expect(hook.result.current.result).toEqual({ winner: 'b', reason: 'checkmate' });
    expect(hook.result.current.phase).toBe('finished');
    expect(hook.result.current.clock.runningColor).toBeNull();
    expect(hook.playSound).toHaveBeenCalledWith('checkmate');
  });

  it('offers, accepts and declines a draw', () => {
    const accepted = setup();
    act(() => accepted.result.current.startGame());
    act(() => accepted.result.current.offerDraw());
    expect(accepted.result.current.drawOfferBy).toBe('w');
    act(() => accepted.result.current.respondToDraw(true));
    expect(accepted.result.current.result).toEqual({ winner: null, reason: 'draw-agreement' });
    expect(accepted.result.current.phase).toBe('finished');

    const declined = setup();
    act(() => declined.result.current.startGame());
    act(() => declined.result.current.offerDraw());
    act(() => declined.result.current.respondToDraw(false));
    expect(declined.result.current.drawOfferBy).toBeNull();
    expect(declined.result.current.result).toBeNull();
    expect(declined.result.current.notice).toContain('declined');
  });

  it('awards a timeout result and can reset everything with a new game', () => {
    const hook = setup();
    act(() => hook.result.current.startGame());
    act(() => hook.result.current.handleSquareClick('e2'));
    act(() => hook.result.current.handleSquareClick('e4'));
    act(() => hook.result.current.declareTimeout('b'));
    expect(hook.result.current.result).toEqual({
      winner: 'w',
      reason: 'timeout',
      flaggedColor: 'b',
    });

    act(() => hook.result.current.startGame());
    expect(hook.result.current.history).toHaveLength(0);
    expect(hook.result.current.result).toBeNull();
    expect(hook.result.current.clock.whiteMs).toBe(600_000);
    expect(hook.result.current.clock.blackMs).toBe(600_000);
    expect(hook.result.current.clock.started).toBe(false);
    expect(hook.result.current.game.turn()).toBe('w');
  });

  it('returns home without restoring the previous game', () => {
    const hook = setup();
    act(() => hook.result.current.startGame());
    act(() => hook.result.current.handleSquareClick('e2'));
    act(() => hook.result.current.handleSquareClick('e4'));
    act(() => hook.result.current.returnHome());
    expect(hook.result.current.phase).toBe('home');
    expect(hook.result.current.history).toHaveLength(0);
    expect(hook.result.current.clock.runningColor).toBeNull();
  });
});
