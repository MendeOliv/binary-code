/**
 * Console session — a signed, expiring cookie. The admin API key NEVER leaves
 * the server: the cookie only carries an expiry timestamp signed with
 * CONSOLE_SESSION_SECRET (HMAC-SHA256).
 *
 * Env required (fail closed when missing):
 *   CONSOLE_PASSWORD        — what the founder types on /login
 *   CONSOLE_SESSION_SECRET  — 32+ random chars to sign the session cookie
 *   ADMIN_API_KEY           — the API admin key (server-side only)
 */
import crypto from 'node:crypto';

export const SESSION_COOKIE = '***';
export const SESSION_TTL_SECONDS = 8 * 60 * 60;

export function sessionSecret(): string | null {
  const secret = process.env.CONSOLE_SESSION_SECRET;
  return secret && secret.length >= 16 ? secret : null;
}

export function passwordConfigured(): boolean {
  return Boolean(process.env.CONSOLE_PASSWORD);
}

function hmac(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createSessionToken(secret: string, nowMs: number = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ exp: nowMs + SESSION_TTL_SECONDS * 1000 })).toString('base64url');
  return `${payload}.${hmac(payload, secret)}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string | null,
  nowMs: number = Date.now()
): boolean {
  if (!token || !secret) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;

  const a = Buffer.from(signature);
  const b = Buffer.from(hmac(payload, secret));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: unknown };
    return typeof data.exp === 'number' && data.exp > nowMs;
  } catch {
    return false;
  }
}

/** Constant-time password comparison. */
export function checkPassword(input: string): boolean {
  const configured = process.env.CONSOLE_PASSWORD;
  if (!configured || !input) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(configured);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function serializeCookie(name: string, value: string, maxAgeSeconds: number): string {
  const parts = [
    `${name}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

export function clearCookie(name: string): string {
  const parts = [`${name}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return undefined;
}
