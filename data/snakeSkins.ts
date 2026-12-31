import { Difficulty, DifficultyProgress, PlayerProgress, SnakeSkin } from '../types';

export const PROGRESS_STORAGE_KEY = 'viboritamath_progress_v2';

// Set to true only during local preview to temporarily unlock all 30 characters
export const UNLOCK_ALL_PREVIEW = false;

export const SNAKE_SKINS: SnakeSkin[] = [
  // ===================== FÁCIL (10 personajes únicos) =====================
  {
    id: 'easy-oruga',
    name: 'Oruga Glotona',
    tier: 'EASY',
    archetype: 'caterpillar',
    subtitle: 'Antenas y patitas',
    headColor: '#16A34A',
    bodyColors: ['#22C55E', '#4ADE80', '#86EFAC'],
    accentColor: '#F472B6',
    eyeColor: '#FFFFFF',
    pupilColor: '#14532D',
    headShadow: 'rgba(22, 163, 74, 0.42)',
    unlock: { metric: 'default', target: 0, difficulty: 'EASY', label: 'Inicial' },
  },
  {
    id: 'easy-tren',
    name: 'Trencito Express',
    tier: 'EASY',
    archetype: 'train',
    subtitle: 'Locomotora y vagones',
    headColor: '#DC2626',
    bodyColors: ['#2563EB', '#F59E0B', '#0F766E'],
    accentColor: '#FDE047',
    eyeColor: '#FEF9C3',
    pupilColor: '#1E293B',
    headShadow: 'rgba(220, 38, 38, 0.4)',
    unlock: { metric: 'default', target: 0, difficulty: 'EASY', label: 'Inicial' },
  },
  {
    id: 'easy-dragon-chino',
    name: 'Dragón Festivo',
    tier: 'EASY',
    archetype: 'chinese-dragon',
    subtitle: 'Cuernos y bigotes',
    headColor: '#B91C1C',
    bodyColors: ['#DC2626', '#EA580C', '#F59E0B'],
    accentColor: '#FACC15',
    eyeColor: '#FEF08A',
    pupilColor: '#450A0A',
    headShadow: 'rgba(185, 28, 28, 0.45)',
    unlock: { metric: 'solved', target: 4, difficulty: 'EASY', label: '4 aciertos en Fácil' },
  },
  {
    id: 'easy-abeja',
    name: 'Abeja Turbo',
    tier: 'EASY',
    archetype: 'bee',
    subtitle: 'Alas y aguijón',
    headColor: '#FACC15',
    bodyColors: ['#F59E0B', '#EAB308', '#FDE047'],
    accentColor: '#1F2937',
    eyeColor: '#FFFFFF',
    pupilColor: '#0F172A',
    headShadow: 'rgba(217, 119, 6, 0.42)',
    unlock: { metric: 'streak', target: 3, difficulty: 'EASY', label: 'Racha de 3 en Fácil' },
  },
  {
    id: 'easy-ciempies',
    name: 'Ciempiés Ninja',
    tier: 'EASY',
    archetype: 'centipede',
    subtitle: 'Cinta roja y coraza',
    headColor: '#334155',
    bodyColors: ['#475569', '#334155', '#64748B'],
    accentColor: '#EF4444',
    eyeColor: '#FFFFFF',
    pupilColor: '#0F172A',
    headShadow: 'rgba(51, 65, 85, 0.48)',
    unlock: { metric: 'score', target: 600, difficulty: 'EASY', label: '600 pts en Fácil' },
  },
  {
    id: 'easy-gato',
    name: 'Gato Largo',
    tier: 'EASY',
    archetype: 'long-cat',
    subtitle: 'Orejas y bigotes',
    headColor: '#F97316',
    bodyColors: ['#FB923C', '#FDBA74', '#FED7AA'],
    accentColor: '#FFFFFF',
    eyeColor: '#FFFFFF',
    pupilColor: '#1C1917',
    headShadow: 'rgba(234, 88, 12, 0.4)',
    unlock: { metric: 'solved', target: 8, difficulty: 'EASY', label: '8 aciertos en Fácil' },
  },
  {
    id: 'easy-salchicha',
    name: 'Perro Salchicha',
    tier: 'EASY',
    archetype: 'dachshund',
    subtitle: 'Orejas caídas y collar',
    headColor: '#92400E',
    bodyColors: ['#B45309', '#C2410C', '#92400E'],
    accentColor: '#38BDF8',
    eyeColor: '#FFFFFF',
    pupilColor: '#1C1917',
    headShadow: 'rgba(146, 64, 14, 0.45)',
    unlock: { metric: 'streak', target: 5, difficulty: 'EASY', label: 'Racha de 5 en Fácil' },
  },
  {
    id: 'easy-gusano',
    name: 'Gusano Genio',
    tier: 'EASY',
    archetype: 'apple-worm',
    subtitle: 'Gafas de estudio',
    headColor: '#0891B2',
    bodyColors: ['#06B6D4', '#22D3EE', '#67E8F9'],
    accentColor: '#F43F5E',
    eyeColor: '#FFFFFF',
    pupilColor: '#083344',
    headShadow: 'rgba(8, 145, 178, 0.42)',
    unlock: { metric: 'score', target: 1200, difficulty: 'EASY', label: '1 200 pts en Fácil' },
  },
  {
    id: 'easy-rana',
    name: 'Rana y Nenúfares',
    tier: 'EASY',
    archetype: 'frog-chain',
    subtitle: 'Lengua y hojas de río',
    headColor: '#15803D',
    bodyColors: ['#22C55E', '#16A34A', '#4ADE80'],
    accentColor: '#EC4899',
    eyeColor: '#FEF9C3',
    pupilColor: '#052E16',
    headShadow: 'rgba(21, 128, 61, 0.45)',
    unlock: { metric: 'solved', target: 15, difficulty: 'EASY', label: '15 aciertos en Fácil' },
  },
  {
    id: 'easy-pato',
    name: 'Pato y Patitos',
    tier: 'EASY',
    archetype: 'duck-family',
    subtitle: 'Fila familiar en marcha',
    headColor: '#FFFFFF',
    bodyColors: ['#FDE047', '#FACC15', '#FEF08A'],
    accentColor: '#F97316',
    eyeColor: '#1E293B',
    pupilColor: '#FFFFFF',
    headShadow: 'rgba(234, 179, 8, 0.42)',
    unlock: { metric: 'score', target: 2000, difficulty: 'EASY', label: '2 000 pts en Fácil' },
  },

  // ===================== MEDIO (10 personajes únicos) =====================
  {
    id: 'med-bala',
    name: 'Tren Bala',
    tier: 'MEDIUM',
    archetype: 'bullet-train',
    subtitle: 'Aerodinámico japonés',
    headColor: '#F8FAFC',
    bodyColors: ['#E2E8F0', '#CBD5E1', '#E2E8F0'],
    accentColor: '#0284C7',
    eyeColor: '#0F172A',
    pupilColor: '#38BDF8',
    headShadow: 'rgba(2, 132, 199, 0.35)',
    unlock: { metric: 'solved', target: 2, difficulty: 'MEDIUM', label: '2 aciertos en Medio' },
  },
  {
    id: 'med-f1',
    name: 'Fórmula Turbo',
    tier: 'MEDIUM',
    archetype: 'race-car',
    subtitle: 'Alerón y estela F1',
    headColor: '#DC2626',
    bodyColors: ['#1E293B', '#334155', '#64748B'],
    accentColor: '#FACC15',
    eyeColor: '#FFFFFF',
    pupilColor: '#0F172A',
    headShadow: 'rgba(220, 38, 38, 0.45)',
    unlock: { metric: 'solved', target: 5, difficulty: 'MEDIUM', label: '5 aciertos en Medio' },
  },
  {
    id: 'med-cohete',
    name: 'Cohete Orbital',
    tier: 'MEDIUM',
    archetype: 'rocket',
    subtitle: 'Cápsulas y propulsores',
    headColor: '#F1F5F9',
    bodyColors: ['#E2E8F0', '#F97316', '#FACC15'],
    accentColor: '#EA580C',
    eyeColor: '#38BDF8',
    pupilColor: '#0C4A6E',
    headShadow: 'rgba(234, 88, 12, 0.42)',
    unlock: { metric: 'streak', target: 3, difficulty: 'MEDIUM', label: 'Racha de 3 en Medio' },
  },
  {
    id: 'med-tiburon',
    name: 'Tiburón Cyber',
    tier: 'MEDIUM',
    archetype: 'shark',
    subtitle: 'Aletas y colmillos',
    headColor: '#0369A1',
    bodyColors: ['#0284C7', '#0EA5E9', '#38BDF8'],
    accentColor: '#E0F2FE',
    eyeColor: '#FFFFFF',
    pupilColor: '#082F49',
    headShadow: 'rgba(3, 105, 161, 0.45)',
    unlock: { metric: 'score', target: 700, difficulty: 'MEDIUM', label: '700 pts en Medio' },
  },
  {
    id: 'med-anguila',
    name: 'Anguila Volt',
    tier: 'MEDIUM',
    archetype: 'eel',
    subtitle: 'Arcos de alto voltaje',
    headColor: '#4338CA',
    bodyColors: ['#4F46E5', '#6366F1', '#22D3EE'],
    accentColor: '#FDE047',
    eyeColor: '#FEF08A',
    pupilColor: '#1E1B4B',
    headShadow: 'rgba(67, 56, 202, 0.48)',
    unlock: { metric: 'solved', target: 10, difficulty: 'MEDIUM', label: '10 aciertos en Medio' },
  },
  {
    id: 'med-robot',
    name: 'Bot Modular',
    tier: 'MEDIUM',
    archetype: 'robot',
    subtitle: 'Visor LED y núcleos',
    headColor: '#475569',
    bodyColors: ['#64748B', '#475569', '#94A3B8'],
    accentColor: '#06B6D4',
    eyeColor: '#22D3EE',
    pupilColor: '#ECFEFF',
    headShadow: 'rgba(71, 85, 105, 0.48)',
    unlock: { metric: 'streak', target: 5, difficulty: 'MEDIUM', label: 'Racha de 5 en Medio' },
  },
  {
    id: 'med-musica',
    name: 'Ritmo Beats',
    tier: 'MEDIUM',
    archetype: 'music-notes',
    subtitle: 'Audífonos y notas',
    headColor: '#7C3AED',
    bodyColors: ['#9333EA', '#C026D3', '#EC4899'],
    accentColor: '#FDE047',
    eyeColor: '#FFFFFF',
    pupilColor: '#2E1065',
    headShadow: 'rgba(124, 58, 237, 0.45)',
    unlock: { metric: 'score', target: 1400, difficulty: 'MEDIUM', label: '1 400 pts en Medio' },
  },
  {
    id: 'med-skater',
    name: 'Skater Street',
    tier: 'MEDIUM',
    archetype: 'skater',
    subtitle: 'Gorra y tablas pro',
    headColor: '#0F172A',
    bodyColors: ['#10B981', '#F59E0B', '#EC4899'],
    accentColor: '#38BDF8',
    eyeColor: '#FFFFFF',
    pupilColor: '#0F172A',
    headShadow: 'rgba(15, 23, 42, 0.45)',
    unlock: { metric: 'solved', target: 18, difficulty: 'MEDIUM', label: '18 aciertos en Medio' },
  },
  {
    id: 'med-dino',
    name: 'Velociraptor',
    tier: 'MEDIUM',
    archetype: 'dino',
    subtitle: 'Cresta de espinas',
    headColor: '#15803D',
    bodyColors: ['#16A34A', '#65A30D', '#84CC16'],
    accentColor: '#F97316',
    eyeColor: '#FEF08A',
    pupilColor: '#052E16',
    headShadow: 'rgba(21, 128, 61, 0.46)',
    unlock: { metric: 'streak', target: 7, difficulty: 'MEDIUM', label: 'Racha de 7 en Medio' },
  },
  {
    id: 'med-pulpo',
    name: 'Kraken Pop',
    tier: 'MEDIUM',
    archetype: 'octopus',
    subtitle: 'Tentáculos y ventosas',
    headColor: '#A21CAF',
    bodyColors: ['#C026D3', '#D946EF', '#F0ABFC'],
    accentColor: '#FDE047',
    eyeColor: '#FFFFFF',
    pupilColor: '#4A044E',
    headShadow: 'rgba(162, 28, 175, 0.46)',
    unlock: { metric: 'score', target: 2500, difficulty: 'MEDIUM', label: '2 500 pts en Medio' },
  },

  // ===================== DIFÍCIL (10 personajes míticos) =====================
  {
    id: 'hard-fuego',
    name: 'Dragón Infernal',
    tier: 'HARD',
    archetype: 'fire-dragon',
    subtitle: 'Alas y magma vivo',
    headColor: '#7F1D1D',
    bodyColors: ['#B91C1C', '#EA580C', '#F59E0B'],
    accentColor: '#FEF08A',
    eyeColor: '#FEF08A',
    pupilColor: '#450A0A',
    headShadow: 'rgba(127, 29, 29, 0.55)',
    unlock: { metric: 'solved', target: 2, difficulty: 'HARD', label: '2 aciertos en Difícil' },
  },
  {
    id: 'hard-hielo',
    name: 'Dragón Glacial',
    tier: 'HARD',
    archetype: 'ice-dragon',
    subtitle: 'Corona de cristal',
    headColor: '#0369A1',
    bodyColors: ['#0284C7', '#06B6D4', '#A5F3FC'],
    accentColor: '#E0F2FE',
    eyeColor: '#FFFFFF',
    pupilColor: '#0C4A6E',
    headShadow: 'rgba(3, 105, 161, 0.52)',
    unlock: { metric: 'solved', target: 5, difficulty: 'HARD', label: '5 aciertos en Difícil' },
  },
  {
    id: 'hard-fenix',
    name: 'Fénix Solar',
    tier: 'HARD',
    archetype: 'phoenix',
    subtitle: 'Plumas incandescentes',
    headColor: '#BE123C',
    bodyColors: ['#E11D48', '#F97316', '#FDE047'],
    accentColor: '#FEF08A',
    eyeColor: '#FEF9C3',
    pupilColor: '#4C0519',
    headShadow: 'rgba(190, 18, 60, 0.5)',
    unlock: { metric: 'streak', target: 3, difficulty: 'HARD', label: 'Racha de 3 en Difícil' },
  },
  {
    id: 'hard-kitsune',
    name: 'Kitsune Espiritual',
    tier: 'HARD',
    archetype: 'kitsune',
    subtitle: 'Máscara y colas místicas',
    headColor: '#F8FAFC',
    bodyColors: ['#FFFFFF', '#FECDD3', '#FB7185'],
    accentColor: '#DC2626',
    eyeColor: '#DC2626',
    pupilColor: '#1E293B',
    headShadow: 'rgba(220, 38, 38, 0.35)',
    unlock: { metric: 'score', target: 800, difficulty: 'HARD', label: '800 pts en Difícil' },
  },
  {
    id: 'hard-nave',
    name: 'Caza Estelar',
    tier: 'HARD',
    archetype: 'starship',
    subtitle: 'Cañones y plasma',
    headColor: '#1E293B',
    bodyColors: ['#334155', '#0EA5E9', '#38BDF8'],
    accentColor: '#22D3EE',
    eyeColor: '#38BDF8',
    pupilColor: '#E0F2FE',
    headShadow: 'rgba(15, 23, 42, 0.58)',
    unlock: { metric: 'solved', target: 10, difficulty: 'HARD', label: '10 aciertos en Difícil' },
  },
  {
    id: 'hard-faraon',
    name: 'Cobra Faraón',
    tier: 'HARD',
    archetype: 'pharaoh',
    subtitle: 'Tocado real y joyas',
    headColor: '#D97706',
    bodyColors: ['#B45309', '#1D4ED8', '#FACC15'],
    accentColor: '#1D4ED8',
    eyeColor: '#22D3EE',
    pupilColor: '#1E293B',
    headShadow: 'rgba(180, 83, 9, 0.5)',
    unlock: { metric: 'streak', target: 5, difficulty: 'HARD', label: 'Racha de 5 en Difícil' },
  },
  {
    id: 'hard-cometa',
    name: 'Cometa Halley',
    tier: 'HARD',
    archetype: 'comet',
    subtitle: 'Núcleo y estrellas',
    headColor: '#4338CA',
    bodyColors: ['#6366F1', '#38BDF8', '#FEF08A'],
    accentColor: '#FDE047',
    eyeColor: '#FEF9C3',
    pupilColor: '#1E1B4B',
    headShadow: 'rgba(67, 56, 202, 0.52)',
    unlock: { metric: 'score', target: 1600, difficulty: 'HARD', label: '1 600 pts en Difícil' },
  },
  {
    id: 'hard-samurai',
    name: 'Samurái Oni',
    tier: 'HARD',
    archetype: 'samurai',
    subtitle: 'Casco kabuto y katanas',
    headColor: '#111827',
    bodyColors: ['#991B1B', '#7F1D1D', '#374151'],
    accentColor: '#FACC15',
    eyeColor: '#FACC15',
    pupilColor: '#0F172A',
    headShadow: 'rgba(17, 24, 39, 0.58)',
    unlock: { metric: 'solved', target: 18, difficulty: 'HARD', label: '18 aciertos en Difícil' },
  },
  {
    id: 'hard-leviatan',
    name: 'Leviatán Cósmico',
    tier: 'HARD',
    archetype: 'leviathan',
    subtitle: 'Anillos y nebulosa',
    headColor: '#312E81',
    bodyColors: ['#4C1D95', '#7C3AED', '#06B6D4'],
    accentColor: '#67E8F9',
    eyeColor: '#FDE047',
    pupilColor: '#0F172A',
    headShadow: 'rgba(49, 46, 129, 0.58)',
    unlock: { metric: 'streak', target: 7, difficulty: 'HARD', label: 'Racha de 7 en Difícil' },
  },
  {
    id: 'hard-supremo',
    name: 'Rey Supremo',
    tier: 'HARD',
    archetype: 'supreme-crown',
    subtitle: 'Corona imperial y gemas',
    headColor: '#0F172A',
    bodyColors: ['#B45309', '#EAB308', '#FEF08A'],
    accentColor: '#38BDF8',
    eyeColor: '#FDE047',
    pupilColor: '#0F172A',
    headShadow: 'rgba(15, 23, 42, 0.62)',
    unlock: { metric: 'score', target: 3000, difficulty: 'HARD', label: '3 000 pts en Difícil' },
  },
];

