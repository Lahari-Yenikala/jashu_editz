import { Router } from 'express';
import { asc, eq } from 'drizzle-orm';
import { db } from '../database/index.js';
import { pricingPlans } from '../database/schema.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(pricingPlans)
      .where(eq(pricingPlans.isActive, true))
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

router.get('/:id', async (req, res, next) => {
  try {
    const [plan] = await db
      .select()
      .from(pricingPlans)
      .where(eq(pricingPlans.id, String(req.params.id)));

    if (!plan || !plan.isActive) {
      res.status(404).json({ error: 'Pricing plan not found' });
      return;
    }

    res.json({
      plan: {
        ...plan,
        price: Number(plan.price),
        features: Array.isArray(plan.features) ? plan.features : [],
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
