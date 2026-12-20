import type { NextApiRequest, NextApiResponse } from 'next';
import type { GetServerSidePropsContext } from 'next';
import { SESSION_COOKIE, readCookie, sessionSecret, verifySessionToken } from './session';

type WithCookie = { headers: { cookie?: string } };

/** True when the request carries a valid, unexpired console session cookie. */
export function isAuthenticated(req: WithCookie): boolean {
  return verifySessionToken(readCookie(req.headers.cookie, SESSION_COOKIE), sessionSecret());
}

/** API-route guard: replies 401 and returns false when not authenticated. */
export function requireSession(req: NextApiRequest, res: NextApiResponse): boolean {
  if (isAuthenticated(req)) return true;
  res.status(401).json({ error: 'Sessão inválida. Volte a entrar.' });
  return false;
}

/** Page guard for getServerSideProps: redirects to /login when not authenticated. */
export function pageGuard(ctx: GetServerSidePropsContext) {
  if (isAuthenticated(ctx.req)) return null;
  return { redirect: { destination: '/login', permanent: false as const } };
}
