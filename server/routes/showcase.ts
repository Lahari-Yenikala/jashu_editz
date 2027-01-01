import { Router } from 'express';
import { desc, eq } from 'drizzle-orm';
import { db } from '../database/index.js';
import { customerReviews, sampleWorks } from '../database/schema.js';
import { AUTH_COOKIE_NAME, verifySessionToken } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/security.js';
import { createReviewSchema } from '../../shared/schemas/index.js';
import { downloadPrivateFootageFromSupabase, mediaStorage } from '../services/storage/index.js';

const router = Router();

router.get('/works', async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(sampleWorks)
      .orderBy(desc(sampleWorks.createdAt));

    res.json({
      works: rows.map((w) => ({
        id: w.id,
        title: w.title,
        description: w.description,
        category: w.category,
        fileType: w.fileType,
        videoUrl: `/api/showcase/works/${w.id}/video`,
        createdAt: w.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/works/:id/video', async (req, res, next) => {
  try {
    const [work] = await db
      .select()
      .from(sampleWorks)
      .where(eq(sampleWorks.id, String(req.params.id)));

    if (!work) {
      res.status(404).json({ error: 'Sample video not found' });
      return;
    }

    if (work.storageProvider === 'supabase') {
      const { buffer, contentType } = await downloadPrivateFootageFromSupabase(work.videoStorageKey);
      res.setHeader('Content-Type', work.fileType || contentType || 'video/mp4');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Length', buffer.length);
      res.send(buffer);
      return;
    }

    if (!(await mediaStorage.exists(work.videoStorageKey))) {
      res.status(404).json({ error: 'Video file missing from storage' });
      return;
    }

    const stat = await mediaStorage.getStat(work.videoStorageKey);
    const fileSize = stat.size;
    const range = req.headers.range;

    res.setHeader('Content-Type', work.fileType || 'video/mp4');
    res.setHeader('Accept-Ranges', 'bytes');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Content-Length': chunkSize,
      });
      mediaStorage.createReadStream(work.videoStorageKey, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Length': fileSize });
      mediaStorage.createReadStream(work.videoStorageKey).pipe(res);
    }
  } catch (err) {
    next(err);
  }
});

router.get('/reviews', async (_req, res, next) => {
  try {
    const rows = await db
      .select({
        id: customerReviews.id,
        customerName: customerReviews.customerName,
        serviceCategory: customerReviews.serviceCategory,
        rating: customerReviews.rating,
        comment: customerReviews.comment,
        createdAt: customerReviews.createdAt,
      })
      .from(customerReviews)
      .orderBy(desc(customerReviews.createdAt));

    const total = rows.length;
    const averageRating =
      total > 0
        ? Number((rows.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1))
        : 0;

    res.json({ reviews: rows, total, averageRating });
  } catch (err) {
    next(err);
  }
});

router.post('/reviews', contactLimiter, async (req, res, next) => {
  try {
    const parsed = createReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid review data' });
      return;
    }

    let userId: string | null = null;
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (token) {
      const payload = verifySessionToken(token);
      if (payload?.userId) userId = payload.userId;
    }

    const [created] = await db
      .insert(customerReviews)
      .values({
        userId,
        customerName: parsed.data.customerName,
        serviceCategory: parsed.data.serviceCategory,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      })
      .returning({
        id: customerReviews.id,
        customerName: customerReviews.customerName,
        serviceCategory: customerReviews.serviceCategory,
        rating: customerReviews.rating,
        comment: customerReviews.comment,
        createdAt: customerReviews.createdAt,
      });

    res.status(201).json({ review: created });
  } catch (err) {
    next(err);
  }
});

export default router;
