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
- Choose your board dimensions (**3×3**, **4×4**, or **5×5**) on launch before selecting a game mode.
- Distinct gradient cards, SVG strike-line animations, and responsive grid scaling across all devices.

### 🛡️ Guided Match Setup
- Clean 3-step flow: **Grid Size → Game Mode → Match Settings**.
- Pick who plays first (**You / Computer / Random**, **Player 1 / Player 2 / Random**, or **Host / Guest / Random**); settings lock during active play.
- Dedicated **End Game** button resets active scores and returns to setup.

### 🤖 Intelligent AI Opponent
- Powered by **Minimax with Alpha-Beta Pruning** (exact unbeatable play on `3×3`; heuristic lookahead on `4×4` & `5×5`).
- Three difficulty modes: **Unbeatable / Master AI**, **Challenging**, and **Casual**.
- Built-in **1s+ thinking delay** so computer moves feel natural.

### ⏱️ 10-Second Turn Timer
- Live 10-second countdown on every active turn with visual & audio alerts in the final 3 seconds.
- On timeout, automatically plays a safe move (wins immediately if possible, blocks losses, and avoids blunders).

### 🌐 Online Multiplayer (P2P)
- Host or join rooms via **6-digit room codes** or direct invite links (`WebRTC` / `PeerJS` + `BroadcastChannel`).
- Syncs grid size, turn settings, moves, restarts, and quick reaction emotes (`🔥 👏 😎 👋 🎯 😱`).
- Automatically displays the **Match Leaderboard** with an **End Game** option if an opponent exits.

### 🏆 Leaderboard & Win/Loss Feedback
- Clear victory/defeat feedback highlighting **You Won!** and **You Lost!** (in red) across status chips and result modals.
- **Preview Board** opens the **Match Leaderboard** directly with two options: **Back to Game** (resumes immediately) and **End Game**.
- Celebratory confetti animation on wins.

### 🎨 Visuals, Audio & Score Tracking
- Animated **HTML5 Canvas** dark cyber background and a mobile-friendly 2×2 action toolbar.
- Procedural **Web Audio API** sound effects (`playWin`, `playLoss`, moves, ticks) with `M` mute toggle.
- Separate `localStorage` scoreboards per grid size and mode (plus session scores for online matches).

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
