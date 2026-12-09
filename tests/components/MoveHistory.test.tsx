import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MoveHistory } from '../../src/components/MoveHistory/MoveHistory';
import type { MoveRecord } from '../../src/types/chess';

const HISTORY: MoveRecord[] = [
  { san: 'e4', color: 'w', from: 'e2', to: 'e4' },
  { san: 'e5', color: 'b', from: 'e7', to: 'e5' },
  { san: 'Nf3', color: 'w', from: 'g1', to: 'f3' },
];

describe('MoveHistory', () => {
  it('shows an empty-state message before the first move', () => {
    render(<MoveHistory history={[]} gameOver={false} />);
    expect(screen.getByText(/Moves will appear here/)).toBeInTheDocument();
    expect(screen.getByTestId('move-history')).toBeInTheDocument();
  });

  it('pairs white and black moves in standard algebraic notation', () => {
    render(<MoveHistory history={HISTORY} gameOver={false} />);
    expect(screen.getByTestId('move-row-1')).toHaveTextContent('1.e4e5');
    expect(screen.getByTestId('move-row-2')).toHaveTextContent('2.Nf3');
    expect(screen.getByTestId('move-white-1')).toHaveTextContent('e4');
    expect(screen.getByTestId('move-black-1')).toHaveTextContent('e5');
    expect(screen.queryByTestId('move-row-3')).not.toBeInTheDocument();
  });

  it('identifies a finished game', () => {
    render(<MoveHistory history={HISTORY} gameOver />);
    expect(screen.getByText('Game finished')).toBeInTheDocument();
  });
});
