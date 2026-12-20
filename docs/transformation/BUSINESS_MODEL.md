# Modelo de Negócio — Código Binário

**Data:** 20/12/2026 · **Câmbio de referência:** 1 USD = 913 Kz (BNA, 18/12/2026)
**Natureza:** proposta fundamentada na auditoria (Fase 0). Preços marcados H são **hipóteses a validar** com os primeiros 3 clientes; ancoragens de mercado em `MARKET_RESEARCH.md`.

---

## 0. Princípio

O Código Binário tem uma competência rara em Angola: **engenharia de software + IA aplicada com prova em produção** (o próprio diagnóstico que 148 empresas já usaram). O modelo de negócio deve vender essa prova em pacotes fechados, repetíveis, com mensalidade sempre que possível — e usar o diagnóstico como porta de entrada gratuita.

```
AQUISIÇÃO (SEO + conteúdo + ferramentas + LinkedIn)
   ↓
DIAGNÓSTICO GRATUITO (produto já em produção)
   ↓
LEAD QUALIFICADO no CRM (score, classificação, próximo passo)
   ↓
PROPOSTA PADRONIZADA (uma das 3 ofertas)
   ↓
ENTREGA (implementação)  →  MENSALIDADE (suporte/evolução)
   ↓
CASO VERIFICÁVEL (alimenta Labs + conteúdo + prova social)
```

**Regra comercial nº 1:** nenhum lead fica sem próximo passo e sem dono (o CRM já tem os campos; falta a disciplina).

---

## 1. As quatro unidades

| Unidade | Papel | Quem paga | Como | Métrica principal |
|---|---|---|---|---|
| **CB Services** | receita imediata | PMEs e empresas angolanas | projecto + mensalidade | receita mensal recorrente (MRR) + nº de projectos |
| **CB Labs** | autoridade e prova | ninguém (investimento) | — | projectos publicados, leads gerados |
| **CB Academy** | receita de formação + comunidade | profissionais e empresas | por curso / por turma | alunos pagantes, receita por curso |
| **CB Tools** | captação (SEO) e leads | grátis com upsell | freemium | tráfego orgânico, leads gerados |
| **CB Core** | plataforma partilhada | interno | — | custo por unidade, reutilização |

**Regra de ouro:** Labs e Tools só se justificam se alimentarem Services/Academy. Nenhuma unidade se constrói "porque é interessante".

---

## 2. CB Services — ofertas comerciais

Três ofertas iniciais (nomes provisórios), pensadas para vender **resultado**, não horas.

### Oferta 1 — **Business Digital Setup** (porta de entrada)
- **Problema:** a empresa existe, vende, mas não tem presença digital credível nem canal para receber pedidos.
- **Cliente-alvo:** PME angolana com 5–50 trabalhadores, sem site ou com site desactualizado.
- **Resultado entregue:** website profissional (5–7 páginas, PT/EN), domínio + email profissional, Google Business Profile, botão WhatsApp, formulário de contacto que cria lead no CRM, SEO técnico base, formação de 1 h para a equipa.
- **Funcionalidades:** páginas institucional/serviços/contactos, blog simples (opcional), medição (Meta Pixel + analytics), ligação ao CRM (`/api/leads`).
- **Processo:** diagnóstico gratuito → proposta → recolha de conteúdos (1 workshop de 60 min) → construção 2–3 semanas → publicação → 30 dias de garantia.
- **Prazo:** 2–4 semanas.
- **Cobrança (H):** **450.000 – 900.000 Kz** (≈ 490–985 USD) em 2 tranches (50% / 50%) + **mensalidade opcional 45.000–90.000 Kz** (alojamento, domínio, pequenas alterações, monitorização).
- **Custos directos (H):** Vercel 0–20 USD/mês, domínio ~15.000 Kz/ano, Gemini ~1–3 USD/mês por cliente (com tecto), tempo de engenharia ~20–30 h.
- **Margem bruta estimada:** 75–85%.

### Oferta 2 — **Business Automation**
- **Problema:** processos manuais repetidos (folhas de cálculo, WhatsApp, email) que consomem horas e criam erros.
- **Cliente-alvo:** empresa com 10–100 trabalhadores, volume de pedidos/facturas/atendimento que já justifica automação.
- **Resultado entregue:** 1–3 fluxos automatizados em produção (ex.: pedido de orçamento → CRM → notificação → proposta; facturação; lembretes de cobrança; onboarding de clientes), com registo e monitorização.
- **Funcionalidades:** n8n ou código próprio (Fastify workers), integrações (email Resend, WhatsApp Business API, Sheets/Excel, ERP existente por API), painel simples de estado, alertas de falha, documentação.
- **Processo:** diagnóstico → mapa do processo → protótipo → testes com dados reais → produção → formação.
- **Prazo:** 2–5 semanas.
- **Cobrança (H):** **1.200.000 – 3.000.000 Kz** (≈ 1.300–3.300 USD) + **mensalidade 150.000 – 450.000 Kz** (monitorização, correcções, evolução, até X horas/mês).
- **Custos directos (H):** VPS pequeno 5–15 USD/mês, WhatsApp API ~0,0225 USD/msg de marketing (Meta, Out/2026), IA ~5–20 USD/mês com tecto.
- **Margem bruta estimada:** 60–75% (com mensalidade a melhorar com o tempo).

