import type { Color, PieceSymbol, Square } from 'chess.js';

/** Which screen the application is currently showing. */
export type GamePhase = 'home' | 'playing' | 'finished';

/** Every supported way a game can end. */
export type ResultReason =
  | 'checkmate'
  | 'stalemate'
  | 'insufficient-material'
  | 'threefold-repetition'
  | 'fifty-move-rule'
  | 'timeout'
  | 'draw-agreement';

export interface GameResult {
  /** null means a draw. */
  winner: Color | null;
  reason: ResultReason;
  /** Set only for flag-fall results, so the UI can explain FIDE material draws. */
  flaggedColor?: Color;
}

export interface LastMove {
  from: Square;
  to: Square;
  piece: PieceSymbol;
  color: Color;
  captured?: PieceSymbol;
  san: string;
}

export interface MoveRecord {
  san: string;
  color: Color;
  from: Square;
  to: Square;
}

export interface PromotionRequest {
  from: Square;
  to: Square;
  color: Color;
}

export type SoundName = 'move' | 'capture' | 'check' | 'checkmate' | 'start' | 'end';

export type BoardTheme = 'sage' | 'slate' | 'sand';

export interface BoardThemeDefinition {
  id: BoardTheme;
  label: string;
  light: string;
  dark: string;
}
