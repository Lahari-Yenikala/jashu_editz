import { Router } from 'express';
import { desc, eq } from 'drizzle-orm';
import { db } from '../database/index.js';
import { aiGenerations } from '../database/schema.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/security.js';
import { aiRequestSchema } from '../../shared/schemas/index.js';
import { generateAIContent, type AIGenerationType } from '../services/ai/gemini.js';

const router = Router();
router.use(requireAuth);

async function handleAIGeneration(
  req: AuthenticatedRequest,
  res: import('express').Response,
  next: import('express').NextFunction,
  type: AIGenerationType
) {
  try {
    const parsed = aiRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid AI request' });
      return;
    }

    const output = await generateAIContent(type, parsed.data);

    await db.insert(aiGenerations).values({
      userId: req.user!.id,
      projectId: parsed.data.projectId || null,
      generationType: type,
      inputData: parsed.data,
      outputData: output,
    });

    res.json({ type, output });
  } catch (err) {
    next(err);
  }
}

router.post('/caption', aiLimiter, (req, res, next) =>
  handleAIGeneration(req, res, next, 'caption')
);
router.post('/hashtags', aiLimiter, (req, res, next) =>
  handleAIGeneration(req, res, next, 'hashtags')
);
router.post('/title', aiLimiter, (req, res, next) =>
  handleAIGeneration(req, res, next, 'title')
);
router.post('/hook', aiLimiter, (req, res, next) =>
  handleAIGeneration(req, res, next, 'hook')
);
router.post('/script', aiLimiter, (req, res, next) =>
  handleAIGeneration(req, res, next, 'script')
);
router.post('/improve-content', aiLimiter, (req, res, next) =>
  handleAIGeneration(req, res, next, 'improve-content')
);

router.get('/history', async (req: AuthenticatedRequest, res, next) => {
  try {
    const rows = await db
      .select()
      .from(aiGenerations)
      .where(eq(aiGenerations.userId, req.user!.id))
      .orderBy(desc(aiGenerations.createdAt))
      .limit(30);

    res.json({ history: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
