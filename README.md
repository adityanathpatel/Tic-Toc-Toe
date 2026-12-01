# 🎮 Tic-Tac-Toe Master — Ultimate Arena

<p align="center">
  <strong>A modern, cyber-styled multi-grid Tic-Tac-Toe arena (3&times;3, 4&times;4 &amp; 5&times;5) featuring Alpha-Beta Minimax AI, 10-second turn timers, local PvP, and real-time P2P online multiplayer.</strong>
  <br />
  Built by <strong>Aditya Nath Patel</strong>
</p>

<p align="center">
  <a href="https://tic-tac-toe-by-aadi.netlify.app/">
    <img src="https://img.shields.io/badge/PLAY%20LIVE-NETLIFY-00C7B7?style=for-the-badge&logo=netlify" alt="Play Live Demo" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/adityanathpatel/Tic-Toc-Toe">Repository</a> •
  <a href="https://github.com/adityanathpatel/Tic-Toc-Toe/issues">Report a Bug</a> •
  <a href="https://www.linkedin.com/in/adityanathpatel/">Contact the Author</a>
</p>

---

## 🌐 Live Demo

Experience **Tic-Tac-Toe Master** directly in your browser.

### 🚀 [PLAY TIC-TAC-TOE MASTER](https://tic-tac-toe-by-aadi.netlify.app/)

**No installation is required** to play the live version.

---

## 🎮 Game Preview

<p align="center">
  <img src="public/tic-tac-toe-preview.png" alt="Tic-Tac-Toe Master - Ultimate Arena Game Preview" width="850" />
</p><p align="center">
  <em>Experience the cyber-styled Tic-Tac-Toe Ultimate Arena across 3&times;3, 4&times;4, and 5&times;5 boards with intelligent AI and real-time P2P multiplayer.</em>
</p>

---

## 📌 About the Project

**Tic-Tac-Toe Master — Ultimate Arena** is a feature-rich React & Vite implementation of Tic-Tac-Toe engineered for competitive strategy, responsiveness, and tactile audiovisual polish.

The application begins with an interactive **Grid Size Selection Dashboard** (`3×3`, `4×4`, or `5×5`), followed by **Game Mode Selection** (**vs Computer**, **2 Players**, or **Play Online**) and match configuration. Every match includes a **10-second move timer with defensive auto-move protection**, asymmetric win/loss feedback, procedurally synthesized **Web Audio API** soundscapes, and live **Match Leaderboards**.

---

## ✨ Features

### 📐 Multi-Grid Arenas (`3×3`, `4×4`, `5×5`)
- Opening dashboard lets you choose your board dimensions first with distinct gradient themes and mini-matrix previews:
  - **3 × 3 Board** *(Emerald / Teal)* — Classic 3-in-a-row sprint (8 winning lines).
  - **4 × 4 Board** *(Indigo / Sapphire)* — Tactical 4-in-a-row battles across 16 cells (10 winning lines).
  - **5 × 5 Board** *(Coral / Rose)* — Grandmaster 5-in-a-row endurance across 25 cells (12 winning lines).
- Dynamic SVG strike-line animations, proportional cell spacing, and responsive scaling across desktop and mobile viewports.

### 🛡️ Guided Match Setup & Game Lifecycle
- Structured 3-step setup flow: **Select Arena Grid → Select Game Mode → Configure Parameters**.
- Configurable starting player before each match (**You / Computer / Random**, **Player 1 / Player 2 / Random**, or **Host / Guest / Random**) with balanced alternation in Random mode.
- First-turn controls automatically lock once a move is played on the board and unlock after the round concludes.
- Dedicated **End Game** action cleanly resets active scores and returns to the opening setup screen.

### 🤖 Intelligent Multi-Grid AI Engine
- Powered by **Minimax with Alpha-Beta Pruning** in `src/utils/minimax.js`:
  - **Exact Minimax (`3×3`):** Exhaustively searches optimal lines to remain mathematically unbeatable.
  - **Heuristic Alpha-Beta Search (`4×4` & `5×5`):** Depth-limited search paired with line-threat heuristic evaluation, center-first move ordering, and instant win/block detection for lag-free tactical play.
- Three difficulty levels: **Unbeatable / Master AI**, **Challenging (Smart)**, and **Casual (Easy)**.
- Realistic **minimum 1-second thinking pause** (`1000–1349ms`) with live calculating badge so computer turns feel natural.

### ⏱️ 10-Second Turn Timer & Defensive Auto-Move
- Every active player turn runs a live **10-second countdown** chip (`#00f2fe` normal → `#f59e0b` warning → `#ef4444` urgent pulse + audio ticks in the final 3 seconds).
- If time expires before a move is made, `getTimeoutAutoMove()` executes a safe fallback:
  1. Seizes an immediate winning move if one exists.
  2. Blocks any immediate opponent winning threat (*taking care not to lose*).
  3. Filters out blunder cells that would immediately concede a win and picks randomly among safe candidates.

