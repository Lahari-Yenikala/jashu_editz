import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../database/index.js';
import { users } from '../database/schema.js';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'jashu_session';

export interface SessionPayload {
  userId: string;
  role: 'user' | 'admin';
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    fullName: string;
    email: string;
    role: 'user' | 'admin';
    emailVerified: boolean;
  };
}

function getSigningKey(): string {
  if (!env.sessionSecret) {
    throw new Error('SESSION_SECRET is required');
  }
  return env.sessionSecret;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>, ttlSeconds = 7 * 24 * 3600): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, signature] = parts;
    const expected = crypto
      .createHmac('sha256', getSigningKey())
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!payload.userId || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function setAuthCookie(res: Response, token: string): void {
  const isSecure =
    env.nodeEnv === 'production' &&
    (env.clientUrl.startsWith('https://') || Boolean(process.env.VERCEL));
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  const isSecure =
    env.nodeEnv === 'production' &&
    (env.clientUrl.startsWith('https://') || Boolean(process.env.VERCEL));
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    path: '/',
  });
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    clearAuthCookie(res);
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }

  const [user] = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      emailVerified: users.emailVerified,
    })
    .from(users)
    .where(eq(users.id, payload.userId));

  if (!user) {
    clearAuthCookie(res);
    res.status(401).json({ error: 'User account not found' });
    return;
  }

  if (!user.emailVerified && user.role !== 'admin') {
    clearAuthCookie(res);
    res.status(403).json({ error: 'Email verification required before accessing this resource.' });
    return;
  }

  req.user = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role as 'user' | 'admin',
    emailVerified: user.emailVerified,
  };
  next();
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  if (req.user.role !== 'admin' || req.user.email.toLowerCase() !== env.adminEmail.toLowerCase()) {
    res.status(403).json({ error: 'Super Admin access required' });
    return;
  }
  next();
}
