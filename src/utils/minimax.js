/**
 * Tic-Tac-Toe Minimax AI Engine with Alpha-Beta Pruning.
 * Provides board evaluation helpers, immediate win/block detection,
 * and optimal move selection across three difficulty tiers.
 */

/**
 * All 8 winning 3-in-a-row cell triples paired with SVG strike-line
 * coordinates inside the 300x300 board overlay viewBox.
 */
export const WINNING_COMBOS = [
  { combo: [0, 1, 2], line: { x1: 20, y1: 50, x2: 280, y2: 50 } },   // Row 0
  { combo: [3, 4, 5], line: { x1: 20, y1: 150, x2: 280, y2: 150 } }, // Row 1
  { combo: [6, 7, 8], line: { x1: 20, y1: 250, x2: 280, y2: 250 } }, // Row 2
  { combo: [0, 3, 6], line: { x1: 50, y1: 20, x2: 50, y2: 280 } },   // Col 0
  { combo: [1, 4, 7], line: { x1: 150, y1: 20, x2: 150, y2: 280 } }, // Col 1
  { combo: [2, 5, 8], line: { x1: 250, y1: 20, x2: 250, y2: 280 } }, // Col 2
  { combo: [0, 4, 8], line: { x1: 25, y1: 25, x2: 275, y2: 275 } },   // Diagonal \
  { combo: [2, 4, 6], line: { x1: 275, y1: 25, x2: 25, y2: 275 } }    // Diagonal /
];

/**
 * Returns the winning player symbol, cell indices, and SVG line coordinates,
 * or null if no player has 3-in-a-row.
 */
export function checkWin(board) {
  for (let item of WINNING_COMBOS) {
    const [a, b, c] = item.combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo: item.combo, line: item.line };
    }
  }
  return null;
}

/**
 * Returns true when every cell on the board is occupied.
 */
export function checkDraw(board) {
  return board.every(cell => cell !== null);
}

/**
 * Collects indices of all unoccupied cells (0..8).
 */
export function getAvailableMoves(board) {
  const moves = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

/**
 * Scans open cells for a single-move win for `symbol`, returning its index or null.
 * Temporarily mutates and restores `board` in-place to avoid per-check allocations.
 */
export function findImmediateMove(board, symbol) {
  const moves = getAvailableMoves(board);
  for (let m of moves) {
    board[m] = symbol;
    const win = checkWin(board);
    board[m] = null;
    if (win) return m;
  }
  return null;
}

/**
 * Depth-weighted Minimax search with Alpha-Beta pruning.
 * Scoring by `10 - depth` (AI win) and `depth - 10` (human win) encourages
 * the AI to take the fastest win and prolong unavoidable losses.
 */
function minimax(board, depth, isMaximizing, aiSymbol, humanSymbol, alpha = -Infinity, beta = Infinity) {
  const winCheck = checkWin(board);
  if (winCheck) {
    if (winCheck.winner === aiSymbol) return 10 - depth;
    if (winCheck.winner === humanSymbol) return depth - 10;
  }

  if (checkDraw(board)) return 0;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (let move of getAvailableMoves(board)) {
      board[move] = aiSymbol;
      const evaluation = minimax(board, depth + 1, false, aiSymbol, humanSymbol, alpha, beta);
      board[move] = null;
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break; // Prune branches the minimizer will never allow
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (let move of getAvailableMoves(board)) {
      board[move] = humanSymbol;
      const evaluation = minimax(board, depth + 1, true, aiSymbol, humanSymbol, alpha, beta);
      board[move] = null;
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break; // Prune branches the maximizer will never choose
    }
    return minEval;
  }
}

/**
 * Selects the AI's next cell index based on the requested difficulty:
 * - 'easy': 70% random moves, 30% minimax fallback
 * - 'medium': takes immediate wins/blocks, otherwise 35% random exploration
 * - 'unbeatable': optimal minimax with opening book shortcuts and random tie-breaking
 */
export function getBestMove(board, aiSymbol, humanSymbol, difficulty = 'unbeatable') {
  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return -1;

  if (difficulty === 'easy') {
    if (Math.random() < 0.7) {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
  }

  if (difficulty === 'medium') {
    const immediateWin = findImmediateMove(board, aiSymbol);
    if (immediateWin !== null) return immediateWin;

    const immediateBlock = findImmediateMove(board, humanSymbol);
    if (immediateBlock !== null) return immediateBlock;

    if (Math.random() < 0.35) {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
  }

  // Opening shortcuts avoid traversing the full 9! game tree on turn 1/2:
  // on an empty board, center and corners are all game-theoretically optimal.
  if (availableMoves.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  // Playing second against a corner/edge opening always requires taking center if free.
  if (availableMoves.length === 8 && board[4] === null) {
    return 4;
  }

  let bestScore = -Infinity;
  let optimalMoves = [];
  const beta = Infinity;

  for (let move of availableMoves) {
    board[move] = aiSymbol;
    // Set root alpha strictly below bestScore (all leaf scores are integers).
    // Passing alpha === bestScore causes a fail-low upper bound to equal bestScore,
    // which would misclassify losing moves as ties when collecting optimalMoves.
    const rootAlpha = bestScore === -Infinity ? -Infinity : bestScore - 1;
    const score = minimax(board, 0, false, aiSymbol, humanSymbol, rootAlpha, beta);
    board[move] = null;

    if (score > bestScore) {
      bestScore = score;
      optimalMoves = [move];
    } else if (score === bestScore) {
      optimalMoves.push(move);
    }
  }

  return optimalMoves[Math.floor(Math.random() * optimalMoves.length)];
}

/**
 * Selects an emergency move for a player when their 10-second turn timer expires:
 * 1. Takes an immediate win if available.
 * 2. Blocks any immediate opponent winning threat ("taking care not to defeat").
 * 3. Filters out blunders that immediately hand the opponent an open winning line.
 * 4. Chooses randomly among safe candidate moves so moves vary while preserving defense.
 */
export function getTimeoutAutoMove(board, currentSymbol, opponentSymbol) {
  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return -1;

  // 1. Immediate Win
  const immediateWin = findImmediateMove(board, currentSymbol);
  if (immediateWin !== null) return immediateWin;

  // 2. Urgent Defense: Block immediate opponent win
  const immediateBlock = findImmediateMove(board, opponentSymbol);
  if (immediateBlock !== null) return immediateBlock;

  // 3. Filter for safe moves (avoid moves where opponent gets an immediate winning line)
  const safeMoves = [];
  for (let move of availableMoves) {
    board[move] = currentSymbol;
    const oppWin = findImmediateMove(board, opponentSymbol);
    board[move] = null;
    if (oppWin === null) {
      safeMoves.push(move);
    }
  }

  const pool = safeMoves.length > 0 ? safeMoves : availableMoves;

  // 4. Random choice among safe candidate moves
  return pool[Math.floor(Math.random() * pool.length)];
}
