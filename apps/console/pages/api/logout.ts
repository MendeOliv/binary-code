import type { NextApiRequest, NextApiResponse } from 'next';
import { SESSION_COOKIE, clearCookie } from '../../lib/session';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Set-Cookie', clearCookie(SESSION_COOKIE));
  if (req.method === 'POST' || req.method === 'GET') {
    res.writeHead(303, { Location: '/login' });
    return res.end();
  }
  res.setHeader('Allow', 'POST, GET');
  return res.status(405).json({ error: 'Método não permitido.' });
}
