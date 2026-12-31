export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Coordinate {
  x: number;
  y: number;
}

export interface FoodItem {
  id: string;
  position: Coordinate;
  value: number;
  isCorrect: boolean;
}

export interface MathChallenge {
  formula: string; // e.g., "3n + 2"
  targetN: number; // e.g., 5
  correctAnswer: number; // e.g., 17
  distractors: number[]; // e.g., [15, 18, 12]
}

export enum GameStatus {
  MENU = 'MENU',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
  WON = 'WON',
}

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface SessionStats {
  solved: number;
  mistakes: number;
  streak: number;
  bestStreak: number;
}

export type UnlockMetric = 'default' | 'solved' | 'score' | 'streak';

export interface UnlockCondition {
  metric: UnlockMetric;
  target: number;
  difficulty: Difficulty;
  label: string;
}

export type CharacterArchetype =
  // Fácil (10)
  | 'caterpillar'
  | 'train'
  | 'chinese-dragon'
  | 'bee'
  | 'centipede'
  | 'long-cat'
  | 'dachshund'
  | 'apple-worm'
  | 'frog-chain'
  | 'duck-family'
  // Medio (10)
  | 'bullet-train'
  | 'race-car'
  | 'rocket'
  | 'shark'
  | 'eel'
  | 'robot'
  | 'music-notes'
  | 'skater'
  | 'dino'
  | 'octopus'
  // Difícil (10)
  | 'fire-dragon'
  | 'ice-dragon'
  | 'phoenix'
  | 'kitsune'
  | 'starship'
  | 'pharaoh'
  | 'comet'
  | 'samurai'
  | 'leviathan'
  | 'supreme-crown';

export interface SnakeSkin {
  id: string;
  name: string;
  tier: Difficulty;
  archetype: CharacterArchetype;
  subtitle: string;
  headColor: string;
  bodyColors: [string, string, string];
  accentColor: string;
  eyeColor: string;
  pupilColor: string;
  headShadow: string;
  unlock: UnlockCondition;
}

export interface DifficultyProgress {
  totalSolved: number;
  bestScore: number;
  bestStreak: number;
}

export interface PlayerProgress {
  selectedSkinId: string;
  byDifficulty: Record<Difficulty, DifficultyProgress>;
  unlockedIds: string[];
}

export interface BurstEffect {
  id: number;
  x: number;
  y: number;
  color: string;
}
