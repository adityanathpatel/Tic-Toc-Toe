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
  pvcFirstTurn = 'random',
  onPvcFirstTurnChange,
  pvpFirstTurn = 'random',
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
          <div className="setup-badge">
            <span className="badge-radar"></span>
            PRE-MATCH ARENA
          </div>
          <h2 className="setup-title">Choose Mode &amp; Settings</h2>
          <p className="setup-subtitle">Configure your battle parameters before launching</p>
        </div>
      )}

      {/* Game Mode */}
      <div className="control-group">
        <span className="control-label" id="gameModeLabel">Game Mode</span>
        <div className="pill-group mode-pill-group" role="radiogroup" aria-labelledby="gameModeLabel">
          <button
            type="button"
            id="modePvcBtn"
            className={`pill-btn mode-btn ${gameMode === 'pvc' ? 'active' : ''}`}
            role="radio"
            aria-checked={gameMode === 'pvc'}
            onClick={() => onModeChange('pvc')}
          >
            <svg className="pill-icon mode-icon robot-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="10" rx="2"></rect>
              <circle cx="12" cy="5" r="2"></circle>
              <path d="M12 7v4"></path>
              <line x1="8" y1="16" x2="8.01" y2="16"></line>
              <line x1="16" y1="16" x2="16.01" y2="16"></line>
            </svg>
            <span className="mode-btn-text">vs Computer</span>
          </button>
          <button
            type="button"
            id="modePvpBtn"
            className={`pill-btn mode-btn ${gameMode === 'pvp' ? 'active' : ''}`}
            role="radio"
            aria-checked={gameMode === 'pvp'}
            onClick={() => onModeChange('pvp')}
          >
            <svg className="pill-icon mode-icon gamepad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="6" width="20" height="12" rx="6"></rect>
              <line x1="6" y1="12" x2="10" y2="12"></line>
              <line x1="8" y1="10" x2="8" y2="14"></line>
              <circle cx="15.5" cy="13" r="1" fill="currentColor"></circle>
              <circle cx="18" cy="11" r="1" fill="currentColor"></circle>
            </svg>
            <span className="mode-btn-text">2 Players</span>
          </button>
          <button
            type="button"
            id="modeOnlineBtn"
            className={`pill-btn mode-btn ${gameMode === 'online' ? 'active' : ''}`}
            role="radio"
            aria-checked={gameMode === 'online'}
            onClick={() => onModeChange('online')}
          >
            <svg className="pill-icon mode-icon globe-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
            <span className="mode-btn-text">Play Online</span>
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
