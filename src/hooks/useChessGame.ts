import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Color, PieceSymbol, Square } from 'chess.js';
import {
  applyMove,
  createChessGame,
  getCheckSquare,
  getGameResult,
  getLegalMovesFrom,
  getTimeoutResult,
  oppositeColor,
} from '../services/chessService';
import type {
  GamePhase,
  GameResult,
  LastMove,
  MoveRecord,
  PromotionRequest,
  SoundName,
} from '../types/chess';
import { useChessClock } from './useChessClock';

interface UseChessGameOptions {
  playSound: (name: SoundName) => void;
}

export function useChessGame({ playSound }: UseChessGameOptions) {
  const gameRef = useRef(createChessGame());
  const resultRef = useRef<GameResult | null>(null);
  const [version, setVersion] = useState(0);
  const [phase, setPhase] = useState<GamePhase>('home');
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<LastMove | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [drawOfferBy, setDrawOfferBy] = useState<Color | null>(null);
  const [promotion, setPromotion] = useState<PromotionRequest | null>(null);
  const [orientation, setOrientation] = useState<Color>('w');
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const clock = useChessClock();
  const { pause: pauseClock, reset: resetClock, startAfter, switchAfter, expiredColor } = clock;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const commitResult = useCallback(
    (next: GameResult) => {
      pauseClock();
      resultRef.current = next;
      setResult(next);
      setPhase('finished');
      setSelected(null);
      setPromotion(null);
      setDrawOfferBy(null);
      playSound(next.reason === 'checkmate' ? 'checkmate' : 'end');
    },
    [pauseClock, playSound],
  );

  const declareTimeout = useCallback(
    (flaggedColor: Color) => {
      if (resultRef.current) return;
      commitResult(getTimeoutResult(gameRef.current, flaggedColor));
    },
    [commitResult],
  );

  useEffect(() => {
    if (expiredColor) declareTimeout(expiredColor);
  }, [expiredColor, declareTimeout]);

  const resetState = useCallback(() => {
    resultRef.current = null;
    setResult(null);
    setSelected(null);
    setLastMove(null);
    setDrawOfferBy(null);
    setPromotion(null);
    setHistory([]);
    setNotice(null);
    setVersion(0);
  }, []);

  const startGame = useCallback(() => {
    gameRef.current = createChessGame();
    resetState();
    setOrientation('w');
    setPhase('playing');
    resetClock();
    playSound('start');
  }, [playSound, resetClock, resetState]);

  const returnHome = useCallback(() => {
    resetState();
    resetClock();
    setPhase('home');
  }, [resetClock, resetState]);

  const executeMove = useCallback(
    (from: Square, to: Square, promotionPiece?: PieceSymbol): boolean => {
      if (phase !== 'playing' || resultRef.current || expiredColor) return false;
      const game = gameRef.current;
      const mover = game.turn();
      const move = applyMove(game, from, to, promotionPiece);
      if (!move) return false;

      setLastMove({ from: move.from, to: move.to, piece: move.piece, color: mover, captured: move.captured, san: move.san });
      setHistory(
        game.history({ verbose: true }).map((entry) => ({
          san: entry.san,
          color: entry.color,
          from: entry.from,
          to: entry.to,
        })),
      );
      setSelected(null);
      setPromotion(null);
      setDrawOfferBy(null);
      setVersion((value) => value + 1);

      if (!clock.started) startAfter(mover);
      else switchAfter(mover);

      const outcome = getGameResult(game);
      if (outcome) {
        commitResult(outcome);
        return true;
      }
      if (game.isCheck()) playSound('check');
      else if (move.captured) playSound('capture');
      else playSound('move');
      return true;
    },
    [phase, expiredColor, clock.started, startAfter, switchAfter, commitResult, playSound],
  );

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (phase !== 'playing' || resultRef.current || promotion || drawOfferBy || expiredColor) return;
      const game = gameRef.current;

      if (selected === square) {
        setSelected(null);
        return;
      }

      if (selected) {
        const target = getLegalMovesFrom(game, selected).find((move) => move.to === square);
        if (target) {
          if (target.promotion) {
            setPromotion({ from: selected, to: square, color: game.turn() });
          } else {
            executeMove(selected, square);
          }
          return;
        }
      }

      const piece = game.get(square);
      setSelected(piece && piece.color === game.turn() ? square : null);
    },
    [phase, promotion, drawOfferBy, expiredColor, selected, executeMove],
  );

  const selectPromotion = useCallback(
    (piece: PieceSymbol) => {
      if (!promotion) return;
      executeMove(promotion.from, promotion.to, piece);
    },
    [promotion, executeMove],
  );

  const cancelPromotion = useCallback(() => {
    setPromotion(null);
    setSelected(null);
  }, []);

  const offerDraw = useCallback(() => {
    if (phase !== 'playing' || resultRef.current || drawOfferBy || expiredColor) return;
    setDrawOfferBy(gameRef.current.turn());
    setNotice(null);
  }, [phase, drawOfferBy, expiredColor]);

  const respondToDraw = useCallback(
    (accept: boolean) => {
      if (!drawOfferBy) return;
      if (accept) {
        commitResult({ winner: null, reason: 'draw-agreement' });
      } else {
        setDrawOfferBy(null);
        setNotice(`${oppositeColor(drawOfferBy) === 'w' ? 'White' : 'Black'} declined the draw offer.`);
      }
    },
    [drawOfferBy, commitResult],
  );

  const flipBoard = useCallback(() => {
    setOrientation((current) => oppositeColor(current));
  }, []);

  const game = gameRef.current;
  const legalTargets = useMemo(
    () => (selected ? getLegalMovesFrom(game, selected) : []),
    // game is a stable mutable reference; version forces a refresh after a move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, version, phase],
  );
  const captureTargets = useMemo(
    () => new Set(legalTargets.filter((move) => move.captured).map((move) => move.to)),
    [legalTargets],
  );
  const checkSquare = useMemo(
    () => (phase === 'playing' ? getCheckSquare(game) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game, version, phase],
  );

  return {
    game,
    phase,
    selected,
    legalTargets: legalTargets.map((move) => move.to),
    captureTargets,
    lastMove,
    result,
    drawOfferBy,
    promotion,
    orientation,
    history,
    notice,
    checkSquare,
    clock,
    startGame,
    returnHome,
    handleSquareClick,
    selectPromotion,
    cancelPromotion,
    offerDraw,
    respondToDraw,
    flipBoard,
    declareTimeout,
    executeMove,
  };
}
