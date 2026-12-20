import type { NextApiRequest, NextApiResponse } from 'next';
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  checkPassword,
  createSessionToken,
  passwordConfigured,
  serializeCookie,
  sessionSecret,
} from '../../lib/session';

/** Tiny in-memory throttle: 8 failures per 10 minutes per IP. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 8;
const failures = new Map<string, { count: number; first: number }>();

function clientIp(req: NextApiRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  return (first ? first.split(',')[0].trim() : '') || req.socket.remoteAddress || 'unknown';
}

function isThrottled(ip: string, now: number): boolean {
  const entry = failures.get(ip);
  if (!entry) return false;
  if (now - entry.first > WINDOW_MS) {
    failures.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function registerFailure(ip: string, now: number): void {
  const entry = failures.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) failures.set(ip, { count: 1, first: now });
  else entry.count += 1;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const secret = sessionSecret();
  if (!passwordConfigured() || !secret) {
    return res.status(503).json({
      error: 'Console não configurado: defina CONSOLE_PASSWORD e CONSOLE_SESSION_SECRET.',
    });
  }

  const ip = clientIp(req);
  const now = Date.now();
  if (isThrottled(ip, now)) {
    return res.status(429).json({ error: 'Demasiadas tentativas. Aguarde alguns minutos.' });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!checkPassword(password)) {
    registerFailure(ip, now);
    return res.status(401).json({ error: 'Palavra-passe incorrecta.' });
  }

  failures.delete(ip);
  res.setHeader('Set-Cookie', serializeCookie(SESSION_COOKIE, createSessionToken(secret), SESSION_TTL_SECONDS));
  return res.status(200).json({ ok: true });
}
