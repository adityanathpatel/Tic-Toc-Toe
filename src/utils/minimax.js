/**
 * Tic-Tac-Toe Multi-Grid Decision Engine (3x3, 4x4, 5x5).
 * Provides dynamic winning-line generation, SVG strike coordinates,
 * immediate win/block detection, and Alpha-Beta Minimax (exact for 3x3,
 * heuristic depth-limited with move ordering for 4x4 and 5x5).
 */

export const SUPPORTED_GRID_SIZES = [3, 4, 5];

const COMBOS_CACHE = new Map();

/**
 * Generates all N-in-a-row winning triples/quads/quints paired with
 * SVG strike-line coordinates inside a 300x300 viewBox overlay.
 */
export function getWinningCombos(gridSize = 3) {
  const n = SUPPORTED_GRID_SIZES.includes(gridSize) ? gridSize : 3;
  if (COMBOS_CACHE.has(n)) {
    return COMBOS_CACHE.get(n);
  }

  const combos = [];
  const cellSize = 300 / n;
  const pad = Math.round(cellSize * 0.2);

  // Rows
  for (let r = 0; r < n; r++) {
    const combo = [];
    for (let c = 0; c < n; c++) combo.push(r * n + c);
    const y = Math.round(r * cellSize + cellSize / 2);
    combos.push({ combo, line: { x1: pad, y1: y, x2: 300 - pad, y2: y } });
  }

  // Columns
  for (let c = 0; c < n; c++) {
    const combo = [];
    for (let r = 0; r < n; r++) combo.push(r * n + c);
    const x = Math.round(c * cellSize + cellSize / 2);
    combos.push({ combo, line: { x1: x, y1: pad, x2: x, y2: 300 - pad } });
  }

  // Main diagonal (\)
  const mainDiag = [];
  for (let i = 0; i < n; i++) mainDiag.push(i * n + i);
  combos.push({ combo: mainDiag, line: { x1: pad, y1: pad, x2: 300 - pad, y2: 300 - pad } });

  // Anti-diagonal (/)
  const antiDiag = [];
  for (let i = 0; i < n; i++) antiDiag.push(i * n + (n - 1 - i));
  combos.push({ combo: antiDiag, line: { x1: 300 - pad, y1: pad, x2: pad, y2: 300 - pad } });

  COMBOS_CACHE.set(n, combos);
  return combos;
}

/**
 * Legacy export for standard 3x3 winning combinations.
 */
export const WINNING_COMBOS = getWinningCombos(3);

/**
 * Infers board dimension N from board length (9 -> 3, 16 -> 4, 25 -> 5).
 */
export function inferGridSize(board) {
  if (!Array.isArray(board)) return 3;
  const side = Math.round(Math.sqrt(board.length));
  return SUPPORTED_GRID_SIZES.includes(side) ? side : 3;
}

/**
 * Returns the winning player symbol, cell indices, and SVG line coordinates,
 * or null if no player has N-in-a-row.
 */