### 🌐 Online Multiplayer (P2P)
- Host or join private matches using a **6-digit room code** or shareable invite link (`?room=XXXXXX&size=N`).
- Dual-transport synchronization via **PeerJS (WebRTC)** and **BroadcastChannel API** (for instant multi-tab local testing).
- Automatically synchronizes **grid size (`3×3`/`4×4`/`5×5`)**, **first-turn settings**, moves, restarts, score resets, and quick **reaction emotes** (`🔥 👏 😎 👋 🎯 😱`).
- **Opponent Exit Handling:** If either player exits an active online match, the remaining player is immediately shown the **Match Leaderboard** with series standings and an **End Game** exit option.

### 🏆 Live Leaderboard & Asymmetric Win/Loss Feedback
- Bidirectional end-of-round feedback in both the status chip and result modal:
  - Highlights **You Won!** alongside *(Computer / Opponent Lost)*, or **You Lost!** in red alongside *(Computer / Opponent Won)*.
  - In 2-Player local mode, identifies both the winning player and losing player clearly.
- Clicking **Preview Board** from the round outcome modal opens the **Match Leaderboard** directly, offering two focused actions: **Back to Game** (immediately continues into gameplay without re-prompting) and **End Game**.
- Celebratory HTML5 **Canvas Confetti** triggers on victories (suppressed on losses).

### 👥 Local Multiplayer (2 Players)
- Pass-and-play mode on a single device for `3×3`, `4×4`, or `5×5` arenas.
- Clear active-turn halo indicators, per-turn 10-second countdown, and live score tracking.

### 🎨 Visual Experience & Mobile Polish
- Cyber-inspired dark arena theme (`Outfit` & `Plus Jakarta Sans` typography) with animated **HTML5 Canvas** energy orbs, cyber grid lines, and floating micro-particles (`LiveBackground`).
- Mobile-first layout featuring a 2×2 **Action Toolbar** grid (`Restart Game`, `Reset Scores`, `Leaderboard`, `End Game`) and wrapping header controls sized cleanly for narrow mobile viewports.

### 🔊 Procedurally Synthesized Audio
- Zero external audio assets — all sound effects are generated at runtime via the **Web Audio API** (`SoundSynthesizer` in `src/utils/sound.js`) with smooth exponential attack/decay envelopes to eliminate speaker clicks.
- Distinct synthesized audio for `X` & `O` placements, arcade victory fanfare (`playWin`), descending minor defeat sequence (`playLoss`), 2-player duel finish chord (`playPvpLoss`), draw triad (`playTie`), countdown ticks, and emotes.
- Instant mute/unmute toggle (`M` key or header button) persisted in `localStorage`.

### 📊 Isolated Score Tracking
- Separate scoreboards per **grid size and game mode** (`pvc_3`, `pvp_3`, `pvc_4`, `pvp_4`, `pvc_5`, `pvp_5` persisted in `localStorage`, plus in-memory session scores for Online matches).

---

## 🎮 Grid Sizes & Game Modes

| Grid Size | Winning Condition | Lines Checked | AI Strategy |
|---|---|---|---|
| **3 × 3 Board** | 3 in a row | 8 lines | Exhaustive Alpha-Beta Minimax (Unbeatable) |
| **4 × 4 Board** | 4 in a row | 10 lines | Depth-bounded Alpha-Beta + Threat Heuristic |
| **5 × 5 Board** | 5 in a row | 12 lines | Depth-bounded Alpha-Beta + Move Ordering |

| Game Mode | Description |
|---|---|
| **vs Computer** | Single-player battle against the AI across 3 difficulty levels with ≥1s realistic thinking delay. |
| **2 Players** | Local pass-and-play duel on the same device with independent scores and 10s turn timers. |
| **Play Online** | Real-time P2P match over WebRTC/BroadcastChannel using 6-digit room codes or invite links. |

---

## ⌨️ Controls and Keyboard Shortcuts

| Key | Action |
|---|---|
| `1–9` | Place a mark directly in cells `1–9` (when available on the active board) |
| `Arrow Keys` | Navigate focus across any `3×3`, `4×4`, or `5×5` grid |
| `Enter` / `Space` | Place your mark in the currently focused cell |
| `R` | Restart the current round |
| `M` | Toggle synthesized sound effects ON / OFF |
| `Esc` | Close any active modal dialog (`Result`, `Leaderboard`, or `Help`) |

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| **React 19** | Component-driven UI architecture |
| **Vite 8** | Fast development server and production bundling |
| **JavaScript (ES Modules)** | Multi-grid game engine, Alpha-Beta AI, and P2P protocol |
| **CSS3** | Responsive Cyber Neo Arena styling, animations, and mobile grids |
| **PeerJS & WebRTC** | Cross-device peer-to-peer online multiplayer |
| **BroadcastChannel API** | Zero-latency multi-tab local P2P synchronization |
| **Web Audio API** | Procedural sound synthesis (`playWin`, `playLoss`, `playMove`, etc.) |
| **HTML5 Canvas** | Dynamic ambient background and victory confetti system |
| **localStorage** | Persistent preferences, grid selection, sound state, and per-mode scores |

