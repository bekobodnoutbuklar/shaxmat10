import { Handshake } from 'lucide-react';
import type { BoardThemeDefinition } from '../types/chess';
import { oppositeColor } from '../services/chessService';
import { ChessBoard } from '../components/ChessBoard/ChessBoard';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { GameControls } from '../components/GameControls/GameControls';
import { GameResultModal } from '../components/GameResult/GameResult';
import { MoveHistory } from '../components/MoveHistory/MoveHistory';
import { PlayerInfo } from '../components/PlayerInfo/PlayerInfo';
import { PromotionDialog } from '../components/PromotionDialog/PromotionDialog';
import type { useChessGame } from '../hooks/useChessGame';

interface GamePageProps {
  game: ReturnType<typeof useChessGame>;
  theme: BoardThemeDefinition;
  onRequestNewGame: () => void;
  onCloseNewGameConfirm: () => void;
  confirmNewGame: boolean;
}

export function GamePage({
  game,
  theme,
  onRequestNewGame,
  onCloseNewGameConfirm,
  confirmNewGame,
}: GamePageProps) {
  const isOver = game.phase === 'finished';
  const turn = game.game.turn();
  const turnName = turn === 'w' ? 'White' : 'Black';
  const topColor = game.orientation === 'w' ? 'b' : 'w';
  const bottomColor = oppositeColor(topColor);
  const canPlay = game.phase === 'playing' && !game.drawOfferBy && !game.promotion && !game.result;

  let status = `${turnName} to move`;
  if (isOver) status = 'Game over';
  else if (game.checkSquare) status = `Check — ${turnName} must respond`;
  else if (!game.clock.started) status = `${turnName} to move — clocks start after the first move`;

  const playerProps = (color: 'w' | 'b') => ({
    color,
    timerMs: color === 'w' ? game.clock.whiteMs : game.clock.blackMs,
    active: color === turn,
    running: game.clock.runningColor === color,
    clockStarted: game.clock.started,
    gameOver: isOver,
  });

  return (
    <main className="mx-auto w-full max-w-[1100px] px-3 pb-10 pt-4 sm:px-5 sm:pt-6">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
        <div className="mx-auto w-full min-w-0 max-w-[min(100%,680px)]">
          <PlayerInfo {...playerProps(topColor)} />
          <div className="mt-2">
            <ChessBoard
              game={game.game}
              version={game.phase === 'home' ? 0 : game.history.length}
              selected={game.selected}
              legalTargets={game.legalTargets}
              captureTargets={game.captureTargets}
              lastMove={game.lastMove}
              checkSquare={game.checkSquare}
              orientation={game.orientation}
              theme={theme}
              onSquareClick={game.handleSquareClick}
            />
          </div>
          <div className="mt-2">
            <PlayerInfo {...playerProps(bottomColor)} />
          </div>
          <p className="status-line mt-3" role="status" data-testid="game-status">
            {status}
          </p>
        </div>

        <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-20">
          <section className="panel p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Current game
                </div>
                <div className="mt-1 text-base font-semibold text-slate-100" data-testid="status-headline">
                  {isOver ? 'Finished' : `${turnName} to move`}
                </div>
              </div>
              <div className="clock-badge">10 + 0</div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Tap one of your pieces to see its legal moves, then tap a highlighted square.
            </p>
          </section>

          <GameControls
            onNewGame={onRequestNewGame}
            onOfferDraw={game.offerDraw}
            onFlipBoard={game.flipBoard}
            canPlay={canPlay}
          />
          <MoveHistory history={game.history} gameOver={isOver} />
        </aside>
      </div>

      {game.drawOfferBy && (
        <div className="modal-backdrop">
          <div
            className="modal-card max-w-sm text-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="draw-offer-title"
            data-testid="draw-offer-dialog"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-400">
              <Handshake size={26} aria-hidden="true" />
            </div>
            <h2 id="draw-offer-title" className="text-xl font-semibold text-white">
              Draw offered
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {game.drawOfferBy === 'w' ? 'White' : 'Black'} has offered a draw. Do you accept?
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                className="btn-secondary flex-1"
                onClick={() => game.respondToDraw(false)}
                data-testid="decline-draw"
              >
                Decline
              </button>
              <button
                type="button"
                className="btn-primary flex-1 justify-center"
                onClick={() => game.respondToDraw(true)}
                data-testid="accept-draw"
              >
                Accept draw
              </button>
            </div>
          </div>
        </div>
      )}

      {game.promotion && (
        <PromotionDialog
          color={game.promotion.color}
          onSelect={game.selectPromotion}
          onCancel={game.cancelPromotion}
        />
      )}

      {confirmNewGame && (
        <ConfirmDialog
          title="Start a new game?"
          description="The current position, move history and both clocks will be reset. This cannot be undone."
          confirmLabel="Start new game"
          onConfirm={() => {
            onCloseNewGameConfirm();
            game.startGame();
          }}
          onCancel={onCloseNewGameConfirm}
        />
      )}

      {game.result && (
        <GameResultModal
          result={game.result}
          whiteMs={game.clock.whiteMs}
          blackMs={game.clock.blackMs}
          onNewGame={game.startGame}
          onHome={game.returnHome}
        />
      )}

      {game.notice && (
        <div className="toast" role="status" data-testid="notice">
          {game.notice}
        </div>
      )}
    </main>
  );
}
