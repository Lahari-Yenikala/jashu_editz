import { Router } from 'express';
import { type ChildProcess } from 'child_process';
import { and, eq } from 'drizzle-orm';
import { db } from '../database/index.js';
import { exportJobs, mediaAssets, notifications, projects } from '../database/schema.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { exportRequestSchema } from '../../shared/schemas/index.js';
import { generateStorageKey, mediaStorage } from '../services/storage/index.js';
import { renderProjectWithFFmpeg } from '../services/video/ffmpeg.js';
import { env } from '../config/env.js';
import type { AspectRatio, ProjectData } from '../../shared/types/index.js';

const router = Router();
router.use(requireAuth);

const activeExports = new Map<string, ChildProcess>();

router.post('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = exportRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid export parameters' });
      return;
    }

    if (activeExports.size >= env.maxConcurrentExports) {
      res.status(429).json({
        error: 'Export queue is currently busy. Please wait for an active export to finish.',
      });
      return;
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, parsed.data.projectId), eq(projects.userId, req.user!.id)));

    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const projectData = (project.projectData || {}) as ProjectData;
    if (!projectData.videoClips || projectData.videoClips.length === 0) {
      res.status(400).json({
        error: 'Cannot export an empty timeline. Add at least one video clip first.',
      });
      return;
    }

    const [job] = await db
      .insert(exportJobs)
      .values({
        projectId: project.id,
        userId: req.user!.id,
        status: 'processing',
        resolution: parsed.data.resolution,
        frameRate: parsed.data.frameRate,
        outputFormat: parsed.data.outputFormat,
      })
      .returning();

    const userAssets = await db
      .select()
      .from(mediaAssets)
      .where(and(eq(mediaAssets.projectId, project.id), eq(mediaAssets.userId, req.user!.id)));

    const assetMap = new Map<string, string>();
    for (const asset of userAssets) {
      if (asset.storageKey) {
        assetMap.set(asset.id, mediaStorage.getLocalPath(asset.storageKey));
      }
    }

    const outputKey = generateStorageKey('exports', '.mp4');
    const outputPath = mediaStorage.getLocalPath(outputKey);

    // Run FFmpeg export asynchronously
    renderProjectWithFFmpeg({
      projectData,
      aspectRatio: (project.aspectRatio as AspectRatio) || '9:16',
      resolution: parsed.data.resolution,
      frameRate: parsed.data.frameRate,
      mediaPathResolver: (id) => assetMap.get(id) || null,
      outputPath,
      onSpawn: (proc) => {
        activeExports.set(job.id, proc);
      },
    })
      .then(async () => {
        activeExports.delete(job.id);
        await db
          .update(exportJobs)
          .set({
            status: 'completed',
            outputStorageKey: outputKey,
            completedAt: new Date(),
          })
          .where(eq(exportJobs.id, job.id));

        await db.insert(notifications).values({
          userId: req.user!.id,
          title: 'Export Ready',
          message: `Your video "${project.projectName}" (${parsed.data.resolution}) is ready to download.`,
        });
      })
      .catch(async (err: Error) => {
        activeExports.delete(job.id);
        const isCancelled = err.message === 'Export cancelled';
        await db
          .update(exportJobs)
          .set({
            status: isCancelled ? 'cancelled' : 'failed',
            errorMessage: isCancelled ? 'Cancelled by user' : err.message,
            completedAt: new Date(),
          })
          .where(eq(exportJobs.id, job.id));

        if (!isCancelled) {
          await db.insert(notifications).values({
            userId: req.user!.id,
            title: 'Export Failed',
            message: `Export for "${project.projectName}" failed: ${err.message}`,
          });
        }
      });

    res.status(202).json({
      job: {
        ...job,
        downloadUrl: null,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [job] = await db
      .select()
      .from(exportJobs)
      .where(and(eq(exportJobs.id, String(req.params.id)), eq(exportJobs.userId, req.user!.id)));

    if (!job) {
      res.status(404).json({ error: 'Export job not found' });
      return;
    }

    res.json({
      job: {
        ...job,
        downloadUrl: job.status === 'completed' ? `/api/export/${job.id}/download` : null,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/download', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [job] = await db
      .select()
      .from(exportJobs)
      .where(and(eq(exportJobs.id, String(req.params.id)), eq(exportJobs.userId, req.user!.id)));

    if (!job || job.status !== 'completed' || !job.outputStorageKey) {
      res.status(404).json({ error: 'Completed export file not found' });
      return;
    }

    if (!(await mediaStorage.exists(job.outputStorageKey))) {
      res.status(404).json({ error: 'Exported file is missing from storage' });
      return;
    }

    const stat = await mediaStorage.getStat(job.outputStorageKey);
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Content-Disposition', `attachment; filename="jashu-editz-export-${job.id.slice(0, 8)}.mp4"`);
    mediaStorage.createReadStream(job.outputStorageKey).pipe(res);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/cancel', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [job] = await db
      .select()
      .from(exportJobs)
      .where(and(eq(exportJobs.id, String(req.params.id)), eq(exportJobs.userId, req.user!.id)));

    if (!job) {
      res.status(404).json({ error: 'Export job not found' });
      return;
    }

    const proc = activeExports.get(job.id);
    if (proc) {
      proc.kill('SIGTERM');
      activeExports.delete(job.id);
    }

    const [updated] = await db
      .update(exportJobs)
      .set({ status: 'cancelled', errorMessage: 'Cancelled by user', completedAt: new Date() })
      .where(eq(exportJobs.id, job.id))
      .returning();

    res.json({ job: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
