import React, { useState, useEffect } from 'react';

const FIRST_TURN_OPTIONS = [
  { id: 'host', label: 'Host (X)' },
  { id: 'random', label: 'Random' },
  { id: 'guest', label: 'Guest (O)' }
];

export default function OnlineRoomPanel({
  onlineState, // 'idle' | 'hosting' | 'joining' | 'connected'
  roomCode,
  role, // 'host' | 'guest'
  firstTurnMode = 'host', // 'host' | 'random' | 'guest'
  firstPlayerThisRound = 'X', // 'X' | 'O'
  isRoundFresh = true,
  onFirstTurnChange,
  onHostRoom,
  onJoinRoom,
  onLeaveRoom,
  onSendEmote,
  incomingEmote,
  errorMessage,
  onClearError
}) {
  const [inputCode, setInputCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState('host'); // 'host' | 'join'

  // Pre-fill inputCode if roomCode was provided via URL
  useEffect(() => {
    if (roomCode && onlineState === 'idle') {
      setInputCode(roomCode);
      setActiveTab('join');
    }
  }, [roomCode, onlineState]);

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
      const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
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

  const firstMoverIsLocal =
    (role === 'host' && firstPlayerThisRound === 'X') ||
    (role === 'guest' && firstPlayerThisRound === 'O');

  const renderFirstTurnSection = () => {
    let hintText = 'Applies next round';
    if (onlineState !== 'connected' || isRoundFresh) {
      hintText =
        firstTurnMode === 'random'
          ? 'Randomly picks X or O each round'
          : firstTurnMode === 'guest'
            ? 'Guest (O) opens the round'
            : 'Host (X) opens the round';
    }

    return (
      <div className="online-first-turn-section">
        <div className="first-turn-header">
          <span className="control-label" id="onlineFirstTurnLabel">Play First</span>
          <span className="first-turn-hint">{hintText}</span>
        </div>

        <div className="pill-group first-turn-pills" role="radiogroup" aria-labelledby="onlineFirstTurnLabel">
          {FIRST_TURN_OPTIONS.map((opt) => {
            const isActive = firstTurnMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                id={`firstTurn-${opt.id}`}
                className={`pill-btn ${isActive ? 'active' : ''}`}
                role="radio"
                aria-checked={isActive}
                title={
                  opt.id === 'random' && isActive && onlineState === 'connected' && isRoundFresh
                    ? 'Click again to re-roll who plays first'
                    : `Set first turn to ${opt.label}`
                }
                onClick={() => onFirstTurnChange?.(opt.id)}
              >
                {opt.id === 'random' && (
                  <svg className="pill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 3 21 3 21 8"></polyline>
                    <line x1="4" y1="20" x2="21" y2="3"></line>
                    <polyline points="21 16 21 21 16 21"></polyline>
                    <line x1="15" y1="15" x2="21" y2="21"></line>
                    <line x1="4" y1="4" x2="9" y2="9"></line>
                  </svg>
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="online-room-panel" aria-label="Online multiplayer room">
      {/* 1. Connected State */}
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
              className="leave-btn"
              onClick={onLeaveRoom}
              title="Leave room and return to menu"
            >
              Leave Room
            </button>
          </div>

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
        /* 2. Setup (Host / Join) State */
        <div className="online-setup-card">
          {/* Host / Join Tabs */}
          <div className="online-tab-group" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'host'}
              className={`online-tab ${activeTab === 'host' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('host');
                onClearError?.();
                if (onlineState !== 'hosting') {
                  onHostRoom();
                }
              }}
            >
              <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              <span>Host Game</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'join'}
              className={`online-tab ${activeTab === 'join' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('join');
                onClearError?.();
              }}
            >
              <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                <polyline points="10 17 15 12 10 7"></polyline>
                <line x1="15" y1="12" x2="3" y2="12"></line>
              </svg>
              <span>Join Game</span>
            </button>
          </div>

          {errorMessage && (
            <div className="online-error-banner" role="alert">
              <span>{errorMessage}</span>
              <button type="button" onClick={onClearError} className="error-close-btn">&times;</button>
            </div>
          )}

          {activeTab === 'host' ? (
            /* Host View */
            <div className="tab-panel host-panel">
              <p className="tab-subtitle">Share this 6-digit code with your friend to connect instantly:</p>
              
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
          ) : (
            /* Join View */
            <form className="tab-panel join-panel" onSubmit={handleJoinSubmit}>
              <p className="tab-subtitle">Enter the 6-digit code shared by the host:</p>
              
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
                  Paste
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
