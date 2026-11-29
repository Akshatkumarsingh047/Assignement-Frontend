import { NextResponse } from 'next/server';
import { SESSION_COOKIE, cleanText, cookieOptions, createToken } from '@/lib/server/session';
import { AVATAR_COLORS } from '@/types/content';

/**
 * Mock sign-in / sign-up. Any well-formed email with a password of 8+ characters is accepted.
 * The password is validated for shape and then discarded: nothing is stored.
 */
export async function POST(request: Request) {
  // Requiring JSON blocks cross-site HTML form posts.
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.json({ error: 'Expected JSON' }, { status: 415 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = cleanText(body?.email, 120).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 400 });
  }
  const user = {
    email,
    name: cleanText(body?.name, 50) || email.split('@')[0],
    bio: '',
    avatarColor: AVATAR_COLORS[0],
  };
  const response = NextResponse.json({ user });
  response.cookies.set(SESSION_COOKIE, createToken(user), cookieOptions);
  return response;
}
