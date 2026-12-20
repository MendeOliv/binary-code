/**
 * Commercial offers — single source of truth for the public offer pages
 * (`/servicos`, `/servicos/[slug]`), the sitemap and the JSON-LD offers.
 *
 * Prices are in Angolan Kwanza (AOA). Each range covers the scope described on
 * the page; the final value is fixed in the proposal after the free diagnostic
 * (see docs/transformation/REVENUE_STRATEGY.md). No client counts, results or
 * testimonials are invented here.
 */

export type OfferAccent = 'primary' | 'secondary';

export interface OfferDeliverable {
  title: string;
  description: string;
}

export interface OfferStep {
  index: string;
  title: string;
  description: string;
  tag?: string;
}

export interface OfferFaq {
  question: string;
  answer: string;
}

export interface Offer {
  slug: string;
  code: string;
  name: string;
  shortName: string;
  accent: OfferAccent;
  tagline: string;
  summary: string;
  problem: string[];
  target: string;
  outcome: string;
  deliverables: OfferDeliverable[];
  included: string[];
  process: OfferStep[];
  timeline: string;
  priceFrom: number;
  priceTo: number;
  priceNote: string;
  monthlyFrom: number;
  monthlyTo: number;
  monthlyTitle: string;
  monthlyItems: string[];
  notIncluded: string[];
  faq: OfferFaq[];
  seoTitle: string;
  seoDescription: string;
}