---

## 📂 Project Structure

```text
Tic Tac Toe/
├── public/
│   ├── favicon.svg
│   ├── manifest.json
│   └── tic-tac-toe-preview.png
├── src/
│   ├── components/
│   │   ├── ActionToolbar.jsx          # 2x2 action controls (Restart, Reset, Leaderboard, End)
│   │   ├── ControlsPanel.jsx          # AI level & First-Turn setup controls
│   │   ├── FirstTurnSelector.jsx      # Locked/editable opening turn pill selector
│   │   ├── Footer.jsx                 # Developer connect cards (shown on landing dashboard)
│   │   ├── GameBoard.jsx              # Dynamic 3x3 / 4x4 / 5x5 grid & SVG strike overlay
│   │   ├── GridSizeSelector.jsx       # Landing 3x3 / 4x4 / 5x5 gradient selection dashboard
│   │   ├── Header.jsx                 # App branding, sound toggle, & help trigger
│   │   ├── HelpModal.jsx              # Rules, shortcuts, AI info & developer links
│   │   ├── LiveBackground.jsx         # Animated HTML5 canvas energy orbs & particles
│   │   ├── ModeSelector.jsx           # vs Computer / 2 Players / Play Online selection cards
│   │   ├── OnlineLeaderboardModal.jsx # Match standings, Back to Game & End Game controls
│   │   ├── OnlineRoomPanel.jsx        # Room creation, 6-digit join code, invite links & emotes
│   │   ├── ResultModal.jsx            # Victory/defeat/draw dialog with confetti & Preview Board
│   │   ├── ScoreBoard.jsx             # Live X / Ties / O score cards with active turn halos
│   │   └── StatusIndicator.jsx        # Turn status, win/loss badges & 10s countdown timer
│   ├── utils/
│   │   ├── confetti.js                # Canvas confetti particle system
│   │   ├── minimax.js                 # 3x3/4x4/5x5 win checks, Alpha-Beta AI & timeout auto-move
│   │   ├── online.js                  # OnlineSession (PeerJS + BroadcastChannel deduplicated sync)
│   │   └── sound.js                   # Web Audio API synthesizer
│   ├── App.jsx                        # Main state coordinator, timer, AI loop & P2P handlers
│   ├── App.css                        # Component, modal, multi-grid & mobile responsive styles
│   ├── index.css                      # Design tokens & global base styles
│   └── main.jsx                       # React entry point
├── index.html
├── package.json
├── test-engine.js                     # Automated test suite (96 checks across 12 test groups)
└── vite.config.js
```

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm**
- **Git**

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/adityanathpatel/Tic-Toc-Toe.git
```

**2. Navigate to the project directory**

```bash
cd Tic-Toc-Toe
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

---

## 🧪 Testing and Production Build

Run the available project scripts from the root directory.

**Run automated test suite (`96` checks covering 3×3, 4×4, 5×5 logic, unbeatable Minimax proofs, Monte Carlo simulations, 10s auto-move defense, online exit leaderboard, and setup lifecycle invariants)**

```bash
npm test
```

**Create a production build**

```bash
npm run build
```

**Preview the production build**

```bash
npm run preview
```

---

## 👨‍💻 About the Author

### **Aditya Nath Patel**

**Computer Science Engineering Student | Developer | Technology Enthusiast**

Interested in **Software Development, Artificial Intelligence, Machine Learning**, and building practical technology projects.

### Connect with Me

- **GitHub:** [@adityanathpatel](https://github.com/adityanathpatel)
- **LinkedIn:** [Aditya Nath Patel](https://www.linkedin.com/in/adityanathpatel/)
- **Instagram:** [@aditya.dhanus](https://www.instagram.com/aditya.dhanus/)

For project-related questions or permission requests, feel free to contact me.

---

## 📜 Copyright and License

**Copyright © 2026 Aditya Nath Patel. All Rights Reserved.**

This repository is publicly available for viewing and inspection. Public access does not grant general permission to copy, modify, redistribute, sublicense, or commercially use the project's original source code and materials.

Use of the original project materials beyond the permissions expressly stated in the license requires **prior written permission from the copyright owner**.

Please refer to **[LICENSE.md](LICENSE.md)** for the applicable terms and conditions.
