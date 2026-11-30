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
  onEndGame
}) {
  const canvasRef = useRef(null);
  const confettiRef = useRef(null);

  let heading = '';
  let subtext = '';
  let badgeClass = 'modal-icon-badge';
  let badgeSymbol = '';
  let isLoss = false;

  if (winner) {
    if (gameMode === 'online') {
      if (winner === humanSymbol) {
        heading = 'You Won!';
        subtext = 'Outstanding! You defeated your online opponent!';
        badgeSymbol = '🏆';
        badgeClass += winner === 'X' ? ' x-winner' : ' o-winner';
      } else {
        isLoss = true;
        heading = 'You Lost!';
        subtext = 'You were defeated in this match. Ready for a rematch?';
        badgeSymbol = '✕';
        badgeClass += ' loss-loser';
      }
    } else if (gameMode === 'pvc') {
      if (winner === humanSymbol) {
        heading = 'You Won!';
        subtext = 'Incredible! You defeated the computer!';
        badgeSymbol = '🏆';
        badgeClass += winner === 'X' ? ' x-winner' : ' o-winner';
      } else {
        isLoss = true;
        heading = 'You Lost!';
        subtext = 'The computer claims victory. Ready for revenge?';
        badgeSymbol = '✕';
        badgeClass += ' loss-loser';
      }
    } else {
      // 2 Players Local PvP: highlight who lost in red
      isLoss = true;
      const loserName = winner === 'X' ? 'Player 2 (O)' : 'Player 1 (X)';
      const winningName = winner === 'X' ? 'Player 1 (X)' : 'Player 2 (O)';
      heading = `${loserName} Lost!`;
      subtext = `${winningName} claimed victory in this round!`;
      badgeSymbol = '✕';
      badgeClass += ' loss-loser';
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
          <button id="modalCloseBtn" className="modal-btn close-btn" onClick={onClose}>
            Review Board
          </button>
        </div>
      </div>
    </div>
  );
}
