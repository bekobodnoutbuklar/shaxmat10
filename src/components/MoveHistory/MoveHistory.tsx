import { useEffect, useRef } from 'react';
import type { MoveRecord } from '../../types/chess';

interface MoveHistoryProps {
  history: MoveRecord[];
  gameOver: boolean;
}

export function MoveHistory({ history, gameOver }: MoveHistoryProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history.length]);

  const pairs: Array<[MoveRecord, MoveRecord?]> = [];
  for (let index = 0; index < history.length; index += 2) {
    pairs.push([history[index]!, history[index + 1]]);
  }

  return (
    <section className="panel flex min-h-0 flex-col" aria-label="Move history">
      <div className="panel-heading flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">Moves</h2>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          {history.length}
        </span>
      </div>
      <div
        ref={scrollRef}
        className="move-scroll"
        data-testid="move-history"
        role="log"
        aria-label="Current game moves"
        aria-live="polite"
      >
        {pairs.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-slate-500">
            Moves will appear here after the first move.
          </p>
        ) : (
          <ol className="divide-y divide-white/5">
            {pairs.map(([white, black], index) => (
              <li key={index} className="move-row" data-testid={`move-row-${index + 1}`}>
                <span className="move-number">{index + 1}.</span>
                <span className="move-san" data-testid={`move-white-${index + 1}`}>
                  {white.san}
                </span>
                <span className="move-san text-slate-300" data-testid={`move-black-${index + 1}`}>
                  {black?.san ?? ''}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
      {gameOver && <p className="border-t border-white/5 px-3 py-2 text-[11px] text-slate-500">Game finished</p>}
    </section>
  );
}
