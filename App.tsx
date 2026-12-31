import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  BurstEffect,
  Coordinate,
  Difficulty,
  Direction,
  FoodItem,
  GameStatus,
  MathChallenge,
  PlayerProgress,
  SessionStats,
  SnakeSkin,
} from './types';
import {
  DIRECTIONS,
  MAX_LIVES,
  STARTING_LIVES,
  DIFFICULTY_SETTINGS,
} from './constants';
import {
  SNAKE_SKINS,
  evaluateNewUnlocks,
  getSkinById,
  loadPlayerProgress,
  savePlayerProgress,
} from './data/snakeSkins';
import GameBoard from './components/GameBoard';
import ControlPad from './components/ControlPad';
import ExplanationModal from './components/ExplanationModal';
import CharactersModal, { SnakePreview } from './components/CharactersModal';
import { generateMathChallenges, generateProceduralChallenges } from './services/geminiService';
import {
  initAudio,
  playSuccess,
  playFailure,
  playGameOver,
  playBonus,
  playUnlock,
  setAudioMuted,
} from './services/audioService';
import {
  Heart,
  Trophy,
  RotateCcw,
  Home,
  Pause,
  Play,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Gamepad2,
  Maximize2,
  Minimize2,
  Award,
  Zap,
  Sparkles,
} from 'lucide-react';

interface GridDims {
  cols: number;
  rows: number;
  cellSize: number;
}

const HIGH_SCORE_KEY = 'viboritamath_high_score_v1';
const MUTED_KEY = 'viboritamath_muted_v1';

const getInitialHighScore = (): number => {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
};

const getInitialMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTED_KEY) === 'true';
  } catch {
    return false;
  }
};

const getHintSubstitution = (challenge: MathChallenge): string => {
  return challenge.formula.replace(/n/gi, `(${challenge.targetN})`);
};

const getStreakMultiplier = (streak: number): number => {
  if (streak >= 8) return 3;
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  return 1;
};

const computeGridDims = (width: number, height: number): GridDims => {
  const safeW = Math.max(280, width);
  const safeH = Math.max(280, height);
  const targetCell = safeW < 640 ? 44 : safeW < 1024 ? 58 : 66;
  const cols = Math.max(7, Math.min(28, Math.round(safeW / targetCell)));
  const rows = Math.max(7, Math.min(20, Math.round(safeH / targetCell)));
  const cellSize = Math.min(safeW / cols, safeH / rows);
  return { cols, rows, cellSize };
};

const getCenteredSnake = (cols: number, rows: number, length = 3): Coordinate[] => {
  const targetLen = Math.max(3, Math.min(length, cols * rows - 1));
  const cx = Math.floor(cols / 2);
  const cy = Math.max(1, Math.floor(rows / 2));

  const segments: Coordinate[] = [{ x: cx, y: cy }];
  const used = new Set<string>([`${cx},${cy}`]);

  const tryAdd = (x: number, y: number): boolean => {
    if (x < 0 || x >= cols || y < 0 || y >= rows) return false;
    const key = `${x},${y}`;
    if (used.has(key)) return false;
    used.add(key);
    segments.push({ x, y });
    return true;
  };

  // Start trailing downward from the head so UP is always open and starter spawns straight
  let x = cx;
  let y = cy;
  if (segments.length < targetLen && y + 1 < rows) {
    y += 1;
    tryAdd(x, y);
  }
  if (segments.length < targetLen && y + 1 < rows) {
    y += 1;
    tryAdd(x, y);
  }

  // Serpentine fold across the lower half first
  let dirX = -1;
  while (segments.length < targetLen) {
    const nextX = x + dirX;
    if (nextX >= 0 && nextX < cols && !used.has(`${nextX},${y}`)) {
      x = nextX;
      tryAdd(x, y);
    } else if (y + 1 < rows && !used.has(`${x},${y + 1}`)) {
      y += 1;
      tryAdd(x, y);
      dirX *= -1;
    } else {
      break;
    }
  }

  // If the board is very full, continue folding into remaining valid neighbors
  let guard = 0;
  while (segments.length < targetLen && guard < cols * rows * 2) {
    guard++;
    const tail = segments[segments.length - 1];
    const neighbors: Coordinate[] = [
      { x: tail.x - 1, y: tail.y },
      { x: tail.x + 1, y: tail.y },
      { x: tail.x, y: tail.y - 1 },
      { x: tail.x, y: tail.y + 1 },
    ];
    let added = false;
    for (const n of neighbors) {
      if (tryAdd(n.x, n.y)) {
        added = true;
        break;
      }
    }
    if (!added) break;
  }

  return segments;
};

