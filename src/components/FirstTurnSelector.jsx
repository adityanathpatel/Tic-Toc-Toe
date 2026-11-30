import React from 'react';

/**
 * Reusable 3-way "Play First" radio pill selector with rich graphics and responsive touch targets.
 */
export default function FirstTurnSelector({
  labelId,
  value,
  options,
  onChange,
  canReroll = false,
  idPrefix = 'firstTurn',
  disabled = false
}) {
  return (
    <div
      className={`pill-group first-turn-pills ${disabled ? 'is-disabled' : ''}`}
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {options.map((opt) => {
        const isActive = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            id={`${idPrefix}-${opt.id}`}
            className={`pill-btn ${isActive ? 'active' : ''} turn-opt-${opt.id}`}
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            aria-disabled={disabled}
            title={
              disabled
                ? 'Selection locked until the game ends'
                : opt.id === 'random' && isActive && canReroll
                ? 'Click again to switch who plays first'
                : `Set first turn to ${opt.label}`
            }
            onClick={() => {
              if (!disabled) {
                onChange?.(opt.id);
              }
            }}
          >
            {opt.id === 'X' && (
              <span className="pill-turn-badge pill-x-badge" aria-hidden="true">✕</span>
            )}
            {opt.id === 'O' && (
              <span className="pill-turn-badge pill-o-badge" aria-hidden="true">○</span>
            )}
            {opt.id === 'host' && (
              <span className="pill-turn-badge pill-x-badge" aria-hidden="true">✕</span>
            )}
            {opt.id === 'guest' && (
              <span className="pill-turn-badge pill-o-badge" aria-hidden="true">○</span>
            )}
            {opt.id === 'random' && (
              <svg
                className="pill-icon dice-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="4" ry="4"></rect>
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"></circle>
                <circle cx="15.5" cy="8.5" r="1.5" fill="currentColor"></circle>
                <circle cx="12" cy="12" r="1.5" fill="currentColor"></circle>
                <circle cx="8.5" cy="15.5" r="1.5" fill="currentColor"></circle>
                <circle cx="15.5" cy="15.5" r="1.5" fill="currentColor"></circle>
              </svg>
            )}
            <span className="pill-text">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
