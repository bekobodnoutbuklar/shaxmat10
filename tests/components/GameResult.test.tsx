import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GameResultModal } from '../../src/components/GameResult/GameResult';

describe('GameResult', () => {
  it('shows winner, reason and final clocks', async () => {
    const user = userEvent.setup();
    const onNewGame = vi.fn();
    const onHome = vi.fn();
    render(
      <GameResultModal
        result={{ winner: 'b', reason: 'checkmate' }}
        whiteMs={0}
        blackMs={134_000}
        onNewGame={onNewGame}
        onHome={onHome}
      />,
    );

    expect(screen.getByTestId('result-headline')).toHaveTextContent('Black wins');
    expect(screen.getByText('Black delivered checkmate.')).toBeInTheDocument();
    expect(screen.getByText('Checkmate')).toBeInTheDocument();
    expect(screen.getByText('02:14')).toBeInTheDocument();
    await user.click(screen.getByTestId('result-new-game'));
    expect(onNewGame).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Main screen' }));
    expect(onHome).toHaveBeenCalledTimes(1);
  });

  it('explains a draw and an insufficient-material flag fall', () => {
    const { unmount } = render(
      <GameResultModal
        result={{ winner: null, reason: 'stalemate' }}
        whiteMs={10_000}
        blackMs={20_000}
        onNewGame={vi.fn()}
        onHome={vi.fn()}
      />,
    );
    expect(screen.getByTestId('result-headline')).toHaveTextContent('Draw');
    expect(screen.getByText('The position is a stalemate.')).toBeInTheDocument();
    unmount();

    render(
      <GameResultModal
        result={{ winner: null, reason: 'insufficient-material', flaggedColor: 'w' }}
        whiteMs={0}
        blackMs={45_000}
        onNewGame={vi.fn()}
        onHome={vi.fn()}
      />,
    );
    expect(screen.getByText(/insufficient mating material/i)).toBeInTheDocument();
  });

  it('shows timeout wins on time', () => {
    render(
      <GameResultModal
        result={{ winner: 'w', reason: 'timeout', flaggedColor: 'b' }}
        whiteMs={63_000}
        blackMs={0}
        onNewGame={vi.fn()}
        onHome={vi.fn()}
      />,
    );
    expect(screen.getByTestId('result-headline')).toHaveTextContent('White wins');
    expect(screen.getByText('Black ran out of time.')).toBeInTheDocument();
  });
});
