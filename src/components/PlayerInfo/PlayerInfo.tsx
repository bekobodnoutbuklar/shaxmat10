import type { Color } from 'chess.js';
import { ChessPiece } from '../ChessPiece/ChessPiece';
import { GameTimer } from '../GameTimer/GameTimer';

interface PlayerInfoProps {
  color: Color;
  timerMs: number;
  active: boolean;
  running: boolean;
  clockStarted: boolean;
  gameOver: boolean;
}

export function PlayerInfo({
  color,
  timerMs,
  active,
  running,
  clockStarted,
  gameOver,
}: PlayerInfoProps) {
  const name = color === 'w' ? 'Player 1' : 'Player 2';
  const side = color === 'w' ? 'White' : 'Black';

  return (
    <div
      className={`player-card ${active && !gameOver ? 'player-card-active' : ''}`}
      data-testid={`player-${color}`}
    >
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <div className="player-avatar">
          <ChessPiece type="k" color={color} className="h-[78%] w-[78%]" />
        </div>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-semibold text-slate-100">{name}</div>
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {side}
          </div>
        </div>
      </div>
      <GameTimer
        color={color}
        milliseconds={timerMs}
        active={active && clockStarted}
        running={running}
        gameOver={gameOver}
      />
    </div>
  );
}
