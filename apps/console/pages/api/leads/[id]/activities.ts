import type { NextApiRequest, NextApiResponse } from 'next';
import { apiRequest } from '../../../../lib/api';
import { requireSession } from '../../../../lib/guard';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }
  if (!requireSession(req, res)) return;

  const id = typeof req.query.id === 'string' ? req.query.id : '';
  if (!UUID_RE.test(id)) return res.status(400).json({ error: 'Identificador inválido.' });

  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const result = await apiRequest(`/api/leads/${id}/activities`, { method: 'POST', body });

  if (!result.ok) return res.status(result.status === 0 ? 502 : result.status).json({ error: result.error });
  return res.status(201).json(result.data);
}
