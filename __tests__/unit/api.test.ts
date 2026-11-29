/** @jest-environment node */
import { NextRequest } from 'next/server';
import { POST as login } from '@/app/api/auth/login/route';
import { POST as logout } from '@/app/api/auth/logout/route';
import { GET as getSession, PATCH as patchSession } from '@/app/api/auth/session/route';
import { GET as cover } from '@/app/api/cover/route';
import { GET as news } from '@/app/api/news/route';
import { GET as movies } from '@/app/api/recommendations/route';
import { GET as social } from '@/app/api/social/route';
import { GET as stream } from '@/app/api/stream/route';
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createToken, readToken } from '@/lib/server/session';

const user = { name: 'Asha', email: 'asha@example.com', bio: '', avatarColor: '#4f46e5' };
const post = (body: unknown, type = 'application/json') =>
  new Request('http://localhost/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': type },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const withCookie = (token: string, init: { method?: string; body?: string } = {}) =>
  new NextRequest('http://localhost/api/auth/session', {
    ...init,
    headers: { cookie: `${SESSION_COOKIE}=${token}` },
  });

describe('content routes', () => {
  beforeAll(() => {
    delete process.env.NEWS_API_KEY;
    delete process.env.TMDB_API_KEY;
  });

  it.each([
    ['news', news],
    ['movie', movies],
    ['social', social],
  ])('serves %s items', async (type, handler) => {
    const body = await (await handler(new Request('http://localhost/api/x?categories=science'))).json();
    expect(body.items.length).toBeGreaterThan(0);
    expect(body.items.every((i: { type: string }) => i.type === type)).toBe(true);
  });

  it('draws a cover and ignores hostile parameters', async () => {
    const response = cover(new Request('http://localhost/api/cover?category=<script>&seed=<x>'));
    expect(response.headers.get('content-type')).toBe('image/svg+xml');
    expect(await response.text()).not.toContain('<script>');
  });

  it('streams posts and stops when the client leaves', async () => {
    jest.useFakeTimers();
    const abort = new AbortController();
    const response = stream(new Request('http://localhost/api/stream?categories=science', { signal: abort.signal }));
    const reader = response.body!.getReader();
    const read = async () => new TextDecoder().decode((await reader.read()).value);
    expect(await read()).toContain('retry:');
    jest.advanceTimersByTime(4000);
    const event = await read();
    expect(event).toContain('event: post');
    expect(event).toContain('"category":"science"');
    abort.abort();
    expect(jest.getTimerCount()).toBe(0);
    await reader.cancel();
    jest.useRealTimers();
  });
});

describe('session tokens', () => {
  it('round-trips and rejects tampering and expiry', () => {
    const token = createToken(user, 0);
    expect(readToken(token, 1)).toEqual(user);
    expect(readToken(token, SESSION_TTL_SECONDS * 1000 + 1)).toBeNull();
    const [, signature] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ user: { ...user, name: 'Eve' }, exp: 9e15 })).toString('base64url');
    expect(readToken(`${forged}.${signature}`)).toBeNull();
    for (const bad of [undefined, '', 'abc', 'a.b', `${token}.c`]) expect(readToken(bad)).toBeNull();
  });
});

describe('auth routes', () => {
  it('rejects non-JSON and invalid credentials', async () => {
    expect((await login(post('a=1', 'application/x-www-form-urlencoded'))).status).toBe(415);
    expect((await login(post({ email: 'nope', password: 'longenough' }))).status).toBe(400);
    expect((await login(post({ email: 'a@b.co', password: 'short' }))).status).toBe(400);
    expect((await login(post('{'))).status).toBe(400);
  });

  it('sets an httpOnly cookie and never echoes the password', async () => {
    const response = await login(post({ email: 'Asha@Example.com', password: 'hunter2hunter2' }));
    const text = await response.text();
    expect(JSON.parse(text).user).toMatchObject({ email: 'asha@example.com', name: 'asha' });
    expect(text).not.toContain('hunter2');
    expect(response.headers.get('set-cookie')).toMatch(/HttpOnly.*SameSite=lax/i);
  });

  it('reads and updates the profile, ignoring disallowed fields', async () => {
    const token = createToken(user);
    expect(await getSession(withCookie(token)).json()).toEqual({ user });
    const response = await patchSession(
      withCookie(token, {
        method: 'PATCH',
        body: JSON.stringify({ name: 'New', bio: 'b'.repeat(300), avatarColor: 'red', email: 'evil@x.com' }),
      }),
    );
    const updated = (await response.json()).user;
    expect(updated).toMatchObject({ name: 'New', email: user.email, avatarColor: user.avatarColor });
    expect(updated.bio).toHaveLength(160);
  });

  it('refuses updates without a session and clears the cookie on logout', async () => {
    expect((await patchSession(withCookie('bad', { method: 'PATCH', body: '{}' }))).status).toBe(401);
    expect(logout().headers.get('set-cookie')).toMatch(/Max-Age=0/i);
  });
});
