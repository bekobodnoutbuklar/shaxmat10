# Nihola Chess

A modern, beautiful, responsive local two-player chess website. Two people can play chess on one shared device with no accounts, no logins, and no data sent to servers.

## 🎯 Features

- **Local two-player only** — Pass the device back and forth. No online multiplayer, no invitations, no matchmaking.
- **10-minute clocks** — Both players start with 10:00. Clocks start after the first legal move and switch instantly on each turn. Timestamp-based calculations prevent time gain when tab is inactive.
- **Full chess rules** — Legal move prevention, check, checkmate, stalemate, castling (both sides), en passant, pawn promotion (queen/rook/bishop/knight), draw by threefold repetition, fifty‑move rule, and insufficient material.
- **Draw by agreement** — One player can offer a draw; the other can accept or reject.
- **Resignation** — The active player can resign; the opponent wins.
- **Timeout loss** — If a player's clock reaches zero and the opponent has sufficient mating material, the opponent wins on time. Otherwise it's a draw.
- **Responsive design** — Works on desktop (320‑1440px), laptop, tablet, and mobile. No horizontal overflow. Board stays square.
- **Optional sound effects** — Piece movement, capture, check, checkmate, game start/end. Toggleable via a visible button; preference stored locally.
- **Privacy-first** — No registration, no login, no personal data collection, no analytics trackers, no third‑party scripts. Everything stays in the browser.
- **Theme selector** — Choose between Sage, Slate, and Sand board themes; preference persists in localStorage.
- **Move history** — Standard algebraic notation, visible until the game ends or a new game starts.
- **Game result screen** — Shows winner/draw, final clock values, and reason (checkmate, stalemate, etc.). New game or return to main screen.
- **Promotion dialog** — When a pawn reaches the last rank, choose queen, rook, bishop, or knight.
- **No backend, no database** — Pure frontend. Deploy free on Vercel.

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TypeScript, Vite |
| **Styling** | Tailwind CSS |
| **Chess logic** | chess.js |
| **Icons** | Lucide React |
| **Testing** | Vitest, React Testing Library, Playwright |
| **Linting** | ESLint, Prettier |
| **Deployment** | Vercel (free) |

## 📦 Installation

```bash
# 1. Clone or cd into the project
cd C:\Users\stech\Desktop\Nihola   # or your preferred location

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev

# 4. Open http://127.0.0.1:5173 (or the port Vite assigns)
```

## 🎮 Development Commands

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Create production build |
| `npm run test` | Run unit tests (Vitest) |
| `npm run test:components` | Run component tests |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |
| `npm run format:check` | Check formatting |

## 🧪 Test Suites

| Suite | Tests |
|---|---|
| **Unit** | 33 tests covering chess logic, timer calculations, game state, and format helpers |
| **Component** | 22 tests covering ChessBoard, PlayerInfo, GameTimer, MoveHistory, PromotionDialog, ConfirmDialog, GameResult, Header |
| **E2E** | 12 tests covering complete user journeys: start game, legal/illegal moves, checkmate, timeout, draw offer/accept, resignation, promotion, refresh reset, privacy, and responsive layouts |

Run `npm test` (or `npm run test:all`) to run the full test suite.

## 🚀 Vercel Deployment

1. Push this repository to a GitHub/GitLab/Bitbucket repo.
2. Go to [Vercel](https://vercel.com) and import the repo.
3. Vercel will automatically detect the Vite framework and run `npm run build`.
4. The live site will be available at your `.vercel.app` domain.

No API keys, database, or backend configuration required. The production build outputs to `dist/`.

## 📁 Project Structure

```
src/
  assets/                 # Images, SVGs
  components/             # ChessBoard, ChessPiece, GameTimer, PlayerInfo,
                          # MoveHistory, GameControls, GameResult,
                          # PromotionDialog, ConfirmDialog, Header
  hooks/                  # useChessGame, useChessClock, useSound
  services/               # chessService, timerService
  types/                  # Shared TypeScript types
  utils/                  # formatTime
  pages/                  # HomePage, GamePage
  styles/                 # Tailwind config, themes, globals
App.tsx                   # Root component
main.tsx                  # Entry point

tests/
  unit/                   # Vitest unit tests
  components/             # React component tests
  e2e/                    # Playwright end-to-end tests

index.html                # Entry HTML
 vite.config.ts            # Vite config
 package.json            # Dependencies & scripts
 tailwind.config.js        # Tailwind theme
 tsconfig.json           # TypeScript config
 vercel.json             # Vercel deployment config
 postcss.config.js         # PostCSS plugins
 eslint.config.js          # ESLint config
 .prettierrc.json         # Prettier config
```

## 🔒 Privacy & Security

- **No personal data collected** — No accounts, no logins, no emails, no phone numbers.
- **No third‑party scripts** — No analytics, no advertising trackers, no external requests except optional sound synthesis.
- **Local storage only** — Board theme and sound preference; never stores game moves or player data.
- **No server exposure** — All chess logic, timers, and UI run entirely in the browser.
- **Content‑Security‑Policy** — Configured in `vercel.json`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';` etc.
- **HTTP headers** — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security`.

## ⚠️ Known Limitations

- Local multiplayer only — No online play, no accounts, no saved games.
- No increment, delay, or additional time controls — Only 10 minutes per player, no increments.
- Sound is synthesized (no copyrighted assets); may be blocked by strict browser autoplay policies.
- The game state is not persisted across page reloads — a fresh game must be started after reload.
- Castling rights and en passant are tracked per‑game only.

## 🙋‍♂️ Questions & Contributions

Feel free to open issues, suggest features, or submit pull requests. The project welcomes improvements that stay aligned with the privacy‑first, local‑multiplayer design.
