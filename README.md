# 🎮 Tic-Tac-Toe Master — Ultimate Arena

<div align="center">

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7.svg?style=for-the-badge&logo=netlify)](https://tic-tac-toe-by-aadi.netlify.app/)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646cff.svg?style=for-the-badge&logo=vite)](https://vite.dev/)
[![Test Suite](https://img.shields.io/badge/Tests-40%2F40%20Passing-brightgreen.svg?style=for-the-badge)](test-engine.js)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

**An unbeatable, cyber-styled Tic-Tac-Toe battle arena built with React 19, Vite, and Web Audio API.**  
*Created with passion by **Aditya Nath Patel**.*

[Play Online Demo](https://tic-tac-toe-by-aadi.netlify.app/) • [Report Bug](https://github.com/adityanathpatel/Tic-Toc-Toe/issues) • [Request Feature](https://github.com/adityanathpatel/Tic-Toc-Toe/issues)

</div>

---

## 🌐 Live Game Demo

Play the live, responsive game directly in your browser:  
👉 **[https://tic-tac-toe-by-aadi.netlify.app/](https://tic-tac-toe-by-aadi.netlify.app/)**

---

## 🌟 Key Features

### 🛡️ Pre-Match Setup Arena & Match Lifecycle
- **Setup View on Startup**: Instead of immediately launching into play, players are welcomed to a dedicated setup arena to configure their match parameters.
- **Mode-Specific Configuration**:
  - **vs Computer**: Pick AI difficulty and starting player.
  - **2 Players**: Configure the starting player for local hot-seat play.
  - **Play Online**: Guided step-by-step wizard to host or join a room.
- **Dedicated "Start Game" Action**: Launches into active gameplay with smooth transitions once configuration is confirmed.
- **Dedicated "End Game" Action**: Leave an active match at any time, returning cleanly to the setup view and resetting scores.
- **Mid-Game Rule Locking**: Starting player selections and setup controls lock while a round is actively underway to maintain match integrity, unlocking between rounds.
- **Fair Starter Selection**: Choose between **Host / Player 1 (X)**, **Guest / Player 2 / AI (O)**, or **Random** with fair alternating rounds.

### 🌐 Step-by-Step Online Multiplayer (WebRTC P2P)
- **Guided Setup Wizard**:
  - **Host Game**: Configure the opening turn first, then click **"Start Game & Get Code"** to generate a unique 6-digit room code with 1-click **Copy Code**, **Share Link** (`?room=123456`), and radar scanning state.
  - **Join Game**: 6-digit code entry with 1-click **"Paste Code"** from clipboard and instant connection.
- **Peer-to-Peer Data Channels**: Low-latency multiplayer powered by **PeerJS (WebRTC)** with automatic fallback to **BroadcastChannel** for testing across browser tabs.
- **Live Reaction Emotes**: Send real-time floating emojis (`🔥`, `👏`, `😎`, `👋`, `🎯`, `😱`) to your opponent during the match.

### 🤖 Unbeatable Minimax AI Engine
- **Alpha-Beta Pruning Algorithm**: Implements optimal game-tree traversal that guarantees mathematically unbeatable play (0 losses in exhaustive search and 200-game simulations).
- **3 Difficulty Tiers**:
  - **Unbeatable (Minimax)**: Pure depth-evaluated optimal decisions.
  - **Challenging (Smart)**: 70% optimal play with strategic moves and occasional opportunistic play.
  - **Casual (Easy)**: Random play suitable for beginners.

### 👥 Local 2-Player (PvP)
- Pass-and-play on the same device with live turn status, glowing mark indicators, and round history.

### 🎨 Dynamic Live 60FPS Canvas Background
- **Hardware-Accelerated Canvas**: Drifting organic energy orbs with glowing radial gradients in **neon orange** (`#f97316`) and **emerald green** (`#10b981`).
- **Cyber Particles**: Floating micro-sparks and multi-scale cyber grid overlay.
- **Power-Efficient**: High-DPI Retina scaling with automatic `visibilitychange` pause when switching browser tabs to save battery.

### 🔊 Procedural Web Audio API Sound Effects
- Synthesized audio tones for moves, victories, draws, errors, and button clicks with zero external audio assets.
- Quick mute toggle (<kbd>M</kbd>) with state persistence in `localStorage`.

### 📊 Independent Mode-Isolated Scoreboards
- Separate score tracking for **vs Computer**, **2 Players**, and **Online Multiplayer** to prevent cross-mode score pollution.

### 📱 Centered Responsive Layout & Distraction-Free Experience
- **Perfect Center Viewport**: Both desktop and mobile viewports keep the game board and scoreboard symmetrically centered.
- **Smart Footer**: Automatically hides during active gameplay so players can focus fully on the match, and displays rich social cards when in setup mode.

---

## ⌨️ Controls & Keyboard Navigation

| Key | Action |
| :--- | :--- |
| <kbd>1</kbd> – <kbd>9</kbd> | Place mark directly on board (1 = top-left, 9 = bottom-right) |
| <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> | Navigate focus between board cells |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Select currently focused cell |
| <kbd>R</kbd> | Restart current game / round |
| <kbd>M</kbd> | Toggle sound effects ON / OFF |
| <kbd>Esc</kbd> | Close any open modal dialog (Help / Result) |

---

## 🚀 Quickstart & Local Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- npm (v9.0.0 or higher)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/adityanathpatel/Tic-Toc-Toe.git
   cd Tic-Toc-Toe
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```

4. **Open in your browser:**  
   Navigate to [http://localhost:5173](http://localhost:5173) to play immediately.

---

## 🛠️ Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **Development** | `npm run dev` | Launches local Vite development server with Hot Module Replacement |
| **Testing** | `npm test` | Runs the 40-test headless engine and game lifecycle test suite |
| **Build** | `npm run build` | Compiles optimized production bundle into `dist/` |
| **Preview** | `npm run preview` | Starts a local server previewing the production build |

---

## 🧪 Automated Testing & Verification Suite

The repository includes a comprehensive 40-test headless suite in [`test-engine.js`](test-engine.js):

```bash
npm test
```

### Test Coverage Highlights:
- **Group 1**: All 8 Winning Combinations (rows, columns, diagonals).
- **Group 2**: Full-board Draw Detection without false win declarations.
- **Group 3**: Occupied Cell Protection and full-board boundary safety.
- **Group 4**: Minimax Immediate Win Taking.
- **Group 5**: Minimax Immediate Threat Blocking.
- **Group 6**: Exhaustive Game-Tree Verification (0 losses for AI as X and AI as O).
- **Group 7**: Monte Carlo Simulation (200 matches vs opportunistic opponent — 0 losses).
- **Group 8**: First Turn Resolution & Mid-Game Locking Invariants.
- **Group 9**: Setup Phase vs In-Game Lifecycle and End Game Reset Invariants.

---

## 📂 Project Architecture

```
Tic-Tac-Toe/
├── public/
│   ├── favicon.svg              # Vector favicon
│   └── manifest.json            # Web app manifest for PWA installation
├── src/
│   ├── components/
│   │   ├── ActionToolbar.jsx    # Restart and Help control buttons
│   │   ├── ControlsPanel.jsx    # Mode & AI difficulty & setup selectors
│   │   ├── FirstTurnSelector.jsx# Starting player segmented control
│   │   ├── Footer.jsx           # Keyboard shortcuts & Connect with Me cards
│   │   ├── GameBoard.jsx        # 3x3 interactive board grid & win lines
│   │   ├── Header.jsx           # Dashboard title with author badge & sound toggle
│   │   ├── HelpModal.jsx        # Rules and shortcuts modal dialog
│   │   ├── LiveBackground.jsx   # 60fps canvas background (orange & green orbs)
│   │   ├── OnlineRoomPanel.jsx  # 2-step online setup wizard & live match panel
│   │   ├── ResultModal.jsx      # Win/Draw announcement dialog with confetti
│   │   ├── ScoreBoard.jsx       # Isolated scores & active turn indicator
│   │   └── StatusIndicator.jsx  # Live turn status banner
│   ├── utils/
│   │   ├── confetti.js          # Lightweight canvas confetti engine
│   │   ├── minimax.js           # Minimax algorithm with Alpha-Beta pruning
│   │   ├── online.js            # PeerJS WebRTC & BroadcastChannel manager
│   │   └── sound.js             # Web Audio API procedural synthesizers
│   ├── App.css                  # Modern cyber theme styles & animations
│   ├── App.jsx                  # Main application state & game orchestrator
│   ├── index.css                # Global design tokens & typography
│   └── main.jsx                 # React root mount
├── test-engine.js               # 40-test automated verification suite
├── CODE_OF_CONDUCT.md           # Contributor code of conduct
├── CONTRIBUTING.md              # Contribution guidelines & workflow
├── LICENSE                      # MIT Open Source License
├── package.json                 # Project configuration & dependencies
├── SECURITY.md                  # Security policy & reporting guidelines
└── vite.config.js               # Vite build configuration
```

---

## 👤 Author & Connect

**Aditya Nath Patel**

- 🌐 **Live Game**: [tic-tac-toe-by-aadi.netlify.app](https://tic-tac-toe-by-aadi.netlify.app/)
- 💻 **GitHub**: [@adityanathpatel](https://github.com/adityanathpatel)
- 💼 **LinkedIn**: [adityanathpatel](https://www.linkedin.com/in/adityanathpatel/)
- 📸 **Instagram**: [@aditya.dhanus](https://www.instagram.com/aditya.dhanus/)

Feel free to connect, collaborate, star the repository, or share feedback!

---

## 📄 License

This project is licensed under the [MIT License](LICENSE) — see the LICENSE file for details.
