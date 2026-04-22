import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import type { AuthProvider, AuthSession, HttpRequest } from './types';

function b64url(buf: Buffer): string {
  return buf.toString('base64').replace(/=+$/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function fromB64url(s: string): Buffer {
  const pad = 4 - (s.length % 4);
  const padded = pad < 4 ? s + '='.repeat(pad) : s;
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

export function signJWT(payload: Record<string, unknown>, secret: string): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const h = b64url(Buffer.from(JSON.stringify(header)));
  const p = b64url(Buffer.from(JSON.stringify(payload)));
  const body = `${h}.${p}`;
  const sig = b64url(createHmac('sha256', secret).update(body).digest());
  return `${body}.${sig}`;
}

export function verifyJWT<T>(token: string, secret: string): T | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const body = `${parts[0]}.${parts[1]}`;
  const expected = createHmac('sha256', secret).update(body).digest();
  const got = fromB64url(parts[2]);
  if (expected.length !== got.length) return null;
  if (!timingSafeEqual(expected, got)) return null;
  try {
    const payload = JSON.parse(fromB64url(parts[1]).toString('utf8')) as T & { exp?: number };
    if (typeof payload.exp === 'number' && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(/;\s*/)) {
    if (!part) continue;
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

export interface CookieOptions {
  maxAge?: number;
  path?: string;
  sameSite?: 'Lax' | 'None' | 'Strict';
  secure?: boolean;
  httpOnly?: boolean;
}

export function buildSetCookie(name: string, value: string, opts: CookieOptions = {}): string {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  parts.push(`Path=${opts.path ?? '/'}`);
  if (opts.httpOnly !== false) parts.push('HttpOnly');
  if (opts.secure !== false) parts.push('Secure');
  parts.push(`SameSite=${opts.sameSite ?? 'None'}`);
  if (typeof opts.maxAge === 'number') parts.push(`Max-Age=${opts.maxAge}`);
  return parts.join('; ');
}

export function newAnonId(): string {
  const rnd = randomBytes(9).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
  return `usr_anon_${rnd}`;
}

export function yandexUserId(providerUserId: string): string {
  return `usr_yandex_${providerUserId}`;
}

export const SESSION_COOKIE = 'execos_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 365;

export function readSession(req: HttpRequest, secret: string): AuthSession | null {
  const raw = req.headers.cookie ?? req.headers.Cookie;
  const cookies = parseCookies(typeof raw === 'string' ? raw : undefined);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  return verifyJWT<AuthSession>(token, secret);
}

export function createSession(
  sub: string,
  provider: AuthProvider,
  extras: Partial<AuthSession> = {},
): AuthSession {
  const now = Math.floor(Date.now() / 1000);
  return {
    sub,
    provider,
    iat: now,
    exp: now + SESSION_MAX_AGE,
    ...extras,
  };
}

export function sessionCookie(token: string): string {
  return buildSetCookie(SESSION_COOKIE, token, {
    maxAge: SESSION_MAX_AGE,
    sameSite: 'None',
    secure: true,
    httpOnly: true,
  });
}

export function clearSessionCookie(): string {
  return buildSetCookie(SESSION_COOKIE, '', {
    maxAge: 0,
    sameSite: 'None',
    secure: true,
    httpOnly: true,
  });
}
