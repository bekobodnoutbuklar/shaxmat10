import { FlipHorizontal2, Handshake, Plus } from 'lucide-react';

interface GameControlsProps {
  onNewGame: () => void;
  onOfferDraw: () => void;
  onFlipBoard: () => void;
  canPlay: boolean;
}

export function GameControls({ onNewGame, onOfferDraw, onFlipBoard, canPlay }: GameControlsProps) {
  return (
    <section className="panel" aria-label="Game controls">
      <div className="panel-heading">
        <h2 className="text-sm font-semibold text-slate-100">Controls</h2>
      </div>
      <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-1">
        <button type="button" className="btn-primary w-full" onClick={onNewGame}>
          <Plus size={17} aria-hidden="true" />
          New game
        </button>
        <button
          type="button"
          className="btn-secondary w-full"
          onClick={onOfferDraw}
          disabled={!canPlay}
          title={canPlay ? 'Offer a draw to the other player' : 'Available during a game'}
        >
          <Handshake size={17} aria-hidden="true" />
          Offer draw
        </button>
        <button type="button" className="btn-secondary w-full" onClick={onFlipBoard}>
          <FlipHorizontal2 size={17} aria-hidden="true" />
          Flip board
        </button>
      </div>
    </section>
  );
}