### Oferta 3 — **AI Business Assistant**
- **Problema:** a empresa quer usar IA mas não sabe onde; quer atendimento/consulta de conhecimento 24/7 sem contratar mais pessoas.
- **Cliente-alvo:** empresas com catálogo, FAQs, documentos internos, volume de atendimento; clínicas, distribuidores, imobiliárias, escritórios.
- **Resultado entregue:** assistente treinado nos documentos da empresa (RAG), a responder em WhatsApp e/ou web, com transição para humano, registo de conversas e painel de perguntas frequentes.
- **Funcionalidades:** ingestão de documentos (PDF, site), base de conhecimento vectorial (o mesmo motor do RAG já em produção), integração WhatsApp Business API (ou widget no site), handoff para humano, logs, controlo de custos por conversa.
- **Processo:** diagnóstico → recolha de fontes → base de conhecimento → testes com perguntas reais → ligação ao canal → 2 semanas de afinação → entrega.
- **Prazo:** 4–8 semanas.
- **Cobrança (H):** **2.500.000 – 6.000.000 Kz** (≈ 2 700–6 600 USD) + **mensalidade 250.000 – 700.000 Kz** (hospedagem, actualização de conhecimento, limites de mensagens).
- **Custos directos (H):** WhatsApp API (serviço 0,004 USD/msg; marketing 0,0225), IA com routing para modelos baratos (Gemini Flash / Groq), VPS 10–30 USD/mês.
- **Margem bruta estimada:** 55–70%.

### Serviço já existente que se mantém: **Diagnóstico Técnico Presencial**
- Preço já definido: **25.000 Kz**, aplicado **somente** quando o motor determina `on_site_required` (hoje 0/25 diagnósticos). Deve continuar assim: o diagnóstico online é gratuito; a visita é paga e creditável na proposta.
- **Melhoria proposta:** creditar os 25.000 Kz no valor do projecto se o cliente contratar em 30 dias (remove a fricção e mantém o compromisso).

---

## 3. CB Labs — laboratório público

**Definição:** vitrine de investigação e engenharia aberta, com estados honestos.
**Estados oficiais:** `RESEARCH → BUILDING → EXPERIMENTAL → BETA → RELEASED → ARCHIVED`.
**Publicação automática:** projeto sincronizado a partir do GitHub (releases, README, commits) via webhooks/API — **bloqueado** enquanto o token `gh` for inválido (§Riscos).

**Projectos iniciais (reais, sem invenção):**

| Projecto | Estado real | Evidência | O que publicar |
|---|---|---|---|
| **Binary Diagnostic** | `RELEASED` | 148 sessões, 25 diagnósticos | problema, arquitectura, stack, demo (o próprio site), resultado verificável |
| **kAIrOS** | `RESEARCH` | 7 ADRs, 5 fases de investigação | tese, ADRs, o que ainda não existe (claramente dito) |
| **Série Código Binário Academy** | `RELEASED` (produção) | 2 MP4 1080×1920 + SRT | embeds dos vídeos, processo (script, storyboard, TTS) |
| **CB Tools** | `BUILDING` | quando existirem | cada ferramenta tem ficha |

**Regra de honestidade:** nenhuma ficha de projeto pode ter "demo" sem URL funcional, nem "progresso" sem commits.

**Monetização:** indirecta — gera autoridade, backlinks, candidaturas de talento e leads para Services.
**Custo:** near-zero (páginas estáticas + GitHub API).

---

## 4. CB Academy

**Estado actual:** catálogo de **8 cursos** (Forex Trading, Crypto Trading, Engenharia de IA, Engenharia de Prompting, Vibe Coding, Automação, Bot Trading, Sistemas de IA), 8 PDFs (v2), formulário que cria lead (`/api/academy-requests`) — 1 pedido em 7 semanas. Sem pagamento online, sem área de aluno.

**Evolução proposta (não reconstruir o que existe):**
1. **Checkout** (Multicaixa Express / Referência Multicaixa via gateway angolano — BitPay, Dizanpay ou G-Pay Go oferecem API REST com webhooks; **integração não verificada, é hipótese**).
2. **Inscrição = lead + pagamento**: o pedido já cria lead; acrescentar estado de pagamento e turma.
3. **Turma piloto** (1 curso, 10 alunos) para validar preço e entrega antes de construir plataforma.
4. **Formatos:** curso presencial/híbrido (já é a modalidade anunciada "1, 3 ou 5 dias · híbrida e individual") → plataforma de vídeo/PDF só depois de validar.
5. **Ligação ao Labs:** cursos de "Engenharia de IA" e "Sistemas de IA" usam os projectos reais do Labs como estudo de caso.

