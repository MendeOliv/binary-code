import Link from 'next/link';
import SeoHead from '../../components/SeoHead';
import { OFFERS, formatKzRange } from '../../lib/offers';
import { graph, serviceList, webPage } from '../../lib/structured-data';

const PAGE_TITLE = 'Serviços — Ofertas e preços em Kwanza | Código Binário';
const PAGE_DESCRIPTION =
  'Business Digital Setup, Business Automation e AI Business Assistant: âmbito, prazo e preço em Kwanza. Diagnóstico gratuito antes de qualquer proposta.';

const PAGE_JSON_LD = graph(
  webPage({ path: '/servicos', title: PAGE_TITLE, description: PAGE_DESCRIPTION, type: 'CollectionPage' }),
  serviceList(
    '/servicos',
    OFFERS.map((offer) => ({ name: offer.name, description: offer.summary }))
  )
);

const STEPS = [
  { index: '01', title: 'Diagnóstico gratuito', description: 'Conversa curta sobre o problema, o contexto e o resultado esperado. Sem compromisso.' },
  { index: '02', title: 'Proposta em 48 h', description: 'Âmbito, entregáveis, prazo e preço fechado. Só avança se aceitar.' },
  { index: '03', title: 'Arranque com 50%', description: 'Reserva de agenda e início dos trabalhos após adjudicação.' },
  { index: '04', title: 'Entrega e garantia', description: 'Publicação, formação da equipa e 30 dias de garantia de correção.' },
];

const COMMON = [
  'Propriedade total do código e dos acessos — sem lock-in',
  'Preço fechado por oferta, não por hora',
  'Sinal de 50% na adjudicação e 50% na entrega',
  'Documentação e formação da equipa incluídas',
  'Garantia de correção de 30 dias após a entrega',
];

