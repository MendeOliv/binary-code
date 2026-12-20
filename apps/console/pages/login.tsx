import Head from 'next/head';
import { useRouter } from 'next/router';
import { useState } from 'react';
import type { GetServerSideProps } from 'next';
import { isAuthenticated } from '../lib/guard';

interface LoginProps {
  configured: boolean;
}

export const getServerSideProps: GetServerSideProps<LoginProps> = async (ctx) => {
  if (isAuthenticated(ctx.req)) {
    return { redirect: { destination: '/', permanent: false } };
  }
  return {
    props: {
      configured: Boolean(process.env.CONSOLE_PASSWORD) && Boolean(process.env.CONSOLE_SESSION_SECRET),
    },
  };
};

export default function LoginPage({ configured }: LoginProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        await router.replace('/');
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.error || `Não foi possível entrar (HTTP ${res.status}).`);
    } catch {
      setError('Erro de rede. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Head>
        <title>Console — Código Binário</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="login-wrap">
        <div className="login-box">
          <p className="mono muted" style={{ marginTop: 0 }}>{'// CÓDIGO BINÁRIO · CONSOLE INTERNO'}</p>
          <h1>Entrar</h1>
          <p className="sub">Acesso restrito. Sessão válida por 8 horas.</p>

          {!configured ? (
            <div className="alert">
              Console não configurado: defina <code>CONSOLE_PASSWORD</code> e <code>CONSOLE_SESSION_SECRET</code> nas
              variáveis de ambiente.
            </div>
          ) : null}

          {error ? <div className="alert">{error}</div> : null}

          <form onSubmit={submit}>
            <label>
              Palavra-passe
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                autoComplete="current-password"
                required
              />
            </label>
            <button type="submit" className="btn" disabled={busy || !configured} style={{ width: '100%' }}>
              {busy ? 'A entrar…' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
