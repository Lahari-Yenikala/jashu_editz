import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../database/index.js';
import { editingOrders, notifications, orderFiles } from '../database/schema.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { createEditingOrderSchema } from '../../shared/schemas/index.js';
import { env } from '../config/env.js';
import {
  downloadPrivateFootageFromSupabase,
  generateStorageKey,
  isSupabaseStorageConfigured,
  mediaStorage,
  uploadPrivateFootageToSupabase,
} from '../services/storage/index.js';

const router = Router();
router.use(requireAuth);

const ALLOWED_FOOTAGE_EXTS = new Set([
  '.mp4',
  '.mov',
  '.webm',
  '.avi',
  '.mkv',
  '.m4v',
  '.zip',
  '.mp3',
  '.wav',
]);

const upload = multer({
  dest: process.env.VERCEL
    ? path.join(os.tmpdir(), 'jashu-order-uploads')
    : path.resolve(process.cwd(), './tmp/order-uploads'),
  limits: {
    fileSize: env.maxUploadSizeMb * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const ok =
      ALLOWED_FOOTAGE_EXTS.has(ext) ||
      file.mimetype.startsWith('video/') ||
      file.mimetype.startsWith('audio/') ||
      file.mimetype === 'application/zip' ||
      file.mimetype === 'application/x-zip-compressed';
    if (!ok) {
      cb(new Error('Unsupported file format. Allowed: MP4, MOV, WebM, AVI, MKV, ZIP, MP3, WAV.'));
      return;
    }
    cb(null, true);
  },
});

router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const orders = await db
      .select()
      .from(editingOrders)
      .where(eq(editingOrders.userId, req.user!.id))
      .orderBy(desc(editingOrders.createdAt));

    const orderIds = orders.map((o) => o.id);
    const files =
      orderIds.length > 0
        ? await db.select().from(orderFiles).where(inArray(orderFiles.orderId, orderIds))
        : [];

    const filesByOrder = new Map<string, typeof files>();
    for (const f of files) {
      const list = filesByOrder.get(f.orderId) || [];
      list.push(f);
      filesByOrder.set(f.orderId, list);
    }

    res.json({
      orders: orders.map((o) => ({
        ...o,
        planPrice: Number(o.planPrice),
        files: filesByOrder.get(o.id) || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = createEditingOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid order details' });
      return;
    }

    const [created] = await db
      .insert(editingOrders)
      .values({
        userId: req.user!.id,
        planId: parsed.data.planId || null,
        planName: parsed.data.planName,
        planPrice: parsed.data.planPrice.toFixed(2),
        videoCategory: parsed.data.videoCategory,
        projectTitle: parsed.data.projectTitle,
        projectDescription: parsed.data.projectDescription || null,
        editingInstructions: parsed.data.editingInstructions,
        referenceLinks: parsed.data.referenceLinks || null,
        additionalRequirements: parsed.data.additionalRequirements || null,
        status: 'Order Submitted',
        paymentStatus: 'Pending',
      })
      .returning();

    await db.insert(notifications).values({
      userId: req.user!.id,
      title: 'Editing Order Submitted',
      message: `Your order "${created.projectTitle}" (${created.planName} Plan) has been submitted.`,
    });

    res.status(201).json({
      order: {
        ...created,
        planPrice: Number(created.planPrice),
        files: [],
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/upload', upload.array('files', 10), async (req: AuthenticatedRequest, res, next) => {
  const uploadedFiles = (req.files as Express.Multer.File[]) || [];
  try {
    const orderId = String(req.params.id);
    const [order] = await db
      .select()
      .from(editingOrders)
      .where(and(eq(editingOrders.id, orderId), eq(editingOrders.userId, req.user!.id)));

    if (!order) {
      res.status(404).json({ error: 'Editing order not found' });
      return;
    }

    if (uploadedFiles.length === 0) {
      res.status(400).json({ error: 'No files provided' });
      return;
    }

    const useSupabase = isSupabaseStorageConfigured();
    const inserted = [];

    for (const file of uploadedFiles) {
      const ext = path.extname(file.originalname).toLowerCase() || '.mp4';
      const storageKey = `orders/${req.user!.id}/${order.id}/${path.basename(generateStorageKey('media', ext))}`;

      if (useSupabase) {
        const buf = await fs.promises.readFile(file.path);
        await uploadPrivateFootageToSupabase(storageKey, buf, file.mimetype);
      } else {
        await mediaStorage.saveFromFile(storageKey, file.path);
      }

      const [row] = await db
        .insert(orderFiles)
        .values({
          orderId: order.id,
          userId: req.user!.id,
          fileName: file.originalname.slice(0, 255),
          fileType: file.mimetype || 'application/octet-stream',
          fileSize: file.size,
          storageKey,
          storageProvider: useSupabase ? 'supabase' : 'local',
        })
        .returning();

      inserted.push(row);
    }

    await db.insert(notifications).values({
      userId: req.user!.id,
      title: 'Raw Footage Uploaded',
      message: `${inserted.length} file(s) uploaded privately to "${order.projectTitle}".`,
    });

    res.status(201).json({ files: inserted });
  } catch (err) {
    next(err);
  } finally {
    for (const f of uploadedFiles) {
      if (f.path && fs.existsSync(f.path)) {
        fs.promises.unlink(f.path).catch(() => {});
      }
    }
  }
});

router.get('/files/:fileId/download', async (req: AuthenticatedRequest, res, next) => {
  try {
    const fileId = String(req.params.fileId);
    const [file] = await db.select().from(orderFiles).where(eq(orderFiles.id, fileId));

    if (!file) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    if (file.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    if (file.storageProvider === 'supabase') {
      const { buffer, contentType } = await downloadPrivateFootageFromSupabase(file.storageKey);
      res.setHeader('Content-Type', file.fileType || contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.fileName)}"`);
      res.send(buffer);
      return;
    }

    if (!(await mediaStorage.exists(file.storageKey))) {
      res.status(404).json({ error: 'File no longer exists on storage' });
      return;
    }

    const stat = await mediaStorage.getStat(file.storageKey);
    res.setHeader('Content-Type', file.fileType || 'application/octet-stream');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.fileName)}"`);
    mediaStorage.createReadStream(file.storageKey).pipe(res);
  } catch (err) {
    next(err);
  }
});

export default router;