export default function ServicesIndexPage() {
  return (
    <>
      <SeoHead title={PAGE_TITLE} description={PAGE_DESCRIPTION} path="/servicos" jsonLd={PAGE_JSON_LD} />

      {/* Telemetry bar */}
      <section className="w-full px-gutter-mobile md:px-margin pt-space-lg pb-space-md">
        <div className="max-w-7xl mx-auto bg-surface-container-lowest p-space-md rounded-lg flex flex-wrap items-center justify-between gap-space-md border border-border-subtle shadow-sm">
          <span className="inline-flex items-center gap-space-xs font-label-telemetry text-label-telemetry text-primary uppercase">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-ping" aria-hidden="true" />
            SYS//OFFERS: 03_ACTIVE
          </span>
          <span className="font-label-code text-label-code text-text-secondary">
            PRICE_POLICY: PUBLISHED_IN_AOA // DIAGNOSTIC: FREE
          </span>
        </div>
      </section>

      {/* Hero */}
      <section className="w-full px-gutter-mobile md:px-margin pt-space-md pb-space-xl">
        <div className="max-w-7xl mx-auto flex flex-col gap-space-sm max-w-3xl">
          <div className="flex items-center gap-space-xs tech-label">
            <span className="material-symbols-outlined text-base" aria-hidden="true">receipt_long</span>
            <span>// SERVIÇOS — OFERTAS E PREÇOS</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-text-primary uppercase tracking-tight">
            Três formas de pôr o negócio a funcionar.
          </h1>
          <p className="font-body-lg text-body-md md:text-body-lg text-text-secondary pt-space-xs">
            Cada oferta tem âmbito, prazo e preço publicados em Kwanza. Antes de qualquer proposta fazemos
            um diagnóstico gratuito — e é esse diagnóstico que define o valor final dentro do intervalo.
          </p>
          <div className="flex flex-wrap gap-space-sm pt-space-xs">
            <Link href="/diagnostic" className="btn-primary">
              [INICIAR DIAGNÓSTICO GRATUITO →]
            </Link>
            <a href="mailto:contacto@codigobinario.it.ao" className="btn-secondary">
              Falar por email
            </a>
          </div>
        </div>
      </section>

      {/* Offers */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-label="Ofertas">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
          {OFFERS.map((offer) => (
            <article key={offer.slug} className="card-surface rounded-xl p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <span className="font-label-telemetry text-label-telemetry uppercase text-text-tertiary">
                  {offer.code}
                </span>
                <span
                  className={`font-label-telemetry text-label-telemetry uppercase ${
                    offer.accent === 'primary' ? 'text-primary' : 'text-secondary'
                  }`}
                >
                  {offer.shortName}
                </span>
              </div>

              <h2 className="font-headline-md text-headline-md text-text-primary">{offer.name}</h2>
              <p className="font-body-sm text-body-sm text-text-secondary">{offer.tagline}</p>

              <div className="bg-surface-container-lowest rounded p-space-sm flex flex-col gap-1">
                <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">
                  Investimento
                </span>
                <span className="font-label-counter text-label-counter text-text-primary">
                  {formatKzRange(offer.priceFrom, offer.priceTo)}
                </span>
                <span className="font-label-code text-label-code text-text-tertiary">
                  + mensalidade {formatKzRange(offer.monthlyFrom, offer.monthlyTo)}
                </span>
              </div>

              <dl className="font-body-sm text-body-sm text-text-secondary flex flex-col gap-1">
                <div className="flex justify-between gap-space-sm">
                  <dt className="text-text-tertiary">Prazo</dt>
                  <dd className="text-right">{offer.timeline}</dd>
                </div>
                <div className="flex justify-between gap-space-sm">
                  <dt className="text-text-tertiary">Pagamento</dt>
                  <dd className="text-right">50% + 50%</dd>
                </div>
              </dl>

              <div className="mt-auto pt-space-sm">
                <Link href={`/servicos/${offer.slug}`} className="btn-primary w-full justify-center">
                  [VER OFERTA COMPLETA →]
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl" aria-labelledby="como-funciona">
        <div className="max-w-7xl mx-auto bg-surface-container-low rounded-xl p-space-lg md:p-space-xl border border-border-subtle shadow-card flex flex-col gap-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="tech-label">// COMO FUNCIONA</span>
            <h2 id="como-funciona" className="font-headline-md text-headline-md text-text-primary">
              Do primeiro contacto à entrega.
            </h2>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-4 gap-space-md list-none">
            {STEPS.map((step) => (
              <li key={step.index} className="bg-surface-container p-space-md rounded-lg flex flex-col gap-1">
                <span className="font-label-counter text-label-counter text-primary">{step.index}</span>
                <h3 className="font-headline-sm text-headline-sm text-text-primary">{step.title}</h3>
                <p className="font-body-sm text-body-sm text-text-secondary">{step.description}</p>
              </li>
            ))}
          </ol>
          <div className="border-t border-border-subtle pt-space-md flex flex-col gap-space-sm">
            <span className="font-label-telemetry text-label-telemetry text-text-tertiary uppercase">
              // INCLUÍDO EM QUALQUER OFERTA
            </span>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-space-xs font-body-sm text-body-sm text-on-surface-variant list-none">
              {COMMON.map((item) => (
                <li key={item} className="flex gap-space-xs">
                  <span aria-hidden="true" className="text-primary">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="w-full px-gutter-mobile md:px-margin pb-space-xl">
        <div className="max-w-4xl mx-auto bg-bg-surface-elevated border border-border-subtle rounded-xl p-space-xl text-center shadow-card">
          <h2 className="font-headline-lg text-headline-md md:text-headline-lg text-text-primary tracking-tight">
            Não sabe qual se aplica ao seu caso?
          </h2>
          <p className="mt-space-sm font-body-md text-body-md text-text-secondary max-w-xl mx-auto leading-relaxed">
            Faça o diagnóstico gratuito: em poucos minutos identifica o problema e a solução recomendada.
          </p>
          <div className="mt-space-lg flex justify-center">
            <Link href="/diagnostic" className="btn-primary px-space-lg py-3">
              [INICIAR DIAGNÓSTICO →]
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
