import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog/ConfirmDialog';
import { Header } from './components/Header/Header';
import { useChessGame } from './hooks/useChessGame';
import { useSound } from './hooks/useSound';
import { GamePage } from './pages/GamePage';
import { HomePage } from './pages/HomePage';
import { BOARD_THEMES, DEFAULT_THEME, getTheme } from './styles/themes';
import type { BoardTheme } from './types/chess';

const THEME_KEY = 'nihola.board.theme';

function readTheme(): BoardTheme {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored && BOARD_THEMES.some((theme) => theme.id === stored)) return stored as BoardTheme;
  } catch {
    // Storage is optional.
  }
  return DEFAULT_THEME;
}

export default function App() {
  const [theme, setTheme] = useState<BoardTheme>(readTheme);
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const { soundEnabled, toggleSound, playSound } = useSound();
  const game = useChessGame({ playSound });

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage is optional.
    }
  }, [theme]);

  const cycleTheme = useCallback(() => {
    setTheme((current) => {
      const index = BOARD_THEMES.findIndex((item) => item.id === current);
      return BOARD_THEMES[(index + 1) % BOARD_THEMES.length]!.id;
    });
  }, []);

  const requestNewGame = useCallback(() => setConfirmNewGame(true), []);
  const closeNewGameConfirm = useCallback(() => setConfirmNewGame(false), []);

  return (
    <div className="app-shell min-h-screen">
      <Header
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        themeLabel={getTheme(theme).label}
        onCycleTheme={cycleTheme}
        onNewGame={requestNewGame}
        showNewGame={game.phase !== 'home'}
      />

      {game.phase === 'home' ? (
        <HomePage onStart={game.startGame} />
      ) : (
        <GamePage
          game={game}
          theme={getTheme(theme)}
          onRequestNewGame={requestNewGame}
          onCloseNewGameConfirm={closeNewGameConfirm}
          confirmNewGame={confirmNewGame}
        />
      )}

      <footer className="mx-auto w-full max-w-[1100px] px-4 pb-6 text-center text-[11px] text-slate-600">
        Local play only · No accounts · No data sent anywhere
      </footer>

      {confirmNewGame && game.phase === 'home' && (
        <ConfirmDialog
          title="Start a new game?"
          description="The current game will be replaced by a fresh board and two 10:00 clocks."
          onConfirm={() => {
            closeNewGameConfirm();
            game.startGame();
          }}
          onCancel={closeNewGameConfirm}
        />
      )}
    </div>
  );
}
