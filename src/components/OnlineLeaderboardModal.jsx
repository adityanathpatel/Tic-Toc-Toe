import React from 'react';

/**
 * OnlineLeaderboardModal
 * Universal Match Leaderboard Modal.
 * Shows ranked leaderboard standings, match score breakdown, and provides
 * clear options to:
 * 1. "Back to Game" - Return seamlessly to active gameplay.
 * 2. "Preview Board" - View the full board with quick return actions.
 * 3. "Exit Game" - End the match and return cleanly to setup.
 */
export default function OnlineLeaderboardModal({
  isOpen,
  scores = { X: 0, O: 0, ties: 0 },
  gameMode = 'online',
  role = 'host',
  humanSymbol = 'X',
  roomCode = '',
  opponentExited = false,
  onBackToGame,
  onPreviewBoard,
  onExitGame,
  onClose
}) {
  if (!isOpen) return null;

  const handleBack = onBackToGame || onClose;
  const handlePreview = onPreviewBoard || onClose;

  // Determine player identities based on gameMode
  let p1Name = 'Player 1';
  let p1Role = 'Plays X';
  let p1Symbol = 'X';
  let p1IsYou = false;

  let p2Name = 'Player 2';
  let p2Role = 'Plays O';
  let p2Symbol = 'O';
  let p2IsYou = false;

  if (gameMode === 'online') {
    if (humanSymbol === 'X') {
      p1Name = 'You';
      p1Role = 'Host';
      p1IsYou = true;
      p2Name = 'Opponent';
      p2Role = 'Guest';
    } else {
      p1Name = 'Opponent';
      p1Role = 'Host';
      p2Name = 'You';
      p2Role = 'Guest';
      p2IsYou = true;
    }
  } else if (gameMode === 'pvc') {
    if (humanSymbol === 'X') {
      p1Name = 'You';
      p1Role = 'Human (X)';
      p1IsYou = true;
      p2Name = 'Computer';
      p2Role = 'AI (O)';
    } else {
      p1Name = 'Computer';
      p1Role = 'AI (X)';
      p2Name = 'You';
      p2Role = 'Human (O)';
      p2IsYou = true;
    }
  } else {
    // PvP
    p1Name = 'Player 1';
    p1Role = 'Plays X';
    p2Name = 'Player 2';
    p2Role = 'Plays O';
  }

  const p1Wins = scores?.X || 0;
  const p2Wins = scores?.O || 0;
  const ties = scores?.ties || 0;
  const totalRounds = p1Wins + p2Wins + ties;

  // Construct ranked leaderboard list
  const players = [
    {
      id: 'p1',
      name: p1Name,
      role: p1Role,
      symbol: p1Symbol,
      wins: p1Wins,
      isYou: p1IsYou,
      exited: opponentExited && !p1IsYou
    },
    {
      id: 'p2',
      name: p2Name,
      role: p2Role,
      symbol: p2Symbol,
      wins: p2Wins,
      isYou: p2IsYou,
      exited: opponentExited && !p2IsYou
    }
  ];

  // Sort descending by wins
  players.sort((a, b) => b.wins - a.wins);

  let seriesOutcome = 'tied';
  let outcomeTitle = 'Match Series Tied';
  let outcomeSubtitle = `Scores are even at ${p1Wins} - ${p2Wins}`;

  if (p1Wins > p2Wins) {
    seriesOutcome = p1IsYou ? 'won' : 'p1-lead';
    outcomeTitle = p1IsYou ? '🏆 You Lead the Match Series!' : `🏆 ${p1Name} Leads the Series!`;
    outcomeSubtitle = `${p1Name} is ahead with ${p1Wins} ${p1Wins === 1 ? 'win' : 'wins'}`;
  } else if (p2Wins > p1Wins) {
    seriesOutcome = p2IsYou ? 'won' : 'p2-lead';
    outcomeTitle = p2IsYou ? '🏆 You Lead the Match Series!' : `🏆 ${p2Name} Leads the Series!`;
    outcomeSubtitle = `${p2Name} is ahead with ${p2Wins} ${p2Wins === 1 ? 'win' : 'wins'}`;
  }

  if (opponentExited) {
    outcomeSubtitle = 'Opponent exited the match before completion';
  }

  return (
    <div
      className="modal-backdrop leaderboard-backdrop"
      id="onlineLeaderboardModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboardHeading"
      onClick={(e) => {
        if (e.target.id === 'onlineLeaderboardModal') handleBack();
      }}
    >
      <div className="modal-card leaderboard-modal-card">
        {/* Top Notice Badge */}
        {opponentExited ? (
          <div className="leaderboard-top-badge exit-notice">
            <span className="opp-exit-pulse" aria-hidden="true"></span>
            <span className="opp-exit-text">Opponent Exited the Game</span>
          </div>
        ) : (
          <div className="leaderboard-top-badge live-notice">
            <span className="live-badge-dot" aria-hidden="true"></span>
            <span className="opp-exit-text">Live Match Standings</span>
          </div>
        )}

        <div className="leaderboard-icon-wrapper" aria-hidden="true">
          <svg className="leaderboard-trophy-svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
          </svg>
        </div>

        <h2 className="modal-title leaderboard-title" id="leaderboardHeading">
          Match Leaderboard
        </h2>

        {/* Outcome Banner */}
        <div className={`leaderboard-outcome-banner banner-${seriesOutcome}`}>
          <span className="outcome-main">{outcomeTitle}</span>
          <span className="outcome-sub">{outcomeSubtitle}</span>
        </div>

        {/* Ranked Standings */}
        <div className="leaderboard-standings" aria-label="Player Standings">
          {players.map((p, index) => {
            const rank = index + 1;
            const isLeader = (rank === 1 && p1Wins !== p2Wins);
            return (
              <div
                key={p.id}
                className={`leaderboard-row ${p.isYou ? 'row-you' : 'row-opp'} ${isLeader ? 'row-winner' : ''}`}
              >
                <div className="row-rank-col">
                  <span className={`rank-badge rank-${rank}`}>#{rank}</span>
                </div>
                <div className="row-info-col">
                  <div className="row-player-line">
                    <span className="player-title-text">
                      {p.name}
                      {p.isYou && <span className="you-pill">YOU</span>}
                    </span>
                    <span className={`player-sym-tag sym-${p.symbol.toLowerCase()}`}>
                      {p.role} ({p.symbol})
                    </span>
                  </div>
                  {p.exited && (
                    <span className="player-exit-flag">Left match</span>
                  )}
                </div>
                <div className="row-score-col">
                  <span className="score-number">{p.wins}</span>
                  <span className="score-label">{p.wins === 1 ? 'Win' : 'Wins'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Match Statistics Summary */}
        <div className="leaderboard-meta-grid">
          <div className="meta-box">
            <span className="meta-val">{totalRounds}</span>
            <span className="meta-lbl">Total Rounds</span>
          </div>
          <div className="meta-box">
            <span className="meta-val">{ties}</span>
            <span className="meta-lbl">Draws</span>
          </div>
          <div className="meta-box">
            <span className="meta-val">
              {gameMode === 'online' ? (roomCode ? `#${roomCode}` : 'Online') : gameMode === 'pvc' ? 'vs AI' : '2-Player'}
            </span>
            <span className="meta-lbl">Mode</span>
          </div>
        </div>

        {/* Action Controls: Option to Back to Game, Preview Board, and Exit Game */}
        <div className="modal-buttons leaderboard-buttons">
          <button
            type="button"
            id="leaderboardBackToGameBtn"
            className="modal-btn back-to-game-btn"
            onClick={handleBack}
            autoFocus
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
            <span>Back to Game</span>
          </button>

          <button
            type="button"
            id="leaderboardPreviewBtn"
            className="modal-btn close-btn"
            onClick={handlePreview}
            title="Preview board layout"
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <span>Preview Board</span>
          </button>

          {onExitGame && (
            <button
              type="button"
              id="leaderboardExitBtn"
              className="modal-btn exit-game-leaderboard-btn"
              onClick={onExitGame}
              title="Exit to mode setup"
            >
              <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Exit Game</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
