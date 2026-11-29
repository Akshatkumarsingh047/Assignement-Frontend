import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, cleanText, cookieOptions, createToken, readToken } from '@/lib/server/session';
import { AVATAR_COLORS } from '@/types/content';

export function GET(request: NextRequest) {
  return NextResponse.json({ user: readToken(request.cookies.get(SESSION_COOKIE)?.value) });
}

/** Updates the signed-in user's profile. */
export async function PATCH(request: NextRequest) {
  const current = readToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!current) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const color = cleanText(body?.avatarColor, 7);
  const user = {
    email: current.email,
    name: cleanText(body?.name, 50) || current.name,
    bio: cleanText(body?.bio, 160),
    avatarColor: AVATAR_COLORS.includes(color) ? color : current.avatarColor,
  };
  const response = NextResponse.json({ user });
  response.cookies.set(SESSION_COOKIE, createToken(user), cookieOptions);
  return response;
}
