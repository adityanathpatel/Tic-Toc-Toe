import React from 'react';

export default function StatusIndicator({
  currentPlayer,
  isGameActive,
  isAiThinking,
  winner,
  isDraw,
  gameMode,
  humanSymbol,
  opponentExited = false,
  turnTimeRemaining = 10,
  showTimer = false
}) {
  let statusText = '';
  let dotClass = 'turn-dot';
  let dotStyle = {};
  let isLoss = false;

  const getDisplayName = (symbol) => {
    if (gameMode === 'online') {
      return symbol === humanSymbol ? 'You' : 'Opponent';
    }
    if (gameMode === 'pvc') {
      return symbol === humanSymbol ? 'You' : 'Computer';
    }
    return symbol === 'X' ? 'Player 1 (X)' : 'Player 2 (O)';
  };

  if (!isGameActive) {
    if (opponentExited) {
      isLoss = true;
      statusText = 'Opponent exited the game • Match ended';
      dotStyle = { background: '#ef4444' };
    } else if (winner) {
      if (gameMode === 'pvc' || gameMode === 'online') {
        const oppName = gameMode === 'pvc' ? 'Computer' : 'Opponent';
        if (winner === humanSymbol) {
          statusText = `You Won! (${oppName} Lost)`;
          dotStyle = { background: 'var(--x-primary)' };
        } else {
          isLoss = true;
          statusText = `You Lost! (${oppName} Won)`;
          dotStyle = { background: '#ef4444' };
        }
      } else {
        // PvP local mode: highlight who won and who lost
        const winnerName = winner === 'X' ? 'Player 1 (X)' : 'Player 2 (O)';
        const loserName = winner === 'X' ? 'Player 2 (O)' : 'Player 1 (X)';
        statusText = `${winnerName} Wins! • ${loserName} Lost`;
        dotStyle = { background: winner === 'X' ? 'var(--x-primary)' : 'var(--o-primary)' };
      }
    } else if (isDraw) {
      statusText = "It's a Draw!";
      dotStyle = { background: 'var(--tie-primary)' };
    }
  } else {
    const playerName = getDisplayName(currentPlayer);
    if (currentPlayer === 'O') {
      dotClass += ' o-turn';
    }

    if (isAiThinking) {
      dotClass += ' thinking';
      statusText = 'Computer is calculating...';
    } else {
      const turnLabel = playerName === 'You' ? 'Your Turn' : `${playerName}'s Turn`;
      statusText = `${turnLabel} (${currentPlayer})`;
    }
  }

  let chipClass = 'status-chip';
  if (!isGameActive) {
    if (isLoss) {
      chipClass += ' chip-loss';
    } else if (winner === 'X') {
      chipClass += ' chip-x-turn';
    } else if (winner === 'O') {
      chipClass += ' chip-o-turn';
    } else if (isDraw) {
      chipClass += ' chip-thinking';
    }
  } else if (isAiThinking) {
    chipClass += ' chip-thinking';
  } else if (currentPlayer === 'X') {
    chipClass += ' chip-x-turn';
  } else {
    chipClass += ' chip-o-turn';
  }

  return (
    <div className="status-indicator-bar" aria-live="polite">
      <div className={chipClass} id="statusChip" aria-label={statusText}>
        <div className="turn-indicator-badge">
          <span className={dotClass} style={dotStyle} id="turnDot"></span>
          {isAiThinking && (
            <svg className="chip-spinner-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
            </svg>
          )}
          {!isGameActive && winner && !isLoss && (
            <svg className="chip-trophy-svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
            </svg>
          )}
          {!isGameActive && winner && isLoss && (
            <svg className="chip-loss-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
          )}
          {!isGameActive && isDraw && (
            <svg className="chip-draw-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="9" x2="19" y2="9"></line>
              <line x1="5" y1="15" x2="19" y2="15"></line>
            </svg>
          )}
        </div>
        <span className="status-text" id="statusText">
          {opponentExited ? (
            <span className="status-loss-text">Opponent exited the game • Match ended</span>
          ) : !isGameActive && winner ? (
            gameMode === 'pvc' || gameMode === 'online' ? (
              winner === humanSymbol ? (
                <>
                  <span className="status-win-text">You Won!</span>{' '}
                  <span className="status-opp-lost">({gameMode === 'pvc' ? 'Computer' : 'Opponent'} Lost)</span>
                </>
              ) : (
                <>
                  <span className="status-loss-text">You Lost!</span>{' '}
                  <span className="status-opp-win">({gameMode === 'pvc' ? 'Computer' : 'Opponent'} Won)</span>
                </>
              )
            ) : (
              <>
                <span className="status-win-text">{winner === 'X' ? 'Player 1 (X)' : 'Player 2 (O)'} Wins!</span>{' '}
                <span className="status-loss-text">• {winner === 'X' ? 'Player 2 (O)' : 'Player 1 (X)'} Lost</span>
              </>
            )
          ) : (
            statusText
          )}
        </span>

        {showTimer && typeof turnTimeRemaining === 'number' && (
          <div
            className={`turn-timer-chip ${turnTimeRemaining <= 3 ? 'timer-danger' : turnTimeRemaining <= 5 ? 'timer-warning' : 'timer-normal'}`}
            id="turnTimerChip"
            aria-label={`Time remaining: ${turnTimeRemaining} seconds`}
            title={`Time to make a move: ${turnTimeRemaining}s`}
          >
            <svg className="timer-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span className="timer-digits">{turnTimeRemaining}s</span>
          </div>
        )}
      </div>
    </div>
  );
}
