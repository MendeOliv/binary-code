import Link from 'next/link';
import { useRouter } from 'next/router';
import type { ReactNode } from 'react';

interface ShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** Minimal internal chrome: brand, section links and the logout form. */
export default function Shell({ title, subtitle, children }: ShellProps) {
  const router = useRouter();

  return (
    <>
      <header className="topbar">
        <span className="brand">
          CÓDIGO BINÁRIO <span>{'// CONSOLE'}</span>
        </span>
        <nav>
          <Link href="/" className={router.pathname === '/' ? 'active' : undefined}>
            Leads
          </Link>
          <form action="/api/logout" method="post" style={{ margin: 0 }}>
            <button type="submit" className="btn secondary" style={{ padding: '4px 10px' }}>
              Sair
            </button>
          </form>
        </nav>
      </header>
      <main>
        <h1>{title}</h1>
        {subtitle ? <p className="sub">{subtitle}</p> : null}
        {children}
      </main>
    </>
  );
}
