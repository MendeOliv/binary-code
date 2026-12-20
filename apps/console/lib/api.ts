/**
 * Server-side client for the Código Binário API (admin routes).
 *
 * The admin key is read from process.env.ADMIN_API_KEY and only ever used here
 * (server). Browser code talks to the console's own /api/* routes instead.
 */

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
}

export function apiBase(): string {
  return (process.env.CONSOLE_API_BASE || 'http://localhost:8000').replace(/\/$/, '');
}

export function adminKey(): string | null {
  return process.env.ADMIN_API_KEY || null;
}

export async function apiRequest<T>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<ApiResult<T>> {
  const key = adminKey();
  if (!key) {
    return { ok: false, status: 503, data: null, error: 'ADMIN_API_KEY não configurada no console.' };
  }

  try {
    const res = await fetch(`${apiBase()}${path}`, {
      method: init.method || 'GET',
      headers: {
        'X-Admin-Key': key,
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: 'no-store',
    });

    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = null;
    }

    if (!res.ok) {
      const message =
        parsed && typeof parsed === 'object' && 'error' in parsed
          ? String((parsed as { error: unknown }).error)
          : `HTTP ${res.status}`;
      return { ok: false, status: res.status, data: null, error: message };
    }

    return { ok: true, status: res.status, data: parsed as T, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: 'API indisponível (sem resposta).' };
  }
}