/** Deterministic Kwanza formatting (dots as thousands separator) — SSR-safe. */
export function formatKz(value: number): string {
  const withDots = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${withDots} Kz`;
}

/** "450.000 – 900.000 Kz" (or a single value when from === to). */
export function formatKzRange(from: number, to: number): string {
  if (from === to) return formatKz(from);
  return `${formatKz(from).replace(' Kz', '')} – ${formatKz(to)}`;
}

const COMMON_FAQ: OfferFaq[] = [
  {
    question: 'O preço apresentado é o valor final?',
    answer:
      'O intervalo cobre o âmbito descrito nesta página. O valor final é fixado na proposta, depois do diagnóstico gratuito, e só muda se houver uma alteração de âmbito aprovada por escrito.',
  },
  {
    question: 'Como funciona o pagamento?',
    answer:
      '50% na adjudicação e 50% na entrega. A mensalidade, quando contratada, é paga à parte, a partir do mês seguinte à entrada em produção.',
  },
  {
    question: 'O que acontece antes de eu decidir?',
    answer:
      'Começa sempre por um diagnóstico gratuito: uma conversa curta sobre o problema e o contexto, a partir da qual recebe uma proposta com âmbito, prazo e preço fechados. Não há compromisso até aceitar a proposta.',
  },
];

export const OFFERS: Offer[] = [
  {
    slug: 'setup-digital',
    code: 'OFFER_01',
    name: 'Business Digital Setup',
    shortName: 'Setup Digital',
    accent: 'primary',
    tagline: 'Website profissional, domínio, email e captação de pedidos ligada ao CRM — em 2 a 4 semanas.',
    summary:
      'Para empresas que existem e vendem, mas ainda não têm presença digital credível nem um canal para receber pedidos.',
    problem: [
      'A empresa não tem site, ou tem um site desatualizado que não representa o negócio.',
      'Os pedidos chegam por WhatsApp e perdem-se entre conversas.',
      'Não aparece no Google quando procuram pelos serviços.',
      'Não tem email profissional com o domínio da empresa.',
    ],
    target:
      'PME angolana com 5 a 50 trabalhadores, sem site ou com site desatualizado, que precisa de presença digital credível e de um canal para receber pedidos.',
    outcome:
      'Um website profissional no domínio da empresa, com email profissional, ficha no Google e formulário que cria um lead no CRM — pronto a receber pedidos no dia da entrega.',
    deliverables: [
      {
        title: 'Website profissional',
        description: '5 a 7 páginas (início, serviços, sobre, contactos) em português, responsivo e otimizado para telemóvel.',
      },
      {
        title: 'Domínio e email profissional',
        description: 'Registo ou configuração do domínio da empresa e caixa de email com esse domínio.',
      },
      {
        title: 'Captação ligada ao CRM',
        description: 'Formulário de contacto e botão de WhatsApp que registam o pedido como lead, com origem e data.',
      },
      {
        title: 'SEO técnico',
        description: 'Títulos, descrições, sitemap, dados estruturados e submissão ao Google.',
      },
      {
        title: 'Ficha de empresa no Google',
        description: 'Perfil criado ou atualizado com serviços, horário, contactos e localização.',
      },
      {
        title: 'Formação de arranque',
        description: 'Uma sessão de 1 hora com a equipa para atualizar conteúdos e responder a pedidos.',
      },
    ],
    included: [
      'Design responsivo (telemóvel, tablet, desktop)',
      'Páginas em português, com textos revistos a partir dos conteúdos fornecidos',
      'Formulário de contacto com registo no CRM',
      'Botão e ligação direta de WhatsApp',
      'Analytics básico e Meta Pixel configurados',
      'Publicação, domínio e email configurados',
      'Garantia de correção de 30 dias após a entrega',
    ],
    process: [
      { index: '01', title: 'Diagnóstico gratuito', description: 'Conversa de 30 minutos para perceber o negócio, os serviços e o que os clientes procuram.', tag: 'Sem compromisso' },
      { index: '02', title: 'Proposta', description: 'Âmbito, páginas, prazo e preço fixo — enviada em até 48 horas.', tag: '48 h' },
      { index: '03', title: 'Construção', description: 'Recolha de conteúdos, design, desenvolvimento e revisão consigo antes de publicar.', tag: '2–4 semanas' },
      { index: '04', title: 'Publicação e formação', description: 'Colocação online, configuração do email e sessão de 1 hora com a equipa.', tag: 'Entrega' },
    ],
    timeline: '2 a 4 semanas após receção dos conteúdos e do acesso ao domínio',
    priceFrom: 450000,
    priceTo: 900000,
    priceNote: 'Valor único por projeto. 50% na adjudicação, 50% na entrega.',
    monthlyFrom: 45000,
    monthlyTo: 90000,
    monthlyTitle: 'Mensalidade opcional',
    monthlyItems: [
      'Alojamento e certificado de segurança',
      'Renovação e configuração do domínio',
      'Pequenas alterações de conteúdo (textos, imagens, horários)',
      'Monitorização do site e do formulário',
      'Relatório mensal simples de contactos recebidos',
    ],
    notIncluded: [
      'Sessão fotográfica profissional',
      'Gestão de redes sociais ou campanhas publicitárias',
      'Loja online com pagamentos (orçamentada à parte)',
    ],
    faq: [
      ...COMMON_FAQ,
      {
        question: 'O domínio e o código ficam em meu nome?',
        answer:
          'Sim. O domínio é registado em nome da empresa e o código é entregue com propriedade total — sem dependência de plataformas fechadas.',
      },
      {
        question: 'E se eu já tiver site?',
        answer:
          'O diagnóstico avalia se vale mais a pena corrigir o site atual ou construir de novo. Não substituímos nada sem avaliar o que já existe.',
      },
    ],
    seoTitle: 'Business Digital Setup — Website, domínio e CRM | Código Binário',
    seoDescription:
      'Website profissional, domínio, email e formulário ligado ao CRM em 2 a 4 semanas. Preço em Kwanza a partir de 450.000 Kz. Diagnóstico gratuito.',
  },
  {
    slug: 'automacao',
    code: 'OFFER_02',
    name: 'Business Automation',
    shortName: 'Automação',
    accent: 'secondary',
    tagline: 'Fluxos de trabalho automatizados em produção — pedidos, propostas, cobranças — em 2 a 5 semanas.',
    summary:
      'Para empresas em que o volume de pedidos, propostas ou cobranças já justifica deixar de fazer tudo à mão.',
    problem: [
      'Tarefas repetitivas feitas à mão todos os dias (copiar, colar, reenviar).',
      'Folhas de cálculo espalhadas por várias pessoas, sem versão única.',
      'Pedidos que chegam por WhatsApp e email e se perdem entre conversas.',
      'Ninguém sabe em que estado está cada pedido sem perguntar.',
      'Erros humanos que custam dinheiro e credibilidade.',
    ],
    target:
      'Empresas com 10 a 100 trabalhadores em que o volume de pedidos, propostas ou cobranças já justifica automatizar.',
    outcome:
      '1 a 3 fluxos automatizados a funcionar em produção — por exemplo pedido → CRM → notificação → proposta — com registo, monitorização e alertas quando algo falha.',
    deliverables: [
      {
        title: 'Mapa do processo',
        description: 'Workshop de 60 a 90 minutos para desenhar o processo atual e o processo automatizado.',
      },
      {
        title: '1 a 3 fluxos em produção',
        description: 'Automações construídas sobre ferramentas testáveis, não sobre folhas de cálculo frágeis.',
      },
      {
        title: 'Integrações',
        description: 'Email transacional, WhatsApp Business API, folhas de cálculo/Excel e ERP existente quando tiver API.',
      },
      {
        title: 'Registo e monitorização',
        description: 'Painel simples de estado, histórico de execuções e alertas de falha.',
      },
      {
        title: 'Documentação e formação',
        description: 'Cada fluxo documentado; sessão de formação para a equipa que vai usá-lo.',
      },
      {
        title: 'Garantia de correção',
        description: '30 dias após a entrada em produção para corrigir defeitos do fluxo entregue.',
      },
    ],
    included: [
      'Levantamento do processo atual com a equipa',
      'Até 3 fluxos automatizados por projeto',
      'Integração com email, WhatsApp e folhas de cálculo',
      'Registo de execuções e alertas de falha',
      'Documentação de operação e formação',
      'Acompanhamento na primeira semana de produção',
      'Garantia de correção de 30 dias',
    ],
    process: [
      { index: '01', title: 'Diagnóstico gratuito', description: 'Identificar o processo mais caro em tempo manual e o resultado esperado.', tag: 'Sem compromisso' },
      { index: '02', title: 'Mapa do processo', description: 'Workshop com quem faz o trabalho: passos, entradas, saídas e pontos de falha.', tag: '60–90 min' },
      { index: '03', title: 'Protótipo e testes', description: 'Fluxo a correr com dados reais em ambiente de teste, validado por quem o vai usar.', tag: 'Iteração' },
      { index: '04', title: 'Produção', description: 'Entrada em produção com registo, alertas e documentação.', tag: '2–5 semanas' },
      { index: '05', title: 'Formação e acompanhamento', description: 'Equipa formada, acompanhamento na primeira semana e garantia de correção.', tag: 'Entrega' },
    ],
    timeline: '2 a 5 semanas após a definição do âmbito',
    priceFrom: 1200000,
    priceTo: 3000000,
    priceNote: 'Valor único por projeto. 50% na adjudicação, 50% na entrega.',
    monthlyFrom: 150000,
    monthlyTo: 450000,
    monthlyTitle: 'Mensalidade de operação',
    monthlyItems: [
      'Monitorização dos fluxos e alertas de falha',
      'Correções e pequenos ajustes ao que foi entregue',
      'Pacote mensal de horas para evolução dos fluxos',
      'Revisão de custos de mensagens e de IA',
      'Relatório mensal de execuções e falhas',
    ],
    notIncluded: [
      'Licenças de software de terceiros (contas, planos, créditos de mensagens)',
      'Substituição ou migração do ERP existente',
      'Consultoria jurídica ou fiscal',
    ],
    faq: [
      ...COMMON_FAQ,
      {
        question: 'Preciso de trocar o meu sistema atual?',
        answer:
          'Não por defeito. A automação liga-se ao que já existe — WhatsApp, email, folhas de cálculo ou ERP com API. Só propomos substituir algo quando o custo de manter for maior do que o de mudar.',
      },
      {
        question: 'O que são os custos de mensagens?',
        answer:
          'Mensagens de WhatsApp Business têm um custo por mensagem definido pela Meta e são pagas diretamente por si. A proposta indica o volume estimado e o custo respetivo antes de avançar.',
      },
    ],
    seoTitle: 'Business Automation — Automação de processos | Código Binário',
    seoDescription:
      'Automatizamos 1 a 3 fluxos de trabalho em 2 a 5 semanas: pedidos, propostas, cobranças e notificações. Preço em Kwanza a partir de 1.200.000 Kz.',
  },
  {
    slug: 'assistente-ia',
    code: 'OFFER_03',
    name: 'AI Business Assistant',
    shortName: 'Assistente IA',
    accent: 'primary',
    tagline: 'Assistente de inteligência artificial treinado nos documentos da empresa, a responder no WhatsApp e no site.',
    summary:
      'Para empresas com catálogo, perguntas frequentes ou documentos internos — e volume de atendimento que ocupa a equipa.',
    problem: [
      'A equipa responde às mesmas perguntas todos os dias.',
      'As respostas variam conforme quem atende e o momento.',
      'O conhecimento da empresa está disperso em PDFs, catálogos e conversas.',
      'Fora de horas ninguém responde e os pedidos arrefecem.',
    ],
    target:
      'Empresas com catálogo, FAQs ou documentos internos e volume de atendimento — clínicas, distribuidores, imobiliárias, escritórios e prestadores de serviços.',
    outcome:
      'Um assistente treinado nos documentos da empresa, a responder em WhatsApp e/ou no site, com passagem para uma pessoa quando não sabe, registo das conversas e painel das perguntas mais frequentes.',
    deliverables: [
      {
        title: 'Base de conhecimento',
        description: 'Ingestão dos documentos da empresa (PDF, site, catálogo) numa base de conhecimento pesquisável.',
      },
      {
        title: 'Assistente configurado',
        description: 'Respostas limitadas ao que a empresa forneceu, com regras de tom, idioma e encaminhamento.',
      },
      {
        title: 'Canal de atendimento',
        description: 'Integração com WhatsApp Business API e/ou widget no website.',
      },
      {
        title: 'Passagem para humano',
        description: 'Quando o assistente não sabe ou o pedido é sensível, a conversa é encaminhada para a equipa.',
      },
      {
        title: 'Registo e painel',
        description: 'Histórico de conversas e painel das perguntas mais frequentes e das que ficaram sem resposta.',
      },
      {
        title: 'Controlo de custos',
        description: 'Limites de gasto por período e registo de consumo por conversa.',
      },
      {
        title: 'Formação e garantia',
        description: 'Sessão de formação da equipa e 30 dias de garantia de correção após a entrada em produção.',
      },
    ],
    included: [
      'Recolha e tratamento dos documentos da empresa',
      'Base de conhecimento privada da empresa',
      'Assistente configurado com regras de resposta e encaminhamento',
      'Integração com WhatsApp Business API ou widget no site',
      'Painel de conversas e perguntas frequentes',
      'Limites de utilização e alerta de custos',
      'Formação da equipa e garantia de correção de 30 dias',
    ],
    process: [
      { index: '01', title: 'Diagnóstico gratuito', description: 'Perceber o volume de atendimento, os temas mais frequentes e as fontes de conhecimento.', tag: 'Sem compromisso' },
      { index: '02', title: 'Recolha de fontes', description: 'Documentos, catálogo, site e perguntas reais que a equipa recebe.', tag: '1–2 semanas' },
      { index: '03', title: 'Construção da base', description: 'Tratamento dos documentos e configuração do assistente com regras e limites.', tag: 'Iteração' },
      { index: '04', title: 'Testes com perguntas reais', description: 'Validação com perguntas verdadeiras; correção do que falhar antes de abrir ao público.', tag: '2 semanas' },
      { index: '05', title: 'Canal e acompanhamento', description: 'Ligação ao WhatsApp ou ao site, formação da equipa e 30 dias de garantia.', tag: 'Entrega' },
    ],
    timeline: '4 a 8 semanas após a recolha dos documentos',
    priceFrom: 2500000,
    priceTo: 6000000,
    priceNote: 'Valor único por projeto. 50% na adjudicação, 50% na entrada em produção.',
    monthlyFrom: 250000,
    monthlyTo: 700000,
    monthlyTitle: 'Mensalidade de operação',
    monthlyItems: [
      'Alojamento e manutenção do assistente e da base de conhecimento',
      'Atualização da base com novos documentos ou produtos',
      'Ajustes de respostas e revisão de perguntas sem resposta',
      'Pacote mensal de mensagens e consumo de IA',
      'Relatório mensal de conversas, temas e custos',
    ],
    notIncluded: [
      'Créditos de mensagens da Meta (WhatsApp Business API), pagos diretamente à Meta',
      'Substituição de pessoas no atendimento',
      'Atendimento telefónico por voz (orçamentado à parte)',
    ],
    faq: [
      ...COMMON_FAQ,
      {
        question: 'O assistente inventa respostas?',
        answer:
          'É configurado para responder apenas com base nos documentos fornecidos pela empresa e para encaminhar para uma pessoa quando não tem informação. Ainda assim, recomendamos acompanhamento humano nas primeiras duas semanas.',
      },
      {
        question: 'Os dados da empresa ficam privados?',
        answer:
          'Sim. A base de conhecimento é privada da empresa e o acesso é controlado. Os documentos não são usados para treinar modelos públicos.',
      },
    ],
    seoTitle: 'AI Business Assistant — Atendimento com IA | Código Binário',
    seoDescription:
      'Assistente de IA treinado nos documentos da empresa, a responder no WhatsApp e no site, com passagem para humano. A partir de 2.500.000 Kz.',
  },
];

export function getOfferBySlug(slug: string | undefined): Offer | undefined {
  return OFFERS.find((offer) => offer.slug === slug);
}
