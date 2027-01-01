import rateLimit from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI rate limit reached. Please wait a minute before generating again.' },
});

export const contactLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many enquiries submitted. Please wait before submitting again.' },
});

export function errorHandler(
  err: Error & { status?: number; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[server error]', err);
  if (res.headersSent) return;

  if (err.message?.includes('File too large') || err.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({ error: 'Uploaded file exceeds the maximum allowed size.' });
    return;
  }

  const status = err.status || 500;
  const message =
    status < 500 ? err.message : 'An unexpected server error occurred. Please try again.';
  res.status(status).json({ error: message });
}
