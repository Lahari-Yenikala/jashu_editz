import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../database/index.js';
import { mediaAssets, notifications, projects } from '../database/schema.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { generateStorageKey, mediaStorage } from '../services/storage/index.js';
import { generateThumbnail, probeMedia } from '../services/video/ffmpeg.js';

const router = Router();
router.use(requireAuth);

const ALLOWED_EXTENSIONS = new Set([
  '.mp4',
  '.mov',
  '.webm',
  '.mp3',
  '.wav',
  '.m4a',
  '.aac',
  '.ogg',
]);

const ALLOWED_MIME_PREFIXES = ['video/', 'audio/'];

const upload = multer({
  dest: process.env.VERCEL
    ? path.join(os.tmpdir(), 'jashu-uploads')
    : path.resolve(process.cwd(), './tmp/uploads'),
  limits: {
    fileSize: env.maxUploadSizeMb * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeOk = ALLOWED_MIME_PREFIXES.some((p) => file.mimetype.startsWith(p));
    if (!ALLOWED_EXTENSIONS.has(ext) && !mimeOk) {
      cb(new Error('Unsupported media format. Supported: MP4, MOV, WebM, MP3, WAV, M4A, AAC, OGG.'));
      return;
    }
    cb(null, true);
  },
});

function hasValidMediaSignature(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 4) return false;
  // MP4 / MOV / M4A (ftyp at offset 4)
  if (['.mp4', '.mov', '.m4a'].includes(ext)) {
    const ftyp = buffer.subarray(4, 8).toString('ascii');
    if (ftyp === 'ftyp' || ftyp === 'moov' || ftyp === 'mdat' || ftyp === 'wide') return true;
  }
  // WebM (EBML header 0x1A 0x45 0xDF 0xA3)
  if (ext === '.webm') {
    if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
      return true;
    }
  }
  // WAV (RIFF)
  if (ext === '.wav' && buffer.subarray(0, 4).toString('ascii') === 'RIFF') return true;
  // OGG (OggS)
  if (ext === '.ogg' && buffer.subarray(0, 4).toString('ascii') === 'OggS') return true;
  // MP3 (ID3 or frame sync 0xFF 0xFB/0xF3/0xF2) / AAC (0xFF 0xF1/0xF9)
  if (ext === '.mp3' || ext === '.aac') {
    if (buffer.subarray(0, 3).toString('ascii') === 'ID3') return true;
    if (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) return true;
  }
  return false;
}

router.post('/upload', upload.single('file'), async (req: AuthenticatedRequest, res, next) => {
  const tempPath = req.file?.path;
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No media file uploaded' });
      return;
    }

    const projectId = String(req.body.projectId || '').trim();
    if (!projectId) {
      res.status(400).json({ error: 'projectId is required' });
      return;
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, req.user!.id)));

    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const ext = path.extname(req.file.originalname).toLowerCase() || '.mp4';
    const fd = await fs.promises.open(req.file.path, 'r');
    const headerBuf = Buffer.alloc(16);
    await fd.read(headerBuf, 0, 16, 0);
    await fd.close();

    if (!hasValidMediaSignature(headerBuf, ext)) {
      res.status(400).json({ error: 'Invalid or corrupted media file signature.' });
      return;
    }

    const meta = await probeMedia(req.file.path);
    if (meta.durationSeconds > env.maxVideoDurationSeconds) {
      res.status(400).json({
        error: `Video duration exceeds maximum allowed limit of ${env.maxVideoDurationSeconds} seconds.`,
      });
      return;
    }

    const storageKey = generateStorageKey('media', ext);
    await mediaStorage.saveFromFile(storageKey, req.file.path);

    let thumbnailUrl = project.thumbnailUrl;
    if (req.file.mimetype.startsWith('video/') || ['.mp4', '.mov', '.webm'].includes(ext)) {
      const thumbKey = generateStorageKey('thumbnails', '.jpg');
      const thumbPath = mediaStorage.getLocalPath(thumbKey);
      const ok = await generateThumbnail(mediaStorage.getLocalPath(storageKey), thumbPath);
      if (ok && !thumbnailUrl) {
        thumbnailUrl = `/api/media/thumbnail/${encodeURIComponent(path.basename(thumbKey))}`;
        await db
          .update(projects)
          .set({ thumbnailUrl, updatedAt: new Date() })
          .where(eq(projects.id, project.id));
      }
    }

    const [asset] = await db
      .insert(mediaAssets)
      .values({
        projectId: project.id,
        userId: req.user!.id,
        fileName: req.file.originalname.slice(0, 255),
        fileType: req.file.mimetype || 'video/mp4',
        fileSize: req.file.size,
        durationSeconds: String(meta.durationSeconds || 0),
        storageKey,
      })
      .returning();

    await db.insert(notifications).values({
      userId: req.user!.id,
      title: 'Upload Complete',
      message: `"${asset.fileName}" was uploaded to "${project.projectName}".`,
    });

    res.status(201).json({
      asset: {
        ...asset,
        durationSeconds: Number(asset.durationSeconds || 0),
        url: `/api/media/${asset.id}`,
      },
      thumbnailUrl,
    });
  } catch (err) {
    next(err);
  } finally {
    if (tempPath && fs.existsSync(tempPath)) {
      fs.promises.unlink(tempPath).catch(() => {});
    }
  }
});

router.get('/thumbnail/:filename', async (req: AuthenticatedRequest, res, next) => {
  try {
    const filename = path.basename(String(req.params.filename));
    const key = `thumbnails/${filename}`;
    if (!(await mediaStorage.exists(key))) {
      res.status(404).json({ error: 'Thumbnail not found' });
      return;
    }
    res.setHeader('Content-Type', 'image/jpeg');
    mediaStorage.createReadStream(key).pipe(res);
  } catch (err) {
    next(err);
  }
});

router.get('/project/:projectId', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, String(req.params.projectId)), eq(projects.userId, req.user!.id)));

    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const assets = await db
      .select()
      .from(mediaAssets)
      .where(and(eq(mediaAssets.projectId, project.id), eq(mediaAssets.userId, req.user!.id)))
      .orderBy(desc(mediaAssets.createdAt));

    res.json({
      assets: assets.map((a) => ({
        ...a,
        durationSeconds: Number(a.durationSeconds || 0),
        url: `/api/media/${a.id}`,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(and(eq(mediaAssets.id, String(req.params.id)), eq(mediaAssets.userId, req.user!.id)));

    if (!asset || !asset.storageKey) {
      res.status(404).json({ error: 'Media asset not found' });
      return;
    }

    if (!(await mediaStorage.exists(asset.storageKey))) {
      res.status(404).json({ error: 'Media file not found on storage' });
      return;
    }

    const stat = await mediaStorage.getStat(asset.storageKey);
    const fileSize = stat.size;
    const range = req.headers.range;

    res.setHeader('Content-Type', asset.fileType || 'video/mp4');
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
      mediaStorage.createReadStream(asset.storageKey, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Length': fileSize });
      mediaStorage.createReadStream(asset.storageKey).pipe(res);
    }
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [asset] = await db
      .delete(mediaAssets)
      .where(and(eq(mediaAssets.id, String(req.params.id)), eq(mediaAssets.userId, req.user!.id)))
      .returning();

    if (!asset) {
      res.status(404).json({ error: 'Media asset not found' });
      return;
    }

    if (asset.storageKey) {
      await mediaStorage.delete(asset.storageKey).catch(() => {});
    }

    res.json({ message: 'Media asset deleted', id: asset.id });
  } catch (err) {
    next(err);
  }
});

export default router;
