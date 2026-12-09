import type { PieceSymbol } from 'chess.js';
import { useEffect, useRef } from 'react';
import { ChessPiece } from '../ChessPiece/ChessPiece';

interface PromotionDialogProps {
  color: 'w' | 'b';
  onSelect: (piece: PieceSymbol) => void;
  onCancel: () => void;
}

const OPTIONS: Array<{ piece: PieceSymbol; label: string }> = [
  { piece: 'q', label: 'Queen' },
  { piece: 'r', label: 'Rook' },
  { piece: 'b', label: 'Bishop' },
  { piece: 'n', label: 'Knight' },
];

export function PromotionDialog({ color, onSelect, onCancel }: PromotionDialogProps) {
  const firstRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div className="modal-backdrop">
      <div
        className="modal-card max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="promotion-title"
        data-testid="promotion-dialog"
      >
        <h2 id="promotion-title" className="text-center text-xl font-semibold text-white">
          Promote your pawn
        </h2>
        <p className="mt-1.5 text-center text-sm text-slate-400">Choose the piece it becomes.</p>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {OPTIONS.map(({ piece, label }, index) => (
            <button
              key={piece}
              type="button"
              ref={index === 0 ? firstRef : undefined}
              className="promotion-option"
              onClick={() => onSelect(piece)}
              aria-label={`Promote to ${label}`}
              data-testid={`promote-${piece}`}
            >
              <ChessPiece type={piece} color={color} className="h-full w-full" />
              <span className="text-[11px] font-medium text-slate-300">{label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn-secondary mt-4 w-full" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