const App: React.FC = () => {
  const arenaRef = useRef<HTMLDivElement>(null);
  const [gridDims, setGridDims] = useState<GridDims>(() =>
    typeof window !== 'undefined'
      ? computeGridDims(window.innerWidth, Math.max(300, window.innerHeight - 56))
      : { cols: 16, rows: 10, cellSize: 60 }
  );
  const gridDimsRef = useRef<GridDims>(gridDims);
  gridDimsRef.current = gridDims;

  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.MENU);
  const [snake, setSnake] = useState<Coordinate[]>(() =>
    getCenteredSnake(gridDims.cols, gridDims.rows)
  );
  const [direction, setDirection] = useState<Direction>('UP');
  const [nextDirection, setNextDirection] = useState<Direction>('UP');
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [bonusItem, setBonusItem] = useState<Coordinate | null>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [highScore, setHighScore] = useState<number>(getInitialHighScore);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [speed, setSpeed] = useState<number>(DIFFICULTY_SETTINGS.MEDIUM.initialSpeed);
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [muted, setMuted] = useState<boolean>(getInitialMuted);
  const [showHint, setShowHint] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [burst, setBurst] = useState<BurstEffect | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  // 30 Unlockable Characters State
  const [progress, setProgress] = useState<PlayerProgress>(loadPlayerProgress);
  const progressRef = useRef<PlayerProgress>(progress);
  progressRef.current = progress;
  const [charactersOpen, setCharactersOpen] = useState(false);
  const [charactersInitialTier, setCharactersInitialTier] = useState<Difficulty>('EASY');
  const [runUnlocks, setRunUnlocks] = useState<SnakeSkin[]>([]);

  const [stats, setStats] = useState<SessionStats>({
    solved: 0,
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
  });

  const [challenges, setChallenges] = useState<MathChallenge[]>([]);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [feedback, setFeedback] = useState<{
    id: number;
    msg: string;
    type: 'success' | 'error' | 'bonus' | 'unlock';
  } | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  const selectedSkin = getSkinById(progress.selectedSkinId);

  // Measure the full-screen arena dynamically for desktop, tablet, and mobile
  useEffect(() => {
    const el = arenaRef.current;
    if (!el) return;

    const updateDims = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 100 || rect.height < 100) return;
      const next = computeGridDims(rect.width, rect.height);
      const prev = gridDimsRef.current;

      if (
        next.cols !== prev.cols ||
        next.rows !== prev.rows ||
        Math.abs(next.cellSize - prev.cellSize) > 1
      ) {
        gridDimsRef.current = next;
        setGridDims(next);

        if (next.cols !== prev.cols || next.rows !== prev.rows) {
          setSnake((cur) => {
            if (cur.some((seg) => seg.x >= next.cols || seg.y >= next.rows || seg.x < 0 || seg.y < 0)) {
              return getCenteredSnake(next.cols, next.rows, cur.length);
            }
            return cur;
          });
          setFoodItems((items) =>
            items.map((item) => ({
              ...item,
              position: {
                x: Math.min(next.cols - 1, Math.max(0, item.position.x)),
                y: Math.min(next.rows - 1, Math.max(0, item.position.y)),
              },
            }))
          );
          setBonusItem((b) =>
            b
              ? {
                  x: Math.min(next.cols - 1, Math.max(0, b.x)),
                  y: Math.min(next.rows - 1, Math.max(0, b.y)),
                }
              : null
          );
        }
      }
    };

    updateDims();
    const observer = new ResizeObserver(updateDims);
    observer.observe(el);
    window.addEventListener('resize', updateDims);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateDims);
    };
  }, []);

  useEffect(() => {
    if (gameStatus === GameStatus.MENU) {
      setSnake(getCenteredSnake(gridDims.cols, gridDims.rows));
    }
  }, [gameStatus, gridDims.cols, gridDims.rows]);

  useEffect(() => {
    setCanFullscreen(Boolean(document.fullscreenEnabled));
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const enterFullscreenSilently = useCallback(() => {
    try {
      if (document.fullscreenEnabled && !document.fullscreenElement) {
        const res = document.documentElement.requestFullscreen();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
    } catch {
      // Fullscreen may be blocked by hosting iframe
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted by hosting frame
    }
  }, []);

  useEffect(() => {
    setAudioMuted(muted);
    try {
      localStorage.setItem(MUTED_KEY, String(muted));
    } catch {
      // Ignore storage errors
    }
  }, [muted]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback(
    (msg: string, type: 'success' | 'error' | 'bonus' | 'unlock', duration = 1200) => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setFeedback({ id: Date.now(), msg, type });
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, duration);
    },
    []
  );

  const triggerBurst = useCallback((x: number, y: number, color: string) => {
    if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
    setBurst({ id: Date.now(), x, y, color });
    burstTimerRef.current = window.setTimeout(() => {
      setBurst(null);
    }, 450);
  }, []);

  const updateHighScore = useCallback((nextScore: number) => {
    setHighScore((prev) => {
      if (nextScore > prev) {
        setIsNewRecord(true);
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(nextScore));
        } catch {
          // Ignore storage errors
        }
        return nextScore;
      }
      return prev;
    });
  }, []);

  const handleSelectSkin = useCallback((skinId: string) => {
    const updated: PlayerProgress = {
      ...progressRef.current,
      selectedSkinId: skinId,
    };
    progressRef.current = updated;
    setProgress(updated);
    savePlayerProgress(updated);
  }, []);

  const openCharacters = useCallback((tier: Difficulty) => {
    setCharactersInitialTier(tier);
    setGameStatus((prev) => (prev === GameStatus.PLAYING ? GameStatus.PAUSED : prev));
    setCharactersOpen(true);
  }, []);

  const recordDifficultyProgress = useCallback(
    (diff: Difficulty, addedSolved: number, candidateScore: number, candidateStreak: number) => {
      const cur = progressRef.current;
      const curDiff = cur.byDifficulty[diff];
      const draft: PlayerProgress = {
        ...cur,
        byDifficulty: {
          ...cur.byDifficulty,
          [diff]: {
            totalSolved: curDiff.totalSolved + addedSolved,
            bestScore: Math.max(curDiff.bestScore, candidateScore),
            bestStreak: Math.max(curDiff.bestStreak, candidateStreak),
          },
        },
      };

      const { nextProgress, newlyUnlocked } = evaluateNewUnlocks(draft);
      progressRef.current = nextProgress;
      setProgress(nextProgress);
      savePlayerProgress(nextProgress);

      if (newlyUnlocked.length > 0) {
        playUnlock();
        setRunUnlocks((prev) => {
          const seen = new Set(prev.map((s) => s.id));
          return [...prev, ...newlyUnlocked.filter((s) => !seen.has(s.id))];
        });
        showFeedback(
          newlyUnlocked.length === 1
            ? `¡Desbloqueaste a ${newlyUnlocked[0].name}!`
            : `¡${newlyUnlocked.length} nuevas víboras desbloqueadas!`,
          'unlock',
          1900
        );
        return true;
      }
      return false;
    },
    [showFeedback]
  );

  const getRandomEmptyPosition = useCallback(
    (
      currentSnake: Coordinate[],
      currentFood: FoodItem[],
      currentBonus: Coordinate | null,
      dims: GridDims = gridDimsRef.current
    ): Coordinate => {
      let newPos: Coordinate = { x: 0, y: 0 };
      let isOccupied = true;
      let attempts = 0;
      const head = currentSnake[0];
      const SAFE_RADIUS = 3;

      do {
        newPos = {
          x: Math.floor(Math.random() * dims.cols),
          y: Math.floor(Math.random() * dims.rows),
        };
        const inSnake = currentSnake.some((s) => s.x === newPos.x && s.y === newPos.y);
        const inFood = currentFood.some((f) => f.position.x === newPos.x && f.position.y === newPos.y);
        const inBonus = Boolean(currentBonus && currentBonus.x === newPos.x && currentBonus.y === newPos.y);
        const dist = Math.abs(newPos.x - head.x) + Math.abs(newPos.y - head.y);
        isOccupied = inSnake || inFood || inBonus || dist < SAFE_RADIUS;
        attempts++;
      } while (isOccupied && attempts < 180);

      if (attempts >= 180) {
        attempts = 0;
        do {
          newPos = {
            x: Math.floor(Math.random() * dims.cols),
            y: Math.floor(Math.random() * dims.rows),
          };
          const inSnake = currentSnake.some((s) => s.x === newPos.x && s.y === newPos.y);
          const inFood = currentFood.some((f) => f.position.x === newPos.x && f.position.y === newPos.y);
          const inBonus = Boolean(currentBonus && currentBonus.x === newPos.x && currentBonus.y === newPos.y);
          isOccupied = inSnake || inFood || inBonus;
          attempts++;
        } while (isOccupied && attempts < 120);
      }

      return newPos;
    },
    []
  );

  const spawnFood = useCallback(
    (
      challenge: MathChallenge,
      snakeOverride?: Coordinate[],
      livesOverride?: number,
      bonusOverride?: Coordinate | null
    ) => {
      if (!challenge) return;

      const dims = gridDimsRef.current;
      const snakeRef = snakeOverride ?? snake;
      const livesRef = livesOverride ?? lives;
      const bonusRef = bonusOverride === undefined ? bonusItem : bonusOverride;

      const items: FoodItem[] = [];
      items.push({
        id: 'correct',
        position: getRandomEmptyPosition(snakeRef, [], bonusRef, dims),
        value: challenge.correctAnswer,
        isCorrect: true,
      });

      challenge.distractors.forEach((val, idx) => {
        items.push({
          id: `wrong-${idx}`,
          position: getRandomEmptyPosition(snakeRef, items, bonusRef, dims),
          value: val,
          isCorrect: false,
        });
      });

      setFoodItems(items);

      if (livesRef < MAX_LIVES && Math.random() < 0.45) {
        setBonusItem(getRandomEmptyPosition(snakeRef, items, null, dims));
      } else {
        setBonusItem(null);
      }
    },
    [getRandomEmptyPosition, snake, lives, bonusItem]
  );

  const startGame = (selectedDifficulty: Difficulty = difficulty) => {
    enterFullscreenSilently();
    initAudio();
    setDifficulty(selectedDifficulty);
    setCharactersOpen(false);

    const dims = gridDimsRef.current;
    const startSnake = getCenteredSnake(dims.cols, dims.rows);
    setSnake(startSnake);
    setDirection('UP');
    setNextDirection('UP');
    scoreRef.current = 0;
    setScore(0);
    setIsNewRecord(false);
    setLives(STARTING_LIVES);
    setBonusItem(null);
    setShowHint(false);
    setShakeKey(0);
    setBurst(null);
    setRunUnlocks([]);
    setStats({ solved: 0, mistakes: 0, streak: 0, bestStreak: 0 });

    const config = DIFFICULTY_SETTINGS[selectedDifficulty];
    setSpeed(config.initialSpeed);
    setCurrentChallengeIndex(0);
    setFeedback(null);

    const initialChallenges = generateProceduralChallenges(5, selectedDifficulty);
    setChallenges(initialChallenges);
    spawnFood(initialChallenges[0], startSnake, STARTING_LIVES, null);

    setGameStatus(GameStatus.PLAYING);

    generateMathChallenges(10, selectedDifficulty)
      .then((aiChallenges) => {
        setChallenges((prev) => [...prev, ...aiChallenges]);
      })
      .catch((err) => {
        console.error('Background fetch failed', err);
      });
  };

  const restartGame = () => {
    startGame(difficulty);
  };

  const togglePause = useCallback(() => {
    setGameStatus((prev) => {
      if (prev === GameStatus.PLAYING) return GameStatus.PAUSED;
      if (prev === GameStatus.PAUSED) return GameStatus.PLAYING;
      return prev;
    });
  }, []);

  const goToMenu = () => {
    setFeedback(null);
    setShowHint(false);
    setCharactersOpen(false);
    setGameStatus(GameStatus.MENU);
  };

  const handleGameOver = useCallback(() => {
    playGameOver();
    setGameStatus(GameStatus.GAME_OVER);
  }, []);

  const triggerMistake = useCallback(
    (label: string, resetPosition: boolean) => {
      setShakeKey((k) => k + 1);
      setStats((prev) => ({
        ...prev,
        mistakes: prev.mistakes + 1,
        streak: 0,
      }));
      if (lives > 1) {
        playFailure();
        setLives((l) => l - 1);
        if (resetPosition) {
          const dims = gridDimsRef.current;
          setSnake((cur) => getCenteredSnake(dims.cols, dims.rows, cur.length));
          setDirection('UP');
          setNextDirection('UP');
        }
        showFeedback(label, 'error');
      } else {
        setLives(0);
        showFeedback(label, 'error');
        handleGameOver();
      }
    },
    [lives, showFeedback, handleGameOver]
  );

  const handleEat = useCallback(
    (item: FoodItem, projectedSnake: Coordinate[]) => {
      if (item.isCorrect) {
        setShowHint(false);
        const nextStreak = stats.streak + 1;
        const multiplier = getStreakMultiplier(nextStreak);
        const points = Math.round(100 * multiplier);
        const nextScore = scoreRef.current + points;
        const nextSolved = stats.solved + 1;
        const prevLevel = Math.floor(stats.solved / 3) + 1;
        const nextLevel = Math.floor(nextSolved / 3) + 1;

        scoreRef.current = nextScore;
        setScore(nextScore);
        updateHighScore(nextScore);

        playSuccess(nextStreak);
        triggerBurst(item.position.x, item.position.y, selectedSkin.bodyColors[0]);

        setStats((prev) => ({
          ...prev,
          solved: nextSolved,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
        }));

        const unlockedAny = recordDifficultyProgress(difficulty, 1, nextScore, nextStreak);
        if (!unlockedAny) {
          if (nextLevel > prevLevel) {
            showFeedback(`¡Nivel ${nextLevel}! Más rápido · +${points}`, 'success', 1350);
          } else if (multiplier > 1) {
            showFeedback(`¡Racha ×${multiplier}! +${points}`, 'success', 1150);
          } else {
            showFeedback(`Correcto · +${points}`, 'success', 1000);
          }
        }

        const cfg = DIFFICULTY_SETTINGS[difficulty];
        setSpeed((prev) => Math.max(cfg.minSpeed, prev - cfg.decrement));

        const nextIndex = currentChallengeIndex + 1;
        let nextChallenge: MathChallenge;

        if (nextIndex >= challenges.length) {
          const moreLocal = generateProceduralChallenges(5, difficulty);
          setChallenges((prev) => [...prev, ...moreLocal]);
          nextChallenge = moreLocal[0];
        } else {
          nextChallenge = challenges[nextIndex];
        }

        setCurrentChallengeIndex(nextIndex);
        spawnFood(nextChallenge, projectedSnake, lives);
        return true;
      } else {
        triggerMistake('Respuesta incorrecta · −1 vida', false);
        return false;
      }
    },
    [
      stats.streak,
      stats.solved,
      selectedSkin.bodyColors,
      difficulty,
      currentChallengeIndex,
      challenges,
      lives,
      updateHighScore,
      triggerBurst,
      recordDifficultyProgress,
      showFeedback,
      spawnFood,
      triggerMistake,
    ]
  );

  const moveSnake = useCallback(() => {
    if (gameStatus !== GameStatus.PLAYING) return;

    const dims = gridDimsRef.current;
    setDirection(nextDirection);
    const head = snake[0];
    const vector = DIRECTIONS[nextDirection];
    const newHead = { x: head.x + vector.x, y: head.y + vector.y };

    if (
      newHead.x < 0 ||
      newHead.x >= dims.cols ||
      newHead.y < 0 ||
      newHead.y >= dims.rows
    ) {
      triggerMistake('Tocaste el borde · −1 vida', true);
      return;
    }

    if (snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      triggerMistake('Colisión · −1 vida', true);
      return;
    }

    if (bonusItem && bonusItem.x === newHead.x && bonusItem.y === newHead.y) {
      triggerBurst(bonusItem.x, bonusItem.y, '#F43F5E');
      if (lives < MAX_LIVES) {
        playBonus();
        setLives((l) => Math.min(MAX_LIVES, l + 1));
        showFeedback('Vida extra recuperada', 'bonus', 1200);
      } else {
        playSuccess(stats.streak + 1);
        const nextScore = scoreRef.current + 75;
        scoreRef.current = nextScore;
        setScore(nextScore);
        updateHighScore(nextScore);
        recordDifficultyProgress(difficulty, 0, nextScore, stats.streak);
        showFeedback('Bono extra · +75', 'bonus', 1100);
      }
      setBonusItem(null);
    }

    const eatenItem = foodItems.find(
      (f) => f.position.x === newHead.x && f.position.y === newHead.y
    );

    let grow = false;
    const projectedSnake = [newHead, ...snake];
    if (eatenItem) {
      grow = handleEat(eatenItem, projectedSnake);
    }

    if (!grow) {
      projectedSnake.pop();
    }
    setSnake(projectedSnake);
  }, [
    snake,
    nextDirection,
    gameStatus,
    foodItems,
    lives,
    bonusItem,
    stats.streak,
    difficulty,
    triggerMistake,
    triggerBurst,
    showFeedback,
    updateHighScore,
    recordDifficultyProgress,
    handleEat,
  ]);

  useEffect(() => {
    if (gameStatus === GameStatus.PLAYING) {
      const intervalId = window.setInterval(moveSnake, speed);
      return () => window.clearInterval(intervalId);
    }
  }, [moveSnake, gameStatus, speed]);

  const handleDirectionChange = useCallback(
    (dir: Direction) => {
      if (gameStatus !== GameStatus.PLAYING) return;
      if (dir === 'UP' && direction !== 'DOWN') setNextDirection('UP');
      if (dir === 'DOWN' && direction !== 'UP') setNextDirection('DOWN');
      if (dir === 'LEFT' && direction !== 'RIGHT') setNextDirection('LEFT');
      if (dir === 'RIGHT' && direction !== 'LEFT') setNextDirection('RIGHT');
    },
    [direction, gameStatus]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (charactersOpen) {
          e.preventDefault();
          setCharactersOpen(false);
          return;
        }
        if (gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.PAUSED) {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (e.key === ' ' || e.code === 'Space') {
        if (charactersOpen) return;
        if (gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.PAUSED) {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (gameStatus !== GameStatus.PLAYING || charactersOpen) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          handleDirectionChange('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          handleDirectionChange('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          handleDirectionChange('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          handleDirectionChange('RIGHT');
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStatus, charactersOpen, handleDirectionChange, togglePause]);

  const onTouchStart = (e: React.TouchEvent) => {
    if (gameStatus !== GameStatus.PLAYING || charactersOpen) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || gameStatus !== GameStatus.PLAYING || charactersOpen) return;

    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
    };

    const diffX = touchEnd.x - touchStartRef.current.x;
    const diffY = touchEnd.y - touchStartRef.current.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);
    const MIN_SWIPE_DISTANCE = 24;

    if (Math.max(absDiffX, absDiffY) > MIN_SWIPE_DISTANCE) {
      if (absDiffX > absDiffY) {
        handleDirectionChange(diffX > 0 ? 'RIGHT' : 'LEFT');
      } else {
        handleDirectionChange(diffY > 0 ? 'DOWN' : 'UP');
      }
    }

    touchStartRef.current = null;
  };

  const currentChallenge = challenges[currentChallengeIndex];
  const totalAttempts = stats.solved + stats.mistakes;
  const accuracy = totalAttempts > 0 ? Math.round((stats.solved / totalAttempts) * 100) : 100;
  const currentLevel = Math.floor(stats.solved / 3) + 1;
  const currentMultiplier = getStreakMultiplier(stats.streak);
  const isActiveOrPaused = gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.PAUSED;

  return (
    <div
      className="fixed inset-0 h-[100dvh] w-screen bg-[#F6F8FB] text-slate-900 flex flex-col overflow-hidden select-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Ultra-Compact Full-Width Top Bar */}
      <header className="h-12 sm:h-14 shrink-0 bg-white border-b border-slate-200 px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-3 z-30">
        {/* Left: Brand */}
        <button
          type="button"
          onClick={goToMenu}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
          aria-label="Ir al menú principal de ViboritaMath"
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: selectedSkin.headColor,
              boxShadow: `0 2px 0 ${selectedSkin.headShadow}`,
            }}
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 11.5H8.5C9.88071 11.5 11 10.3807 11 9V7C11 5.61929 9.88071 4.5 8.5 4.5H5.5"
                stroke="white"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12.5" cy="4.5" r="2" fill="#BFDBFE" />
            </svg>
          </span>
          <span className="hidden sm:inline text-base font-extrabold tracking-tight text-slate-900">
            ViboritaMath
          </span>
        </button>

        {/* Center: Live Math Formula */}
        {isActiveOrPaused && currentChallenge ? (
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <span className="font-mono text-base sm:text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
              {currentChallenge.formula}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="font-mono text-base sm:text-xl font-bold text-brand-700 tabular-nums whitespace-nowrap">
              n={currentChallenge.targetN}
            </span>
            {showHint && (
              <span className="hidden md:inline font-mono text-sm font-semibold text-brand-600 tabular-nums whitespace-nowrap">
                → {getHintSubstitution(currentChallenge)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              aria-label={showHint ? 'Ocultar pista' : 'Ver pista'}
              title={showHint ? 'Ocultar pista' : 'Ver pista'}
              className={`h-8 w-8 sm:w-auto sm:px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                showHint
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span className="hidden xl:inline">Pista</span>
            </button>
          </div>
        ) : (
          <span className="text-xs font-medium text-slate-500 hidden sm:inline">
            Sucesiones aritméticas
          </span>
        )}

        {/* Right: Speed Level, Combo, Score, Lives & Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {isActiveOrPaused && (
            <div className="flex items-center gap-2 sm:gap-2.5 pr-1 sm:pr-2 border-r border-slate-200 tabular-nums">
              <div
                className="hidden md:flex items-center gap-1 text-xs font-semibold text-slate-600"
                title="Nivel de velocidad"
              >
                <Zap className="w-3.5 h-3.5 text-brand-600" strokeWidth={2.2} />
                <span className="font-mono">Nv.{currentLevel}</span>
              </div>

              {currentMultiplier > 1 && (
                <span className="hidden sm:inline font-mono text-xs font-bold text-emerald-700">
                  ×{currentMultiplier}
                </span>
              )}

              <div className="flex items-center gap-1" title={`Récord: ${highScore}`}>
                <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" strokeWidth={2.2} />
                <span className="font-mono text-sm font-bold text-slate-900">{score}</span>
              </div>

              <div
                className="hidden lg:flex items-center gap-0.5"
                aria-label={`${lives} de ${MAX_LIVES} vidas`}
              >
                {Array.from({ length: MAX_LIVES }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < lives ? 'text-rose-500 fill-rose-500' : 'text-slate-200 fill-slate-200'
                    }`}
                  />
                ))}
              </div>
              <div className="flex lg:hidden items-center gap-1" aria-label={`${lives} vidas`}>
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span className="font-mono text-xs font-bold text-slate-700">{lives}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => openCharacters(difficulty)}
            aria-label="Abrir colección de víboras"
            title="Víboras"
            className="h-8 px-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Award className="w-4 h-4 text-emerald-600" />
            <span className="hidden md:inline font-mono">
              {progress.unlockedIds.length}/{SNAKE_SKINS.length}
            </span>
          </button>

          {isActiveOrPaused && (
            <button
              type="button"
              onClick={() => setShowPad((p) => !p)}
              aria-label={showPad ? 'Ocultar controles táctiles' : 'Mostrar controles táctiles'}
              title={showPad ? 'Ocultar controles táctiles' : 'Mostrar controles táctiles'}
              className={`h-8 w-8 rounded-lg transition-colors flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                showPad ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            title={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="h-8 w-8 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {isActiveOrPaused && (
            <>
              <button
                type="button"
                onClick={togglePause}
                aria-label={gameStatus === GameStatus.PAUSED ? 'Reanudar partida' : 'Pausar partida'}
                title={gameStatus === GameStatus.PAUSED ? 'Reanudar (Esc / Espacio)' : 'Pausar (Esc / Espacio)'}
                className="h-8 w-8 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {gameStatus === GameStatus.PAUSED ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={restartGame}
                aria-label="Reiniciar partida"
                title="Reiniciar partida"
                className="hidden sm:flex h-8 w-8 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          {canFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
              title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
              className="h-8 w-8 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </header>

      {/* Mobile inline hint strip only when hint is toggled on */}
      {isActiveOrPaused && showHint && currentChallenge && (
        <div className="md:hidden shrink-0 bg-brand-50 border-b border-brand-100 px-3 py-1 text-center">
          <span className="font-mono text-xs font-semibold text-brand-700 tabular-nums">
            Pista: {getHintSubstitution(currentChallenge)}
          </span>
        </div>
      )}

      {/* 100% Full-Screen Edge-to-Edge Playable Grid */}
      <main
        ref={arenaRef}
        className="relative flex-1 min-h-0 min-w-0 w-full h-full overflow-hidden"
      >
        <GameBoard
          snake={snake}
          direction={direction}
          foodItems={foodItems}
          bonusItem={bonusItem}
          cols={gridDims.cols}
          rows={gridDims.rows}
          cellSize={gridDims.cellSize}
          shakeKey={shakeKey}
          skin={selectedSkin}
          burst={burst}
        />

        {/* Floating non-blocking feedback toast */}
        {feedback && (
          <div
            key={feedback.id}
            role="status"
            aria-live="polite"
            className={`animate-vm-toast pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl border shadow-lg whitespace-nowrap ${
              feedback.type === 'success'
                ? 'bg-emerald-50/95 text-emerald-800 border-emerald-200 backdrop-blur-sm'
                : feedback.type === 'unlock'
                  ? 'bg-amber-50/95 text-amber-900 border-amber-300 backdrop-blur-sm'
                  : feedback.type === 'bonus'
                    ? 'bg-rose-50/95 text-rose-800 border-rose-200 backdrop-blur-sm'
                    : 'bg-red-50/95 text-red-800 border-red-200 backdrop-blur-sm'
            }`}
          >
            {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            {feedback.type === 'unlock' && <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />}
            {feedback.type === 'bonus' && <Heart className="w-4 h-4 text-rose-500 fill-rose-500 shrink-0" />}
            {feedback.type === 'error' && <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />}
            <span>{feedback.msg}</span>
          </div>
        )}

        {/* Optional Floating Directional Pad */}
        {isActiveOrPaused && showPad && (
          <div className="absolute bottom-4 right-4 z-30 bg-white/85 backdrop-blur-md p-2.5 rounded-2xl border border-slate-200/90 shadow-xl">
            <ControlPad
              onDirectionChange={handleDirectionChange}
              disabled={gameStatus !== GameStatus.PLAYING}
            />
          </div>
        )}
      </main>

      {/* Start / Menu Modal */}
      {gameStatus === GameStatus.MENU && !charactersOpen && (
        <ExplanationModal
          initialDifficulty={difficulty}
          highScore={highScore}
          selectedSkin={selectedSkin}
          progress={progress}
          onOpenCharacters={openCharacters}
          onStart={startGame}
        />
      )}

      {/* Pause Overlay */}
      {gameStatus === GameStatus.PAUSED && !charactersOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] flex items-center justify-center z-40 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 max-w-sm w-full shadow-[0_24px_60px_-20px_rgba(15,23,42,0.28)] animate-vm-pop-in text-center">
            <p className="text-xs font-semibold text-slate-500 mb-1.5 tabular-nums">
              En pausa <span className="mx-1 text-slate-300">·</span> Nivel {currentLevel}{' '}
              <span className="mx-1 text-slate-300">·</span> {DIFFICULTY_SETTINGS[difficulty].label}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-5">
              Tómate un respiro
            </h2>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={togglePause}
                className="w-full py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[1px] active:shadow-[0_2px_0_0_#1E3A8A] transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-500"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Reanudar</span>
              </button>
              <button
                type="button"
                onClick={() => openCharacters(difficulty)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <Award className="w-4 h-4 text-emerald-600" />
                <span>
                  Víboras ({progress.unlockedIds.length}/{SNAKE_SKINS.length})
                </span>
              </button>
              <button
                type="button"
                onClick={restartGame}
                className="w-full py-2.5 px-4 rounded-xl text-slate-700 hover:bg-slate-100 text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar</span>
              </button>
              <button
                type="button"
                onClick={goToMenu}
                className="w-full py-2.5 px-4 rounded-xl text-slate-600 hover:bg-slate-100 text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                <span>Cambiar dificultad</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Summary Modal */}
      {gameStatus === GameStatus.GAME_OVER && !charactersOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[3px] flex items-center justify-center z-40 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] animate-vm-pop-in max-h-[92dvh] overflow-y-auto">
            <p className="text-xs font-semibold text-slate-500 mb-1 tabular-nums">
              Resumen <span className="mx-1 text-slate-300">·</span>{' '}
              {DIFFICULTY_SETTINGS[difficulty].label} <span className="mx-1 text-slate-300">·</span>{' '}
              Nivel {currentLevel}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-1">
              {isNewRecord ? '¡Nuevo récord personal!' : 'Buen intento'}
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              Sigue acelerando para desbloquear las 30 víboras.
            </p>

            <div className="grid grid-cols-2 gap-4 py-4 px-4 rounded-xl bg-slate-50 border border-slate-200/80 mb-5">
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-0.5">Puntuación</p>
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">{score}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-0.5">Récord</p>
                <p className="font-mono text-2xl font-bold text-brand-700 tabular-nums">
                  {highScore}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-0.5">Mejor racha</p>
                <p className="font-mono text-lg font-semibold text-slate-800 tabular-nums">
                  {stats.bestStreak}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-0.5">Precisión</p>
                <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                  {accuracy}%
                </p>
              </div>
            </div>

            {runUnlocks.length > 0 && (
              <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs font-bold text-amber-900 mb-2">
                  Desbloqueaste {runUnlocks.length === 1 ? 'un personaje' : `${runUnlocks.length} personajes`}
                </p>
                <div className="flex flex-col gap-2">
                  {runUnlocks.slice(0, 3).map((skin) => (
                    <div key={skin.id} className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">{skin.name}</span>
                      <SnakePreview skin={skin} size="sm" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={restartGame}
                className="w-full py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[1px] active:shadow-[0_2px_0_0_#1E3A8A] transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-500"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Jugar de nuevo</span>
              </button>
              <button
                type="button"
                onClick={() => openCharacters(difficulty)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <Award className="w-4 h-4 text-emerald-600" />
                <span>
                  Ver víboras ({progress.unlockedIds.length}/{SNAKE_SKINS.length})
                </span>
              </button>
              <button
                type="button"
                onClick={goToMenu}
                className="w-full py-2.5 px-4 rounded-xl text-slate-600 hover:bg-slate-100 text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                <span>Cambiar dificultad</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 30-Character Collector Modal */}
      {charactersOpen && (
        <CharactersModal
          initialTier={charactersInitialTier}
          progress={progress}
          onSelectSkin={handleSelectSkin}
          onClose={() => setCharactersOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
