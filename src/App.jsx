import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import ControlsPanel from './components/ControlsPanel';
import ScoreBoard from './components/ScoreBoard';
import StatusIndicator from './components/StatusIndicator';
import GameBoard from './components/GameBoard';
import ActionToolbar from './components/ActionToolbar';
import OnlineRoomPanel from './components/OnlineRoomPanel';
import ModeSelector from './components/ModeSelector';
import GridSizeSelector from './components/GridSizeSelector';
import ResultModal from './components/ResultModal';
import HelpModal from './components/HelpModal';
import OnlineLeaderboardModal from './components/OnlineLeaderboardModal';
import LiveBackground from './components/LiveBackground';
import { checkWin, checkDraw, getBestMove, getTimeoutAutoMove, SUPPORTED_GRID_SIZES } from './utils/minimax';
import { sound } from './utils/sound';
import { OnlineSession, generateRoomCode } from './utils/online';
import './App.css';

const STORAGE_KEY_SCORES = 'ttt_react_scores_v1';
const STORAGE_KEY_SCORES_BY_MODE = 'ttt_react_scores_by_mode_v1';
const STORAGE_KEY_SOUND = 'ttt_react_sound_v1';
const STORAGE_KEY_DIFFICULTY = 'ttt_react_difficulty_v1';
const STORAGE_KEY_MODE = 'ttt_react_mode_v1';
const STORAGE_KEY_GRID_SIZE = 'ttt_react_grid_size_v1';
const STORAGE_KEY_PVC_FIRST_TURN = 'ttt_react_pvc_first_turn_v1';
const STORAGE_KEY_PVP_FIRST_TURN = 'ttt_react_pvp_first_turn_v1';
const ONLINE_FIRST_TURN_MODES = ['host', 'random', 'guest'];
const PVP_FIRST_TURN_MODES = ['X', 'random', 'O'];
const PVC_FIRST_TURN_MODES = ['X', 'random', 'O'];
const AI_MIN_THINK_MS = 1000;

const createEmptyScores = () => ({ X: 0, O: 0, ties: 0 });
const getScoreBucketKey = (mode, size) => `${mode === 'pvp' ? 'pvp' : 'pvc'}_${size}`;

function isValidScoreBucket(obj) {
  return (
    Boolean(obj) &&
    typeof obj === 'object' &&
    typeof obj.X === 'number' &&
    typeof obj.O === 'number' &&
    typeof obj.ties === 'number'
  );
}

function resolveStarter(mode, lastStarter = null) {
  if (mode === 'host' || mode === 'X') return 'X';
  if (mode === 'guest' || mode === 'O') return 'O';
  // When 'random' is chosen:
  // If a previous starter exists, alternate to the opposite player to guarantee
  // fair balance between rounds and prevent consecutive duplicate streaks.
  if (lastStarter === 'X') return 'O';
  if (lastStarter === 'O') return 'X';
  return Math.random() < 0.5 ? 'X' : 'O';
}

