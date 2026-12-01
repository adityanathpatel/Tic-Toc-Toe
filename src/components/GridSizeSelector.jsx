import React from 'react';
import { sound } from '../utils/sound';
import Footer from './Footer';

/**
 * Generates an inline mini-grid matrix icon SVG showing NxN squares
 * so each board-size card has a clear, distinctive visual emblem.
 */
function MiniGridPreviewSvg({ size }) {
  const gap = size === 3 ? 2.2 : size === 4 ? 1.8 : 1.4;
  const totalSpan = 20;
  const cell = (totalSpan - gap * (size - 1)) / size;
  const offset = (24 - totalSpan) / 2;

  const rects = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isDiag = r === c || r + c === size - 1;
      rects.push(
        <rect
          key={`${r}-${c}`}
          x={(offset + c * (cell + gap)).toFixed(2)}
          y={(offset + r * (cell + gap)).toFixed(2)}
          width={cell.toFixed(2)}
          height={cell.toFixed(2)}
          rx={size === 5 ? 0.8 : 1.2}
          fill={isDiag ? 'currentColor' : 'none'}
          fillOpacity={isDiag ? '0.28' : '0'}
          stroke="currentColor"
          strokeWidth={size === 5 ? '1.3' : '1.6'}
        />
      );
    }
  }

  return (
    <svg
      className="mode-square-svg grid-preview-svg"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}

const GRID_OPTIONS = [
  {
    size: 3,
    id: 'selectSize3Btn',
    cardClass: 'size-3-card',
    iconBoxClass: 'size-3-icon-box',
    tag: 'Classic Sprint',
    title: '3 × 3 Board',
    badge: '3 in a Row',
    desc: 'Fast-paced classic duels on a 9-cell arena',
    actionLabel: 'Choose 3×3'
  },
  {
    size: 4,
    id: 'selectSize4Btn',
    cardClass: 'size-4-card',
    iconBoxClass: 'size-4-icon-box',
    tag: 'Tactical Expansion',
    title: '4 × 4 Board',
    badge: '4 in a Row',
    desc: 'Deeper strategy across 16 tactical squares',
    actionLabel: 'Choose 4×4'
  },
  {
    size: 5,
    id: 'selectSize5Btn',
    cardClass: 'size-5-card',
    iconBoxClass: 'size-5-icon-box',
    tag: 'Grandmaster Arena',
    title: '5 × 5 Board',
    badge: '5 in a Row',
    desc: 'Epic endurance battles across 25 squares',
    actionLabel: 'Choose 5×5'
  }
];

export default function GridSizeSelector({ selectedSize, onSelectSize, onOpenHelp }) {
  const handleCardClick = (size) => {
    try {
      sound.playClick();
    } catch {
      // Audio autoplay policy fallback
    }
    onSelectSize(size);
  };

  return (
    <div className="mode-selection-container grid-size-selection-container" aria-label="Grid Size Selection">
      <div className="setup-banner">
        <h2 className="setup-title">Select Arena Grid</h2>
        <p className="setup-subtitle">Choose your board dimensions before selecting a game mode</p>
      </div>

      <div className="mode-cards-grid grid-size-cards-grid" role="radiogroup" aria-label="Available Board Sizes">
        {GRID_OPTIONS.map((opt) => (
          <button
            key={opt.size}
            type="button"
            id={opt.id}
            className={`mode-square-card grid-size-square-card ${opt.cardClass} ${selectedSize === opt.size ? 'active' : ''}`}
            onClick={() => handleCardClick(opt.size)}
            role="radio"
            aria-checked={selectedSize === opt.size}
            title={`Play on a ${opt.size}×${opt.size} board (${opt.badge})`}
          >
            {/* Square bracket corner accents */}
            <span className="corner-bracket top-left" aria-hidden="true">[</span>
            <span className="corner-bracket top-right" aria-hidden="true">]</span>
            <div className="card-ambient-glow" aria-hidden="true"></div>
            <div className="size-card-shimmer" aria-hidden="true"></div>

            {/* Square Bracket Icon Frame with Dynamic NxN Preview */}
            <div className="card-bracket-frame">
              <span className="bracket-symbol" aria-hidden="true">[</span>
              <div className={`mode-icon-box ${opt.iconBoxClass}`}>
                <MiniGridPreviewSvg size={opt.size} />
              </div>
              <span className="bracket-symbol" aria-hidden="true">]</span>
            </div>

            <div className="mode-card-info">
              <span className="mode-card-tag">{opt.tag}</span>
              <h3 className="mode-card-title">{opt.title}</h3>
              <span className="grid-rule-pill">{opt.badge}</span>
              <p className="mode-card-desc">{opt.desc}</p>
            </div>

            <div className="card-action-bar">
              <span>{opt.actionLabel} &rarr;</span>
            </div>

            <span className="corner-bracket bottom-left" aria-hidden="true">[</span>
            <span className="corner-bracket bottom-right" aria-hidden="true">]</span>
          </button>
        ))}
      </div>

      {/* Footer on main landing dashboard */}
      <Footer onOpenHelp={onOpenHelp} />
    </div>
  );
}
