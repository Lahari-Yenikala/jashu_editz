import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from '../database/index.js';
import { emailVerificationTokens, passwordResetTokens, users } from '../database/schema.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../../shared/schemas/index.js';
import {
  AUTH_COOKIE_NAME,
  clearAuthCookie,
  setAuthCookie,
  signSessionToken,
  verifySessionToken,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { env } from '../config/env.js';
import { sendVerificationEmail } from '../services/email/index.js';

const router = Router();

function getPublicBaseUrl(req: import('express').Request): string {
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  if (host) return `${proto}://${host}`;
  return env.clientUrl;
}

async function createAndSendVerification(
  req: import('express').Request,
  user: { id: string; fullName: string; email: string }
) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await db.insert(emailVerificationTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt,
  });

  const verificationUrl = `${getPublicBaseUrl(req)}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const emailResult = await sendVerificationEmail(user.email, user.fullName, verificationUrl);

  return {
    emailSent: emailResult.sent,
    emailError: emailResult.error,
    devVerificationToken: env.nodeEnv !== 'production' ? rawToken : undefined,
  };
}

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid registration data' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    if (email === env.adminEmail.toLowerCase()) {
      res.status(403).json({ error: 'This email address is reserved for studio administration.' });
      return;
    }
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const [created] = await db
      .insert(users)
      .values({
        fullName: parsed.data.fullName,
        email,
        passwordHash,
        role: 'user',
        emailVerified: false,
      })
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        emailVerified: users.emailVerified,
        createdAt: users.createdAt,
      });

    const verif = await createAndSendVerification(req, created);

    res.status(201).json({
      user: created,
      emailSent: verif.emailSent,
      requiresEmailConfig: !verif.emailSent,
      message: verif.emailSent
        ? 'Account created! Please check your email inbox and click the verification link to activate your account.'
        : 'Account created in unverified state. Email delivery is not yet configured on the server (RESEND_API_KEY missing).',
      ...(verif.devVerificationToken ? { devVerificationToken: verif.devVerificationToken } : {}),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/verify-email', authLimiter, async (req, res, next) => {
  try {
    const token = String(req.body?.token || '').trim();
    if (!token || token.length < 10) {
      res.status(400).json({ error: 'Invalid verification token' });
      return;
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const now = new Date();

    const [record] = await db
      .select()
      .from(emailVerificationTokens)
      .where(
        and(
          eq(emailVerificationTokens.tokenHash, tokenHash),
          isNull(emailVerificationTokens.usedAt),
          gt(emailVerificationTokens.expiresAt, now)
        )
      );

    if (!record) {
      res.status(400).json({ error: 'Verification link is invalid or has expired.' });
      return;
    }

    await db
      .update(users)
      .set({ emailVerified: true, emailVerifiedAt: now, updatedAt: now })
      .where(eq(users.id, record.userId));

    await db
      .update(emailVerificationTokens)
      .set({ usedAt: now })
      .where(eq(emailVerificationTokens.id, record.id));

    res.json({ message: 'Email verified successfully! You can now log in to your dashboard.' });
  } catch (err) {
    next(err);
  }
});

router.post('/resend-verification', authLimiter, async (req, res, next) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid email address' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    if (email === env.adminEmail.toLowerCase()) {
      res.status(403).json({ error: 'Please use the dedicated Admin Login portal (/admin/login).' });
      return;
    }
    const [user] = await db.select().from(users).where(eq(users.email, email));

    if (!user) {
      res.json({
        emailSent: false,
        message: 'If an unverified account exists for that email, a verification email has been sent.',
      });
      return;
    }

    if (user.emailVerified) {
      res.status(400).json({ error: 'This email address is already verified. Please log in.' });
      return;
    }

    const verif = await createAndSendVerification(req, user);
    res.json({
      emailSent: verif.emailSent,
      requiresEmailConfig: !verif.emailSent,
      message: verif.emailSent
        ? 'Verification email sent! Please check your inbox.'
        : 'Email delivery is not configured on the server (RESEND_API_KEY missing).',
      ...(verif.devVerificationToken ? { devVerificationToken: verif.devVerificationToken } : {}),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid login credentials' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    if (email === env.adminEmail.toLowerCase()) {
      res.status(403).json({ error: 'Please use the dedicated Admin Login portal (/admin/login).' });
      return;
    }
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (user.role === 'admin') {
      res.status(403).json({ error: 'Please use the dedicated Admin Login portal (/admin/login).' });
      return;
    }

    if (!user.emailVerified) {
      res.status(403).json({
        error: 'Your email address is not verified yet. Please verify your email before logging in.',
        code: 'EMAIL_NOT_VERIFIED',
      });
      return;
    }

    const token = signSessionToken({
      userId: user.id,
      role: user.role as 'user' | 'admin',
    });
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

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully' });
});

router.get('/me', async (req, res, next) => {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      res.json({ user: null });
      return;
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      clearAuthCookie(res);
      res.json({ user: null });
      return;
    }
    const [user] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        emailVerified: users.emailVerified,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, payload.userId));
    res.json({ user: user || null });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', authLimiter, async (req, res, next) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid email' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    if (email === env.adminEmail.toLowerCase()) {
      res.status(403).json({ error: 'Please use the dedicated Admin Login portal (/admin/login).' });
      return;
    }
    const [user] = await db.select().from(users).where(eq(users.email, email));

    let devResetToken: string | undefined;
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await db.insert(passwordResetTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt,
      });

      if (env.nodeEnv !== 'production') {
        devResetToken = rawToken;
      }
    }

    res.json({
      message: 'If an account exists for that email, password reset instructions have been generated.',
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', authLimiter, async (req, res, next) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid reset request' });
      return;
    }

    const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
    const now = new Date();

    const [record] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, now)
        )
      );

    if (!record) {
      res.status(400).json({ error: 'Reset token is invalid or has expired' });
      return;
    }

    const newHash = await bcrypt.hash(parsed.data.password, 12);
    await db.update(users).set({ passwordHash: newHash }).where(eq(users.id, record.userId));
    await db
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.id, record.id));

    res.json({ message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    next(err);
  }
});

export default router;
