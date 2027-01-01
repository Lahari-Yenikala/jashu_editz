import { Router } from 'express';
import { and, asc, desc, eq, ilike } from 'drizzle-orm';
import { db } from '../database/index.js';
import { notifications, projects } from '../database/schema.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { createProjectSchema, updateProjectSchema } from '../../shared/schemas/index.js';

const router = Router();
router.use(requireAuth);

const EMPTY_PROJECT_DATA = {
  videoClips: [],
  audioClips: [],
  textOverlays: [],
  subtitles: [],
  backgroundColor: '#000000',
};

router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const search = String(req.query.search || '').trim();
    const category = String(req.query.category || '').trim();
    const sort = String(req.query.sort || 'updated_desc');

    const conditions = [eq(projects.userId, userId)];
    if (search) {
      conditions.push(ilike(projects.projectName, `%${search}%`));
    }
    if (category && category !== 'all') {
      conditions.push(eq(projects.category, category));
    }

    const orderBy =
      sort === 'name_asc'
        ? asc(projects.projectName)
        : sort === 'created_desc'
          ? desc(projects.createdAt)
          : desc(projects.updatedAt);

    const rows = await db
      .select()
      .from(projects)
      .where(and(...conditions))
      .orderBy(orderBy);

    res.json({ projects: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid project data' });
      return;
    }

    const [created] = await db
      .insert(projects)
      .values({
        userId: req.user!.id,
        projectName: parsed.data.projectName,
        category: parsed.data.category || null,
        aspectRatio: parsed.data.aspectRatio,
        projectData: EMPTY_PROJECT_DATA,
      })
      .returning();

    await db.insert(notifications).values({
      userId: req.user!.id,
      title: 'Project Created',
      message: `Project "${created.projectName}" is ready for editing.`,
    });

    res.status(201).json({ project: created });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, String(req.params.id)), eq(projects.userId, req.user!.id)));

    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    res.json({ project });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = updateProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid update payload' });
      return;
    }

    const [existing] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, String(req.params.id)), eq(projects.userId, req.user!.id)));

    if (!existing) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const [updated] = await db
      .update(projects)
      .set({
        ...(parsed.data.projectName !== undefined ? { projectName: parsed.data.projectName } : {}),
        ...(parsed.data.category !== undefined ? { category: parsed.data.category } : {}),
        ...(parsed.data.aspectRatio !== undefined ? { aspectRatio: parsed.data.aspectRatio } : {}),
        ...(parsed.data.projectData !== undefined ? { projectData: parsed.data.projectData } : {}),
        ...(parsed.data.thumbnailUrl !== undefined ? { thumbnailUrl: parsed.data.thumbnailUrl } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(projects.id, String(req.params.id)), eq(projects.userId, req.user!.id)))
      .returning();

    res.json({ project: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [deleted] = await db
      .delete(projects)
      .where(and(eq(projects.id, String(req.params.id)), eq(projects.userId, req.user!.id)))
      .returning({ id: projects.id });

    if (!deleted) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    res.json({ message: 'Project deleted successfully', id: deleted.id });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/duplicate', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [source] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, String(req.params.id)), eq(projects.userId, req.user!.id)));

    if (!source) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const [duplicated] = await db
      .insert(projects)
      .values({
        userId: req.user!.id,
        projectName: `${source.projectName} (Copy)`.slice(0, 200),
        category: source.category,
        aspectRatio: source.aspectRatio,
        projectData: source.projectData,
        thumbnailUrl: source.thumbnailUrl,
      })
      .returning();

    res.status(201).json({ project: duplicated });
  } catch (err) {
    next(err);
  }
});

export default router;
