import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

interface MathChallenge {
  formula: string;
  targetN: number;
  correctAnswer: number;
  distractors: number[];
}

const ALLOWED_DIFFICULTIES = new Set<string>(['EASY', 'MEDIUM', 'HARD']);

const DIFFICULTY_PROMPTS: Record<Difficulty, string> = {
  EASY: 'Generate simple arithmetic sequences (e.g., n+1, 2n, n+5). Use small positive integers (0-20).',
  MEDIUM: 'Generate standard arithmetic sequences (e.g., 3n+2, 4n-1). Use integers up to 50.',
  HARD: 'Generate complex arithmetic sequences (e.g., 7n+13, 15n-5, 100-3n). Use larger numbers (up to 100) or negative slopes.',
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedApiKey: string | null = null;
let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    return null;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function isValidChallenge(item: unknown): item is MathChallenge {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  if (typeof candidate.formula !== 'string' || candidate.formula.trim().length === 0) return false;
  if (typeof candidate.targetN !== 'number' || !Number.isInteger(candidate.targetN)) return false;
  if (typeof candidate.correctAnswer !== 'number' || !Number.isInteger(candidate.correctAnswer)) return false;
  if (!Array.isArray(candidate.distractors) || candidate.distractors.length === 0) return false;
  return candidate.distractors.every((d) => typeof d === 'number' && Number.isInteger(d));
}

function extractApiError(error: unknown): { status: number; message: string } {
  const statusCandidate =
    (error as { status?: number; statusCode?: number; code?: number } | null)?.status ??
    (error as { status?: number; statusCode?: number; code?: number } | null)?.statusCode;
  const status = typeof statusCandidate === 'number' && statusCandidate >= 400 && statusCandidate < 600
    ? statusCandidate
    : 502;

  if (status === 400 || status === 403) {
    return {
      status,
      message: 'Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429) {
    return {
      status: 429,
      message: 'Gemini API quota exceeded. Please try again shortly or check your plan in Settings > Secrets.',
    };
  }
  if (status === 404) {
    return {
      status: 502,
      message: 'Configured Gemini model was not found.',
    };
  }
  return {
    status,
    message: 'Failed to generate math challenges from Gemini.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/challenges', async (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object'
      ? (req.body as Record<string, unknown>)
      : {};

    const rawCount = body.count === undefined ? 5 : body.count;
    if (typeof rawCount !== 'number' || !Number.isInteger(rawCount) || rawCount < 1 || rawCount > 20) {
      res.status(400).json({ error: 'count must be an integer between 1 and 20.' });
      return;
    }

    const rawDifficulty = body.difficulty === undefined ? 'MEDIUM' : body.difficulty;
    if (typeof rawDifficulty !== 'string' || !ALLOWED_DIFFICULTIES.has(rawDifficulty)) {
      res.status(400).json({ error: "difficulty must be 'EASY', 'MEDIUM', or 'HARD'." });
      return;
    }

    const difficulty = rawDifficulty as Difficulty;
    const count = rawCount;

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Generate ${count} distinct arithmetic sequence problems for a snake game.
${DIFFICULTY_PROMPTS[difficulty]}
For each problem, provide a linear sequence formula, a random target position 'n' (between 1 and 10), the correct value for that n, and 6 distractor values that are close to the correct value but incorrect.
Ensure the numbers are integers.`,
        system_instruction: 'You generate accurate integer arithmetic sequence problems in JSON matching the requested schema.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                formula: { type: 'string', description: "The arithmetic sequence formula, e.g. '3n + 1'" },
                targetN: { type: 'integer', description: 'The position to solve for' },
                correctAnswer: { type: 'integer', description: 'The correct result of the formula' },
                distractors: {
                  type: 'array',
                  items: { type: 'integer' },
                  description: '6 incorrect but plausible answers',
                },
              },
              required: ['formula', 'targetN', 'correctAnswer', 'distractors'],
            },
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      const parsed: unknown = JSON.parse(rawText);
      if (!Array.isArray(parsed)) {
        res.status(502).json({ error: 'Gemini returned an unexpected response format.' });
        return;
      }

      const challenges = parsed.filter(isValidChallenge).map((c) => ({
        formula: c.formula.trim(),
        targetN: c.targetN,
        correctAnswer: c.correctAnswer,
        distractors: Array.from(new Set(c.distractors.filter((d) => d !== c.correctAnswer))).slice(0, 6),
      })).filter((c) => c.distractors.length > 0);

      if (challenges.length === 0) {
        res.status(502).json({ error: 'Gemini returned no valid math challenges.' });
        return;
      }

      res.json({ challenges });
    } catch (error) {
      console.error('Failed to generate challenges with Gemini:', error);
      const { status, message } = extractApiError(error);
      res.status(status).json({ error: message });
    }
  });

  // Catch invalid JSON payloads cleanly
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        res.sendFile(path.join(distPath, 'index.html'));
        return;
      }
      next();
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