export function checkWin(board, gridSize = inferGridSize(board)) {
  const combos = getWinningCombos(gridSize);
  for (let item of combos) {
    const first = board[item.combo[0]];
    if (!first) continue;
    let allMatch = true;
    for (let k = 1; k < item.combo.length; k++) {
      if (board[item.combo[k]] !== first) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      return { winner: first, combo: item.combo, line: item.line };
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
 * Collects indices of all unoccupied cells.
 */
export function getAvailableMoves(board) {
  const moves = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

/**
 * Scans open cells for a single-move win for `symbol`, returning its index or null.
 * Temporarily mutates and restores `board` in-place to avoid per-check allocations.
 */
export function findImmediateMove(board, symbol, gridSize = inferGridSize(board)) {
  const moves = getAvailableMoves(board);
  for (let m of moves) {
    board[m] = symbol;
    const win = checkWin(board, gridSize);
    board[m] = null;
    if (win) return m;
  }
  return null;
}

/**
 * Heuristic board evaluation for depth-limited search on 4x4 and 5x5 grids.
 * Scores unblocked lines exponentially by mark count, prioritizing blocks against
 * near-complete opponent lines, plus a gentle positional centrality preference.
 */
function evaluateHeuristic(board, aiSymbol, humanSymbol, gridSize, combos) {
  let score = 0;
  for (let { combo } of combos) {
    let aiCount = 0;
    let humanCount = 0;
    for (let idx of combo) {
      if (board[idx] === aiSymbol) aiCount++;
      else if (board[idx] === humanSymbol) humanCount++;
    }
    if (aiCount > 0 && humanCount === 0) {
      score += Math.pow(10, aiCount);
    } else if (humanCount > 0 && aiCount === 0) {
      score -= Math.pow(10, humanCount) * 1.25;
    }
  }

  // Slight preference for inner squares to guide clean openings
  const centerCoord = (gridSize - 1) / 2;
  for (let i = 0; i < board.length; i++) {
    if (!board[i]) continue;
    const r = Math.floor(i / gridSize);
    const c = i % gridSize;
    const dist = Math.abs(r - centerCoord) + Math.abs(c - centerCoord);
    const posValue = (gridSize - dist) * 0.5;
    score += board[i] === aiSymbol ? posValue : -posValue;
  }

  return score;
}

/**
 * Orders open moves from highest positional priority (center/corners/line hubs)
 * outward so Alpha-Beta pruning cuts off bad branches much earlier on 4x4 & 5x5.
 */
function orderMovesForSearch(moves, gridSize) {
  if (gridSize === 3 || moves.length <= 2) return moves;
  const center = (gridSize - 1) / 2;
  return [...moves].sort((a, b) => {
    const ar = Math.floor(a / gridSize);
    const ac = a % gridSize;
    const br = Math.floor(b / gridSize);
    const bc = b % gridSize;
    const da = Math.abs(ar - center) + Math.abs(ac - center);
    const db = Math.abs(br - center) + Math.abs(bc - center);
    return da - db;
  });
}

/**
 * Depth-weighted Minimax search with Alpha-Beta pruning.
 * Full-depth exact search on 3x3; depth-bounded heuristic search on 4x4 and 5x5.
 */
function minimax(
  board,
  depth,
  isMaximizing,
  aiSymbol,
  humanSymbol,
  gridSize,
  combos,
  maxDepth,
  alpha = -Infinity,
  beta = Infinity
) {
  const winCheck = checkWin(board, gridSize);
  if (winCheck) {
    const winBase = Math.pow(10, gridSize + 1);
    if (winCheck.winner === aiSymbol) return winBase - depth * 100;
    if (winCheck.winner === humanSymbol) return depth * 100 - winBase;
  }

  if (checkDraw(board)) return 0;

  if (depth >= maxDepth) {
    return evaluateHeuristic(board, aiSymbol, humanSymbol, gridSize, combos);
  }

  const moves = orderMovesForSearch(getAvailableMoves(board), gridSize);

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (let move of moves) {
      board[move] = aiSymbol;
      const evaluation = minimax(
        board,
        depth + 1,
        false,
        aiSymbol,
        humanSymbol,
        gridSize,
        combos,
        maxDepth,
        alpha,
        beta
      );
      board[move] = null;
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (let move of moves) {
      board[move] = humanSymbol;
      const evaluation = minimax(
        board,
        depth + 1,
        true,
        aiSymbol,
        humanSymbol,
        gridSize,
        combos,
        maxDepth,
        alpha,
        beta
      );
      board[move] = null;
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

/**
 * Selects strategic strong openings for larger grids (center or corners).
 */
function getOpeningPositions(gridSize) {
  const last = gridSize - 1;
  const corners = [0, last, last * gridSize, gridSize * gridSize - 1];
  if (gridSize % 2 === 1) {
    const mid = Math.floor(gridSize / 2);
    const center = mid * gridSize + mid;
    return [center, ...corners];
  }
  // 4x4 inner center 2x2 squares + corners
  return [5, 6, 9, 10, ...corners];
}

/**
 * Selects the AI's next cell index across 3x3, 4x4, or 5x5 boards.
 * - 'easy': 70% random moves, 30% strategic fallback
 * - 'medium': takes immediate wins/blocks, otherwise 35% random exploration
 * - 'unbeatable': exact minimax (3x3) or deep heuristic alpha-beta search (4x4, 5x5)
 */
export function getBestMove(board, aiSymbol, humanSymbol, difficulty = 'unbeatable', gridSize = inferGridSize(board)) {
  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return -1;

  if (difficulty === 'easy') {
    if (Math.random() < 0.7) {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
  }

  if (difficulty === 'medium') {
    const immediateWin = findImmediateMove(board, aiSymbol, gridSize);
    if (immediateWin !== null) return immediateWin;

    const immediateBlock = findImmediateMove(board, humanSymbol, gridSize);
    if (immediateBlock !== null) return immediateBlock;

    if (Math.random() < 0.35) {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
  }

  // Always snatch instant victory or block instant defeat before full tree search
  const instantWin = findImmediateMove(board, aiSymbol, gridSize);
  if (instantWin !== null) return instantWin;

  const instantBlock = findImmediateMove(board, humanSymbol, gridSize);
  if (instantBlock !== null) return instantBlock;

  const totalCells = gridSize * gridSize;

  // Fast opening shortcuts avoid redundant tree expansion on empty/nearly-empty boards
  if (availableMoves.length === totalCells) {
    const openings = getOpeningPositions(gridSize);
    return openings[Math.floor(Math.random() * openings.length)];
  }

  if (gridSize === 3 && availableMoves.length === 8 && board[4] === null) {
    return 4;
  }

  const combos = getWinningCombos(gridSize);
  let maxDepth = Infinity;
  if (gridSize === 4) {
    maxDepth = availableMoves.length <= 9 ? 6 : 4;
  } else if (gridSize === 5) {
    maxDepth = availableMoves.length <= 12 ? 4 : 3;
  }

  let bestScore = -Infinity;
  let optimalMoves = [];
  const beta = Infinity;
  const orderedMoves = orderMovesForSearch(availableMoves, gridSize);

  for (let move of orderedMoves) {
    board[move] = aiSymbol;
    // Set root alpha strictly below bestScore so leaf ties are preserved accurately.
    const rootAlpha = bestScore === -Infinity ? -Infinity : bestScore - 1;
    const score = minimax(
      board,
      0,
      false,
      aiSymbol,
      humanSymbol,
      gridSize,
      combos,
      maxDepth,
      rootAlpha,
      beta
    );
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
export function getTimeoutAutoMove(board, currentSymbol, opponentSymbol, gridSize = inferGridSize(board)) {
  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return -1;

  // 1. Immediate Win
  const immediateWin = findImmediateMove(board, currentSymbol, gridSize);
  if (immediateWin !== null) return immediateWin;

  // 2. Urgent Defense: Block immediate opponent win
  const immediateBlock = findImmediateMove(board, opponentSymbol, gridSize);
  if (immediateBlock !== null) return immediateBlock;

  // 3. Filter for safe moves (avoid moves where opponent gets an immediate winning line)
  const safeMoves = [];
  for (let move of availableMoves) {
    board[move] = currentSymbol;
    const oppWin = findImmediateMove(board, opponentSymbol, gridSize);
    board[move] = null;
    if (oppWin === null) {
      safeMoves.push(move);
    }
  }

  const pool = safeMoves.length > 0 ? safeMoves : availableMoves;

  // 4. Random choice among safe candidate moves
  return pool[Math.floor(Math.random() * pool.length)];
}
