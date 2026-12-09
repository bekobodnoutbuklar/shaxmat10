import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Chess } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import { ChessBoard } from '../../src/components/ChessBoard/ChessBoard';
import { getTheme } from '../../src/styles/themes';

function renderBoard(overrides: Partial<React.ComponentProps<typeof ChessBoard>> = {}) {
  const onSquareClick = vi.fn();
  const props: React.ComponentProps<typeof ChessBoard> = {
    game: new Chess(),
    version: 0,
    selected: null,
    legalTargets: [],
    captureTargets: new Set(),
    lastMove: null,
    checkSquare: null,
    orientation: 'w',
    theme: getTheme('sage'),
    onSquareClick,
    ...overrides,
  };
  render(<ChessBoard {...props} />);
  return { onSquareClick };
}

describe('ChessBoard', () => {
  it('renders 64 squares, 32 pieces and coordinates', () => {
    renderBoard();
    expect(screen.getAllByRole('button')).toHaveLength(64);
    expect(document.querySelectorAll('.board-square')).toHaveLength(64);
    expect(document.querySelectorAll('.chess-piece')).toHaveLength(32);
    expect(screen.getByTestId('square-a1')).toHaveAttribute('aria-label', 'a1, white rook');
    expect(screen.getByTestId('square-e7')).toHaveAttribute('aria-label', 'e7, black pawn');
    expect(screen.getByTestId('square-e4')).toHaveAttribute('aria-label', 'e4, empty');
  });

  it('calls onSquareClick with the clicked square', async () => {
    const user = userEvent.setup();
    const { onSquareClick } = renderBoard();
    await user.click(screen.getByTestId('square-e2'));
    expect(onSquareClick).toHaveBeenCalledWith('e2');
  });

  it('highlights selection, legal moves and captures', () => {
    const game = new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    renderBoard({
      game,
      selected: 'e5',
      legalTargets: ['d6', 'e6'],
      captureTargets: new Set(['d6']),
    });
    expect(screen.getByTestId('square-e5')).toHaveClass('square-selected');
    expect(screen.getByTestId('square-e6')).toHaveClass('square-legal');
    expect(screen.getByTestId('square-e6')).not.toHaveClass('square-capture');
    expect(screen.getByTestId('square-d6')).toHaveClass('square-capture');
  });

  it('highlights the last move and the king in check', () => {
    renderBoard({
      selected: null,
      lastMove: { from: 'e2', to: 'e4', piece: 'p', color: 'w', san: 'e4' },
      checkSquare: 'e8',
    });
    expect(screen.getByTestId('square-e2')).toHaveClass('square-last');
    expect(screen.getByTestId('square-e4')).toHaveClass('square-last');
    expect(screen.getByTestId('square-e8')).toHaveClass('square-check');
  });

  it('flips the board and coordinates when orientation is black', () => {
    renderBoard({ orientation: 'b' });
    const squares = document.querySelectorAll('.board-square');
    expect(squares[0]).toBe(screen.getByTestId('square-h1'));
    expect(squares[63]).toBe(screen.getByTestId('square-a8'));
  });
});
