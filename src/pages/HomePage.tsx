import { Clock3, MousePointer2, ShieldCheck, Users } from 'lucide-react';
import { ChessPiece } from '../components/ChessPiece/ChessPiece';

interface HomePageProps {
  onStart: () => void;
}

const FEATURES = [
  { icon: Users, title: 'Two players, one screen', text: 'Pass the device back and forth. No accounts, no invites.' },
  { icon: Clock3, title: '10 minutes each', text: 'Clocks start after the first move and switch automatically.' },
  { icon: MousePointer2, title: 'Simple click-to-move', text: 'Select a piece, then tap a highlighted square.' },
  { icon: ShieldCheck, title: 'Private by design', text: 'Everything stays in your browser. No tracking or logins.' },
];

export function HomePage({ onStart }: HomePageProps) {
  return (
    <main className="mx-auto flex w-full max-w-[1100px] flex-col items-center px-4 pb-14 pt-8 sm:pb-20 sm:pt-14">
      <section className="hero-card relative w-full overflow-hidden px-5 py-10 text-center sm:px-10 sm:py-14">
        <div className="hero-glow" aria-hidden="true" />
        <div className="relative">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/5 ring-1 ring-white/10 sm:h-24 sm:w-24">
            <ChessPiece type="n" color="w" className="h-[80%] w-[80%]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent-400">
            Play together
          </p>
          <h1 className="mt-3 font-display text-5xl font-extrabold tracking-[0.12em] text-white sm:text-7xl">
            CHESS
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            A clean, private board for two people on one device. Every rule, every checkmate —
            nothing between you and the game.
          </p>
          <button
            type="button"
            className="btn-primary mt-8 h-12 px-8 text-base"
            onClick={onStart}
            data-testid="start-game"
          >
            Start game
            <span aria-hidden="true">→</span>
          </button>
          <p className="mt-3 text-xs text-slate-500">White moves first · 10:00 per player</p>
        </div>
      </section>

      <section className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Rules summary">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <article key={title} className="panel p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/10 text-accent-400">
              <Icon size={18} aria-hidden="true" />
            </div>
            <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{text}</p>
          </article>
        ))}
      </section>

      <section className="panel mt-4 w-full p-5" aria-label="Rules summary details">
        <h2 className="font-display text-lg font-semibold text-white">The rules, in brief</h2>
        <div className="mt-3 grid gap-4 text-xs leading-relaxed text-slate-400 sm:grid-cols-2">
          <ul className="list-inside list-disc space-y-1.5">
            <li>Player 1 is White and moves first; Player 2 is Black.</li>
            <li>Pieces move by the standard rules — check, castling and en passant included.</li>
            <li>Reach the last rank to promote a pawn to queen, rook, bishop or knight.</li>
          </ul>
          <ul className="list-inside list-disc space-y-1.5">
            <li>Checkmate wins. Stalemate, repetition, fifty moves and insufficient material draw.</li>
            <li>A clock hitting zero loses on time, unless the opponent cannot possibly mate.</li>
            <li>Clocks begin only after the first legal move. No increments or accounts.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
