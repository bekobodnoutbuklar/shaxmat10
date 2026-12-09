import type { Color, PieceSymbol } from 'chess.js';

interface ChessPieceProps {
  type: PieceSymbol;
  color: Color;
  className?: string;
}

const BASE = (
  <g>
    <path d="M16 88 C16 84 31 78 50 78 C69 78 84 84 84 88 C84 92 69 96 50 96 C31 96 16 92 16 88 Z" />
    <path d="M33 79 L38 66 L62 66 L67 79 C56 76 44 76 33 79 Z" />
  </g>
);

/** Original, hand-authored vector chess set. No third-party artwork. */
function PieceShape({ type }: { type: PieceSymbol }) {
  switch (type) {
    case 'p':
      return (
        <>
          <circle cx="50" cy="26" r="12" />
          <path d="M40 38 C40 47 36 55 33 66 L67 66 C64 55 60 47 60 38 Z" />
          {BASE}
        </>
      );
    case 'r':
      return (
        <>
          <path d="M26 16 L37 16 L37 24 L44 24 L44 16 L56 16 L56 24 L63 24 L63 16 L74 16 L74 34 L68 41 L64 66 L36 66 L32 41 L26 34 Z" />
          <path d="M36 45 L64 45" fill="none" />
          {BASE}
        </>
      );
    case 'n':
      return (
        <>
          <path d="M58 16 L62 6 L70 15 Z" />
          <path d="M62 14 C53 8 42 11 39 20 C36 27 40 32 44 36 C34 41 28 51 31 66 L69 66 C68 52 63 44 57 38 C68 33 73 22 62 14 Z" />
          <path d="M50 37 C55 34 60 36 63 40" fill="none" strokeWidth="2" />
          <circle cx="54" cy="25" r="2.4" fill="var(--piece-stroke)" stroke="none" />
          {BASE}
        </>
      );
    case 'b':
      return (
        <>
          <circle cx="50" cy="9" r="3.4" />
          <path d="M50 13 C61 21 67 29 64 39 C62 46 57 50 55 54 L45 54 C43 50 38 46 36 39 C33 29 39 21 50 13 Z" />
          <path d="M43 33 L56 26" fill="none" strokeWidth="2.6" />
          <path d="M41 54 L59 54 L63 66 L37 66 Z" />
          {BASE}
        </>
      );
    case 'q':
      return (
        <>
          <circle cx="22" cy="24" r="3.4" />
          <circle cx="39" cy="19" r="3.4" />
          <circle cx="50" cy="16" r="3.4" />
          <circle cx="61" cy="19" r="3.4" />
          <circle cx="78" cy="24" r="3.4" />
          <path d="M22 28 L29 46 L40 25 L50 47 L60 25 L71 46 L78 28 L73 55 L27 55 Z" />
          <path d="M34 55 L38 66 L62 66 L66 55 Z" />
          {BASE}
        </>
      );
    case 'k':
      return (
        <>
          <path d="M45 5 L55 5 L55 13 L63 13 L63 21 L55 21 L55 29 L45 29 L45 21 L37 21 L37 13 L45 13 Z" />
          <path d="M32 39 C41 32 59 32 68 39 L64 55 L36 55 Z" />
          <path d="M38 55 L40 66 L60 66 L62 55 Z" />
          {BASE}
        </>
      );
  }
}

export function ChessPiece({ type, color, className = '' }: ChessPieceProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`chess-piece ${color === 'w' ? 'piece-w' : 'piece-b'} ${className}`}
      data-piece={`${color}${type}`}
      aria-hidden="true"
      focusable="false"
    >
      <g
        fill="var(--piece-fill)"
        stroke="var(--piece-stroke)"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <PieceShape type={type} />
      </g>
    </svg>
  );
}
