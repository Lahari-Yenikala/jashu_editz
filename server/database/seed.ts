import bcrypt from 'bcryptjs';
import { count, eq } from 'drizzle-orm';
import { db, closeDb } from './index.js';
import { pricingPlans, users } from './schema.js';
import { env } from '../config/env.js';

export async function seedDatabase() {
  const [{ value: planCount }] = await db.select({ value: count() }).from(pricingPlans);

  if (Number(planCount) === 0) {
    await db.insert(pricingPlans).values([
      {
        name: 'Free Plan',
        description: 'Start creating short-form Reels & Shorts with essential editing tools.',
        price: '0.00',
        currency: 'INR',
        billingPeriod: 'monthly',
        features: [
          '720p MP4 Export (30 FPS)',
          'Up to 3 active projects',
          'Multi-track timeline & trimming',
          'Basic text overlays & filters',
          '5 AI generations per day',
          '500 MB media storage',
        ],
        isActive: true,
        displayOrder: 1,
      },
      {
        name: 'Basic Plan',
        description: 'For growing creators publishing consistent Reels and YouTube Shorts.',
        price: '0.00',
        currency: 'INR',
        billingPeriod: 'monthly',
        features: [
          '1080p Full HD MP4 Export (30 FPS)',
          'Unlimited projects',
          'All transitions & color presets',
          'SRT subtitle import & styling',
          '50 AI generations per day',
          '10 GB media storage',
        ],
        isActive: true,
        displayOrder: 2,
      },
      {
        name: 'Pro Plan',
        description: 'Full creative suite with 60 FPS exports and priority rendering.',
        price: '0.00',
        currency: 'INR',
        billingPeriod: 'monthly',
        features: [
          '1080p 60 FPS MP4 Export',
          'Unlimited projects & exports',
          'Full Gemini AI script, hook & caption suite',
          'Multi-track audio & background music',
          'Unlimited AI generations',
          '50 GB media storage',
        ],
        isActive: true,
        displayOrder: 3,
      },
      {
        name: 'Custom Plan',
        description: 'Tailored team & agency packages with dedicated support and custom limits.',
        price: '0.00',
        currency: 'INR',
        billingPeriod: 'custom',
        features: [
          'Custom export & storage quotas',
          'Dedicated account support (+91 9866198903)',
          'Custom branding & team workflows',
          'Priority server-side rendering',
        ],
        isActive: true,
        displayOrder: 4,
      },
    ]);
    console.log('[seed] Seeded default pricing plans (prices configurable via /admin/pricing)');
  }

  // Seed admin user only if ADMIN_EMAIL & ADMIN_PASSWORD are provided
  if (env.adminEmail && env.adminPassword) {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, env.adminEmail.toLowerCase()));
    if (existing.length === 0) {
      const passwordHash = await bcrypt.hash(env.adminPassword, 12);
      await db.insert(users).values({
        fullName: 'jashu__editz Admin',
        email: env.adminEmail.toLowerCase(),
        passwordHash,
        role: 'admin',
      });
      console.log(`[seed] Seeded admin account for ${env.adminEmail}`);
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(async () => {
      await closeDb();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[seed] Failed:', err);
      await closeDb();
      process.exit(1);
    });
}
