import React from 'react';

/**
 * Reusable 3-way "Play First" radio pill selector shared by 2-Player and Online modes.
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
            className={`pill-btn ${isActive ? 'active' : ''}`}
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            aria-disabled={disabled}
            title={
              disabled
                ? 'Selection locked until the game ends'
                : opt.id === 'random' && isActive && canReroll
                ? 'Click again to re-roll who plays first'
                : `Set first turn to ${opt.label}`
            }
            onClick={() => {
              if (!disabled) {
                onChange?.(opt.id);
              }
            }}
          >
            {opt.id === 'random' && (
              <svg
                className="pill-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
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
  );
}
