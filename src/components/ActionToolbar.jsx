import React, { useState, useEffect } from 'react';

export default function ActionToolbar({
  onRestart,
  onResetScores,
  onEndGame,
  onShowLeaderboard
}) {
  const [recentlyReset, setRecentlyReset] = useState(false);

  useEffect(() => {
    if (recentlyReset) {
      const timer = setTimeout(() => {
        setRecentlyReset(false);
      }, 1600);
      return () => clearTimeout(timer);
    }
  }, [recentlyReset]);

  const handleResetClick = () => {
    onResetScores();
    setRecentlyReset(true);
  };

  return (
    <div className="action-toolbar" role="toolbar" aria-label="Game controls">
      <button
        id="restartBtn"
        className="action-btn primary-btn"
        title="Restart Round (R)"
        onClick={onRestart}
      >
        <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.19"></path>
        </svg>
        <span>Restart Game</span>
      </button>

      <button
        id="resetMatchBtn"
        className={`action-btn ${recentlyReset ? 'success-btn' : 'secondary-btn'}`}
        title="Reset match scores to zero"
        onClick={handleResetClick}
      >
        {recentlyReset ? (
          <>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span style={{ color: '#10b981' }}>Scores Reset!</span>
          </>
        ) : (
          <>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18"></path>
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
            </svg>
            <span>Reset Scores</span>
          </>
        )}
      </button>

      {onShowLeaderboard && (
        <button
          id="toolbarLeaderboardBtn"
          className="action-btn secondary-btn"
          title="View Match Leaderboard"
          onClick={onShowLeaderboard}
        >
          <svg className="btn-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
          </svg>
          <span>Leaderboard</span>
        </button>
      )}

      {onEndGame && (
        <button
          id="endGameBtn"
          className="action-btn exit-btn"
          title="End Game and return to setup menu"
          onClick={onEndGame}
        >
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span>End Game</span>
        </button>
      )}
    </div>
  );
}
