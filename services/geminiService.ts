import { MathChallenge, Difficulty } from "../types";

// Helper for random integers
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Generate distractor answers close to the correct one
const generateDistractors = (correct: number): number[] => {
  const distractors = new Set<number>();
  // INCREASED: Generate 6 distractors instead of 3
  while (distractors.size < 6) {
    const offset = randomInt(1, 8) * (Math.random() < 0.5 ? -1 : 1);
    const d = correct + offset;
    // Keep it reasonable, allow small negatives if formula generates them, but try to keep unique
    if (d !== correct) { 
      distractors.add(d);
    }
  }
  return Array.from(distractors);
};

// Purely procedural generation for INSTANT start
export const generateProceduralChallenges = (count: number = 5, difficulty: Difficulty): MathChallenge[] => {
  const challenges: MathChallenge[] = [];

  for (let i = 0; i < count; i++) {
    let m = 1;
    let b = 0;
    let targetN = randomInt(1, 10);

    switch (difficulty) {
      case 'EASY':
        // Simple: n + b or 2n
        m = Math.random() < 0.5 ? 1 : 2;
        b = randomInt(0, 5);
        break;
      case 'MEDIUM':
        // Linear: 3n + 2, 4n - 1
        m = randomInt(2, 5);
        b = randomInt(-5, 10);
        break;
      case 'HARD':
        // Complex: 7n + 13, 12n - 5
        m = randomInt(6, 15);
        b = randomInt(-10, 20);
        targetN = randomInt(5, 15);
        break;
    }

    const formula = `${m}n ${b >= 0 ? '+' : '-'} ${Math.abs(b)}`;
    const correctAnswer = (m * targetN) + b;
    
    challenges.push({
      formula,
      targetN,
      correctAnswer,
      distractors: generateDistractors(correctAnswer)
    });
  }

  return challenges;
};

export const generateMathChallenges = async (count: number = 5, difficulty: Difficulty = 'MEDIUM'): Promise<MathChallenge[]> => {
  const response = await fetch('/api/challenges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ count, difficulty }),
  });

  if (!response.ok) {
    let errorMessage = `Failed to load math challenges (${response.status}).`;
    try {
      const errorBody = await response.json() as { error?: string };
      if (typeof errorBody?.error === 'string' && errorBody.error.trim().length > 0) {
        errorMessage = errorBody.error;
      }
    } catch {
      // Keep default status error message
    }
    throw new Error(errorMessage);
  }

  const data = await response.json() as { challenges?: MathChallenge[] };
  if (!Array.isArray(data?.challenges) || data.challenges.length === 0) {
    throw new Error('Server returned no valid math challenges.');
  }

  return data.challenges;
};