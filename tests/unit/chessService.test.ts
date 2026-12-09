import { describe, expect, it } from 'vitest';
import {
  applyMove,
  createChessGame,
  getCheckSquare,
  getGameResult,
  getLegalMovesFrom,
  getTimeoutResult,
  isPromotionSquare,
  sideCanMate,
} from '../../src/services/chessService';

function play(game: ReturnType<typeof createChessGame>, moves: string[]) {
  for (const san of moves) game.move(san);
  return game;
}

describe('chessService — position and move rules', () => {
  it('starts from the standard initial position with 20 legal moves', () => {
    const game = createChessGame();
    expect(game.fen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(game.moves()).toHaveLength(20);
    expect(game.turn()).toBe('w');
  });

  it('allows legal moves and switches the turn', () => {
    const game = createChessGame();
    const move = applyMove(game, 'e2', 'e4');
    expect(move?.san).toBe('e4');
    expect(game.turn()).toBe('b');
    expect(game.get('e4')).toMatchObject({ type: 'p', color: 'w' });
  });

  it('rejects illegal moves without changing the position', () => {
    const game = createChessGame();
    const before = game.fen();
    expect(applyMove(game, 'e2', 'e5')).toBeNull();
    expect(applyMove(game, 'a7', 'a6')).toBeNull(); // black piece on white's turn
    expect(applyMove(game, 'e2', 'e4', 'q')).toBeNull(); // promotion only on last rank
    expect(game.fen()).toBe(before);
    expect(game.turn()).toBe('w');
  });

  it('only returns legal moves from a square owned by the side to move', () => {
    const game = createChessGame();
    expect(getLegalMovesFrom(game, 'e2').map((move) => move.to).sort()).toEqual(['e3', 'e4']);
    expect(getLegalMovesFrom(game, 'e7')).toEqual([]);
    expect(getLegalMovesFrom(game, 'd4')).toEqual([]);
  });

  it('detects check and the checking king square', () => {
    const game = play(createChessGame(), ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6']);
    expect(game.isCheck()).toBe(false);
    game.move('Qxf7+');
    expect(game.isCheck()).toBe(true);
    expect(getCheckSquare(game)).toBe('e8');
  });

  it('detects checkmate and the winner', () => {
    const game = play(createChessGame(), ['f3', 'e5', 'g4']);
    const move = applyMove(game, 'd8', 'h4');
    expect(move?.san).toBe('Qh4#');
    expect(game.isCheckmate()).toBe(true);
    expect(getGameResult(game)).toEqual({ winner: 'b', reason: 'checkmate' });
  });

  it('detects stalemate', () => {
    const game = createChessGame('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    expect(game.isStalemate()).toBe(true);
    expect(getGameResult(game)).toEqual({ winner: null, reason: 'stalemate' });
  });

  it('supports castling on both sides', () => {
    const game = createChessGame('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(getLegalMovesFrom(game, 'e1').some((move) => move.to === 'g1')).toBe(true);
    expect(getLegalMovesFrom(game, 'e1').some((move) => move.to === 'c1')).toBe(true);
    expect(applyMove(game, 'e1', 'g1')?.san).toBe('O-O');
    expect(game.get('g1')).toMatchObject({ type: 'k', color: 'w' });
    expect(game.get('f1')).toMatchObject({ type: 'r', color: 'w' });
    game.move('e8c8');
    expect(game.get('c8')).toMatchObject({ type: 'k', color: 'b' });
  });

  it('supports en passant', () => {
    const game = createChessGame('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    const move = applyMove(game, 'e5', 'd6');
    expect(move).toMatchObject({ san: 'exd6', captured: 'p' });
    expect(game.get('d5')).toBeUndefined();
    expect(game.get('d6')).toMatchObject({ type: 'p', color: 'w' });
  });

  it('supports promotion to all four pieces', () => {
    for (const piece of ['q', 'r', 'b', 'n'] as const) {
      const game = createChessGame('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
      expect(isPromotionSquare('p', 'a8')).toBe(true);
      expect(isPromotionSquare('p', 'a7')).toBe(false);
      const targets = getLegalMovesFrom(game, 'a7').filter((move) => move.promotion);
      expect(targets).toHaveLength(4);
      const move = applyMove(game, 'a7', 'a8', piece);
      expect(move?.promotion).toBe(piece);
      expect(game.get('a8')).toMatchObject({ type: piece, color: 'w' });
    }
  });

  it('detects threefold repetition', () => {
    const game = play(createChessGame(), [
      'Nf3', 'Nf6', 'Ng1', 'Ng8',
      'Nf3', 'Nf6', 'Ng1', 'Ng8',
    ]);
    expect(game.isThreefoldRepetition()).toBe(true);
    expect(getGameResult(game)).toEqual({ winner: null, reason: 'threefold-repetition' });
  });

  it('detects the fifty-move rule', () => {
    const game = createChessGame('4k3/8/8/8/8/8/8/4K2R w - - 99 60');
    expect(applyMove(game, 'e1', 'd1')).not.toBeNull();
    expect(game.isDrawByFiftyMoves()).toBe(true);
    expect(getGameResult(game)).toEqual({ winner: null, reason: 'fifty-move-rule' });
  });

  it('detects insufficient material', () => {
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/4K3 w - - 0 1'), 'w')).toBe(false);
    const game = createChessGame('4k3/8/8/8/8/8/8/3BK3 w - - 0 1');
    expect(game.isInsufficientMaterial()).toBe(true);
    expect(getGameResult(game)).toEqual({ winner: null, reason: 'insufficient-material' });
  });
});

describe('chessService — mating material and timeout', () => {
  it('recognises material that can and cannot deliver mate', () => {
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/4K3 w - - 0 1'), 'w')).toBe(false);
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/4KN2 w - - 0 1'), 'w')).toBe(false);
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/4KB2 w - - 0 1'), 'w')).toBe(false);
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/3NNK2 w - - 0 1'), 'w')).toBe(true);
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/3BNK2 w - - 0 1'), 'w')).toBe(true);
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/2BBK3 w - - 0 1'), 'w')).toBe(true);
    expect(sideCanMate(createChessGame('4k3/8/8/8/8/8/8/4KR2 w - - 0 1'), 'w')).toBe(true);
    expect(sideCanMate(createChessGame('4k3/P7/8/8/8/8/8/4K3 w - - 0 1'), 'w')).toBe(true);
  });

  it('awards a timeout win when the opponent can mate', () => {
    const game = createChessGame();
    expect(getTimeoutResult(game, 'w')).toEqual({
      winner: 'b',
      reason: 'timeout',
      flaggedColor: 'w',
    });
    expect(getTimeoutResult(game, 'b')).toEqual({
      winner: 'w',
      reason: 'timeout',
      flaggedColor: 'b',
    });
  });

  it('draws a flag fall when the opponent has insufficient mating material', () => {
    const game = createChessGame('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    expect(getTimeoutResult(game, 'w')).toEqual({
      winner: null,
      reason: 'insufficient-material',
      flaggedColor: 'w',
    });
    const queenGame = createChessGame('4k3/8/8/8/8/8/8/3QK3 w - - 0 1');
    expect(getTimeoutResult(queenGame, 'b').winner).toBe('w');
  });
});
