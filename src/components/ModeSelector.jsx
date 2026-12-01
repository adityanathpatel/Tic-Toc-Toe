import React from 'react';
import { sound } from '../utils/sound';

export default function ModeSelector({
  selectedMode,
  selectedSize = 3,
  onSelectMode,
  onBackToSizes
}) {
  const handleCardClick = (mode) => {
    try {
      sound.playClick();
    } catch {
      // Audio autoplay policy fallback
    }
    onSelectMode(mode);
  };

  return (
    <div className="mode-selection-container" aria-label="Game Mode Selection">
      {onBackToSizes && (
        <div className="setup-nav-bar">
          <button
            type="button"
            id="backToGridSizeBtn"
            className="back-to-modes-btn"
            onClick={() => {
              try {
                sound.playClick();
              } catch {}
              onBackToSizes();
            }}
            title="Return to board size selection"
          >
            <svg className="btn-icon back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>Change Grid</span>
          </button>

          <div className="setup-step-indicator">
            <span className={`setup-step-tag grid-size-tag size-tag-${selectedSize}`}>
              {selectedSize} &times; {selectedSize} Arena
            </span>
            <h2 className="setup-step-title">{selectedSize} in a Row</h2>
          </div>
        </div>
      )}

      <div className="setup-banner">
        <h2 className="setup-title">Select Game Mode</h2>
        <p className="setup-subtitle">Choose your battle format for the {selectedSize}&times;{selectedSize} arena</p>
      </div>

      <div className="mode-cards-grid" role="radiogroup" aria-label="Available Game Modes">
        {/* 1. vs Computer (Computer Logo, Cyber Cyan Theme) */}
        <button
          type="button"
          id="selectModePvcBtn"
          className={`mode-square-card pvc-card ${selectedMode === 'pvc' ? 'active' : ''}`}
          onClick={() => handleCardClick('pvc')}
          role="radio"
          aria-checked={selectedMode === 'pvc'}
          title="Play against unbeatable AI"
        >
          {/* Square bracket corner accents */}
          <span className="corner-bracket top-left" aria-hidden="true">[</span>
          <span className="corner-bracket top-right" aria-hidden="true">]</span>
          <div className="card-ambient-glow" aria-hidden="true"></div>

          {/* Square Bracket Icon Frame */}
          <div className="card-bracket-frame">
            <span className="bracket-symbol" aria-hidden="true">[</span>
            <div className="mode-icon-box pvc-icon-box">
              {/* Desktop Computer Logo */}
              <svg className="mode-square-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
                <line x1="7" y1="13" x2="7.01" y2="13" strokeWidth="2.5"></line>
              </svg>
            </div>
            <span className="bracket-symbol" aria-hidden="true">]</span>
          </div>

          <div className="mode-card-info">
            <span className="mode-card-tag">Single Player</span>
            <h3 className="mode-card-title">vs Computer</h3>
            <p className="mode-card-desc">
              {selectedSize === 3
                ? 'Challenge the unbeatable Minimax AI'
                : `Challenge smart Alpha-Beta AI on ${selectedSize}×${selectedSize}`}
            </p>
          </div>

          <div className="card-action-bar">
            <span>Select Mode &rarr;</span>
          </div>

          <span className="corner-bracket bottom-left" aria-hidden="true">[</span>
          <span className="corner-bracket bottom-right" aria-hidden="true">]</span>
        </button>

        {/* 2. 2 Players (2 People in Half Logo, Cyber Purple Theme) */}
        <button
          type="button"
          id="selectModePvpBtn"
          className={`mode-square-card pvp-card ${selectedMode === 'pvp' ? 'active' : ''}`}
          onClick={() => handleCardClick('pvp')}
          role="radio"
          aria-checked={selectedMode === 'pvp'}
          title="Play with a friend locally on one device"
        >
          {/* Square bracket corner accents */}
          <span className="corner-bracket top-left" aria-hidden="true">[</span>
          <span className="corner-bracket top-right" aria-hidden="true">]</span>
          <div className="card-ambient-glow" aria-hidden="true"></div>

          {/* Square Bracket Icon Frame */}
          <div className="card-bracket-frame">
            <span className="bracket-symbol" aria-hidden="true">[</span>
            <div className="mode-icon-box pvp-icon-box">
              {/* 2 People in Half Logo: Two human silhouettes cut at waist (head & upper torso) */}
              <svg className="mode-square-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {/* Person 1 (Primary User Bust) */}
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                {/* Person 2 (Secondary User Bust) */}
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <span className="bracket-symbol" aria-hidden="true">]</span>
          </div>

          <div className="mode-card-info">
            <span className="mode-card-tag">Local Pass &amp; Play</span>
            <h3 className="mode-card-title">2 Players</h3>
            <p className="mode-card-desc">Battle locally with a friend on one screen</p>
          </div>

          <div className="card-action-bar">
            <span>Select Mode &rarr;</span>
          </div>

          <span className="corner-bracket bottom-left" aria-hidden="true">[</span>
          <span className="corner-bracket bottom-right" aria-hidden="true">]</span>
        </button>

        {/* 3. Play Online (Online Globe Logo, Cyber Amber/Orange Theme) */}
        <button
          type="button"
          id="selectModeOnlineBtn"
          className={`mode-square-card online-card ${selectedMode === 'online' ? 'active' : ''}`}
          onClick={() => handleCardClick('online')}
          role="radio"
          aria-checked={selectedMode === 'online'}
          title="Play online against friends via room codes"
        >
          {/* Square bracket corner accents */}
          <span className="corner-bracket top-left" aria-hidden="true">[</span>
          <span className="corner-bracket top-right" aria-hidden="true">]</span>
          <div className="card-ambient-glow" aria-hidden="true"></div>

          {/* Square Bracket Icon Frame */}
          <div className="card-bracket-frame">
            <span className="bracket-symbol" aria-hidden="true">[</span>
            <div className="mode-icon-box online-icon-box">
              {/* Online Network Globe Logo */}
              <svg className="mode-square-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
            </div>
            <span className="bracket-symbol" aria-hidden="true">]</span>
          </div>

          <div className="mode-card-info">
            <span className="mode-card-tag">Live Multiplayer</span>
            <h3 className="mode-card-title">Play Online</h3>
            <p className="mode-card-desc">Connect and duel remotely via room code</p>
          </div>

          <div className="card-action-bar">
            <span>Select Mode &rarr;</span>
          </div>

          <span className="corner-bracket bottom-left" aria-hidden="true">[</span>
          <span className="corner-bracket bottom-right" aria-hidden="true">]</span>
        </button>
      </div>
    </div>
  );
}
