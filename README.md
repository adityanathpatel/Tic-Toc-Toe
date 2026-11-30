# 🎮 Tic-Tac-Toe Master — Ultimate Arena

<div align="center">

**A modern, cyber-styled Tic-Tac-Toe game featuring AI opponents, local multiplayer, and online matches.**

Created by **Aditya Nath Patel**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7.svg?style=for-the-badge&logo=netlify)](https://tic-tac-toe-by-aadi.netlify.app/)

[Play Online](https://tic-tac-toe-by-aadi.netlify.app/) • [Report a Bug](https://github.com/adityanathpatel/Tic-Toc-Toe/issues) • [Contact the Author](https://www.linkedin.com/in/adityanathpatel/)

</div>

---

## 🌐 Live Demo

Experience the game directly in your browser:

**[Play Tic-Tac-Toe Master](https://tic-tac-toe-by-aadi.netlify.app/)**

No installation is required to play the online version.

---

## 🌟 Features

### 🛡️ Match Setup and Game Lifecycle

- Dedicated setup screen before starting a match.
- Choose between playing against the computer, local multiplayer, or online multiplayer.
- Configure the starting player before a match.
- Choose between Host, Guest, or Random starting-player selection.
- Start and end matches using dedicated controls.
- Setup options are locked during active gameplay where required.

### 🤖 AI Opponent

- Minimax algorithm with Alpha-Beta Pruning.
- Three difficulty levels:
  - **Unbeatable:** Uses optimal Minimax-based decisions.
  - **Challenging:** Offers a strategic opponent with less predictable play.
  - **Casual:** Provides a beginner-friendly experience.

### 🌐 Online Multiplayer

- Host or join an online match using a room code.
- Six-digit room code for joining a match.
- Copy room codes and share match links.
- Peer-to-peer communication using PeerJS and WebRTC.
- BroadcastChannel support for communication between browser tabs.
- Real-time reaction emojis during matches.

### 👥 Local Multiplayer

- Play with another person on the same device.
- Take turns on the same game board.
- View current turn status and match results.

### 🎨 Visual Experience

- Modern cyber-inspired interface.
- Animated canvas background.
- Neon orange and emerald green visual elements.
- Responsive layout for desktop and mobile screens.
- Smooth animations and interactive game elements.

### 🔊 Sound Effects

- Procedurally generated sound effects using the Web Audio API.
- Audio feedback for moves, victories, draws, and interactions.
- Sound toggle using the `M` key.
- Sound preference persistence using localStorage.

### 📊 Score Tracking

- Separate score tracking for different game modes.
- Match results and round history.
- Independent scoreboards to keep game modes separate.

---

## ⌨️ Controls and Keyboard Shortcuts

| Key | Action |
|---|---|
| `1` – `9` | Place a mark directly on the corresponding board cell |
| `Arrow Keys` | Navigate between board cells |
| `Enter` / `Space` | Select the focused cell |
| `R` | Restart the current game or round |
| `M` | Toggle sound effects |
| `Esc` | Close an open modal dialog |

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Node.js
- npm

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

**5. Open the local application**

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

---

## 🧪 Testing and Production Build

If the corresponding scripts are available in the project, you can run:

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

## 🛠️ Technologies Used

The project README identifies the following technologies:

- React
- Vite
- JavaScript
- CSS
- Web Audio API
- PeerJS and WebRTC
- BroadcastChannel API
- HTML Canvas
- localStorage

---

## 👤 About the Author

**Aditya Nath Patel**

Computer Science Engineering Student | Developer | Technology Enthusiast

Connect with me:

- **GitHub:** [@adityanathpatel](https://github.com/adityanathpatel)
- **LinkedIn:** [Aditya Nath Patel](https://www.linkedin.com/in/adityanathpatel/)
- **Instagram:** [@aditya.dhanus](https://www.instagram.com/aditya.dhanus/)

For questions, feedback, or project-related inquiries, feel free to contact me.

---

## © Copyright

Copyright © 2026 Aditya Nath Patel. All rights reserved.

This repository is publicly available for viewing.

No license or permission is granted to copy, modify, distribute, sublicense, or commercially use this project's source code without prior written permission from the copyright owner.