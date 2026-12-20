import type { GetServerSideProps } from 'next';
import { developers } from '../lib/developers';
import { OFFERS } from '../lib/offers';
import { SITE_URL } from '../lib/site';

/**
 * /sitemap.xml — generated from the real route list so it can never drift from
 * the public pages. Every URL is absolute and uses the official domain
 * (lib/site.ts).
 *
 * Deliberately excluded: /api/* (not content), admin-only and internal session
 * routes (none are reachable in the web app), and any non-indexable route.
 *
 * `changefreq`/`priority` are intentionally omitted: search engines ignore
 * them, so emitting them would only add noise.
 */
const PUBLIC_PAGES = [
  '/',
  '/servicos',
  '/solutions',
  '/projects',
  '/developers',
  '/diagnostic',
  '/academy',
  '/privacidade',
  '/termos',
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemap(): string {
  const paths = [
    ...PUBLIC_PAGES,
    ...OFFERS.map((offer) => `/servicos/${offer.slug}`),
    ...developers.map((dev) => `/developers/${dev.slug}`),
  ];

  const entries = paths
    .map((path) => {
      const loc = escapeXml(path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);
      return ['  <url>', `    <loc>${loc}</loc>`, '  </url>'].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.write(buildSitemap());
  res.end();
  return { props: {} };
};

export default function Sitemap() {
  return null;
}
