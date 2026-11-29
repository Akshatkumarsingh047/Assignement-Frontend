/** Minimal signed-cookie sessions for the mock authentication flow. */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { SessionUser } from '@/types/content';

export const SESSION_COOKIE = 'dashboard_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const globalStore = globalThis as { __sessionSecret?: string };

function secret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  // No hard-coded fallback: an unset secret only means sessions end when the server restarts.
  globalStore.__sessionSecret ??= randomBytes(32).toString('hex');
  return globalStore.__sessionSecret;
}

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');

export function createToken(user: SessionUser, now = Date.now()): string {
  const payload = Buffer.from(
    JSON.stringify({ user, exp: now + SESSION_TTL_SECONDS * 1000 }),
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function readToken(token: string | undefined, now = Date.now()): SessionUser | null {
  const [payload, signature, extra] = token?.split('.') ?? [];
  if (!payload || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { user: SessionUser; exp: number };
    return data.exp > now ? data.user : null;
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_TTL_SECONDS,
} as const;

/** Trims and bounds free-text profile fields. */
export function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
