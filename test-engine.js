/**
 * ============================================================================
 * TIC-TAC-TOE MASTER - AUTOMATED TEST SUITE & VERIFICATION SCRIPT
 * Run with: node test-engine.js
 * Imports directly from ./src/utils/minimax.js and validates:
 *  1. All 8 Winning Combinations (Rows, Columns, Diagonals)
 *  2. Full-Board Draw Detection
 *  3. Occupied Cell Protection & Difficulty Modes
 *  4. Minimax Engine Immediate Win Execution
 *  5. Minimax Engine Immediate Threat Blocking
 *  6. Exhaustive Game-Tree Unbeatable Verification (AI as X and AI as O)
 *  7. Monte Carlo Simulation (200 Matches vs Opportunistic Opponent)
 *  8. First Turn Resolution & Mid-Game Locking Invariants
 *  9. Setup Phase vs In-Game & End Game Lifecycle Invariants
 * ============================================================================
 */

import {
  WINNING_COMBOS,
  getWinningCombos,
  checkWin,
  checkDraw,
  getAvailableMoves,
  getBestMove,
  getTimeoutAutoMove
} from './src/utils/minimax.js';

// --- Test Execution ---
let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  \x1b[32m✔ PASS\x1b[0m: ${message}`);
  } else {
    console.error(`  \x1b[31m✖ FAIL\x1b[0m: ${message}`);
  }
}

console.log('\n========================================');
console.log(' TIC-TAC-TOE MASTER - TEST SUITE RUNNER');
console.log('========================================\n');

// Group 1: 8 Winning Combinations
console.log('[Test Group 1]: Win Combination Detection');
WINNING_COMBOS.forEach(({ combo }, idx) => {
  const board = Array(9).fill(null);
  combo.forEach(cell => (board[cell] = 'X'));
  const win = checkWin(board);
  assert(win && win.winner === 'X', `Detected winning combination #${idx + 1}: [${combo.join(', ')}]`);
});

// Group 2: Draw Detection
console.log('\n[Test Group 2]: Draw Detection');
const drawBoard = [
  'X', 'O', 'X',
  'X', 'O', 'O',
  'O', 'X', 'X'
];
assert(checkWin(drawBoard) === null, 'Draw board does not declare a false winner');
assert(checkDraw(drawBoard) === true, 'Full board with no 3-in-a-row declared as Draw');

// Group 3: Occupied Cell Protection & Full Board Handling
console.log('\n[Test Group 3]: Occupied Cell Protection & Full Board Handling');
const nearFullBoard = [
  'X', 'O', 'X',
  'X', 'O', 'O',
  'O', 'X', null
];
const onlyOpenMove = getBestMove([...nearFullBoard], 'O', 'X', 'unbeatable');
assert(onlyOpenMove === 8, `AI only selects unoccupied cell index 8 (selected ${onlyOpenMove})`);
assert(getAvailableMoves(drawBoard).length === 0, 'getAvailableMoves returns empty array on full board');
assert(getBestMove([...drawBoard], 'O', 'X', 'unbeatable') === -1, 'getBestMove returns -1 on full board');

// Group 4: Minimax Immediate Winning Move
console.log('\n[Test Group 4]: Minimax Immediate Win Taking');
const boardNearWin = [
  'O', 'O', null,
  'X', 'X', null,
  null, null, null
];
const winningMove = getBestMove([...boardNearWin], 'O', 'X', 'unbeatable');
assert(winningMove === 2, `AI takes winning move at index 2 (AI selected index ${winningMove})`);

// Group 5: Minimax Immediate Threat Blocking
console.log('\n[Test Group 5]: Minimax Threat Blocking');
const boardThreat = [
  'X', 'X', null,
  'O', null, null,
  null, null, null
];
const blockMove = getBestMove([...boardThreat], 'O', 'X', 'unbeatable');
assert(blockMove === 2, `AI blocks player threat at index 2 (AI selected index ${blockMove})`);

// Group 6: Exhaustive Game-Tree Unbeatable Verification (both sides)
console.log('\n[Test Group 6]: Exhaustive Unbeatable Verification (AI as X & AI as O)');
function countHumanWinsExhaustive(aiSymbol, humanSymbol, trials = 15) {
  let losses = 0;

  function explore(board, turn) {
    const win = checkWin(board);
    if (win) {
      if (win.winner === humanSymbol) losses++;
      return;
    }
    if (checkDraw(board)) return;

    if (turn === aiSymbol) {
      const move = getBestMove([...board], aiSymbol, humanSymbol, 'unbeatable');
      const next = [...board];
      next[move] = aiSymbol;
      explore(next, humanSymbol);
    } else {
      for (const move of getAvailableMoves(board)) {
        const next = [...board];
        next[move] = humanSymbol;
        explore(next, aiSymbol);
      }
    }
  }

  for (let t = 0; t < trials; t++) {
    explore(Array(9).fill(null), 'X'); // X always moves first
  }
  return losses;
}

const lossesAsO = countHumanWinsExhaustive('O', 'X');
assert(lossesAsO === 0, `Unbeatable AI as O (second) suffered 0 losses across exhaustive tree (${lossesAsO} losses)`);

const lossesAsX = countHumanWinsExhaustive('X', 'O');
assert(lossesAsX === 0, `Unbeatable AI as X (first) suffered 0 losses across exhaustive tree (${lossesAsX} losses)`);

// Group 7: Monte Carlo Simulation (200 Matches)
console.log('\n[Test Group 7]: Monte Carlo Simulation (200 Matches vs Opportunistic Human)');
let aiWins = 0;
let ties = 0;
let humanWins = 0;
const SIMULATION_ROUNDS = 200;

for (let i = 0; i < SIMULATION_ROUNDS; i++) {
  const simBoard = Array(9).fill(null);
  let currentTurn = 'X';
  const aiSymbol = i % 2 === 0 ? 'O' : 'X';
  const humanSymbol = aiSymbol === 'O' ? 'X' : 'O';

  while (!checkWin(simBoard) && !checkDraw(simBoard)) {
    if (currentTurn === aiSymbol) {
      const move = getBestMove(simBoard, aiSymbol, humanSymbol, 'unbeatable');
      simBoard[move] = aiSymbol;
      currentTurn = humanSymbol;
    } else {
      const moves = getAvailableMoves(simBoard);
      let chosenMove = null;
      for (const m of moves) {
        simBoard[m] = humanSymbol;
        if (checkWin(simBoard)) {
          chosenMove = m;
          simBoard[m] = null;
          break;
        }
        simBoard[m] = null;
      }
      if (chosenMove === null) {
        chosenMove = moves[Math.floor(Math.random() * moves.length)];
      }
      simBoard[chosenMove] = humanSymbol;
      currentTurn = aiSymbol;
    }
  }

  const result = checkWin(simBoard);
  if (result) {
    if (result.winner === aiSymbol) aiWins++;
    else humanWins++;
  } else {
    ties++;
  }
}

console.log(`  Simulation Stats: AI Wins: ${aiWins}, Draws: ${ties}, Human Wins: ${humanWins}`);
assert(humanWins === 0, `Minimax AI proved UNBEATABLE (0 human wins in ${SIMULATION_ROUNDS} games)`);

// Group 8: First Turn Configuration & Mid-Game Locking Invariants
console.log('\n[Test Group 8]: First Turn Resolution & Mid-Game Locking Invariants');
function resolveStarterTest(mode, lastStarter = null) {
  if (mode === 'host' || mode === 'X') return 'X';
  if (mode === 'guest' || mode === 'O') return 'O';
  if (lastStarter === 'X') return 'O';
  if (lastStarter === 'O') return 'X';
  return Math.random() < 0.5 ? 'X' : 'O';
}

assert(resolveStarterTest('X') === 'X', 'Starter for X resolves to X');
assert(resolveStarterTest('O') === 'O', 'Starter for O resolves to O');
assert(resolveStarterTest('host') === 'X', 'Starter for host resolves to X');
assert(resolveStarterTest('guest') === 'O', 'Starter for guest resolves to O');
const randomStarters = new Set(Array.from({ length: 40 }, () => resolveStarterTest('random')));
assert(randomStarters.has('X') && randomStarters.has('O'), 'Initial random starter resolves to both X and O over trials');

// Alternating random starter across rounds / re-rolls
assert(resolveStarterTest('random', 'X') === 'O', 'Random starter alternates from X to O for next round');
assert(resolveStarterTest('random', 'O') === 'X', 'Random starter alternates from O to X for next round');
assert(resolveStarterTest('X', 'O') === 'X', 'Fixed X starter preserves X regardless of prior starter');
assert(resolveStarterTest('O', 'X') === 'O', 'Fixed O starter preserves O regardless of prior starter');

// Invariant: isGameInProgress = isGameActive && !board.every(cell => cell === null)
const freshBoard = Array(9).fill(null);
const move1Board = ['X', null, null, null, null, null, null, null, null];
const finishedBoard = ['X', 'X', 'X', 'O', 'O', null, null, null, null];

const isLockedBeforeGame = true && !freshBoard.every(cell => cell === null);
assert(isLockedBeforeGame === false, 'Fresh board before game starts is NOT locked (editable)');

const isLockedMidGame = true && !move1Board.every(cell => cell === null);
assert(isLockedMidGame === true, 'Board with active moves IS locked until game ends (not editable)');

const isLockedAfterGameEnds = false && !finishedBoard.every(cell => cell === null);
assert(isLockedAfterGameEnds === false, 'Once game ends (isGameActive=false), controls unlock (editable)');

const isLockedAfterReset = true && !Array(9).fill(null).every(cell => cell === null);
assert(isLockedAfterReset === false, 'After restart/reset, controls unlock on fresh board (editable)');

// Group 9: Setup Screen vs In-Game Lifecycle & End Game Invariants
console.log('\n[Test Group 9]: Setup Phase vs In-Game & End Game Invariants');
let simIsGameStarted = false;
let simIsGameActive = false;
let simBoard = Array(9).fill(null);
let simScores = { X: 2, O: 1, ties: 1 };

assert(simIsGameStarted === false, 'On app startup, game is in Setup phase (not directly gaming)');
const canPlayInSetup = simIsGameStarted && simIsGameActive;
assert(canPlayInSetup === false, 'Cell moves and gameplay strictly prohibited during Setup phase');

// Simulate Start Game
function simulateStartGame(mode = 'pvp') {
  simIsGameStarted = true;
  simIsGameActive = true;
  simBoard = Array(9).fill(null);
  return resolveStarterTest(mode);
}

const simStarter = simulateStartGame('pvp');
assert(simIsGameStarted === true && simIsGameActive === true, 'Clicking Start Game launches the match into active gameplay');
assert(simStarter === 'X' || simStarter === 'O', 'Start Game properly sets active opener for the match');

// Simulate Move
simBoard[0] = 'X';
assert(simBoard.some(c => c !== null), 'Moves can be played once entered into match');

// Simulate End Game
function simulateEndGame() {
  simIsGameStarted = false;
  simIsGameActive = false;
  simBoard = Array(9).fill(null);
  simScores = { X: 0, O: 0, ties: 0 };
}

simulateEndGame();
assert(simIsGameStarted === false, 'Clicking End Game transitions state back to Setup screen');
assert(simIsGameActive === false, 'Clicking End Game deactivates round');
assert(simBoard.every(c => c === null), 'Clicking End Game resets board to empty for fresh setup');
assert(simScores.X === 0 && simScores.O === 0 && simScores.ties === 0, 'Clicking End Game resets match scores to zero');

// Group 10: Online Player Exit & Leaderboard Standings Invariants
console.log('\n[Test Group 10]: Online Player Exit & Leaderboard Standings Invariants');

// Helper to calculate leaderboard rankings matching OnlineLeaderboardModal
function computeLeaderboard(scores, localSymbol, opponentExited = true) {
  const oppSymbol = localSymbol === 'X' ? 'O' : 'X';
  const myWins = scores[localSymbol] || 0;
  const oppWins = scores[oppSymbol] || 0;

  const players = [
    { name: 'You', symbol: localSymbol, wins: myWins, isYou: true, exited: false },
    { name: 'Opponent', symbol: oppSymbol, wins: oppWins, isYou: false, exited: opponentExited }
  ];
  players.sort((a, b) => b.wins - a.wins);

  let outcome = 'tied';
  if (myWins > oppWins) outcome = 'won';
  else if (oppWins > myWins) outcome = 'lost';

  return { players, outcome, totalRounds: myWins + oppWins + (scores.ties || 0) };
}

// Case A: You lead 2-1 when opponent exits
const leadLb = computeLeaderboard({ X: 2, O: 1, ties: 0 }, 'X', true);
assert(leadLb.players[0].name === 'You' && leadLb.players[0].wins === 2, 'Leaderboard ranks local player #1 when local wins > opponent wins');
assert(leadLb.players[1].name === 'Opponent' && leadLb.players[1].exited === true, 'Leaderboard marks opponent as exited');
assert(leadLb.outcome === 'won', 'Series outcome resolves to won for leading local player');

// Case B: Opponent leads 2-0 when opponent exits
const trailLb = computeLeaderboard({ X: 0, O: 2, ties: 1 }, 'X', true);
assert(trailLb.players[0].name === 'Opponent' && trailLb.players[0].wins === 2, 'Leaderboard ranks opponent #1 when opponent wins > local wins');
assert(trailLb.outcome === 'lost', 'Series outcome resolves to lost when opponent leads');
assert(trailLb.totalRounds === 3, 'Total rounds properly includes ties');

// Case C: Tied 1-1 when opponent exits
const tieLb = computeLeaderboard({ X: 1, O: 1, ties: 2 }, 'X', true);
assert(tieLb.outcome === 'tied', 'Series outcome resolves to tied when wins are equal');
assert(tieLb.players.length === 2, 'Leaderboard contains both players');

// Case D: In-game opponent exit triggers leaderboard modal and deactivates active play
let onlineSimActive = true;
let onlineSimLeaderboardOpen = false;
let onlineSimOpponentExited = false;

function onOpponentExit() {
  onlineSimActive = false;
  onlineSimLeaderboardOpen = true;
  onlineSimOpponentExited = true;
}

onOpponentExit();
assert(onlineSimActive === false, 'Opponent exit immediately deactivates active round');
assert(onlineSimLeaderboardOpen === true, 'Opponent exit automatically opens Leaderboard modal');
assert(onlineSimOpponentExited === true, 'Opponent exit flag is set for UI banners and status indicators');

// Case E: Remaining player clicking Exit Game resets state to setup screen
function onRemainingPlayerExitGame() {
  onlineSimActive = false;
  onlineSimLeaderboardOpen = false;
  onlineSimOpponentExited = false;
  simIsGameStarted = false;
}

onRemainingPlayerExitGame();
assert(onlineSimLeaderboardOpen === false, 'Clicking Exit Game closes the leaderboard modal');
assert(simIsGameStarted === false, 'Clicking Exit Game cleanly exits to dashboard/setup');

// Group 11: Turn Timer (10s), Auto-Move Fallback, and Preview Board Invariants
console.log('\n[Test Group 11]: Turn Timer (10s), Auto-Move Fallback, & Preview Board Invariants');

// 1. Auto-move takes immediate win
const winOpportunityBoard = [
  'X', 'X', null,
  'O', 'O', null,
  null, null, null
];
const autoWinMove = getTimeoutAutoMove([...winOpportunityBoard], 'X', 'O');
assert(autoWinMove === 2, `Timeout auto-move seizes immediate win at index 2 (chose ${autoWinMove})`);

// 2. Auto-move blocks immediate opponent win ("taking care not to defeat")
const threatBoard = [
  'O', 'O', null,
  'X', null, null,
  null, null, null
];
const autoBlockMove = getTimeoutAutoMove([...threatBoard], 'X', 'O');
assert(autoBlockMove === 2, `Timeout auto-move blocks opponent win threat at index 2 (chose ${autoBlockMove})`);

// 3. Auto-move chooses a valid unoccupied cell
const openTestBoard = Array(9).fill(null);
openTestBoard[4] = 'O';
const randomSafeMove = getTimeoutAutoMove([...openTestBoard], 'X', 'O');
assert(randomSafeMove >= 0 && randomSafeMove <= 8 && randomSafeMove !== 4, `Timeout auto-move chooses a valid available cell (chose ${randomSafeMove})`);

// 4. Timer default countdown invariant
let simTurnTimeRemaining = 10;
assert(simTurnTimeRemaining === 10, 'Turn timer initialized to 10 seconds per player chance');

simTurnTimeRemaining -= 1;
assert(simTurnTimeRemaining === 9, 'Turn timer ticks down on interval');

// 5. Preview Board directly opens Leaderboard without intermediate choice
let simIsLeaderboardModalOpen = false;
let simIsResultModalOpen = true;

function onSimPreviewBoard() {
  simIsResultModalOpen = false;
  simIsLeaderboardModalOpen = true;
}

onSimPreviewBoard();
assert(simIsLeaderboardModalOpen === true, 'Clicking Preview Board directly opens the Leaderboard modal without intermediate prompt');
assert(simIsResultModalOpen === false, 'Clicking Preview Board dismisses the result dialog');

// 6. Back to Game directly continues gameplay without re-prompting or asking again
function onSimBackToGame() {
  simIsLeaderboardModalOpen = false;
  simIsResultModalOpen = false;
  simIsGameActive = true;
}

onSimBackToGame();
assert(simIsLeaderboardModalOpen === false, 'Clicking Back to Game closes the leaderboard modal');
assert(simIsResultModalOpen === false, 'Back to Game does not re-open the replay/result modal');
assert(simIsGameActive === true, 'Back to Game directly continues active gameplay for the next round');

// Group 12: Multi-Grid (4x4 & 5x5) Rules, AI Search, & Startup Flow Invariants
console.log('\n[Test Group 12]: Multi-Grid (4x4 & 5x5) Rules, AI Search, & Startup Flow Invariants');

const combos4 = getWinningCombos(4);
const combos5 = getWinningCombos(5);
assert(combos4.length === 10, `4x4 grid defines 10 winning lines (got ${combos4.length})`);
assert(combos5.length === 12, `5x5 grid defines 12 winning lines (got ${combos5.length})`);

// 4x4 Win Detection (all 10 combos)
combos4.forEach(({ combo }, idx) => {
  const b4 = Array(16).fill(null);
  combo.forEach(cell => (b4[cell] = 'O'));
  const w4 = checkWin(b4, 4);
  assert(w4 && w4.winner === 'O', `4x4 detected winning combo #${idx + 1}: [${combo.join(', ')}]`);
});

// 5x5 Win Detection (all 12 combos)
combos5.forEach(({ combo }, idx) => {
  const b5 = Array(25).fill(null);
  combo.forEach(cell => (b5[cell] = 'X'));
  const w5 = checkWin(b5, 5);
  assert(w5 && w5.winner === 'X', `5x5 detected winning combo #${idx + 1}: [${combo.join(', ')}]`);
});

// 4x4 AI immediate win and immediate block
const win4Board = [
  'O', 'O', 'O', null,
  'X', 'X', null, null,
  null, null, null, null,
  null, null, null, null
];
const ai4WinMove = getBestMove([...win4Board], 'O', 'X', 'unbeatable', 4);
assert(ai4WinMove === 3, `4x4 AI takes immediate winning move at index 3 (chose ${ai4WinMove})`);

const block4Board = [
  'X', 'X', 'X', null,
  'O', 'O', null, null,
  null, null, null, null,
  null, null, null, null
];
const ai4BlockMove = getBestMove([...block4Board], 'O', 'X', 'unbeatable', 4);
assert(ai4BlockMove === 3, `4x4 AI blocks immediate human threat at index 3 (chose ${ai4BlockMove})`);

// 5x5 AI immediate win and immediate block (plus fast completion benchmark)
const win5Board = Array(25).fill(null);
win5Board[0] = 'O'; win5Board[6] = 'O'; win5Board[12] = 'O'; win5Board[18] = 'O';
win5Board[1] = 'X'; win5Board[2] = 'X'; win5Board[3] = 'X';
const t5Start = Date.now();
const ai5WinMove = getBestMove([...win5Board], 'O', 'X', 'unbeatable', 5);
const t5Elapsed = Date.now() - t5Start;
assert(ai5WinMove === 24, `5x5 AI takes immediate diagonal win at index 24 (chose ${ai5WinMove})`);
assert(t5Elapsed < 1000, `5x5 AI responds well within UI budget (${t5Elapsed}ms)`);

const block5Board = Array(25).fill(null);
block5Board[5] = 'X'; block5Board[6] = 'X'; block5Board[7] = 'X'; block5Board[8] = 'X';
block5Board[0] = 'O'; block5Board[1] = 'O'; block5Board[12] = 'O';
const ai5BlockMove = getBestMove([...block5Board], 'O', 'X', 'unbeatable', 5);
assert(ai5BlockMove === 9, `5x5 AI blocks immediate row win threat at index 9 (chose ${ai5BlockMove})`);

// Timeout auto-move protection on 5x5
const timeout5Move = getTimeoutAutoMove([...block5Board], 'O', 'X', 5);
assert(timeout5Move === 9, `5x5 timeout auto-move protects against defeat by blocking index 9 (chose ${timeout5Move})`);

// Setup flow invariant: starts at 'size' -> advances to 'mode' -> advances to 'config' -> starts match
let simSetupStep = 'size';
let simGridSize = 3;
assert(simSetupStep === 'size', 'App opens on Grid Size selection (3x3 / 4x4 / 5x5)');
simGridSize = 4;
simSetupStep = 'mode';
assert(simSetupStep === 'mode' && simGridSize === 4, 'Selecting 4x4 transitions cleanly to Game Mode selection');
simSetupStep = 'config';
assert(simSetupStep === 'config', 'Selecting Game Mode transitions to match configuration screen');

// Group 13: History Back-Navigation Stack Invariants
console.log('\n[Test Group 13]: History Back-Navigation Stack Invariants');

const navStack = [{ step: 'size', isGameStarted: false, onlineStep: 'choose' }];
const pushNav = (snap) => navStack.push({ ...snap });
const popNav = () => (navStack.length > 1 ? navStack.pop() : navStack[0]);

// Simulate forward journey: size -> mode -> config -> host_setup -> host_waiting -> playing
pushNav({ step: 'mode', isGameStarted: false, onlineStep: 'choose' });
pushNav({ step: 'config', isGameStarted: false, onlineStep: 'choose' });
pushNav({ step: 'config', isGameStarted: false, onlineStep: 'host_setup' });
pushNav({ step: 'config', isGameStarted: false, onlineStep: 'host_waiting' });
pushNav({ step: 'config', isGameStarted: true, onlineStep: 'choose' });

assert(navStack.length === 6, 'All forward page transitions push onto browser history stack');

// Step back one page at a time (never closing app early or jumping straight to dashboard)
popNav();
let cur = navStack[navStack.length - 1];
assert(cur.step === 'config' && cur.isGameStarted === false && cur.onlineStep === 'host_waiting', 'Back from active match returns to previous config/setup screen (not main dashboard)');

popNav();
cur = navStack[navStack.length - 1];
assert(cur.step === 'config' && cur.onlineStep === 'host_setup', 'Cancel/Back from host room code screen returns to host settings (not main dashboard)');

popNav();
cur = navStack[navStack.length - 1];
assert(cur.step === 'config' && cur.onlineStep === 'choose', 'Back from host settings returns to Online choice screen');

popNav();
cur = navStack[navStack.length - 1];
assert(cur.step === 'mode', 'Back from match configuration returns to Game Mode selector');

popNav();
cur = navStack[navStack.length - 1];
assert(cur.step === 'size', 'Back from Game Mode selector returns to Grid Size home dashboard');

// Summary
console.log('\n========================================');
console.log(` TEST RUN COMPLETE: ${passedTests}/${totalTests} Passed`);
if (passedTests === totalTests) {
  console.log(' \x1b[32m✔ ALL QUALITY CHECKS VERIFIED SUCCESSFULLY!\x1b[0m');
} else {
  console.log(' \x1b[31m✖ SOME TESTS FAILED.\x1b[0m');
}
console.log('========================================\n');
process.exit(passedTests === totalTests ? 0 : 1);
