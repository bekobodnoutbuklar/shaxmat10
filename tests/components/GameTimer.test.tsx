import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GameTimer } from '../../src/components/GameTimer/GameTimer';
import { PlayerInfo } from '../../src/components/PlayerInfo/PlayerInfo';

describe('GameTimer and PlayerInfo', () => {
  it('displays formatted time and active-turn indicator', () => {
    render(<GameTimer color="w" milliseconds={600_000} active running gameOver={false} />);
    const clock = screen.getByTestId('clock-w');
    expect(clock).toHaveTextContent('10:00');
    expect(clock).toHaveClass('clock-active');
    expect(screen.getByTestId('turn-indicator-w')).toBeInTheDocument();
    expect(screen.getByText('To move')).toBeInTheDocument();
  });

  it('shows a warning colour in the final 30 seconds and never negatives', () => {
    render(<GameTimer color="b" milliseconds={12_500} active running gameOver={false} />);
    expect(screen.getByTestId('clock-b')).toHaveTextContent('00:12');
    expect(screen.getByTestId('clock-b')).toHaveClass('clock-low');
    render(<GameTimer color="w" milliseconds={-1} active={false} running={false} gameOver />);
    expect(screen.getByTestId('clock-w')).toHaveTextContent('00:00');
  });

  it('shows player names, side and waiting clocks', () => {
    render(
      <PlayerInfo color="b" timerMs={300_000} active={false} running={false} clockStarted gameOver={false} />,
    );
    expect(screen.getByText('Player 2')).toBeInTheDocument();
    expect(screen.getByText('Black')).toBeInTheDocument();
    expect(screen.getByTestId('clock-b')).toHaveTextContent('05:00');
    expect(screen.getByText('Waiting')).toBeInTheDocument();
    expect(screen.queryByTestId('turn-indicator-b')).not.toBeInTheDocument();
  });
});
