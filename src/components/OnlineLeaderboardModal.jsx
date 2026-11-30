import React from 'react';

/**
 * OnlineLeaderboardModal
 * Displayed to the remaining player when an opponent exits an online match.
 * Shows ranked leaderboard standings, match summary, and provides a clear
 * option to exit the game cleanly back to the main dashboard.
 */
export default function OnlineLeaderboardModal({
  isOpen,
  scores = { X: 0, O: 0, ties: 0 },
  role = 'host',
  humanSymbol = 'X',
  roomCode = '',
  opponentExited = true,
  onExitGame,
  onClose
}) {
  if (!isOpen) return null;

  // Determine local player and opponent details
  // Host always plays X, Guest always plays O
  const mySymbol = humanSymbol;
  const oppSymbol = humanSymbol === 'X' ? 'O' : 'X';
  const myRoleLabel = role === 'host' ? 'Host' : 'Guest';
  const oppRoleLabel = role === 'host' ? 'Guest' : 'Host';

  const myWins = scores?.[mySymbol] || 0;
  const oppWins = scores?.[oppSymbol] || 0;
  const ties = scores?.ties || 0;
  const totalRounds = myWins + oppWins + ties;

  // Construct ranked leaderboard
  const players = [
    {
      id: 'you',
      name: 'You',
      role: myRoleLabel,
      symbol: mySymbol,
      wins: myWins,
      isYou: true,
      exited: false
    },
    {
      id: 'opponent',
      name: 'Opponent',
      role: oppRoleLabel,
      symbol: oppSymbol,
      wins: oppWins,
      isYou: false,
      exited: opponentExited
    }
  ];

  // Primary sort by wins descending. If scores are equal, keep 'You' first.
  players.sort((a, b) => b.wins - a.wins);

  let seriesOutcome = 'tied';
  let outcomeTitle = 'Match Series Tied';
  let outcomeSubtitle = `Scores stand even at ${myWins} - ${oppWins}`;

  if (myWins > oppWins) {
    seriesOutcome = 'won';
    outcomeTitle = '🏆 You Won the Match Series!';
    outcomeSubtitle = `Decisive victory with ${myWins} ${myWins === 1 ? 'win' : 'wins'}`;
  } else if (oppWins > myWins) {
    seriesOutcome = 'lost';
    outcomeTitle = 'Opponent Led the Match Series';
    outcomeSubtitle = `Opponent had ${oppWins} ${oppWins === 1 ? 'win' : 'wins'} before exiting`;
  }

  return (
    <div
      className="modal-backdrop leaderboard-backdrop"
      id="onlineLeaderboardModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboardHeading"
      onClick={(e) => {
        if (e.target.id === 'onlineLeaderboardModal') onClose?.();
      }}
    >
      <div className="modal-card leaderboard-modal-card">
        {/* Glow Header Banner: Opponent Exit Notice */}
        <div className="leaderboard-top-badge">
          <span className="opp-exit-pulse" aria-hidden="true"></span>
          <span className="opp-exit-text">Opponent Exited the Game</span>
        </div>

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
            const isWinner = (rank === 1 && myWins !== oppWins);
            return (
              <div
                key={p.id}
                className={`leaderboard-row ${p.isYou ? 'row-you' : 'row-opp'} ${isWinner ? 'row-winner' : ''}`}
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
                    <span className="player-exit-flag">Exited match</span>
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
            <span className="meta-val">{roomCode ? `#${roomCode}` : 'Online'}</span>
            <span className="meta-lbl">Room</span>
          </div>
        </div>

        {/* Action Controls: Option to Exit Game is prominent */}
        <div className="modal-buttons leaderboard-buttons">
          <button
            type="button"
            id="leaderboardExitBtn"
            className="modal-btn exit-game-leaderboard-btn"
            onClick={onExitGame}
            autoFocus
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            <span>Exit Game</span>
          </button>

          <button
            type="button"
            id="leaderboardReviewBtn"
            className="modal-btn close-btn"
            onClick={onClose}
          >
            Review Board
          </button>
        </div>
      </div>
    </div>
  );
}
