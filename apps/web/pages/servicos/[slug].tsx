import type { GetStaticPaths, GetStaticProps } from 'next';
import Link from 'next/link';
import SeoHead from '../../components/SeoHead';
import { OFFERS, formatKzRange, getOfferBySlug, type Offer } from '../../lib/offers';
import { breadcrumb, faqPage, graph, serviceOffer, webPage } from '../../lib/structured-data';

interface OfferPageProps {
  offer: Offer;
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: OFFERS.map((offer) => ({ params: { slug: offer.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<OfferPageProps> = async ({ params }) => {
  const offer = getOfferBySlug(typeof params?.slug === 'string' ? params.slug : undefined);
  if (!offer) return { notFound: true };
  return { props: { offer } };
};

export default function OfferPage({ offer }: OfferPageProps) {
  const path = `/servicos/${offer.slug}`;
  const mailto = `mailto:contacto@codigobinario.it.ao?subject=${encodeURIComponent(
    `Proposta — ${offer.name}`
  )}`;

  const jsonLd = graph(
    webPage({ path, title: offer.seoTitle, description: offer.seoDescription }),
    breadcrumb(path, [
      { name: 'Início', path: '/' },
      { name: 'Serviços', path: '/servicos' },
      { name: offer.name, path },
    ]),
    serviceOffer({
      path,
      name: offer.name,
      description: offer.summary,
      priceFrom: offer.priceFrom,
      priceTo: offer.priceTo,
    }),
    faqPage(path, offer.faq)
  );

  const accentText = offer.accent === 'primary' ? 'text-primary' : 'text-secondary';
  const accentDot = offer.accent === 'primary' ? 'bg-primary-container' : 'bg-secondary-container';

  return (
    <>
      <SeoHead title={offer.seoTitle} description={offer.seoDescription} path={path} jsonLd={jsonLd} />

      {/* Breadcrumb (visible — matches the BreadcrumbList JSON-LD) */}
      <nav
        aria-label="Trilho de navegação"
        className="w-full px-gutter-mobile md:px-margin pt-space-lg pb-space-sm"
      >
        <ol className="max-w-7xl mx-auto flex flex-wrap items-center gap-space-xs font-label-code text-label-code text-text-tertiary list-none">
          <li>
            <Link href="/" className="hover:text-primary transition-colors">
              Início
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/servicos" className="hover:text-primary transition-colors">
              Serviços
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-text-secondary">
            {offer.name}
          </li>
        </ol>
      </nav>

      {/* Telemetry bar */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-md">
        <div className="max-w-7xl mx-auto bg-surface-container-lowest p-space-md rounded-lg flex flex-wrap items-center justify-between gap-space-md border border-border-subtle shadow-sm">
          <span className={`inline-flex items-center gap-space-xs font-label-telemetry text-label-telemetry uppercase ${accentText}`}>
            <span className={`w-2 h-2 rounded-full animate-ping ${accentDot}`} aria-hidden="true" />
            SYS//OFFER: {offer.code} // {offer.slug.toUpperCase()}
          </span>
          <span className="font-label-code text-label-code text-text-secondary">
            PRICE_RANGE: PUBLISHED_AOA // DIAGNOSTIC: FREE
          </span>
        </div>
      </section>

      {/* Hero + price panel */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          <div className="lg:col-span-8 flex flex-col gap-space-sm">
            <div className="flex items-center gap-space-xs tech-label">
              <span className="material-symbols-outlined text-base" aria-hidden="true">sell</span>
              <span>// OFERTA {offer.code}</span>
            </div>
            <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-text-primary uppercase tracking-tight">
              {offer.name}
            </h1>
            <p className="font-body-lg text-body-md md:text-body-lg text-text-secondary">{offer.tagline}</p>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">{offer.summary}</p>
          </div>

          <aside className="lg:col-span-4 w-full lg:sticky lg:top-28">
            <div className="card-surface rounded-xl p-space-lg flex flex-col gap-space-sm">
              <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">
                Investimento
              </span>
              <p className="font-headline-md text-headline-md text-text-primary">
                {formatKzRange(offer.priceFrom, offer.priceTo)}
              </p>
              <p className="font-body-sm text-body-sm text-text-secondary">{offer.priceNote}</p>

              <div className="border-t border-border-subtle pt-space-sm flex flex-col gap-1">
                <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">
                  {offer.monthlyTitle}
                </span>
                <span className="font-label-counter text-label-counter text-on-surface">
                  {formatKzRange(offer.monthlyFrom, offer.monthlyTo)}
                  <span className="font-label-code text-label-code text-text-tertiary"> /mês</span>
                </span>
              </div>

              <div className="border-t border-border-subtle pt-space-sm flex flex-col gap-1">
                <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">Prazo</span>
                <span className="font-body-sm text-body-sm text-on-surface">{offer.timeline}</span>
              </div>

              <div className="flex flex-col gap-space-xs pt-space-sm">
                <Link href="/diagnostic" className="btn-primary justify-center">
                  [INICIAR DIAGNÓSTICO GRATUITO →]
                </Link>
                <a href={mailto} className="btn-secondary justify-center">
                  Pedir proposta por email
                </a>
              </div>

              <p className="font-label-code text-label-code text-text-tertiary pt-space-xs">
                Preços em Kwanza (AOA). Valor final fixado em proposta após o diagnóstico gratuito.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Problem / target / outcome */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-label="Problema e resultado">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-7 bg-surface-container-low rounded-xl p-space-lg border border-border-subtle flex flex-col gap-space-sm">
            <div className="flex items-center gap-space-xs text-error font-label-telemetry text-label-telemetry uppercase">
              <span className="material-symbols-outlined text-base" aria-hidden="true">warning</span>
              <span>O problema que resolve</span>
            </div>
            <ul className="flex flex-col gap-space-xs font-body-md text-body-md text-on-surface-variant list-none">
              {offer.problem.map((item) => (
                <li key={item} className="flex gap-space-sm">
                  <span aria-hidden="true" className="text-error">—</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border-subtle pt-space-sm">
              <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">
                // PARA QUEM
              </span>
              <p className="font-body-md text-body-md text-on-surface pt-space-xs">{offer.target}</p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-space-lg border border-border-subtle flex flex-col gap-space-sm">
            <div className={`flex items-center gap-space-xs font-label-telemetry text-label-telemetry uppercase ${accentText}`}>
              <span className="material-symbols-outlined text-base" aria-hidden="true">check_circle</span>
              <span>O que fica a funcionar</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface">{offer.outcome}</p>
          </div>
        </div>
      </section>

      {/* Deliverables */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-labelledby="entregaveis">
        <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="tech-label">// ENTREGÁVEIS</span>
            <h2 id="entregaveis" className="font-headline-md text-headline-md text-text-primary">
              O que recebe.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
            {offer.deliverables.map((item) => (
              <article key={item.title} className="card-surface rounded-lg p-space-md flex flex-col gap-1">
                <h3 className="font-headline-sm text-headline-sm text-text-primary">{item.title}</h3>
                <p className="font-body-sm text-body-sm text-text-secondary">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Included / not included */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-label="Incluído e não incluído">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-7 card-surface rounded-xl p-space-lg flex flex-col gap-space-sm">
            <span className="font-label-telemetry text-label-telemetry text-primary uppercase">// INCLUÍDO</span>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-space-xs font-body-sm text-body-sm text-on-surface-variant list-none">
              {offer.included.map((item) => (
                <li key={item} className="flex gap-space-xs">
                  <span aria-hidden="true" className="text-primary">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-space-lg border border-border-subtle flex flex-col gap-space-sm">
            <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">
              // NÃO INCLUÍDO
            </span>
            <ul className="flex flex-col gap-space-xs font-body-sm text-body-sm text-text-secondary list-none">
              {offer.notIncluded.map((item) => (
                <li key={item} className="flex gap-space-xs">
                  <span aria-hidden="true" className="text-text-tertiary">×</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-labelledby="processo">
        <div className="max-w-7xl mx-auto bg-surface-container-low rounded-xl p-space-lg md:p-space-xl border border-border-subtle shadow-card flex flex-col gap-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="tech-label">// PROCESSO DE IMPLEMENTAÇÃO</span>
            <h2 id="processo" className="font-headline-md text-headline-md text-text-primary">
              Como decorre.
            </h2>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-md list-none">
            {offer.process.map((step) => (
              <li key={step.index} className="bg-surface-container p-space-md rounded-lg flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-label-counter text-label-counter text-primary">{step.index}</span>
                  {step.tag ? (
                    <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">
                      {step.tag}
                    </span>
                  ) : null}
                </div>
                <h3 className="font-headline-sm text-headline-sm text-text-primary">{step.title}</h3>
                <p className="font-body-sm text-body-sm text-text-secondary">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Monthly */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-labelledby="mensalidade">
        <div className="max-w-7xl mx-auto card-surface rounded-xl p-space-lg md:p-space-xl flex flex-col gap-space-md">
          <div className="flex flex-wrap items-end justify-between gap-space-sm">
            <div className="flex flex-col gap-space-xs">
              <span className="tech-label">// {offer.monthlyTitle.toUpperCase()}</span>
              <h2 id="mensalidade" className="font-headline-md text-headline-md text-text-primary">
                {formatKzRange(offer.monthlyFrom, offer.monthlyTo)}
                <span className="font-label-code text-label-code text-text-tertiary"> /mês</span>
              </h2>
            </div>
            <span className="font-label-code text-label-code text-text-tertiary">
              OPCIONAL · CANCELÁVEL COM 30 DIAS DE AVISO
            </span>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-space-xs font-body-sm text-body-sm text-on-surface-variant list-none">
            {offer.monthlyItems.map((item) => (
              <li key={item} className="flex gap-space-xs">
                <span aria-hidden="true" className="text-primary">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-labelledby="faq">
        <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
          <div className="flex flex-col gap-space-xs">
            <span className="tech-label">// PERGUNTAS FREQUENTES</span>
            <h2 id="faq" className="font-headline-md text-headline-md text-text-primary">
              Dúvidas comuns.
            </h2>
          </div>
          <div className="flex flex-col gap-space-sm">
            {offer.faq.map((item) => (
              <details key={item.question} className="card-surface rounded-lg p-space-md">
                <summary className="cursor-pointer font-headline-sm text-headline-sm text-text-primary">
                  {item.question}
                </summary>
                <p className="font-body-sm text-body-sm text-text-secondary pt-space-sm">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl">
        <div className="max-w-4xl mx-auto bg-bg-surface-elevated border border-border-subtle rounded-xl p-space-xl text-center shadow-card">
          <h2 className="font-headline-lg text-headline-md md:text-headline-lg text-text-primary tracking-tight">
            Pronto para começar pelo diagnóstico?
          </h2>
          <p className="mt-space-sm font-body-md text-body-md text-text-secondary max-w-xl mx-auto leading-relaxed">
            O diagnóstico é gratuito e não tem compromisso. No fim recebe a solução recomendada e, se fizer
            sentido, a proposta desta oferta com preço fechado.
          </p>
          <div className="mt-space-lg flex flex-wrap justify-center gap-space-sm">
            <Link href="/diagnostic" className="btn-primary px-space-lg py-3">
              [INICIAR DIAGNÓSTICO →]
            </Link>
            <Link href="/servicos" className="btn-secondary px-space-lg py-3">
              Ver todas as ofertas
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
