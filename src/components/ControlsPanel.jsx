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
  onModeChange,
  aiDifficulty,
  onDifficultyChange,
  pvcFirstTurn = 'X',
  onPvcFirstTurnChange,
  pvpFirstTurn = 'X',
  onPvpFirstTurnChange,
  roundStarter = 'X',
  isRoundFresh = true,
  isGameActive = true,
  isSetupMode = false,
  onStartGame
}) {
  const isGameInProgress = isGameActive && !isRoundFresh;
  return (
    <section className={`controls-panel ${isSetupMode ? 'setup-mode' : ''}`} aria-label="Game settings">
      {isSetupMode && (
        <div className="setup-banner">
          <div className="setup-badge">PRE-MATCH SETUP</div>
          <h2 className="setup-title">Choose Mode &amp; Settings</h2>
          <p className="setup-subtitle">Configure your arena before launching the match</p>
        </div>
      )}

      {/* Game Mode */}
      <div className="control-group">
        <span className="control-label" id="gameModeLabel">Game Mode</span>
        <div className="pill-group" role="radiogroup" aria-labelledby="gameModeLabel">
          <button
            type="button"
            id="modePvcBtn"
            className={`pill-btn ${gameMode === 'pvc' ? 'active' : ''}`}
            role="radio"
            aria-checked={gameMode === 'pvc'}
            onClick={() => onModeChange('pvc')}
          >
            <svg className="pill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
              <line x1="8" y1="21" x2="16" y2="21"></line>
              <line x1="12" y1="17" x2="12" y2="21"></line>
            </svg>
            <span>vs Computer</span>
          </button>
          <button
            type="button"
            id="modePvpBtn"
            className={`pill-btn ${gameMode === 'pvp' ? 'active' : ''}`}
            role="radio"
            aria-checked={gameMode === 'pvp'}
            onClick={() => onModeChange('pvp')}
          >
            <svg className="pill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            <span>2 Players</span>
          </button>
          <button
            type="button"
            id="modeOnlineBtn"
            className={`pill-btn ${gameMode === 'online' ? 'active' : ''}`}
            role="radio"
            aria-checked={gameMode === 'online'}
            onClick={() => onModeChange('online')}
          >
            <svg className="pill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
            <span>Play Online</span>
          </button>
        </div>
      </div>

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
            <svg className="btn-icon" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span>{gameMode === 'pvc' ? 'Start Match vs Computer' : 'Start 2-Player Match'}</span>
          </button>
        </div>
      )}
    </section>
  );
}