**Modelo:** 10.000 Kz+ por aluno (preço já publicado no site); pacotes empresas (formação in-company 3–5 dias) a orçamentar por turma.
**Critério de decisão para construir a plataforma:** ≥ 30 alunos pagantes em turmas híbridas em 3 meses → construir plataforma; abaixo disso, operar turmas manualmente.

---

## 5. CB Tools — biblioteca de ferramentas

Critério de aceitação para construir uma ferramenta: **hipótese explícita** de aquisição, receita, retenção ou posicionamento.

| Ferramenta | Hipótese | Concorrência | Custo dev | SEO | Monetização | Veredicto |
|---|---|---|---|---|---|---|
| **Calculadora de Lote e Risco Forex** | captação do público trader (Angola + PALOP); o fundador tem um sistema Forex activo → competência e conteúdo | decente (sites estrangeiros; fraca em PT/AO) | 1–2 dias | forte (termos "lote", "risco", "pip") | grátis → upsell leva à Academy (Bot Trading, Forex) | ✅ **1ª** |
| **Diagnóstico de Website** (velocidade, SEO técnico, segurança básica) | atrair PMEs com site mau → oferta Business Digital Setup | dezenas (ferramentas globais) | 2–3 dias | médio | grátis → relatório → proposta | ✅ **2ª** |
| **Gerador de Proposta** (a partir do diagnóstico) | uso interno primeiro; depois público para freelancers | poucas em PT | 3–5 dias | médio | freemium / mensalidade | 🟡 depois |
| **Calculadora de Preço por Hora/Projecto** (freelancer) | audiência local de developers | algumas | 1 dia | médio | leads Academy (Vibe Coding) | 🟡 depois |
| **Calculadora Financeira Empresarial** (margem, IVA, break-even) | PME | muitas | 1 dia | baixa | baixo | ⛔ não agora |
| **Gerador de contratos/propostas legais** | risco jurídico, manutenção alta | — | alto | — | — | ⛔ não fazer |

**Regra:** cada ferramenta publicada tem (a) URL própria indexável, (b) uma chamada para acção para Services ou Academy, (c) medição de uso (pixel já existe; adicionar evento). Construir **uma de cada vez**, começar pela calculadora Forex (menor custo, maior SEO).

---

## 6. CB Core — plataforma partilhada

**Decisão: manter monólito modular dentro do monorepo.** Não criar microsserviços.

| Componente Core | Hoje | Plano |
|---|---|---|
| Identidade / auth | ❌ | Supabase Auth (email OTP) + allowlist para console admin (Fase 1) |
| Organizações e utilizadores | ❌ | tabela mínima `staff`/`roles` (Fase 1, apenas interno) |
| CRM / leads | ✅ backend | interface (Fase 1) |
| Projectos/tarefas | 🟡 tabelas vazias | reutilizar no CBOS (Fase 5) |
| Produtos | ✅ estático (páginas) | Fase 3 (Labs) |
| IA e routing de modelos | ✅ 4 provedores | acrescentar tecto de custos e telemetria (Fase 1) |
| Pagamentos | ❌ | gateway angolano (Fase 4 Academy) |
| Notificações | ✅ Resend | alertas internos (Fase 5) |
| Ficheiros | ❌ | Supabase Storage para Labs/vídeos (Fase 3) |
| Analytics | 🟡 só Meta Pixel | Vercel Analytics/Plausible (Fase 1) |
| Agentes / CBOS | ❌ | Fase 5 (ver `CBOS_ARCHITECTURE.md`) |
| Auditoria | ✅ `lead_activities` + logs | estender a acções de agentes |
| Controlo de custos | 🟡 rate-limit | orçamento por chave + alertas |
| Permissões | 🟡 chave única admin | papéis (owner, operador) no console |

**O que fica no monorepo:** `apps/web`, `apps/api`, `apps/console` (novo), `packages/shared`, `packages/core` (domínio puro: scoring, preços, triagem), `services/` (workers CBOS, futuro).
**O que merece separação:** só o **worker do CBOS** (processo longo) — porque serverless não mantém pollers/cron. Um único serviço Node em VPS/Render background.

---

## 7. Modelo de receita (3 horizontes)

| Horizonte | Fonte principal | Meta mínima (H) |
|---|---|---|
| 0–60 dias | 1–3 projectos Services (não há pipeline herdado: 21/22 leads são testes → captação directa) | **≥ 900.000 Kz** (1 Business Digital Setup + 1 Automação) |
| 60–120 dias | mensalidades de suporte (3–5 clientes) + 1 turma Academy | **≥ 300.000 Kz/mês recorrentes** |
| 120–240 dias | AI Business Assistant (2 clientes) + Academy recorrente + Tools | **≥ 700.000 Kz/mês** + 1 case study publicável |

**Indicadores que importam:** leads trabalhados/semana, tempo até primeiro contacto, taxa diagnóstico→proposta, proposta→won, MRR. *Não* importam: seguidores, visitas sem conversão, número de projectos iniciados.
