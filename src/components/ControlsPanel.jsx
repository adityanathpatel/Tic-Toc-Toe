import React from 'react';
import FirstTurnSelector from './FirstTurnSelector';

const PVC_FIRST_TURN_OPTIONS = [
  { id: 'X', label: 'You (X)' },
  { id: 'random', label: 'Random' },
  { id: 'O', label: 'Computer (O)' }
];

const PVP_FIRST_TURN_OPTIONS = [
  { id: 'X', label: 'Player 1 (X)' },
  { id: 'random', label: 'Random' },
  { id: 'O', label: 'Player 2 (O)' }
];

export default function ControlsPanel({
  gameMode,
  gridSize = 3,
  onModeChange,
  aiDifficulty,
  onDifficultyChange,
  pvcFirstTurn = 'random',
  onPvcFirstTurnChange,
  pvpFirstTurn = 'random',
  onPvpFirstTurnChange,
  roundStarter = 'X',
  isRoundFresh = true,
  isGameActive = true,
  isSetupMode = false,
  onStartGame,
  onBackToModes
}) {
  const isGameInProgress = isGameActive && !isRoundFresh;
  return (
    <section className={`controls-panel ${isSetupMode ? 'setup-mode' : ''}`} aria-label="Game settings">
      {isSetupMode && (
        <div className="setup-nav-bar">
          {onBackToModes && (
            <button
              type="button"
              className="back-to-modes-btn"
              onClick={onBackToModes}
              title="Return to mode selection"
            >
              <svg className="btn-icon back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Change Mode</span>
            </button>
          )}

          <div className="setup-step-indicator">
            <span className="setup-step-tag">
              {gridSize}&times;{gridSize} &bull;{' '}
              {gameMode === 'pvc' && 'vs Computer'}
              {gameMode === 'pvp' && '2 Players'}
              {gameMode === 'online' && 'Play Online'}
            </span>
            <h2 className="setup-step-title">Configure Parameters</h2>
          </div>
        </div>
      )}

      {/* AI Difficulty (only in PvC) */}
      {gameMode === 'pvc' && (
        <div className="control-group" id="difficultyGroup">
          <label className="control-label" htmlFor="difficultySelect">AI Level</label>
          <div className="select-wrapper">
            <select
              id="difficultySelect"
              aria-label="AI Difficulty Level"
              value={aiDifficulty}
              onChange={(e) => onDifficultyChange(e.target.value)}
            >
              <option value="unbeatable">Unbeatable (Minimax)</option>
              <option value="medium">Challenging (Smart)</option>
              <option value="easy">Casual (Easy)</option>
            </select>
            <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
      )}

      {/* First Turn Selection (in vs Computer mode) */}
      {gameMode === 'pvc' && (
        <div className="control-group pvc-first-turn-group" id="pvcFirstTurnGroup">
          <div className="pvc-first-turn-label-col">
            <span className="control-label" id="pvcFirstTurnLabel">Play First</span>
            {isGameInProgress ? (
              <span className="first-turn-hint locked">Locked until game ends</span>
            ) : (
              <span className="first-turn-hint">
                {pvcFirstTurn === 'random'
                  ? roundStarter === 'O'
                    ? 'Random: Computer (O) starts'
                    : 'Random: You (X) start'
                  : pvcFirstTurn === 'O'
                    ? 'Computer (O) plays first'
                    : 'You (X) play first'}
              </span>
            )}
          </div>
          <FirstTurnSelector
            labelId="pvcFirstTurnLabel"
            value={pvcFirstTurn}
            options={PVC_FIRST_TURN_OPTIONS}
            onChange={onPvcFirstTurnChange}
            canReroll={isRoundFresh}
            disabled={isGameInProgress}
            idPrefix="pvcFirstTurn"
          />
        </div>
      )}

      {/* First Turn Selection (in 2-Player local mode) */}
      {gameMode === 'pvp' && (
        <div className="control-group pvp-first-turn-group" id="pvpFirstTurnGroup">
          <div className="pvp-first-turn-label-col">
            <span className="control-label" id="pvpFirstTurnLabel">Play First</span>
            {isGameInProgress ? (
              <span className="first-turn-hint locked">Locked until game ends</span>
            ) : (
              <span className="first-turn-hint">
                {pvpFirstTurn === 'random'
                  ? roundStarter === 'O'
                    ? 'Random: Player 2 (O) starts'
                    : 'Random: Player 1 (X) starts'
                  : pvpFirstTurn === 'O'
                    ? 'Player 2 (O) plays first'
                    : 'Player 1 (X) plays first'}
              </span>
            )}
          </div>
          <FirstTurnSelector
            labelId="pvpFirstTurnLabel"
            value={pvpFirstTurn}
            options={PVP_FIRST_TURN_OPTIONS}
            onChange={onPvpFirstTurnChange}
            canReroll={isRoundFresh}
            disabled={isGameInProgress}
            idPrefix="pvpFirstTurn"
          />
        </div>
      )}

      {/* Start Game Action (shown on setup screen for local modes) */}
      {isSetupMode && (gameMode === 'pvc' || gameMode === 'pvp') && (
        <div className="setup-action-group">
          <button
            type="button"
            id="startGameBtn"
            className="start-game-btn"
            onClick={onStartGame}
          >
            <div className="btn-glow-aura" aria-hidden="true"></div>
            <svg className="btn-icon play-btn-icon" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 3 20 12 6 21 6 3"></polygon>
            </svg>
            <span className="btn-main-text">
              {gameMode === 'pvc' ? 'Start Match vs Computer' : 'Start 2-Player Match'}
            </span>
            <span className="btn-arrow-badge" aria-hidden="true">&rarr;</span>
          </button>
        </div>
      )}
    </section>
  );
}
