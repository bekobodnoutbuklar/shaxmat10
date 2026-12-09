import { Crown, Handshake, RotateCcw, House } from 'lucide-react';
import type { GameResult as Result, ResultReason } from '../../types/chess';
import { formatTime } from '../../utils/formatTime';

interface GameResultProps {
  result: Result;
  whiteMs: number;
  blackMs: number;
  onNewGame: () => void;
  onHome: () => void;
}

function resultHeadline(result: Result): string {
  if (result.winner === null) return 'Draw';
  return `${result.winner === 'w' ? 'White' : 'Black'} wins`;
}

function reasonText(result: Result): string {
  const winnerName = result.winner === 'w' ? 'White' : 'Black';
  switch (result.reason) {
    case 'checkmate':
      return `${winnerName} delivered checkmate.`;
    case 'stalemate':
      return 'The position is a stalemate.';
    case 'insufficient-material':
      return result.flaggedColor
        ? `${result.flaggedColor === 'w' ? 'White' : 'Black'} ran out of time, but the opponent has insufficient mating material.`
        : 'Neither side has enough material to checkmate.';
    case 'threefold-repetition':
      return 'The same position occurred three times.';
    case 'fifty-move-rule':
      return 'Fifty moves passed without a capture or pawn move.';
    case 'timeout':
      return `${result.flaggedColor === 'w' ? 'White' : 'Black'} ran out of time.`;
    case 'draw-agreement':
      return 'Both players agreed to a draw.';
  }
}

function reasonBadge(reason: ResultReason): string {
  switch (reason) {
    case 'checkmate':
      return 'Checkmate';
    case 'stalemate':
      return 'Stalemate';
    case 'insufficient-material':
      return 'Insufficient material';
    case 'threefold-repetition':
      return 'Threefold repetition';
    case 'fifty-move-rule':
      return 'Fifty-move rule';
    case 'timeout':
      return 'On time';
    case 'draw-agreement':
      return 'Agreement';
  }
}

export function GameResultModal({ result, whiteMs, blackMs, onNewGame, onHome }: GameResultProps) {
  const draw = result.winner === null;
  const Icon = draw ? Handshake : Crown;

  return (
    <div className="modal-backdrop">
      <div
        className="modal-card result-card max-w-md text-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        data-testid="game-result"
      >
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl ${
            draw ? 'bg-slate-400/10 text-slate-300' : 'bg-amber-400/10 text-amber-300'
          }`}
        >
          <Icon size={32} aria-hidden="true" />
        </div>
        <span className="result-badge">{reasonBadge(result.reason)}</span>
        <h2 id="result-title" className="mt-3 text-3xl font-bold tracking-tight text-white" data-testid="result-headline">
          {resultHeadline(result)}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{reasonText(result)}</p>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-black/20 p-3 text-left">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">White</div>
            <div className="mt-0.5 text-lg font-semibold tabular-nums text-slate-100">
              {formatTime(whiteMs)}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Black</div>
            <div className="mt-0.5 text-lg font-semibold tabular-nums text-slate-100">
              {formatTime(blackMs)}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button type="button" className="btn-primary flex-1 justify-center" onClick={onNewGame} data-testid="result-new-game">
            <RotateCcw size={17} aria-hidden="true" />
            New game
          </button>
          <button type="button" className="btn-secondary flex-1 justify-center" onClick={onHome}>
            <House size={17} aria-hidden="true" />
            Main screen
          </button>
        </div>
      </div>
    </div>
  );
}
