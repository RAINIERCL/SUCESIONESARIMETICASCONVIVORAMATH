export const GRID_SIZE = 12;
export const INITIAL_SPEED = 200; // ms per frame
export const MIN_SPEED = 65;
export const MAX_LIVES = 5;
export const STARTING_LIVES = 3;

export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export const DIFFICULTY_SETTINGS = {
  EASY: {
    label: 'Fácil',
    initialSpeed: 235,
    decrement: 9,
    minSpeed: 90,
    range: 'n hasta 10 · acelera rápido',
    description: 'Fórmulas accesibles con aceleración constante para mantener el ritmo.',
  },
  MEDIUM: {
    label: 'Medio',
    initialSpeed: 190,
    decrement: 10,
    minSpeed: 76,
    range: 'n hasta 10 · ritmo ágil',
    description: 'Sucesiones lineales dinámicas que suben de velocidad en cada racha.',
  },
  HARD: {
    label: 'Difícil',
    initialSpeed: 145,
    decrement: 11,
    minSpeed: 65,
    range: 'n hasta 15 · máxima adrenalina',
    description: 'Alta velocidad desde el arranque y expresiones con números grandes.',
  },
} as const;