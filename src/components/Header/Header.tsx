import { Palette, Plus, Volume2, VolumeX } from 'lucide-react';

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  themeLabel: string;
  onCycleTheme: () => void;
  onNewGame: () => void;
  showNewGame: boolean;
}

export function Header({
  soundEnabled,
  onToggleSound,
  themeLabel,
  onCycleTheme,
  onNewGame,
  showNewGame,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-ink-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-[1180px] items-center justify-between gap-2 px-3 sm:h-16 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" className="h-full w-full">
              <path
                d="M38 10c-9-2-15 4-14 11 1 5 5 8 5 12-8 3-13 9-14 17h28c-1-7-5-11-9-14 8-2 13-9 12-17-1-5-4-8-8-9z"
                fill="currentColor"
              />
              <circle cx="42" cy="19" r="2.6" fill="#0b1120" />
              <rect x="19" y="49" width="29" height="5" rx="2.5" fill="currentColor" />
            </svg>
          </div>
          <div className="min-w-0 leading-tight">
            <div className="font-display text-lg font-extrabold tracking-[0.18em] text-white sm:text-xl">
              CHESS
            </div>
            <div className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500 sm:block">
              Local two-player
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
            data-testid="sound-toggle"
          >
            {soundEnabled ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="header-chip"
            onClick={onCycleTheme}
            aria-label={`Change board theme, currently ${themeLabel}`}
            title={`Board theme: ${themeLabel}`}
            data-testid="theme-toggle"
          >
            <Palette size={16} aria-hidden="true" />
            <span className="hidden sm:inline">{themeLabel}</span>
          </button>
          {showNewGame && (
            <button type="button" className="btn-primary h-9 px-3 sm:px-4" onClick={onNewGame}>
              <Plus size={16} aria-hidden="true" />
              <span className="hidden sm:inline">New game</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
