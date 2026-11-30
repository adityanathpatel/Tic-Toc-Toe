# 🎮 Tic-Tac-Toe Master — Ultimate Arena

<p align="center">
  <strong>A modern, cyber-styled Tic-Tac-Toe experience featuring intelligent AI, local multiplayer, and online matches.</strong>
  <br />
  Built by <strong>Aditya Nath Patel</strong>
</p>

<p align="center">
  <a href="https://tic-tac-toe-by-aadi.netlify.app/">
    <img src="https://img.shields.io/badge/PLAY%20LIVE-NETLIFY-00C7B7?style=for-the-badge&logo=netlify" alt="Play Live Demo" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/AdityaNathPatel/Tic-Toc-Toe">Repository</a> •
  <a href="https://github.com/AdityaNathPatel/Tic-Toc-Toe/issues">Report a Bug</a> •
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
  <em>Experience the ultimate Tic-Tac-Toe battle arena with AI-powered gameplay and online multiplayer.</em>
</p>

---

## 📌 About the Project

**Tic-Tac-Toe Master — Ultimate Arena** is a modern implementation of the classic Tic-Tac-Toe game, designed to deliver an engaging experience through **intelligent AI, local multiplayer, and online matches**.

The project combines strategic gameplay with a **cyber-inspired interface**, interactive animations, sound effects, and responsive design.

Whether you want to challenge an AI opponent, play with a friend on the same device, or connect with another player online, the game offers multiple ways to compete.

---

## ✨ Features

### 🛡️ Match Setup and Game Lifecycle
- Dedicated setup screen before starting a match.
- Choose between **AI, local multiplayer, and online multiplayer**.
- Configure the starting player before a match.
- **Host, Guest, or Random** starting-player selection.
- Dedicated controls to start and end matches.
- Setup options are locked during active gameplay where required.

### 🤖 Intelligent AI Opponent
- AI powered by the **Minimax algorithm with Alpha-Beta Pruning**.
- Three difficulty levels:
  - **Unbeatable:** Uses optimal Minimax-based decisions.
  - **Challenging:** Provides a more strategic opponent.
  - **Casual:** Offers a beginner-friendly experience.

### 🌐 Online Multiplayer
- Host or join online matches.
- Join matches using a **six-digit room code**.
- Copy room codes and share match links.
- Peer-to-peer communication using **PeerJS and WebRTC**.
- **BroadcastChannel API** support for communication between browser tabs.
- Real-time reaction emojis during matches.

### 👥 Local Multiplayer
- Play with another person on the same device.
- Take turns on the same game board.
- View current turn status and match results.

### 🎨 Visual Experience
- Modern **cyber-inspired interface**.
- Animated HTML Canvas background.
- Neon orange and emerald green visual elements.
- Responsive desktop and mobile layout.
- Smooth animations and interactive game elements.

### 🔊 Sound Effects
- Procedurally generated sound effects using the **Web Audio API**.
- Audio feedback for moves, victories, draws, and interactions.
- Toggle sound effects using the `M` key.
- Sound preference persistence using `localStorage`.

### 📊 Score Tracking
- Separate score tracking for different game modes.
- Match results and round history.
- Independent scoreboards for different game modes.

---

## 🎮 Game Modes

| Mode | Description |
|---|---|
| **AI Mode** | Challenge an AI opponent across three difficulty levels. |
| **Local Multiplayer** | Play against a friend on the same device. |
| **Online Multiplayer** | Host or join a match using a room code. |

---

## ⌨️ Controls and Keyboard Shortcuts

| Key | Action |
|---|---|
| `1–9` | Place a mark in the corresponding board cell |
| `Arrow Keys` | Navigate between board cells |
| `Enter` / `Space` | Select the focused cell |
| `R` | Restart the current game or round |
| `M` | Toggle sound effects |
| `Esc` | Close an open modal dialog |

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| **React** | User interface |
| **Vite** | Development server and build tooling |
| **JavaScript** | Game logic and interactions |
| **CSS** | Styling and responsive layout |
| **PeerJS** | Peer-to-peer connection support |
| **WebRTC** | Online multiplayer communication |
| **BroadcastChannel API** | Browser-tab communication |
| **Web Audio API** | Procedurally generated sound effects |
| **HTML Canvas** | Animated background |
| **localStorage** | Persistent local preferences |

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

- **Node.js**
- **npm**
- **Git**

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/AdityaNathPatel/Tic-Toc-Toe.git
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

**Run tests**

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

- **GitHub:** [@AdityaNathPatel](https://github.com/AdityaNathPatel)
- **LinkedIn:** [Aditya Nath Patel](https://www.linkedin.com/in/adityanathpatel/)
- **Instagram:** [@aditya.dhanus](https://www.instagram.com/aditya.dhanus/)

For project-related questions or permission requests, feel free to contact me.

---

## 📜 Copyright and License

**Copyright © 2026 Aditya Nath Patel. All Rights Reserved.**

This repository is publicly available for viewing and inspection. Public access does not grant general permission to copy, modify, redistribute, sublicense, or commercially use the project's original source code and materials.

Use of the original project materials beyond the permissions expressly stated in the license requires **prior written permission from the copyright owner**.

Please refer to **[LICENSE.md](LICENSE.md)** for the applicable terms and conditions.