export default function App() {
  // Game Configuration State
  const [gridSize, setGridSize] = useState(() => {
    const stored = Number(localStorage.getItem(STORAGE_KEY_GRID_SIZE));
    return SUPPORTED_GRID_SIZES.includes(stored) ? stored : 3;
  });
  const [gameMode, setGameMode] = useState(() => localStorage.getItem(STORAGE_KEY_MODE) || 'pvc');
  const [aiDifficulty, setAiDifficulty] = useState(() => localStorage.getItem(STORAGE_KEY_DIFFICULTY) || 'unbeatable');
  const [pvcFirstTurn, setPvcFirstTurn] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY_PVC_FIRST_TURN);
    return PVC_FIRST_TURN_MODES.includes(stored) ? stored : 'random';
  });
  const [pvpFirstTurn, setPvpFirstTurn] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY_PVP_FIRST_TURN);
    return PVP_FIRST_TURN_MODES.includes(stored) ? stored : 'random';
  });
  const humanSymbol = 'X';
  const aiSymbol = 'O';

  // Online Multiplayer State
  const [onlineState, setOnlineState] = useState('idle'); // 'idle' | 'hosting' | 'joining' | 'connected'
  const [roomCode, setRoomCode] = useState('');
  const [onlineRole, setOnlineRole] = useState(null); // 'host' | 'guest'
  const [onlineFirstTurn, setOnlineFirstTurn] = useState('random'); // 'host' | 'random' | 'guest'
  const [roundStarter, setRoundStarter] = useState(() => {
    const initialMode = localStorage.getItem(STORAGE_KEY_MODE) || 'pvc';
    if (initialMode === 'pvp') {
      const storedPvp = localStorage.getItem(STORAGE_KEY_PVP_FIRST_TURN);
      const mode = PVP_FIRST_TURN_MODES.includes(storedPvp) ? storedPvp : 'random';
      return resolveStarter(mode);
    }
    if (initialMode === 'pvc') {
      const storedPvc = localStorage.getItem(STORAGE_KEY_PVC_FIRST_TURN);
      const mode = PVC_FIRST_TURN_MODES.includes(storedPvc) ? storedPvc : 'random';
      return resolveStarter(mode);
    }
    return resolveStarter('random');
  });
  const [setupStep, setSetupStep] = useState('size'); // 'size' | 'mode' | 'config'
  const [onlineStep, setOnlineStep] = useState('choose'); // 'choose' | 'host_setup' | 'host_waiting' | 'join'
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [incomingEmote, setIncomingEmote] = useState(null);
  const [onlineErrorMessage, setOnlineErrorMessage] = useState('');
  const [onlineScores, setOnlineScores] = useState({ X: 0, O: 0, ties: 0 });
  const onlineSessionRef = useRef(null);

  // Game Board & Play State
  const [board, setBoard] = useState(() => Array(gridSize * gridSize).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState(() => roundStarter);
  const [isGameActive, setIsGameActive] = useState(true);
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState(null);
  const [isDraw, setIsDraw] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Per-mode + per-grid-size local scores (isolated per mode and board dimensions)
  const [scoresByMode, setScoresByMode] = useState(() => {
    const defaults = {};
    for (const s of SUPPORTED_GRID_SIZES) {
      defaults[`pvc_${s}`] = createEmptyScores();
      defaults[`pvp_${s}`] = createEmptyScores();
    }
    try {
      const storedByMode = localStorage.getItem(STORAGE_KEY_SCORES_BY_MODE);
      if (storedByMode) {
        const parsed = JSON.parse(storedByMode);
        for (const s of SUPPORTED_GRID_SIZES) {
          const pvcKey = `pvc_${s}`;
          const pvpKey = `pvp_${s}`;
          if (isValidScoreBucket(parsed?.[pvcKey])) defaults[pvcKey] = parsed[pvcKey];
          if (isValidScoreBucket(parsed?.[pvpKey])) defaults[pvpKey] = parsed[pvpKey];
        }
        // Migrate legacy unprefixed pvc/pvp buckets into 3x3
        if (!parsed?.pvc_3 && isValidScoreBucket(parsed?.pvc)) defaults.pvc_3 = parsed.pvc;
        if (!parsed?.pvp_3 && isValidScoreBucket(parsed?.pvp)) defaults.pvp_3 = parsed.pvp;
        return defaults;
      }

      // Migrate legacy single-bucket scores into PvC 3x3 so PvP starts cleanly separated.
      const legacyStored = localStorage.getItem(STORAGE_KEY_SCORES);
      if (legacyStored) {
        const legacyParsed = JSON.parse(legacyStored);
        if (isValidScoreBucket(legacyParsed)) {
          defaults.pvc_3 = legacyParsed;
          return defaults;
        }
      }
    } catch {
      // Fallback to zeroed scoreboards
    }
    return defaults;
  });

  // Sound State
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY_SOUND);
    const enabled = stored !== 'false';
    sound.enabled = enabled;
    return enabled;
  });

  // Modal Dialogs State
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isLeaderboardModalOpen, setIsLeaderboardModalOpen] = useState(false);
  const [onlineOpponentExited, setOnlineOpponentExited] = useState(false);
  const [isPreviewingBoard, setIsPreviewingBoard] = useState(false);

  // Turn Timer State: 10-second countdown per move
  const [turnTimeRemaining, setTurnTimeRemaining] = useState(10);
  const turnTimerIntervalRef = useRef(null);
  const turnTimeRemainingRef = useRef(10);

  // Derived Gameplay Values (declared after all useState hooks to avoid TDZ issues)
  // Online roles deterministically assign Host = X (first) and Guest = O (second).
  // Deriving activeHumanSymbol keeps the user's PvC symbol preference untouched.
  const activeHumanSymbol = gameMode === 'online'
    ? (onlineRole === 'guest' ? 'O' : 'X')
    : humanSymbol;
  // Isolate each mode & grid-size scoreboard (Online in memory; PvC and PvP persisted per grid size).
  const activeScoreKey = getScoreBucketKey(gameMode, gridSize);
  const activeScores =
    gameMode === 'online'
      ? onlineScores
      : (scoresByMode[activeScoreKey] || createEmptyScores());
  const isRoundFresh = isGameActive && board.every(cell => cell === null);

  // Mirror volatile state in refs so long-lived P2P callbacks and scheduled
  // timers always observe live values without re-binding OnlineSession listeners.
  const gridSizeRef = useRef(gridSize);
  gridSizeRef.current = gridSize;
  const setupStepRef = useRef(setupStep);
  setupStepRef.current = setupStep;
  const onlineStepRef = useRef(onlineStep);
  onlineStepRef.current = onlineStep;
  const historyDepthRef = useRef(0);
  const navEpochRef = useRef(1);
  const boardRef = useRef(board);
  boardRef.current = board;
  const isGameActiveRef = useRef(isGameActive);
  isGameActiveRef.current = isGameActive;
  const isGameStartedRef = useRef(isGameStarted);
  isGameStartedRef.current = isGameStarted;
  const currentPlayerRef = useRef(currentPlayer);
  currentPlayerRef.current = currentPlayer;
  const gameModeRef = useRef(gameMode);
  gameModeRef.current = gameMode;
  const activeHumanSymbolRef = useRef(activeHumanSymbol);
  activeHumanSymbolRef.current = activeHumanSymbol;
  const onlineFirstTurnRef = useRef(onlineFirstTurn);
  onlineFirstTurnRef.current = onlineFirstTurn;
  const pvpFirstTurnRef = useRef(pvpFirstTurn);
  pvpFirstTurnRef.current = pvpFirstTurn;
  const pvcFirstTurnRef = useRef(pvcFirstTurn);
  pvcFirstTurnRef.current = pvcFirstTurn;
  const lastStarterRef = useRef(null);
  const hasAppliedInitialRoundConfigRef = useRef(false);
  const resultTimerRef = useRef(null);
  const emoteTimerRef = useRef(null);
  const winnerRef = useRef(winner);
  winnerRef.current = winner;
  const isDrawRef = useRef(isDraw);
  isDrawRef.current = isDraw;

  const pushNavState = useCallback((snapshot) => {
    if (typeof window === 'undefined' || !window.history?.pushState) return;
    const nextDepth = historyDepthRef.current + 1;
    historyDepthRef.current = nextDepth;
    window.history.pushState(
      {
        tttNav: { helpOpen: false, ...snapshot },
        tttDepth: nextDepth,
        tttEpoch: navEpochRef.current
      },
      ''
    );
  }, []);

  const applyNavSnapshot = useCallback((nav) => {
    if (!nav || typeof nav !== 'object') return;

    const targetHelp = Boolean(nav.helpOpen);
    setIsHelpModalOpen(targetHelp);
    if (targetHelp) return;

    const targetStarted = Boolean(nav.isGameStarted);
    const targetStep = ['size', 'mode', 'config'].includes(nav.step) ? nav.step : 'size';
    let resolvedOnlineStep = ['choose', 'host_setup', 'host_waiting', 'join'].includes(nav.onlineStep)
      ? nav.onlineStep
      : 'choose';
    if (!targetStarted && isGameStartedRef.current && resolvedOnlineStep === 'host_waiting') {
      resolvedOnlineStep = 'host_setup';
    }
    const targetSize = SUPPORTED_GRID_SIZES.includes(nav.gridSize) ? nav.gridSize : gridSizeRef.current;
    const targetMode = nav.gameMode || gameModeRef.current;

    // Cleanly tear down active gameplay/timers when navigating back out of a match
    if (!targetStarted && isGameStartedRef.current) {
      if (onlineSessionRef.current) {
        try {
          onlineSessionRef.current.send({ type: 'PLAYER_EXIT' });
        } catch {}
        onlineSessionRef.current.destroy('player_exit');
        onlineSessionRef.current = null;
      }
      setOnlineState('idle');
      setRoomCode('');
      setOnlineRole(null);
      setOnlineErrorMessage('');
      setIsGameStarted(false);
      isGameStartedRef.current = false;
      setIsGameActive(false);
      isGameActiveRef.current = false;
      setIsAiThinking(false);
      if (resultTimerRef.current) {
        clearTimeout(resultTimerRef.current);
        resultTimerRef.current = null;
      }
      if (turnTimerIntervalRef.current) {
        clearInterval(turnTimerIntervalRef.current);
        turnTimerIntervalRef.current = null;
      }
      setIsResultModalOpen(false);
      setIsLeaderboardModalOpen(false);
      setOnlineOpponentExited(false);
      setIsPreviewingBoard(false);
      setTurnTimeRemaining(10);
      turnTimeRemainingRef.current = 10;

      const emptyBoard = Array(targetSize * targetSize).fill(null);
      boardRef.current = emptyBoard;
      setBoard(emptyBoard);
      setWinner(null);
      setWinningLine(null);
      setIsDraw(false);
    }

    // Cancel pending room hosting if navigating back out of host_waiting
    if (!targetStarted && resolvedOnlineStep !== 'host_waiting' && onlineSessionRef.current) {
      onlineSessionRef.current.destroy('host_cancelled');
      onlineSessionRef.current = null;
      setOnlineState('idle');
      setRoomCode('');
      setOnlineRole(null);
      setOnlineErrorMessage('');
    }

    if (targetSize !== gridSizeRef.current) {
      gridSizeRef.current = targetSize;
      setGridSize(targetSize);
      const emptyBoard = Array(targetSize * targetSize).fill(null);
      boardRef.current = emptyBoard;
      setBoard(emptyBoard);
    }

    setGameMode(targetMode);
    gameModeRef.current = targetMode;
    setSetupStep(targetStep);
    setupStepRef.current = targetStep;
    setOnlineStep(resolvedOnlineStep);
    onlineStepRef.current = resolvedOnlineStep;
  }, []);

  const navigateBackOneStep = useCallback((fallbackNav) => {
    if (typeof window !== 'undefined' && window.history?.back && historyDepthRef.current > 0) {
      window.history.back();
      return;
    }
    applyNavSnapshot(fallbackNav);
  }, [applyNavSnapshot]);

  // Persist per-mode local scores
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCORES_BY_MODE, JSON.stringify(scoresByMode));
    } catch (e) {
      console.error('Error persisting scores:', e);
    }
  }, [scoresByMode]);

  // Delay opening the result modal so the SVG strike-line animation finishes first.
  const scheduleResultModal = useCallback((delayMs) => {
    if (resultTimerRef.current) clearTimeout(resultTimerRef.current);
    resultTimerRef.current = setTimeout(() => {
      resultTimerRef.current = null;
      setIsResultModalOpen(true);
    }, delayMs);
  }, []);

  // Reset the board for a new round (supports custom starter and synced gridSize in online mode).
  const startRound = useCallback((startingPlayer = 'X', overrideGridSize = null) => {
    if (resultTimerRef.current) {
      clearTimeout(resultTimerRef.current);
      resultTimerRef.current = null;
    }
    const dimension = SUPPORTED_GRID_SIZES.includes(overrideGridSize)
      ? overrideGridSize
      : gridSizeRef.current;
    const opener = startingPlayer === 'O' ? 'O' : 'X';
    const emptyBoard = Array(dimension * dimension).fill(null);
    boardRef.current = emptyBoard;
    isGameActiveRef.current = true;
    currentPlayerRef.current = opener;
    lastStarterRef.current = opener;
    setBoard(emptyBoard);
    setCurrentPlayer(opener);
    setRoundStarter(opener);
    setIsGameActive(true);
    setWinner(null);
    setWinningLine(null);
    setIsDraw(false);
    setIsAiThinking(false);
    setIsResultModalOpen(false);
    setIsPreviewingBoard(false);
    setTurnTimeRemaining(10);
    turnTimeRemainingRef.current = 10;
  }, []);

  // Increment a score key ('X' | 'O' | 'ties') for the currently active game mode and grid size.
  const incrementScore = useCallback((scoreKey) => {
    const modeAtMove = gameModeRef.current;
    if (modeAtMove === 'online') {
      setOnlineScores(prev => ({
        ...prev,
        [scoreKey]: prev[scoreKey] + 1
      }));
      return;
    }

    const bucket = getScoreBucketKey(modeAtMove, gridSizeRef.current);
    setScoresByMode(prev => {
      const currentBucket = prev[bucket] || createEmptyScores();
      return {
        ...prev,
        [bucket]: {
          ...currentBucket,
          [scoreKey]: currentBucket[scoreKey] + 1
        }
      };
    });
  }, []);

  // Apply a validated move, update score/outcome state, and advance the turn.
  const executeMove = useCallback((index, player) => {
    if (boardRef.current[index] !== null || !isGameActiveRef.current) return;

    const nextBoard = [...boardRef.current];
    nextBoard[index] = player;
    boardRef.current = nextBoard;
    setBoard(nextBoard);

    sound.playMove(player);

    const winResult = checkWin(nextBoard, gridSizeRef.current);
    if (winResult) {
      setWinner(player);
      setWinningLine(winResult);
      setIsGameActive(false);
      isGameActiveRef.current = false;

      incrementScore(player);

      // Play different audio based on victory vs defeat
      if (gameModeRef.current === 'pvc' || gameModeRef.current === 'online') {
        if (player === activeHumanSymbolRef.current) {
          sound.playWin();
        } else {
          sound.playLoss();
        }
      } else {
        // In 2-Player local PvP mode, play dramatic duel outcome sound
        sound.playPvpLoss();
      }

      scheduleResultModal(500);
      return;
    }

    if (checkDraw(nextBoard)) {
      setIsDraw(true);
      setIsGameActive(false);
      isGameActiveRef.current = false;

      incrementScore('ties');

      sound.playTie();
      scheduleResultModal(450);
      return;
    }

    // Switch turn
    const nextPlayer = player === 'X' ? 'O' : 'X';
    currentPlayerRef.current = nextPlayer;
    setCurrentPlayer(nextPlayer);
    setTurnTimeRemaining(10);
    turnTimeRemainingRef.current = 10;
  }, [incrementScore, scheduleResultModal]);

  // Handle incoming P2P payloads with defensive turn & bounds validation.
  const handleOnlineMessage = useCallback((msg) => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'MOVE') {
      const totalCells = gridSizeRef.current * gridSizeRef.current;
      const isValidIndex = Number.isInteger(msg.index) && msg.index >= 0 && msg.index < totalCells;
      const isValidSymbol = msg.symbol === 'X' || msg.symbol === 'O';
      // Reject out-of-turn moves or attempts by a peer to place the local player's symbol.
      const isOpponentTurn =
        isValidSymbol &&
        msg.symbol !== activeHumanSymbolRef.current &&
        msg.symbol === currentPlayerRef.current;

      if (isValidIndex && isOpponentTurn && isGameActiveRef.current && boardRef.current[msg.index] === null) {
        executeMove(msg.index, msg.symbol);
      }
    } else if (msg.type === 'ROUND_CONFIG') {
      const hasValidMode = ONLINE_FIRST_TURN_MODES.includes(msg.firstTurnMode);
      const hasValidStarter = msg.startingPlayer === 'X' || msg.startingPlayer === 'O';
      const syncedSize = SUPPORTED_GRID_SIZES.includes(msg.gridSize) ? msg.gridSize : gridSizeRef.current;
      if (syncedSize !== gridSizeRef.current) {
        gridSizeRef.current = syncedSize;
        setGridSize(syncedSize);
      }
      if (hasValidMode) {
        onlineFirstTurnRef.current = msg.firstTurnMode;
        setOnlineFirstTurn(msg.firstTurnMode);
      }
      hasAppliedInitialRoundConfigRef.current = true;
      const isFreshBoard = isGameActiveRef.current && boardRef.current.every(cell => cell === null);
      if (hasValidStarter && (msg.resetRound || isFreshBoard)) {
        startRound(msg.startingPlayer, syncedSize);
      }
      if (!msg.resetRound) {
        sound.playClick();
      }
    } else if (msg.type === 'RESTART') {
      const syncedSize = SUPPORTED_GRID_SIZES.includes(msg.gridSize) ? msg.gridSize : gridSizeRef.current;
      if (syncedSize !== gridSizeRef.current) {
        gridSizeRef.current = syncedSize;
        setGridSize(syncedSize);
      }
      if (ONLINE_FIRST_TURN_MODES.includes(msg.firstTurnMode)) {
        onlineFirstTurnRef.current = msg.firstTurnMode;
        setOnlineFirstTurn(msg.firstTurnMode);
      }
      const opener = msg.startingPlayer === 'O' ? 'O' : 'X';
      startRound(opener, syncedSize);
      sound.playClick();
    } else if (msg.type === 'RESET_SCORES') {
      setOnlineScores({ X: 0, O: 0, ties: 0 });
      sound.playClick();
    } else if (msg.type === 'EMOTE' && typeof msg.emoji === 'string') {
      setIncomingEmote({ id: Date.now(), emoji: msg.emoji });
      sound.playTone(600, 'sine', 0.1, 0.15);
      if (emoteTimerRef.current) clearTimeout(emoteTimerRef.current);
      emoteTimerRef.current = setTimeout(() => {
        emoteTimerRef.current = null;
        setIncomingEmote(null);
      }, 3500);
    } else if (msg.type === 'PLAYER_EXIT' || msg.type === 'DISCONNECT') {
      if (isGameStartedRef.current) {
        setIsLeaderboardModalOpen(true);
        setOnlineOpponentExited(true);
        setIsGameActive(false);
        isGameActiveRef.current = false;
        setIsResultModalOpen(false);
        setOnlineErrorMessage('Opponent exited the match.');
        sound.playTone(392, 'triangle', 0.3, 0.25);
      }
    }
  }, [executeMove, startRound]);

  // Host Online Room
  const handleHostRoom = useCallback(() => {
    if (onlineSessionRef.current) {
      onlineSessionRef.current.destroy();
      onlineSessionRef.current = null;
    }

    hasAppliedInitialRoundConfigRef.current = false;
    const newCode = generateRoomCode();
    setRoomCode(newCode);
    setOnlineRole('host');
    setOnlineState('hosting');
    setOnlineErrorMessage('');

    onlineSessionRef.current = new OnlineSession({
      role: 'host',
      roomCode: newCode,
      onConnected: () => {
        const starter = resolveStarter(onlineFirstTurnRef.current, lastStarterRef.current);
        setOnlineState('connected');
        setOnlineErrorMessage('');
        setOnlineScores({ X: 0, O: 0, ties: 0 });
        setIsGameStarted(true);
        isGameStartedRef.current = true;
        pushNavState({
          step: 'config',
          isGameStarted: true,
          onlineStep: 'choose',
          gridSize: gridSizeRef.current,
          gameMode: 'online'
        });
        sound.playClick();
        startRound(starter);
        // Host acts as source of truth for the opening round's grid size & first-turn setting.
        onlineSessionRef.current?.send({
          type: 'ROUND_CONFIG',
          gridSize: gridSizeRef.current,
          firstTurnMode: onlineFirstTurnRef.current,
          startingPlayer: starter,
          resetRound: true
        });
      },
      onDisconnected: () => {
        if (isGameStartedRef.current) {
          setIsLeaderboardModalOpen(true);
          setOnlineOpponentExited(true);
          setIsGameActive(false);
          isGameActiveRef.current = false;
          setIsResultModalOpen(false);
          setOnlineErrorMessage('Opponent exited the match.');
          sound.playTone(392, 'triangle', 0.3, 0.25);
        } else {
          setOnlineState('hosting');
          setOnlineErrorMessage('Opponent disconnected. Waiting for a player to rejoin...');
        }
      },
      onMessage: handleOnlineMessage,
      onError: (err) => {
        setOnlineErrorMessage(err);
      }
    });
  }, [handleOnlineMessage, startRound, pushNavState]);

  // Join Online Room
  const handleJoinRoom = useCallback((code) => {
    if (onlineSessionRef.current) {
      onlineSessionRef.current.destroy();
      onlineSessionRef.current = null;
    }

    hasAppliedInitialRoundConfigRef.current = false;
    setRoomCode(code);
    setOnlineRole('guest');
    setOnlineState('joining');
    setOnlineErrorMessage('');

    onlineSessionRef.current = new OnlineSession({
      role: 'guest',
      roomCode: code,
      onConnected: () => {
        setOnlineState('connected');
        setOnlineErrorMessage('');
        setOnlineScores({ X: 0, O: 0, ties: 0 });
        setIsGameStarted(true);
        isGameStartedRef.current = true;
        pushNavState({
          step: 'config',
          isGameStarted: true,
          onlineStep: 'choose',
          gridSize: gridSizeRef.current,
          gameMode: 'online'
        });
        sound.playClick();
        // Avoid overwriting ROUND_CONFIG if the host's sync message arrived first.
        if (!hasAppliedInitialRoundConfigRef.current) {
          startRound('X');
        }
      },
      onDisconnected: () => {
        if (isGameStartedRef.current) {
          setIsLeaderboardModalOpen(true);
          setOnlineOpponentExited(true);
          setIsGameActive(false);
          isGameActiveRef.current = false;
          setIsResultModalOpen(false);
          setOnlineErrorMessage('Host exited the match.');
          sound.playTone(392, 'triangle', 0.3, 0.25);
        } else {
          setOnlineState('idle');
          setOnlineErrorMessage('Disconnected from host.');
        }
      },
      onMessage: handleOnlineMessage,
      onError: (err) => {
        setOnlineState('idle');
        setOnlineErrorMessage(err);
      }
    });
  }, [handleOnlineMessage, startRound, pushNavState]);

  // Start Game handler (transitions from Setup screen into active match)
  const handleStartGame = useCallback(() => {
    sound.playClick();
    setIsGameStarted(true);
    isGameStartedRef.current = true;
    pushNavState({
      step: 'config',
      isGameStarted: true,
      onlineStep: 'choose',
      gridSize: gridSizeRef.current,
      gameMode: gameModeRef.current
    });
    const starter = gameMode === 'pvp'
      ? resolveStarter(pvpFirstTurnRef.current, lastStarterRef.current)
      : resolveStarter(pvcFirstTurnRef.current, lastStarterRef.current);
    startRound(starter);
  }, [gameMode, startRound, pushNavState]);

  // End Game handler (exits active match, resets match scores, and returns cleanly to setup screen)
  const handleEndGame = useCallback(() => {
    sound.playClick();
    if (onlineSessionRef.current) {
      try {
        onlineSessionRef.current.send({ type: 'PLAYER_EXIT' });
      } catch {}
      onlineSessionRef.current.destroy('player_exit');
      onlineSessionRef.current = null;
    }
    setOnlineState('idle');
    setRoomCode('');
    setOnlineRole(null);
    setOnlineErrorMessage('');
    setIsGameStarted(false);
    isGameStartedRef.current = false;
    setIsGameActive(false);
    isGameActiveRef.current = false;
    setIsAiThinking(false);
    if (resultTimerRef.current) {
      clearTimeout(resultTimerRef.current);
      resultTimerRef.current = null;
    }
    setIsResultModalOpen(false);
    setIsLeaderboardModalOpen(false);
    setOnlineOpponentExited(false);
    setIsPreviewingBoard(false);
    setTurnTimeRemaining(10);
    turnTimeRemainingRef.current = 10;
    if (turnTimerIntervalRef.current) {
      clearInterval(turnTimerIntervalRef.current);
      turnTimerIntervalRef.current = null;
    }

    // Reset scores upon ending game
    if (gameModeRef.current === 'online') {
      setOnlineScores(createEmptyScores());
    } else {
      const bucket = getScoreBucketKey(gameModeRef.current, gridSizeRef.current);
      setScoresByMode(prev => ({
        ...prev,
        [bucket]: createEmptyScores()
      }));
    }

    const n = gridSizeRef.current;
    const emptyBoard = Array(n * n).fill(null);
    boardRef.current = emptyBoard;
    setBoard(emptyBoard);
    setWinner(null);
    setWinningLine(null);
    setIsDraw(false);
    setOnlineStep('choose');
    onlineStepRef.current = 'choose';
    setSetupStep('size');
    setupStepRef.current = 'size';

    // Reset history epoch so Back from home does not re-enter the ended match
    navEpochRef.current += 1;
    historyDepthRef.current = 0;
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(
        {
          tttNav: {
            step: 'size',
            isGameStarted: false,
            onlineStep: 'choose',
            gridSize: gridSizeRef.current,
            gameMode: gameModeRef.current,
            helpOpen: false
          },
          tttDepth: 0,
          tttEpoch: navEpochRef.current
        },
        ''
      );
    }
  }, []);

  // Cancel pending online hosting without leaving Online mode or returning to main dashboard
  const handleCancelHosting = useCallback(() => {
    sound.playClick();
    navigateBackOneStep({
      step: 'config',
      isGameStarted: false,
      onlineStep: 'host_setup',
      gridSize: gridSizeRef.current,
      gameMode: 'online'
    });
  }, [navigateBackOneStep]);

  // Step Online Setup Wizard forward or backward with History tracking
  const handleOnlineStepChange = useCallback((nextStep) => {
    const prevStep = onlineStepRef.current;
    setOnlineStep(nextStep);
    onlineStepRef.current = nextStep;
    const isForward =
      (prevStep === 'choose' && (nextStep === 'host_setup' || nextStep === 'join')) ||
      (prevStep === 'host_setup' && nextStep === 'host_waiting');
    if (isForward) {
      pushNavState({
        step: 'config',
        isGameStarted: false,
        onlineStep: nextStep,
        gridSize: gridSizeRef.current,
        gameMode: 'online'
      });
    }
  }, [pushNavState]);

  // Explicit step-back inside Online Setup Wizard
  const handleOnlineStepBack = useCallback((targetStep = 'choose') => {
    sound.playClick();
    navigateBackOneStep({
      step: 'config',
      isGameStarted: false,
      onlineStep: targetStep,
      gridSize: gridSizeRef.current,
      gameMode: 'online'
    });
  }, [navigateBackOneStep]);

  // Leave Online Room (exits to setup and resets mode to PvC)
  const handleLeaveRoom = useCallback(() => {
    handleEndGame();
    setGameMode('pvc');
    setSetupStep('size');
    localStorage.setItem(STORAGE_KEY_MODE, 'pvc');
  }, [handleEndGame]);

  // Send Emote to Opponent
  const handleSendEmote = useCallback((emoji) => {
    if (onlineSessionRef.current && onlineState === 'connected') {
      onlineSessionRef.current.send({ type: 'EMOTE', emoji });
      sound.playTone(800, 'sine', 0.08, 0.12);
    }
  }, [onlineState]);

  // Emergency auto-move when the 10-second turn timer expires.
  // Employs getTimeoutAutoMove: blocks immediate loss and avoids blunder moves,
  // then picks randomly among safe candidates ("taking care not to defeat").
  const triggerTimeoutAutoMove = useCallback(() => {
    if (!isGameActiveRef.current || !isGameStartedRef.current) return;

    const currentBoard = boardRef.current;
    const currentSymbol = currentPlayerRef.current;
    const oppSymbol = currentSymbol === 'X' ? 'O' : 'X';

    // In online mode, only the active player's client executes and broadcasts the move
    if (gameModeRef.current === 'online') {
      if (currentSymbol !== activeHumanSymbolRef.current) {
        return;
      }
    }

    const autoIndex = getTimeoutAutoMove(currentBoard, currentSymbol, oppSymbol, gridSizeRef.current);
    if (autoIndex === -1 || autoIndex === null || currentBoard[autoIndex] !== null) return;

    sound.playTone(420, 'triangle', 0.2, 0.22);

    if (gameModeRef.current === 'online') {
      onlineSessionRef.current?.send({
        type: 'MOVE',
        index: autoIndex,
        symbol: currentSymbol
      });
    }

    executeMove(autoIndex, currentSymbol);
  }, [executeMove]);

  // Handle cell interaction
  const handleCellClick = useCallback((index) => {
    if (!isGameStartedRef.current || !isGameActiveRef.current) {
      sound.playError();
      return;
    }

    if (boardRef.current[index] !== null) {
      sound.playError();
      return;
    }

    if (gameMode === 'pvc' && (currentPlayer !== activeHumanSymbol || isAiThinking)) {
      return;
    }

    if (gameMode === 'online') {
      if (onlineState !== 'connected') {
        sound.playError();
        return;
      }
      if (currentPlayer !== activeHumanSymbol) {
        sound.playError();
        return;
      }
      onlineSessionRef.current?.send({
        type: 'MOVE',
        index,
        symbol: activeHumanSymbol
      });
    }

    executeMove(index, currentPlayer);
  }, [gameMode, onlineState, currentPlayer, activeHumanSymbol, isAiThinking, executeMove]);

  // 10-second turn timer countdown & auto-move orchestrator
  useEffect(() => {
    const isTimerActive = (
      isGameStarted &&
      isGameActive &&
      !isAiThinking &&
      !isResultModalOpen &&
      !isLeaderboardModalOpen &&
      !isHelpModalOpen &&
      !isPreviewingBoard &&
      (gameMode !== 'pvc' || currentPlayer === humanSymbol) &&
      (gameMode !== 'online' || onlineState === 'connected')
    );

    if (!isTimerActive) {
      if (turnTimerIntervalRef.current) {
        clearInterval(turnTimerIntervalRef.current);
        turnTimerIntervalRef.current = null;
      }
      return;
    }

    // Reset countdown to 10s on turn switch
    setTurnTimeRemaining(10);
    turnTimeRemainingRef.current = 10;

    turnTimerIntervalRef.current = setInterval(() => {
      setTurnTimeRemaining((prev) => {
        const next = prev - 1;
        turnTimeRemainingRef.current = next;

        // Subtle audio warning during last 3 seconds
        if (next <= 3 && next > 0) {
          sound.playTone(850, 'sine', 0.04, 0.08);
        }

        if (next <= 0) {
          clearInterval(turnTimerIntervalRef.current);
          turnTimerIntervalRef.current = null;
          triggerTimeoutAutoMove();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (turnTimerIntervalRef.current) {
        clearInterval(turnTimerIntervalRef.current);
        turnTimerIntervalRef.current = null;
      }
    };
  }, [
    isGameStarted,
    isGameActive,
    isAiThinking,
    isResultModalOpen,
    isLeaderboardModalOpen,
    isHelpModalOpen,
    isPreviewingBoard,
    currentPlayer,
    gameMode,
    humanSymbol,
    onlineState,
    triggerTimeoutAutoMove
  ]);

  // Initialize URL params, root browser history state, and mobile/browser Back (popstate) handler
  useEffect(() => {
    let initialStep = 'size';
    let initialOnlineStep = 'choose';
    let initialSize = gridSizeRef.current;
    let initialMode = gameModeRef.current;

    try {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      const sizeParam = Number(params.get('size'));
      if (SUPPORTED_GRID_SIZES.includes(sizeParam)) {
        initialSize = sizeParam;
        setGridSize(sizeParam);
        gridSizeRef.current = sizeParam;
        const emptyBoard = Array(sizeParam * sizeParam).fill(null);
        boardRef.current = emptyBoard;
        setBoard(emptyBoard);
      }
      if (roomParam && /^\d{6}$/.test(roomParam)) {
        initialStep = 'config';
        initialOnlineStep = 'join';
        initialMode = 'online';
        setGameMode('online');
        gameModeRef.current = 'online';
        setSetupStep('config');
        setupStepRef.current = 'config';
        setOnlineStep('join');
        onlineStepRef.current = 'join';
        setRoomCode(roomParam);
        setOnlineState('idle');
      }
    } catch {}

    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(
        {
          tttNav: {
            step: initialStep,
            isGameStarted: false,
            onlineStep: initialOnlineStep,
            gridSize: initialSize,
            gameMode: initialMode,
            helpOpen: false
          },
          tttDepth: 0,
          tttEpoch: navEpochRef.current
        },
        ''
      );
    }

    const handlePopState = (event) => {
      const state = event.state;
      if (!state || !state.tttNav) return;

      if (state.tttEpoch !== navEpochRef.current) {
        // Stale entry from before End Game: normalize onto dashboard without re-entering ended match
        historyDepthRef.current = 0;
        applyNavSnapshot({
          step: 'size',
          isGameStarted: false,
          onlineStep: 'choose',
          gridSize: gridSizeRef.current,
          gameMode: gameModeRef.current,
          helpOpen: false
        });
        return;
      }

      historyDepthRef.current = typeof state.tttDepth === 'number'
        ? state.tttDepth
        : Math.max(0, historyDepthRef.current - 1);
      applyNavSnapshot(state.tttNav);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [applyNavSnapshot]);

  // Cleanup online session and timers on unmount
  useEffect(() => {
    return () => {
      if (onlineSessionRef.current) {
        onlineSessionRef.current.destroy();
      }
      if (resultTimerRef.current) {
        clearTimeout(resultTimerRef.current);
      }
      if (emoteTimerRef.current) {
        clearTimeout(emoteTimerRef.current);
      }
    };
  }, []);

  // AI Turn Trigger Effect (only in PvC while match is active)
  useEffect(() => {
    if (
      isGameStarted &&
      gameMode === 'pvc' &&
      currentPlayer === aiSymbol &&
      isGameActive &&
      !winner &&
      !isDraw
    ) {
      setIsAiThinking(true);
      // Enforce a minimum 1s thinking pause so the computer move feels natural and unhurried.
      const thinkDelayMs = AI_MIN_THINK_MS + Math.floor(Math.random() * 350);
      const timer = setTimeout(() => {
        if (!isGameActiveRef.current || !isGameStartedRef.current) {
          setIsAiThinking(false);
          return;
        }

        const currentBoard = boardRef.current;
        const bestIndex = getBestMove(currentBoard, aiSymbol, humanSymbol, aiDifficulty, gridSize);
        setIsAiThinking(false);
        if (bestIndex !== -1 && bestIndex !== null) {
          executeMove(bestIndex, aiSymbol);
        }
      }, thinkDelayMs);

      return () => {
        clearTimeout(timer);
        setIsAiThinking(false);
      };
    } else {
      setIsAiThinking(false);
    }
  }, [isGameStarted, gameMode, gridSize, currentPlayer, aiSymbol, humanSymbol, aiDifficulty, isGameActive, winner, isDraw, executeMove]);

  // Mode change handler
  const handleModeChange = (newMode) => {
    if (newMode !== gameMode) {
      if (gameMode === 'online') {
        if (onlineSessionRef.current) {
          onlineSessionRef.current.destroy();
          onlineSessionRef.current = null;
        }
        setOnlineState('idle');
        setRoomCode('');
        setOnlineRole(null);
        setOnlineErrorMessage('');
      }

      setGameMode(newMode);
      localStorage.setItem(STORAGE_KEY_MODE, newMode);
      sound.playClick();

      if (isGameStartedRef.current) {
        if (newMode === 'pvp') {
          startRound(resolveStarter(pvpFirstTurnRef.current, lastStarterRef.current));
        } else if (newMode === 'pvc') {
          startRound(resolveStarter(pvcFirstTurnRef.current, lastStarterRef.current));
        }
      }
    }
  };

  // Select board dimension (3x3, 4x4, 5x5) on opening dashboard and advance to Game Mode step
  const handleSelectGridSizeAndProceed = (newSize) => {
    const validSize = SUPPORTED_GRID_SIZES.includes(newSize) ? newSize : 3;
    setGridSize(validSize);
    gridSizeRef.current = validSize;
    try {
      localStorage.setItem(STORAGE_KEY_GRID_SIZE, String(validSize));
    } catch {}
    const emptyBoard = Array(validSize * validSize).fill(null);
    boardRef.current = emptyBoard;
    setBoard(emptyBoard);
    setWinner(null);
    setWinningLine(null);
    setIsDraw(false);
    setSetupStep('mode');
    setupStepRef.current = 'mode';
    pushNavState({
      step: 'mode',
      isGameStarted: false,
      onlineStep: 'choose',
      gridSize: validSize,
      gameMode: gameModeRef.current
    });
  };

  // Select mode from square bracket cards and advance to parameters
  const handleSelectModeAndProceed = (newMode) => {
    handleModeChange(newMode);
    setSetupStep('config');
    setupStepRef.current = 'config';
    setOnlineStep('choose');
    onlineStepRef.current = 'choose';
    pushNavState({
      step: 'config',
      isGameStarted: false,
      onlineStep: 'choose',
      gridSize: gridSizeRef.current,
      gameMode: newMode
    });
  };

  const handleOpenHelp = useCallback(() => {
    setIsHelpModalOpen(true);
    pushNavState({
      step: setupStepRef.current,
      isGameStarted: isGameStartedRef.current,
      onlineStep: onlineStepRef.current,
      gridSize: gridSizeRef.current,
      gameMode: gameModeRef.current,
      helpOpen: true
    });
  }, [pushNavState]);

  const handleCloseHelp = useCallback(() => {
    navigateBackOneStep({
      step: setupStepRef.current,
      isGameStarted: isGameStartedRef.current,
      onlineStep: onlineStepRef.current,
      gridSize: gridSizeRef.current,
      gameMode: gameModeRef.current,
      helpOpen: false
    });
  }, [navigateBackOneStep]);

  // AI Difficulty change handler
  const handleDifficultyChange = (newDiff) => {
    setAiDifficulty(newDiff);
    localStorage.setItem(STORAGE_KEY_DIFFICULTY, newDiff);
    sound.playClick();
  };

  // Sound toggle handler
  const handleToggleSound = () => {
    setSoundEnabled(prev => {
      const next = !prev;
      sound.enabled = next;
      localStorage.setItem(STORAGE_KEY_SOUND, String(next));
      if (next) sound.playClick();
      return next;
    });
  };

  // Shared user-initiated restart handler (broadcasts to online peer when connected)
  const handleRestartRound = useCallback(() => {
    sound.playClick();
    if (gameMode === 'online' && onlineSessionRef.current) {
      const starter = resolveStarter(onlineFirstTurnRef.current, lastStarterRef.current);
      onlineSessionRef.current.send({
        type: 'RESTART',
        gridSize: gridSizeRef.current,
        firstTurnMode: onlineFirstTurnRef.current,
        startingPlayer: starter
      });
      startRound(starter);
      return;
    }
    if (gameMode === 'pvp') {
      startRound(resolveStarter(pvpFirstTurnRef.current, lastStarterRef.current));
      return;
    }
    startRound(resolveStarter(pvcFirstTurnRef.current, lastStarterRef.current));
  }, [gameMode, startRound]);

  // Preview Board handler: directly opens the leaderboard modal without intermediate prompt
  const handlePreviewBoard = useCallback(() => {
    sound.playClick();
    setIsResultModalOpen(false);
    setIsPreviewingBoard(false);
    setIsLeaderboardModalOpen(true);
  }, []);

  // Back to Game handler: directly continues gameplay without re-prompting or asking again
  const handleBackToGame = useCallback(() => {
    sound.playClick();
    setIsPreviewingBoard(false);
    setIsLeaderboardModalOpen(false);
    setIsResultModalOpen(false);

    // If the round has ended, directly continue into the next round!
    if (!isGameActiveRef.current && (winnerRef.current || isDrawRef.current)) {
      handleRestartRound();
    }
  }, [handleRestartRound]);

  // Show Leaderboard handler
  const handleShowLeaderboard = useCallback(() => {
    sound.playClick();
    setIsLeaderboardModalOpen(true);
  }, []);

  // Update who plays first in vs Computer mode ('X' | 'random' | 'O').
  // Disallows editing once a round has started until the game ends.
  const handlePvcFirstTurnChange = useCallback((nextMode) => {
    if (!PVC_FIRST_TURN_MODES.includes(nextMode)) return;
    if (isGameStartedRef.current && isGameActiveRef.current && !boardRef.current.every(cell => cell === null)) return;

    pvcFirstTurnRef.current = nextMode;
    setPvcFirstTurn(nextMode);
    try {
      localStorage.setItem(STORAGE_KEY_PVC_FIRST_TURN, nextMode);
    } catch {}
    sound.playClick();

    const nextStarter = resolveStarter(nextMode, lastStarterRef.current);
    setRoundStarter(nextStarter);

    if (isGameStartedRef.current) {
      const isFreshBoard = isGameActiveRef.current && boardRef.current.every(cell => cell === null);
      if (isFreshBoard) {
        startRound(nextStarter);
      }
    }
  }, [startRound]);

  // Update who plays first in 2-Player mode ('X' | 'random' | 'O').
  // Disallows editing once a round has started until the game ends.
  const handlePvpFirstTurnChange = useCallback((nextMode) => {
    if (!PVP_FIRST_TURN_MODES.includes(nextMode)) return;
    if (isGameStartedRef.current && isGameActiveRef.current && !boardRef.current.every(cell => cell === null)) return;

    pvpFirstTurnRef.current = nextMode;
    setPvpFirstTurn(nextMode);
    try {
      localStorage.setItem(STORAGE_KEY_PVP_FIRST_TURN, nextMode);
    } catch {}
    sound.playClick();

    const nextStarter = resolveStarter(nextMode, lastStarterRef.current);
    setRoundStarter(nextStarter);

    if (isGameStartedRef.current) {
      const isFreshBoard = isGameActiveRef.current && boardRef.current.every(cell => cell === null);
      if (isFreshBoard) {
        startRound(nextStarter);
      }
    }
  }, [startRound]);

  // Update who plays first in Online mode ('host' | 'random' | 'guest') and sync peer.
  // Disallows editing once a round has started until the game ends.
  const handleOnlineFirstTurnChange = useCallback((nextMode) => {
    if (!ONLINE_FIRST_TURN_MODES.includes(nextMode)) return;
    if (onlineState === 'connected' && isGameActiveRef.current && !boardRef.current.every(cell => cell === null)) return;

    onlineFirstTurnRef.current = nextMode;
    setOnlineFirstTurn(nextMode);
    sound.playClick();

    if (onlineState === 'connected' && onlineSessionRef.current) {
      const starter = resolveStarter(nextMode, lastStarterRef.current);
      const isFreshBoard = isGameActiveRef.current && boardRef.current.every(cell => cell === null);

      onlineSessionRef.current.send({
        type: 'ROUND_CONFIG',
        gridSize: gridSizeRef.current,
        firstTurnMode: nextMode,
        startingPlayer: starter,
        resetRound: false
      });

      if (isFreshBoard) {
        startRound(starter);
      }
    }
  }, [onlineState, startRound]);

  // Reset scores handler (only resets the active game mode's scoreboard)
  const handleResetScores = () => {
    sound.playClick();
    if (gameMode === 'online') {
      setOnlineScores(createEmptyScores());
      onlineSessionRef.current?.send({ type: 'RESET_SCORES' });
      return;
    }

    const bucket = getScoreBucketKey(gameMode, gridSize);
    setScoresByMode(prev => ({
      ...prev,
      [bucket]: createEmptyScores()
    }));
  };

  // Global Keyboard Navigation
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      // Close modal on Esc
      if (e.key === 'Escape') {
        if (isResultModalOpen) setIsResultModalOpen(false);
        if (isHelpModalOpen) handleCloseHelp();
        if (isLeaderboardModalOpen) setIsLeaderboardModalOpen(false);
        return;
      }

      // Restart on 'r' or 'R'
      if (e.key === 'r' || e.key === 'R') {
        const canRestartOnline = gameMode !== 'online' || onlineState === 'connected';
        if (isGameStarted && !isAiThinking && canRestartOnline) {
          handleRestartRound();
        }
        return;
      }

      // Sound mute toggle on 'm' or 'M'
      if (e.key === 'm' || e.key === 'M') {
        handleToggleSound();
        return;
      }

      // 1-9 direct cell placement
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= 9) {
        const cellIndex = num - 1;
        if (isGameStarted && cellIndex < boardRef.current.length) {
          handleCellClick(cellIndex);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isResultModalOpen, isHelpModalOpen, isLeaderboardModalOpen, isAiThinking, onlineState, handleCellClick, handleRestartRound, handleCloseHelp, gameMode, isGameStarted]);

  return (
    <>
      <LiveBackground />

      <div className="app-container">
        <Header
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenHelp={handleOpenHelp}
        />

        {/* 1. Setup Phase: First ask Grid Size (3x3 / 4x4 / 5x5), then Game Mode, then Match Parameters */}
        {!isGameStarted ? (
          <div className="setup-view-wrapper">
            {setupStep === 'size' ? (
              <GridSizeSelector
                selectedSize={gridSize}
                onSelectSize={handleSelectGridSizeAndProceed}
                onOpenHelp={handleOpenHelp}
              />
            ) : setupStep === 'mode' ? (
              <ModeSelector
                selectedMode={gameMode}
                selectedSize={gridSize}
                onSelectMode={handleSelectModeAndProceed}
                onBackToSizes={() => navigateBackOneStep({
                  step: 'size',
                  isGameStarted: false,
                  onlineStep: 'choose',
                  gridSize: gridSizeRef.current,
                  gameMode: gameModeRef.current
                })}
              />
            ) : (
              <>
                <ControlsPanel
                  gameMode={gameMode}
                  gridSize={gridSize}
                  onModeChange={handleModeChange}
                  aiDifficulty={aiDifficulty}
                  onDifficultyChange={handleDifficultyChange}
                  pvcFirstTurn={pvcFirstTurn}
                  onPvcFirstTurnChange={handlePvcFirstTurnChange}
                  pvpFirstTurn={pvpFirstTurn}
                  onPvpFirstTurnChange={handlePvpFirstTurnChange}
                  roundStarter={roundStarter}
                  isRoundFresh={true}
                  isGameActive={false}
                  isSetupMode={true}
                  onStartGame={handleStartGame}
                  onBackToModes={() => navigateBackOneStep({
                    step: 'mode',
                    isGameStarted: false,
                    onlineStep: 'choose',
                    gridSize: gridSizeRef.current,
                    gameMode: gameModeRef.current
                  })}
                />

                {/* Online Setup Card (when Online mode is selected) */}
                {gameMode === 'online' && (
                  <OnlineRoomPanel
                    onlineState={onlineState}
                    onlineStep={onlineStep}
                    onOnlineStepChange={handleOnlineStepChange}
                    onOnlineStepBack={handleOnlineStepBack}
                    onCancelHosting={handleCancelHosting}
                    gridSize={gridSize}
                    roomCode={roomCode}
                    role={onlineRole}
                    firstTurnMode={onlineFirstTurn}
                    firstPlayerThisRound={roundStarter}
                    isRoundFresh={true}
                    isGameActive={false}
                    onFirstTurnChange={handleOnlineFirstTurnChange}
                    onHostRoom={handleHostRoom}
                    onJoinRoom={handleJoinRoom}
                    onLeaveRoom={handleLeaveRoom}
                    onSendEmote={handleSendEmote}
                    incomingEmote={incomingEmote}
                    errorMessage={onlineErrorMessage}
                    onClearError={() => setOnlineErrorMessage('')}
                  />
                )}
              </>
            )}
          </div>
        ) : (
          /* 2. In-Game Phase: Active match gameplay */
          <div className="active-game-wrapper">
            {/* Active Match Header Bar with mode info and End Game quick action */}
            <div className="active-match-bar">
              <div className="active-match-info">
                <span className="match-grid-badge">{gridSize}&times;{gridSize}</span>
                <span className="match-mode-tag">
                  {gameMode === 'pvc' && 'vs Computer'}
                  {gameMode === 'pvp' && '2 Players'}
                  {gameMode === 'online' && `Online Match #${roomCode}`}
                </span>
                {gameMode === 'pvc' && (
                  <span className="match-meta-tag">
                    {aiDifficulty === 'unbeatable'
                      ? (gridSize === 3 ? 'Unbeatable AI' : 'Master AI')
                      : aiDifficulty === 'medium'
                        ? 'Challenging AI'
                        : 'Casual AI'}
                  </span>
                )}
              </div>
              <div className="active-match-header-actions">
                <button
                  type="button"
                  id="headerLeaderboardBtn"
                  className="leaderboard-quick-btn"
                  onClick={handleShowLeaderboard}
                  title="View Match Leaderboard & Standings"
                >
                  <svg className="btn-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
                  </svg>
                  <span>Leaderboard</span>
                </button>
                <button
                  type="button"
                  id="headerEndGameBtn"
                  className="end-game-quick-btn"
                  onClick={handleEndGame}
                  title="End game and return to setup menu"
                >
                  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  <span>End Game</span>
                </button>
              </div>
            </div>

            {/* Online Live Card (when playing online) */}
            {gameMode === 'online' && (
              <OnlineRoomPanel
                onlineState={onlineState}
                gridSize={gridSize}
                roomCode={roomCode}
                role={onlineRole}
                firstTurnMode={onlineFirstTurn}
                firstPlayerThisRound={roundStarter}
                isRoundFresh={isRoundFresh}
                isGameActive={isGameActive}
                onFirstTurnChange={handleOnlineFirstTurnChange}
                onHostRoom={handleHostRoom}
                onJoinRoom={handleJoinRoom}
                onLeaveRoom={handleLeaveRoom}
                onSendEmote={handleSendEmote}
                incomingEmote={incomingEmote}
                errorMessage={onlineErrorMessage}
                onClearError={() => setOnlineErrorMessage('')}
                opponentExited={onlineOpponentExited}
                onOpenLeaderboard={() => setIsLeaderboardModalOpen(true)}
              />
            )}

            <ScoreBoard
              scores={activeScores}
              currentPlayer={currentPlayer}
              isGameActive={isGameActive}
              gameMode={gameMode}
              humanSymbol={activeHumanSymbol}
            />

            <StatusIndicator
              currentPlayer={currentPlayer}
              isGameActive={isGameActive}
              isAiThinking={isAiThinking}
              winner={winner}
              isDraw={isDraw}
              gameMode={gameMode}
              humanSymbol={activeHumanSymbol}
              opponentExited={onlineOpponentExited}
              turnTimeRemaining={turnTimeRemaining}
              showTimer={
                isGameStarted &&
                isGameActive &&
                !isAiThinking &&
                !isResultModalOpen &&
                !isLeaderboardModalOpen &&
                !isPreviewingBoard &&
                (gameMode !== 'pvc' || currentPlayer === humanSymbol) &&
                (gameMode !== 'online' || onlineState === 'connected')
              }
            />

            <GameBoard
              board={board}
              gridSize={gridSize}
              onCellClick={handleCellClick}
              winningLine={winningLine}
              winner={winner}
              currentPlayer={currentPlayer}
              isGameActive={isGameActive}
              gameMode={gameMode}
              humanSymbol={activeHumanSymbol}
              isAiThinking={isAiThinking}
            />

            <ActionToolbar
              onRestart={handleRestartRound}
              onResetScores={handleResetScores}
              onEndGame={handleEndGame}
              onShowLeaderboard={handleShowLeaderboard}
            />
          </div>
        )}
      </div>

      <ResultModal
        isOpen={isResultModalOpen}
        winner={winner}
        isDraw={isDraw}
        scores={activeScores}
        gameMode={gameMode}
        humanSymbol={activeHumanSymbol}
        onPlayAgain={handleRestartRound}
        onEndGame={handleEndGame}
        onPreviewBoard={handlePreviewBoard}
        onClose={() => setIsResultModalOpen(false)}
      />

      <HelpModal
        isOpen={isHelpModalOpen}
        onClose={handleCloseHelp}
      />

      <OnlineLeaderboardModal
        isOpen={isLeaderboardModalOpen}
        scores={activeScores}
        gameMode={gameMode}
        gridSize={gridSize}
        role={onlineRole}
        humanSymbol={activeHumanSymbol}
        roomCode={roomCode}
        opponentExited={onlineOpponentExited}
        onBackToGame={handleBackToGame}
        onExitGame={handleEndGame}
        onClose={() => setIsLeaderboardModalOpen(false)}
      />
    </>
  );
}