export const STARTER_SKIN_IDS = ['easy-oruga', 'easy-tren'] as const;

export const DEFAULT_PROGRESS: PlayerProgress = {
  selectedSkinId: 'easy-oruga',
  byDifficulty: {
    EASY: { totalSolved: 0, bestScore: 0, bestStreak: 0 },
    MEDIUM: { totalSolved: 0, bestScore: 0, bestStreak: 0 },
    HARD: { totalSolved: 0, bestScore: 0, bestStreak: 0 },
  },
  unlockedIds: UNLOCK_ALL_PREVIEW ? SNAKE_SKINS.map((s) => s.id) : [...STARTER_SKIN_IDS],
};

const emptyDiffProgress = (): DifficultyProgress => ({
  totalSolved: 0,
  bestScore: 0,
  bestStreak: 0,
});

export function getSkinById(id: string): SnakeSkin {
  return SNAKE_SKINS.find((s) => s.id === id) ?? SNAKE_SKINS[0];
}

export function getUnlockProgress(
  skin: SnakeSkin,
  progress: PlayerProgress
): { current: number; target: number; unlocked: boolean } {
  const { metric, target, difficulty } = skin.unlock;
  if (UNLOCK_ALL_PREVIEW || metric === 'default' || progress.unlockedIds.includes(skin.id)) {
    return { current: Math.max(1, target), target: Math.max(1, target), unlocked: true };
  }
  const diffStats = progress.byDifficulty[difficulty] ?? emptyDiffProgress();
  let current = 0;
  if (metric === 'solved') current = diffStats.totalSolved;
  if (metric === 'score') current = diffStats.bestScore;
  if (metric === 'streak') current = diffStats.bestStreak;
  return {
    current: Math.min(current, target),
    target,
    unlocked: current >= target,
  };
}

