import { NextResponse } from 'next/server';
import { SESSION_COOKIE, cookieOptions } from '@/lib/server/session';

export function POST() {
  const response = NextResponse.json({ user: null });
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
  return response;
}
