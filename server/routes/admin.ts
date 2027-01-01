import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { asc, count, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../database/index.js';
import {
  contactEnquiries,
  editingOrders,
  exportJobs,
  notifications,
  orderFiles,
  pricingPlans,
  projects,
  users,
} from '../database/schema.js';
import {
  requireAdmin,
  requireAuth,
  setAuthCookie,
  signSessionToken,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { env } from '../config/env.js';
import {
  loginSchema,
  pricingPlanSchema,
  updateEnquiryStatusSchema,
  updateOrderStatusSchema,
} from '../../shared/schemas/index.js';

const router = Router();

// Private Super Admin login endpoint (Jashwanth only)
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid credentials' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    if (env.adminEmail && email !== env.adminEmail.toLowerCase()) {
      res.status(403).json({ error: 'Access restricted to authorized Super Admin only.' });
      return;
    }

    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) {
      res.status(401).json({ error: 'Invalid admin credentials' });
      return;
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid admin credentials' });
      return;
    }

    if (user.role !== 'admin') {
      res.status(403).json({ error: 'Access restricted to authorized Super Admin only.' });
      return;
    }

    const token = signSessionToken({ userId: user.id, role: 'admin' });
    setAuthCookie(res, token);

    res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.use(requireAuth, requireAdmin);

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [{ value: totalUsers }] = await db.select({ value: count() }).from(users);
    const [{ value: totalProjects }] = await db.select({ value: count() }).from(projects);
    const [{ value: totalExports }] = await db.select({ value: count() }).from(exportJobs);
    const [{ value: totalEnquiries }] = await db.select({ value: count() }).from(contactEnquiries);
    const [{ value: newEnquiries }] = await db
      .select({ value: count() })
      .from(contactEnquiries)
      .where(eq(contactEnquiries.status, 'new'));
    const [{ value: activePlans }] = await db
      .select({ value: count() })
      .from(pricingPlans)
      .where(eq(pricingPlans.isActive, true));
    const [{ value: totalOrders }] = await db.select({ value: count() }).from(editingOrders);

    res.json({
      stats: {
        totalUsers: Number(totalUsers),
        totalProjects: Number(totalProjects),
        totalExports: Number(totalExports),
        totalOrders: Number(totalOrders),
        totalEnquiries: Number(totalEnquiries),
        newEnquiries: Number(newEnquiries),
        activePlans: Number(activePlans),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/pricing', async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(pricingPlans)
      .orderBy(asc(pricingPlans.displayOrder));

    res.json({
      plans: rows.map((p) => ({
        ...p,
        price: Number(p.price),
        features: Array.isArray(p.features) ? p.features : [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/pricing', async (req, res, next) => {
  try {
    const parsed = pricingPlanSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid pricing plan data' });
      return;
    }

    const [created] = await db
      .insert(pricingPlans)
      .values({
        name: parsed.data.name,
        description: parsed.data.description || null,
        price: parsed.data.price.toFixed(2),
        currency: parsed.data.currency,
        billingPeriod: parsed.data.billingPeriod,
        features: parsed.data.features,
        isActive: parsed.data.isActive,
        displayOrder: parsed.data.displayOrder,
      })
      .returning();

    res.status(201).json({
      plan: {
        ...created,
        price: Number(created.price),
        features: Array.isArray(created.features) ? created.features : [],
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/pricing/:id', async (req, res, next) => {
  try {
    const parsed = pricingPlanSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid pricing plan update' });
      return;
    }

    const [updated] = await db
      .update(pricingPlans)
      .set({
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
        ...(parsed.data.price !== undefined ? { price: parsed.data.price.toFixed(2) } : {}),
        ...(parsed.data.currency !== undefined ? { currency: parsed.data.currency } : {}),
        ...(parsed.data.billingPeriod !== undefined
          ? { billingPeriod: parsed.data.billingPeriod }
          : {}),
        ...(parsed.data.features !== undefined ? { features: parsed.data.features } : {}),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
        ...(parsed.data.displayOrder !== undefined
          ? { displayOrder: parsed.data.displayOrder }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(pricingPlans.id, String(req.params.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Pricing plan not found' });
      return;
    }

    res.json({
      plan: {
        ...updated,
        price: Number(updated.price),
        features: Array.isArray(updated.features) ? updated.features : [],
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/pricing/:id', async (req, res, next) => {
  try {
    const [deleted] = await db
      .delete(pricingPlans)
      .where(eq(pricingPlans.id, String(req.params.id)))
      .returning({ id: pricingPlans.id });

    if (!deleted) {
      res.status(404).json({ error: 'Pricing plan not found' });
      return;
    }

    res.json({ message: 'Pricing plan deleted', id: deleted.id });
  } catch (err) {
    next(err);
  }
});

router.get('/enquiries', async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(contactEnquiries)
      .orderBy(desc(contactEnquiries.createdAt));

    res.json({ enquiries: rows });
  } catch (err) {
    next(err);
  }
});

router.patch('/enquiries/:id', async (req, res, next) => {
  try {
    const parsed = updateEnquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid status' });
      return;
    }

    const [updated] = await db
      .update(contactEnquiries)
      .set({ status: parsed.data.status })
      .where(eq(contactEnquiries.id, String(req.params.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found' });
      return;
    }

    res.json({ enquiry: updated });
  } catch (err) {
    next(err);
  }
});

router.get('/customers', async (_req, res, next) => {
  try {
    const rows = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        emailVerified: users.emailVerified,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    res.json({ customers: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/orders', async (_req, res, next) => {
  try {
    const orders = await db.select().from(editingOrders).orderBy(desc(editingOrders.createdAt));
    const orderIds = orders.map((o) => o.id);
    const userIds = Array.from(new Set(orders.map((o) => o.userId)));

    const files =
      orderIds.length > 0
        ? await db.select().from(orderFiles).where(inArray(orderFiles.orderId, orderIds))
        : [];
    const customers =
      userIds.length > 0
        ? await db
            .select({ id: users.id, fullName: users.fullName, email: users.email })
            .from(users)
            .where(inArray(users.id, userIds))
        : [];

    const filesByOrder = new Map<string, typeof files>();
    for (const f of files) {
      const list = filesByOrder.get(f.orderId) || [];
      list.push(f);
      filesByOrder.set(f.orderId, list);
    }

    const userMap = new Map(customers.map((c) => [c.id, c]));

    res.json({
      orders: orders.map((o) => ({
        ...o,
        planPrice: Number(o.planPrice),
        files: filesByOrder.get(o.id) || [],
        customer: userMap.get(o.userId) || { fullName: 'Unknown', email: '' },
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/orders/:id', async (req, res, next) => {
  try {
    const parsed = updateOrderStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid order update' });
      return;
    }

    const [updated] = await db
      .update(editingOrders)
      .set({
        status: parsed.data.status,
        ...(parsed.data.paymentStatus !== undefined
          ? { paymentStatus: parsed.data.paymentStatus }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(editingOrders.id, String(req.params.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    await db.insert(notifications).values({
      userId: updated.userId,
      title: 'Order Status Updated',
      message: `Your order "${updated.projectTitle}" is now "${updated.status}".`,
    });

    res.json({ order: { ...updated, planPrice: Number(updated.planPrice) } });
  } catch (err) {
    next(err);
  }
});

export default router;
