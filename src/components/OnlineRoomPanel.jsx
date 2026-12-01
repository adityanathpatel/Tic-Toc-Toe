import React, { useState, useEffect } from 'react';
import FirstTurnSelector from './FirstTurnSelector';

const FIRST_TURN_OPTIONS = [
  { id: 'host', label: 'Host (X)' },
  { id: 'random', label: 'Random' },
  { id: 'guest', label: 'Guest (O)' }
];

export default function OnlineRoomPanel({
  onlineState, // 'idle' | 'hosting' | 'joining' | 'connected'
  onlineStep: controlledOnlineStep,
  onOnlineStepChange,
  onOnlineStepBack,
  onCancelHosting,
  gridSize = 3,
  roomCode,
  role, // 'host' | 'guest'
  firstTurnMode = 'random', // 'host' | 'random' | 'guest'
  firstPlayerThisRound = 'X', // 'X' | 'O'
  isRoundFresh = true,
  isGameActive = true,
  onFirstTurnChange,
  onHostRoom,
  onJoinRoom,
  onLeaveRoom,
  onSendEmote,
  incomingEmote,
  errorMessage,
  onClearError,
  opponentExited = false,
  onOpenLeaderboard
}) {
  const [inputCode, setInputCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Wizard flow step: 'choose' | 'host_setup' | 'host_waiting' | 'join'
  const [localOnlineStep, setLocalOnlineStep] = useState(() => {
    if (roomCode && onlineState === 'idle') return 'join';
    if (onlineState === 'hosting' && roomCode) return 'host_waiting';
    return 'choose';
  });

  const onlineStep = controlledOnlineStep || localOnlineStep;
  const setOnlineStep = (nextStep) => {
    if (onOnlineStepChange) {
      onOnlineStepChange(nextStep);
    } else {
      setLocalOnlineStep(nextStep);
    }
  };

  // Sync inputCode if roomCode was provided via URL query param
  useEffect(() => {
    if (roomCode && onlineState === 'idle') {
      setInputCode(roomCode);
      if (!controlledOnlineStep) {
        setLocalOnlineStep('join');
      }
    }
  }, [roomCode, onlineState, controlledOnlineStep]);

  // Keep uncontrolled fallback in sync when hosting starts/stops
  useEffect(() => {
    if (controlledOnlineStep) return;
    if (onlineState === 'hosting' && roomCode) {
      setLocalOnlineStep('host_waiting');
    } else if (onlineState === 'idle' && localOnlineStep === 'host_waiting') {
      setLocalOnlineStep('choose');
    }
  }, [onlineState, roomCode, controlledOnlineStep, localOnlineStep]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}&size=${gridSize}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handlePasteCode = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const cleaned = text.trim().replace(/\D/g, '').slice(0, 6);
      if (cleaned) {
        setInputCode(cleaned);
        onClearError?.();
      }
    } catch {
      // Clipboard permissions denied
    }
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const clean = inputCode.trim().replace(/\D/g, '');
    if (clean.length === 6) {
      onJoinRoom(clean);
    }
  };

  const handleHostStartClick = () => {
    onClearError?.();
    onHostRoom();
    setOnlineStep('host_waiting');
  };

  const handleCancelHost = () => {
    onClearError?.();
    if (onCancelHosting) {
      onCancelHosting();
      return;
    }
    onLeaveRoom?.();
    setOnlineStep('host_setup');
  };

  const handleBackStep = () => {
    onClearError?.();
    if (onOnlineStepBack) {
      onOnlineStepBack('choose');
      return;
    }
    setOnlineStep('choose');
  };

  const firstMoverIsLocal =
    (role === 'host' && firstPlayerThisRound === 'X') ||
    (role === 'guest' && firstPlayerThisRound === 'O');

  const isGameInProgress = onlineState === 'connected' && isGameActive && !isRoundFresh;

  const renderFirstTurnSection = (isSetupPhase = false) => {
    let hintText = 'Applies next round';
    if (isGameInProgress) {
      hintText = 'Locked until game ends';
    } else if (onlineState !== 'connected' || isRoundFresh) {
      hintText =
        firstTurnMode === 'random'
          ? firstPlayerThisRound === 'O'
            ? 'Random: Guest (O) opens'
            : 'Random: Host (X) opens'
          : firstTurnMode === 'guest'
            ? 'Guest (O) plays first move'
            : 'You / Host (X) play first move';
    }

    return (
      <div className="online-first-turn-section">
        <div className="first-turn-header">
          <span className="control-label" id="onlineFirstTurnLabel">Play First</span>
          <span className={`first-turn-hint ${isGameInProgress ? 'locked' : ''}`}>{hintText}</span>
        </div>

        <FirstTurnSelector
          labelId="onlineFirstTurnLabel"
          value={firstTurnMode}
          options={FIRST_TURN_OPTIONS}
          onChange={onFirstTurnChange}
          canReroll={onlineState === 'connected' && isRoundFresh}
          disabled={isGameInProgress}
          idPrefix="firstTurn"
        />
      </div>
    );
  };

  return (
    <section className="online-room-panel" aria-label="Online multiplayer room">
      {/* 1. Connected Live Match State */}
      {onlineState === 'connected' ? (
        <div className="online-connected-card">
          <div className="connected-header">
            <div className="connected-status">
              <span className="online-live-dot" aria-hidden="true"></span>
              <span className="connected-title">Online Match Live</span>
              <span className="room-badge">Room #{roomCode}</span>
            </div>
            <button
              type="button"
              id="onlineEndGameBtn"
              className="leave-btn exit-btn"
              onClick={onLeaveRoom}
              title="End game and return to setup menu"
            >
              End Game
            </button>
          </div>

          {opponentExited && (
            <div className="opponent-left-banner" role="alert">
              <div className="left-banner-content">
                <span className="left-banner-pulse" aria-hidden="true"></span>
                <div className="left-banner-text">
                  <strong>Opponent Left:</strong> The opponent exited the game.
                </div>
              </div>
              <div className="left-banner-actions">
                {onOpenLeaderboard && (
                  <button
                    type="button"
                    id="bannerLeaderboardBtn"
                    className="banner-leaderboard-btn"
                    onClick={onOpenLeaderboard}
                  >
                    View Leaderboard
                  </button>
                )}
                <button
                  type="button"
                  id="bannerExitGameBtn"
                  className="banner-exit-btn"
                  onClick={onLeaveRoom}
                >
                  Exit Game
                </button>
              </div>
            </div>
          )}

          <div className="player-assignment-pill">
            {role === 'host' ? (
              <span>
                You are <strong className="sym-x">Player X</strong> (Host) &bull; Opponent is <strong className="sym-o">Player O</strong>
              </span>
            ) : (
              <span>
                You are <strong className="sym-o">Player O</strong> (Guest) &bull; Opponent is <strong className="sym-x">Player X</strong>
              </span>
            )}
            <span className="first-mover-note">
              {' '}&bull; First move:{' '}
              <strong className={firstPlayerThisRound === 'X' ? 'sym-x' : 'sym-o'}>
                {firstMoverIsLocal ? `You (${firstPlayerThisRound})` : `Opponent (${firstPlayerThisRound})`}
              </strong>
            </span>
          </div>

          {renderFirstTurnSection()}

          {/* Quick Reaction Emotes */}
          <div className="emote-bar" aria-label="Send reaction to opponent">
            <span className="emote-label">React:</span>
            {['🔥', '👏', '😎', '👋', '🎯', '😱'].map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="emote-btn"
                onClick={() => onSendEmote(emoji)}
                title={`Send ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>

          {incomingEmote && (
            <div className="incoming-emote-toast" key={incomingEmote.id}>
              <span>Opponent: </span>
              <span className="toast-emoji">{incomingEmote.emoji}</span>
            </div>
          )}
        </div>
      ) : (
        /* 2. Step-by-Step Online Setup Wizard (Choose -> Host Setup -> Code Display OR Join Code) */
        <div className="online-setup-card">
          {errorMessage && (
            <div className="online-error-banner" role="alert">
              <span>{errorMessage}</span>
              <button type="button" onClick={onClearError} className="error-close-btn">&times;</button>
            </div>
          )}

          {/* STEP 1: Ask Host Game or Join Game */}
          {onlineStep === 'choose' && (
            <div className="online-wizard-choose">
              <div className="wizard-step-header">
                <span className="wizard-step-tag">Step 1 of 2</span>
                <h3 className="wizard-step-title">Choose Online Mode</h3>
                <p className="wizard-step-sub">Would you like to host a new match or join a friend's room?</p>
              </div>

              <div className="online-choice-grid">
                <button
                  type="button"
                  id="chooseHostBtn"
                  className="online-choice-card host-choice-card"
                  onClick={() => {
                    onClearError?.();
                    setOnlineStep('host_setup');
                  }}
                >
                  <div className="choice-card-glow"></div>
                  <div className="choice-icon-box host-icon-box">
                    <svg className="choice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.55a11 11 0 0 1 14.08 0"></path>
                      <path d="M1.42 9a16 16 0 0 1 21.16 0"></path>
                      <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
                      <line x1="12" y1="20" x2="12.01" y2="20"></line>
                    </svg>
                  </div>
                  <div className="choice-text-col">
                    <span className="choice-title">Host Game</span>
                    <span className="choice-desc">Set rules, choose who plays first, and get an invite code</span>
                  </div>
                  <span className="choice-arrow" aria-hidden="true">&rarr;</span>
                </button>

                <button
                  type="button"
                  id="chooseJoinBtn"
                  className="online-choice-card join-choice-card"
                  onClick={() => {
                    onClearError?.();
                    setOnlineStep('join');
                  }}
                >
                  <div className="choice-card-glow"></div>
                  <div className="choice-icon-box join-icon-box">
                    <svg className="choice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </div>
                  <div className="choice-text-col">
                    <span className="choice-title">Join Game</span>
                    <span className="choice-desc">Have a 6-digit room code? Enter or paste it here</span>
                  </div>
                  <span className="choice-arrow" aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2A: Host Option -> Ask First for Play First (random, X, O) then Start Game */}
          {onlineStep === 'host_setup' && (
            <div className="online-wizard-host-setup">
              <div className="wizard-step-header-with-back">
                <button
                  type="button"
                  className="wizard-back-btn"
                  onClick={handleBackStep}
                  title="Back to mode choice"
                >
                  &larr; Back
                </button>
                <div className="header-titles">
                  <span className="wizard-step-tag">Step 2: Host Settings</span>
                  <h3 className="wizard-step-title">Configure Starting Player</h3>
                </div>
              </div>

              <div className="host-config-card">
                <p className="tab-subtitle">
                  Select who gets the opening move before generating your private match code:
                </p>

                {renderFirstTurnSection(true)}

                <div className="host-launch-action">
                  <button
                    type="button"
                    id="hostStartGameBtn"
                    className="start-game-btn host-start-btn"
                    onClick={handleHostStartClick}
                  >
                    <div className="btn-glow-aura" aria-hidden="true"></div>
                    <svg className="btn-icon play-btn-icon" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 3 20 12 6 21 6 3"></polygon>
                    </svg>
                    <span className="btn-main-text">Start Game &amp; Get Code</span>
                    <span className="btn-arrow-badge" aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2A (Subsequent): Code Shows to Join with Matches Code & Waiting Radar */}
          {(onlineStep === 'host_waiting' || (onlineState === 'hosting' && roomCode)) && (
            <div className="tab-panel host-panel wizard-code-display-panel">
              <div className="wizard-step-header-with-back">
                <button
                  type="button"
                  className="wizard-back-btn"
                  onClick={handleCancelHost}
                  title="Cancel and choose another mode"
                >
                  &larr; Cancel
                </button>
                <div className="header-titles">
                  <span className="wizard-step-tag room-live-tag">Room Active</span>
                  <h3 className="wizard-step-title">Share Room Code</h3>
                </div>
              </div>

              <p className="tab-subtitle">Share this 6-digit match code with your friend to connect:</p>

              <div className="code-display-box" aria-label={`Room Code ${roomCode}`}>
                {roomCode ? (
                  roomCode.split('').map((digit, i) => (
                    <span key={i} className="code-digit">{digit}</span>
                  ))
                ) : (
                  <span className="code-digit">...</span>
                )}
              </div>

              <div className="host-actions">
                <button
                  type="button"
                  className="code-action-btn primary-action"
                  onClick={handleCopyCode}
                  title="Copy 6-digit room code"
                >
                  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>{copiedCode ? 'Copied Code! ✓' : 'Copy Code'}</span>
                </button>

                <button
                  type="button"
                  className="code-action-btn secondary-action"
                  onClick={handleCopyLink}
                  title="Copy direct invitation link"
                >
                  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                  </svg>
                  <span>{copiedLink ? 'Link Copied! ✓' : 'Share Link'}</span>
                </button>
              </div>

              <div className="waiting-radar">
                <span className="radar-pulse" aria-hidden="true"></span>
                <span className="waiting-text">Waiting for opponent to paste code &amp; join...</span>
              </div>

              {renderFirstTurnSection()}
            </div>
          )}

          {/* STEP 2B: Join Option -> Code Input & Paste Option */}
          {onlineStep === 'join' && (
            <form className="tab-panel join-panel wizard-join-panel" onSubmit={handleJoinSubmit}>
              <div className="wizard-step-header-with-back">
                <button
                  type="button"
                  className="wizard-back-btn"
                  onClick={handleBackStep}
                  title="Back to mode choice"
                >
                  &larr; Back
                </button>
                <div className="header-titles">
                  <span className="wizard-step-tag">Step 2: Join Match</span>
                  <h3 className="wizard-step-title">Enter Room Code</h3>
                </div>
              </div>

              <p className="tab-subtitle">Enter or paste the 6-digit match code shared by the host:</p>

              <div className="join-input-wrapper">
                <input
                  type="text"
                  id="roomCodeInput"
                  className="room-code-input"
                  placeholder="e.g. 584920"
                  value={inputCode}
                  maxLength={6}
                  autoComplete="off"
                  onChange={(e) => {
                    const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setInputCode(clean);
                    onClearError?.();
                  }}
                />
                <button
                  type="button"
                  className="paste-btn"
                  onClick={handlePasteCode}
                  title="Paste from clipboard"
                >
                  Paste Code
                </button>
              </div>

              <button
                type="submit"
                id="connectRoomBtn"
                className="join-submit-btn"
                disabled={inputCode.length !== 6 || onlineState === 'joining'}
              >
                {onlineState === 'joining' ? (
                  <>
                    <span className="spinner" aria-hidden="true"></span>
                    <span>Connecting to Room #{inputCode}...</span>
                  </>
                ) : (
                  <>
                    <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                    <span>Connect &amp; Play</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
