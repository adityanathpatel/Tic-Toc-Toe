import React, { useEffect, useRef } from 'react';
import { ConfettiSystem } from '../utils/confetti';

export default function ResultModal({
  isOpen,
  winner,
  isDraw,
  scores,
  gameMode,
  humanSymbol,
  onPlayAgain,
  onClose,
  onEndGame,
  onPreviewBoard
}) {
  const canvasRef = useRef(null);
  const confettiRef = useRef(null);

  let heading = '';
  let subtext = '';
  let opponentStatus = '';
  let badgeClass = 'modal-icon-badge';
  let badgeSymbol = '';
  let isLoss = false;

  if (winner) {
    if (gameMode === 'online') {
      if (winner === humanSymbol) {
        heading = 'You Won!';
        opponentStatus = 'Opponent Lost';
        subtext = 'Outstanding! You claimed the victory in this match.';
        badgeSymbol = '🏆';
        badgeClass += winner === 'X' ? ' x-winner' : ' o-winner';
      } else {
        isLoss = true;
        heading = 'You Lost!';
        opponentStatus = 'Opponent Won';
        subtext = 'Opponent claimed the victory this time. Ready for a rematch?';
        badgeSymbol = '✕';
        badgeClass += ' loss-loser';
      }
    } else if (gameMode === 'pvc') {
      if (winner === humanSymbol) {
        heading = 'You Won!';
        opponentStatus = 'Computer Lost';
        subtext = 'Incredible! You defeated the computer!';
        badgeSymbol = '🏆';
        badgeClass += winner === 'X' ? ' x-winner' : ' o-winner';
      } else {
        isLoss = true;
        heading = 'You Lost!';
        opponentStatus = 'Computer Won';
        subtext = 'The computer claims victory this round. Ready for revenge?';
        badgeSymbol = '✕';
        badgeClass += ' loss-loser';
      }
    } else {
      // 2 Players Local PvP: states both who wins and who loses!
      const winnerName = winner === 'X' ? 'Player 1 (X)' : 'Player 2 (O)';
      const loserName = winner === 'X' ? 'Player 2 (O)' : 'Player 1 (X)';
      heading = `${winnerName} Wins!`;
      opponentStatus = `${loserName} Lost`;
      subtext = `Decisive victory! ${winnerName} claimed the round.`;
      badgeSymbol = winner === 'X' ? 'X' : 'O';
      badgeClass += winner === 'X' ? ' x-winner' : ' o-winner';
    }
  } else if (isDraw) {
    badgeSymbol = '=';
    badgeClass += ' tie-winner';
    heading = "It's a Stalemate!";
    subtext = 'A hard-fought draw. Perfectly matched opponents!';
  }

  useEffect(() => {
    // Only launch celebratory confetti on victory (never on defeat)
    if (isOpen && canvasRef.current && winner && !isLoss) {
      if (!confettiRef.current) {
        confettiRef.current = new ConfettiSystem(canvasRef.current);
      }
      confettiRef.current.start();
    } else if (confettiRef.current) {
      confettiRef.current.stop();
    }

    return () => {
      if (confettiRef.current) {
        confettiRef.current.stop();
      }
    };
  }, [isOpen, winner, isLoss]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      id="resultModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalHeading"
      onClick={(e) => {
        if (e.target.id === 'resultModal') onClose();
      }}
    >
      <div className="modal-card">
        <div className="confetti-canvas-container" aria-hidden="true">
          <canvas ref={canvasRef} id="confettiCanvas" />
        </div>

        <div className={badgeClass} id="modalBadge">
          <span className="modal-sym" id="modalSymbolBadge">{badgeSymbol}</span>
        </div>

        <h2 className={`modal-title ${isLoss ? 'loss-title' : ''}`} id="modalHeading">{heading}</h2>
        {opponentStatus && (
          <div className={`modal-opp-banner ${isLoss ? 'opp-won-badge' : 'opp-lost-badge'}`}>
            <span className="opp-banner-dot" aria-hidden="true"></span>
            <span>{opponentStatus}</span>
          </div>
        )}
        <p className="modal-message" id="modalSubtext">{subtext}</p>

        <div className="modal-stats-summary" id="modalStats">
          <div className="stat-pill"><span id="summaryX">X: {scores.X}</span></div>
          <div className="stat-pill"><span id="summaryTies">Ties: {scores.ties}</span></div>
          <div className="stat-pill"><span id="summaryO">O: {scores.O}</span></div>
        </div>

        <div className="modal-buttons">
          <button
            id="modalPlayAgainBtn"
            className="modal-btn confirm-btn"
            onClick={onPlayAgain}
            autoFocus
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
            Play Again
          </button>
          {onEndGame && (
            <button
              id="modalEndGameBtn"
              className="modal-btn exit-btn"
              onClick={() => {
                onClose();
                onEndGame();
              }}
              title="Exit to match setup"
            >
              End Game
            </button>
          )}
          <button
            id="modalPreviewBtn"
            className="modal-btn close-btn"
            onClick={onPreviewBoard || onClose}
            title="Preview board layout"
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            Preview Board
          </button>
        </div>
      </div>
    </div>
  );
}
