import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import type { GameResult } from '../types/chess';

export const SQUARES: Square[] = [
  'a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1',
  'a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2',
  'a3', 'b3', 'c3', 'd3', 'e3', 'f3', 'g3', 'h3',
  'a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4',
  'a5', 'b5', 'c5', 'd5', 'e5', 'f5', 'g5', 'h5',
  'a6', 'b6', 'c6', 'd6', 'e6', 'f6', 'g6', 'h6',
  'a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7',
  'a8', 'b8', 'c8', 'd8', 'e8', 'f8', 'g8', 'h8',
];

export function oppositeColor(color: Color): Color {
  return color === 'w' ? 'b' : 'w';
}

export function createChessGame(fen?: string): Chess {
  return fen ? new Chess(fen) : new Chess();
}

/** Legal verbose moves available from a square, for the side to move only. */
export function getLegalMovesFrom(game: Chess, square: Square): Move[] {
  if (game.isGameOver()) return [];
  const piece = game.get(square);
  if (!piece || piece.color !== game.turn()) return [];
  return game.moves({ square, verbose: true });
}

export function isPromotionSquare(piece: PieceSymbol, to: Square): boolean {
  return piece === 'p' && (to[1] === '1' || to[1] === '8');
}

/** Attempt a move. Returns null (without mutating) when the move is illegal. */
export function applyMove(
  game: Chess,
  from: Square,
  to: Square,
  promotion?: PieceSymbol,
): Move | null {
  if (promotion !== undefined) {
    const piece = game.get(from);
    if (!piece || !isPromotionSquare(piece.type, to)) return null;
  }
  try {
    return game.move({ from, to, promotion });
  } catch {
    return null;
  }
}

/** Find the king currently in check, if any. */
export function getCheckSquare(game: Chess): Square | null {
  if (!game.isCheck()) return null;
  const king = game.findPiece({ type: 'k', color: game.turn() })[0];
  return king ?? null;
}

/**
 * Rule-based result after a completed move.
 * chess.js already implements threefold repetition, the fifty-move rule and
 * insufficient material, so we only map its verdicts to our result type.
 */
export function getGameResult(game: Chess): GameResult | null {
  if (game.isCheckmate()) {
    return { winner: oppositeColor(game.turn()), reason: 'checkmate' };
  }
  if (game.isStalemate()) return { winner: null, reason: 'stalemate' };
  if (game.isThreefoldRepetition()) return { winner: null, reason: 'threefold-repetition' };
  if (game.isDrawByFiftyMoves()) return { winner: null, reason: 'fifty-move-rule' };
  if (game.isInsufficientMaterial()) return { winner: null, reason: 'insufficient-material' };
  return null;
}

function squareColor(square: Square): 'light' | 'dark' {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = Number(square[1]);
  return (file + rank) % 2 === 0 ? 'dark' : 'light';
}

/**
 * FIDE-style check: can this side produce checkmate at all with its material?
 * Used for flag-fall decisions (a player cannot lose on time if the opponent
 * has no mating material). Minor pieces alone cannot mate; two knights, or
 * bishop+knight, or two bishops on opposite colours can (with help).
 */
export function sideCanMate(game: Chess, color: Color): boolean {
  let pawns = 0;
  let knights = 0;
  let bishops = 0;
  let lightBishops = 0;
  let darkBishops = 0;
  let majorPieces = 0;

  for (const square of SQUARES) {
    const piece = game.get(square);
    if (!piece || piece.color !== color) continue;
    switch (piece.type) {
      case 'p':
        pawns += 1;
        break;
      case 'n':
        knights += 1;
        break;
      case 'b':
        bishops += 1;
        if (squareColor(square) === 'light') lightBishops += 1;
        else darkBishops += 1;
        break;
      case 'r':
      case 'q':
        majorPieces += 1;
        break;
      case 'k':
        break;
    }
  }

  if (pawns > 0 || majorPieces > 0) return true;
  if (knights >= 2) return true;
  if (knights === 1 && bishops >= 1) return true;
  return bishops >= 2 && lightBishops > 0 && darkBishops > 0;
}

/** Result when a player's flag falls. */
export function getTimeoutResult(game: Chess, flaggedColor: Color): GameResult {
  const winner = oppositeColor(flaggedColor);
  if (!sideCanMate(game, winner)) {
    return { winner: null, reason: 'insufficient-material', flaggedColor };
  }
  return { winner, reason: 'timeout', flaggedColor };
}
