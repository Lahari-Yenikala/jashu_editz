import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../database/index.js';
import { notifications, users } from '../database/schema.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { changePasswordSchema, updateProfileSchema } from '../../shared/schemas/index.js';

const router = Router();
router.use(requireAuth);

router.get('/profile', (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

router.patch('/profile', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid profile data' });
      return;
    }

    const [updated] = await db
      .update(users)
      .set({ fullName: parsed.data.fullName, updatedAt: new Date() })
      .where(eq(users.id, req.user!.id))
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });

    await db.insert(notifications).values({
      userId: req.user!.id,
      title: 'Profile Updated',
      message: 'Your account profile details were updated.',
    });

    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/password', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid password payload' });
      return;
    }

    const [user] = await db.select().from(users).where(eq(users.id, req.user!.id));
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!valid) {
      res.status(400).json({ error: 'Current password is incorrect' });
      return;
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await db
      .update(users)
      .set({ passwordHash: newHash, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    await db.insert(notifications).values({
      userId: user.id,
      title: 'Password Changed',
      message: 'Your account password was updated successfully.',
    });

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

router.get('/notifications', async (req: AuthenticatedRequest, res, next) => {
  try {
    const rows = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, req.user!.id))
      .orderBy(desc(notifications.createdAt))
      .limit(30);

    res.json({ notifications: rows });
  } catch (err) {
    next(err);
  }
});

router.patch('/notifications/:id/read', async (req: AuthenticatedRequest, res, next) => {
  try {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, String(req.params.id)), eq(notifications.userId, req.user!.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Notification not found' });
      return;
    }

    res.json({ notification: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
