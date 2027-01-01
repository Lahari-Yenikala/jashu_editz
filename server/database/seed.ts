import bcrypt from 'bcryptjs';
import { count, eq } from 'drizzle-orm';
import { db, closeDb } from './index.js';
import { pricingPlans, users } from './schema.js';
import { env } from '../config/env.js';

export async function seedDatabase() {
  const existingPlans = await db.select().from(pricingPlans);
  const hasFreeOrOld = existingPlans.some(
    (p) => p.name.toLowerCase().includes('free') || p.name.toLowerCase().includes('custom')
  );

  if (existingPlans.length === 0 || hasFreeOrOld) {
    if (existingPlans.length > 0) {
      await db.delete(pricingPlans);
    }
    await db.insert(pricingPlans).values([
      {
        name: 'Basic',
        description:
          'Clean, crisp short-form editing ideal for individual creators starting with Reels & Shorts.',
        price: '399.00',
        currency: 'INR',
        billingPeriod: 'per video',
        features: [
          'Instagram Reels & YouTube Shorts (9:16, 1:1, or 4:5)',
          'Precision clip trimming, splitting & pacing',
          'Clean transitions & basic color correction',
          'Synced background music & audio balancing',
          'Standard text overlays & captions',
          '720p / 1080p MP4 export at 30 FPS',
        ],
        isActive: true,
        displayOrder: 1,
      },
      {
        name: 'Premium',
        description:
          'Our signature creator package with cinematic color grading, dynamic typography & subtitles.',
        price: '599.00',
        currency: 'INR',
        billingPeriod: 'per video',
        features: [
          'Instagram Reels, YouTube Shorts & 16:9 formats',
          'Multi-track timeline editing & seamless transitions',
          'Cinematic color presets & exposure tuning',
          'Animated text overlays & styled subtitles (SRT)',
          'Multi-layer audio mixing & sound leveling',
          '1080p Full HD MP4 export (30 / 60 FPS)',
        ],
        isActive: true,
        displayOrder: 2,
      },
      {
        name: 'Professional',
        description:
          'High-impact commercial & brand editing engineered for maximum retention and polish.',
        price: '699.00',
        currency: 'INR',
        billingPeriod: 'per video',
        features: [
          'All aspect ratios (9:16, 16:9, 1:1, 4:5, 4:3)',
          'Advanced multi-clip storytelling & speed ramping',
          'Custom color grading, contrast & saturation curves',
          'Bespoke motion typography & full subtitle styling',
          'AI-assisted hook, title & caption strategy',
          '1080p 60 FPS master MP4 export',
        ],
        isActive: true,
        displayOrder: 3,
      },
    ]);
    console.log('[seed] Seeded 3 service pricing plans (Basic ₹399, Premium ₹599, Professional ₹699)');
  }

  // Seed Jashwanth Super Admin user if ADMIN_EMAIL & ADMIN_PASSWORD are provided
  if (env.adminEmail && env.adminPassword) {
    const adminEmail = env.adminEmail.toLowerCase();
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, adminEmail));
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    if (existing.length === 0) {
      await db.insert(users).values({
        fullName: 'Jashwanth (Super Admin)',
        email: adminEmail,
        passwordHash,
        role: 'admin',
        emailVerified: true,
        emailVerifiedAt: new Date(),
      });
      console.log(`[seed] Seeded Super Admin account for ${adminEmail}`);
    } else if (existing[0].role !== 'admin') {
      await db
        .update(users)
        .set({ role: 'admin', emailVerified: true, emailVerifiedAt: new Date(), passwordHash })
        .where(eq(users.id, existing[0].id));
      console.log(`[seed] Updated Super Admin role for ${adminEmail}`);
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
