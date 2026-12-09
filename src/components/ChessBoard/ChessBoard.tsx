import type { CSSProperties } from 'react';
import type { Chess, Color, Square } from 'chess.js';
import type { BoardThemeDefinition, LastMove } from '../../types/chess';
import { ChessPiece } from '../ChessPiece/ChessPiece';

interface ChessBoardProps {
  game: Chess;
  version: number;
  selected: Square | null;
  legalTargets: Square[];
  captureTargets: Set<Square>;
  lastMove: LastMove | null;
  checkSquare: Square | null;
  orientation: Color;
  theme: BoardThemeDefinition;
  onSquareClick: (square: Square) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

export function ChessBoard({
  game,
  selected,
  legalTargets,
  captureTargets,
  lastMove,
  checkSquare,
  orientation,
  theme,
  onSquareClick,
}: ChessBoardProps) {
  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === 'w' ? [...FILES] : [...FILES].reverse();
  const bottomRank = orientation === 'w' ? 1 : 8;
  const leftFile = orientation === 'w' ? 'a' : 'h';
  const boardStyle = {
    '--board-light': theme.light,
    '--board-dark': theme.dark,
  } as CSSProperties;

  return (
    <div
      className="board-grid relative aspect-square w-full overflow-hidden rounded-xl shadow-board ring-1 ring-white/10 select-none"
      style={boardStyle}
      data-testid="chess-board"
      role="grid"
      aria-label="Chessboard"
    >
      {ranks.map((rank) =>
        files.map((file, fileIndex) => {
          const square = `${file}${rank}` as Square;
          const piece = game.get(square);
          const isLight = (fileIndex + rank) % 2 === 0;
          const isSelected = selected === square;
          const isTarget = legalTargets.includes(square);
          const isCapture = captureTargets.has(square);
          const isLast = lastMove?.from === square || lastMove?.to === square;
          const isCheck = checkSquare === square;
          const pieceName = piece
            ? `${piece.color === 'w' ? 'white' : 'black'} ${
                { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' }[
                  piece.type
                ]
              }`
            : 'empty';

          const classes = [
            'board-square relative flex aspect-square items-center justify-center p-0',
            isLight ? 'square-light' : 'square-dark',
            isLast && 'square-last',
            isCheck && 'square-check',
            isSelected && 'square-selected',
            isTarget && !isCapture && 'square-legal',
            isCapture && 'square-capture',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={square}
              type="button"
              className={classes}
              onClick={() => onSquareClick(square)}
              data-testid={`square-${square}`}
              aria-label={`${square}, ${pieceName}`}
              aria-pressed={isSelected}
            >
              {rank === bottomRank && (
                <span className="square-coordinate square-coordinate-file">{file}</span>
              )}
              {file === leftFile && (
                <span className="square-coordinate square-coordinate-rank">{rank}</span>
              )}
              {piece && (
                <ChessPiece
                  type={piece.type}
                  color={piece.color}
                  className={
                    lastMove?.to === square ? 'piece-animated h-[88%] w-[88%]' : 'h-[88%] w-[88%]'
                  }
                />
              )}
            </button>
          );
        }),
      )}
    </div>
  );
}