export function evaluateNewUnlocks(progress: PlayerProgress): {
  nextProgress: PlayerProgress;
  newlyUnlocked: SnakeSkin[];
} {
  if (UNLOCK_ALL_PREVIEW) {
    return {
      nextProgress: {
        ...progress,
        unlockedIds: SNAKE_SKINS.map((s) => s.id),
      },
      newlyUnlocked: [],
    };
  }

  const unlockedSet = new Set(progress.unlockedIds);
  const newlyUnlocked: SnakeSkin[] = [];

  for (const skin of SNAKE_SKINS) {
    if (unlockedSet.has(skin.id)) continue;
    const check = getUnlockProgress(skin, progress);
    if (check.unlocked) {
      unlockedSet.add(skin.id);
      newlyUnlocked.push(skin);
    }
  }

  return {
    nextProgress: {
      ...progress,
      unlockedIds: Array.from(unlockedSet),
    },
    newlyUnlocked,
  };
}

export function loadPlayerProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const byDifficulty: Record<Difficulty, DifficultyProgress> = {
      EASY: {
        totalSolved: Math.max(0, Number(parsed.byDifficulty?.EASY?.totalSolved) || 0),
        bestScore: Math.max(0, Number(parsed.byDifficulty?.EASY?.bestScore) || 0),
        bestStreak: Math.max(0, Number(parsed.byDifficulty?.EASY?.bestStreak) || 0),
      },
      MEDIUM: {
        totalSolved: Math.max(0, Number(parsed.byDifficulty?.MEDIUM?.totalSolved) || 0),
        bestScore: Math.max(0, Number(parsed.byDifficulty?.MEDIUM?.bestScore) || 0),
        bestStreak: Math.max(0, Number(parsed.byDifficulty?.MEDIUM?.bestStreak) || 0),
      },
      HARD: {
        totalSolved: Math.max(0, Number(parsed.byDifficulty?.HARD?.totalSolved) || 0),
        bestScore: Math.max(0, Number(parsed.byDifficulty?.HARD?.bestScore) || 0),
        bestStreak: Math.max(0, Number(parsed.byDifficulty?.HARD?.bestStreak) || 0),
      },
    };
    const rawIds = Array.isArray(parsed.unlockedIds)
      ? parsed.unlockedIds.filter((id): id is string => typeof id === 'string')
      : [];
    const unlockedSet = UNLOCK_ALL_PREVIEW
      ? new Set(SNAKE_SKINS.map((s) => s.id))
      : new Set([...STARTER_SKIN_IDS, ...rawIds]);
    const selectedSkinId =
      typeof parsed.selectedSkinId === 'string' && unlockedSet.has(parsed.selectedSkinId)
        ? parsed.selectedSkinId
        : 'easy-oruga';

    return evaluateNewUnlocks({
      selectedSkinId,
      byDifficulty,
      unlockedIds: Array.from(unlockedSet),
    }).nextProgress;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function savePlayerProgress(progress: PlayerProgress) {
  try {
    const payload = UNLOCK_ALL_PREVIEW
      ? {
          ...progress,
          unlockedIds: [...STARTER_SKIN_IDS],
        }
      : progress;
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}
