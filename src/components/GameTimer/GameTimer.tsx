import { formatTime, isLowTime } from '../../utils/formatTime';

interface GameTimerProps {
  color: 'w' | 'b';
  milliseconds: number;
  active: boolean;
  running: boolean;
  gameOver: boolean;
}

export function GameTimer({ color, milliseconds, active, running, gameOver }: GameTimerProps) {
  const low = isLowTime(milliseconds);
  const classes = [
    'clock-display tabular-nums',
    active && !gameOver ? 'clock-active' : '',
    low && !gameOver ? 'clock-low' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex min-w-0 flex-col items-end gap-0.5">
      <div className={classes} data-testid={`clock-${color}`} aria-live={running ? 'off' : 'polite'}>
        {formatTime(milliseconds)}
      </div>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {active && !gameOver && (
          <span
            className={`h-1.5 w-1.5 rounded-full bg-accent-400 ${running ? 'animate-pulse-soft' : ''}`}
            data-testid={`turn-indicator-${color}`}
          />
        )}
        {gameOver ? 'Final' : active ? 'To move' : 'Waiting'}
      </div>
    </div>
  );
}
