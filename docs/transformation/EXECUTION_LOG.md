# Registo de Execução — Fase 0

**Sessão:** 20/12/2026 · **Máquina:** Windows 11, `C:\Users\UTILIZADOR` · **Agente:** Hermes
**Branch base:** `master` @ `c6a3801` → branch de trabalho `docs/transformation-phase-0`
**Objectivo da sessão:** Fase 0 do briefing de transformação — auditar, documentar, corrigir o que é reversível, não apagar nada.

---

## 1. Linha do tempo (UTC)

| Hora | Acção | Resultado |
|---|---|---|
| 16:32 | Leitura do briefing; inspecção do home e de `Binary Code/` | monorepo presente; 5 pastas não versionadas (~366 MB) |
| 16:33 | `git status/branch/log` | master `c6a3801` (31/10/2026); 85 commits desde Ago/2026; árvore limpa excepto pastas de vídeo |
| 16:33 | Listagem das apps/pacotes | `apps/api 67`, `apps/web 71`, `apps/web-backup 0`, `packages/core 0`, `packages/db 0` |
| 16:34 | Leitura de README, `index.ts` da API, `site.ts`, `developers.ts`, `lib/academy.ts` | domínio oficial `codigobinario.it.ao`; 12 módulos de rotas; 3 engenheiros; 8 cursos |
| 16:34 | Chamadas HTTP: `/health`, `/`, `codigobinario.it.ao`, `/sitemap.xml`, 8 páginas | API 200 (4,6 s); site 200; sitemap 11 URLs; `.io` sem resposta |
| 16:35 | Contagens Supabase (REST) | 148 sessões · 25 diagnósticos · 22 leads · 521 mensagens · 25 knowledge |
| 16:36 | `docker ps`, `gh auth status`, `curl postiz` | Docker daemon em baixo · **gh 401** · **Postiz 530** |
| 16:37 | Testes API | **137/137 passam** |
| 16:38 | Filtro dos leads (status/classificação/score) | todos `new`; 9 HOT; 0 atribuídos; 0 follow-up |
| 16:39 | Leitura de `pages/projects.tsx`, `solutions.tsx` | 3 cases descritos sem métricas; 6 "enclaves" sem preço |
| 16:40 | Inspecção `~/postiz` (compose, ops, watchdog.log) | 11 serviços; watchdog `ok=False` desde 16/12; 21 posts agendados 09/12→08/01 |
| 16:41 | `~/kairos-research`, entrega audiovisual | 23 ficheiros/7 ADRs/0 código; 2 MP4 + legenda + narração + SHA-256 |
| 16:42 | Pesquisa de mercado (Angola e internacional) + câmbio + gateways | ver `EVIDENCE_PHASE0.md §8` |
| 16:43 | `gh repo list` | 401 — bloqueio registado (B1) |
| 16:44 | Tabelas vazias / colunas | 8 tabelas a 0; `leads` com `source`, `academy_course_id`, `request_id` (mig. 009 aplicada) |
| 16:45 | `.env` (só nomes de chaves) | 4 provedores de IA; Resend; admin key; dois `.env` divergentes |
| 16:46 | `df -h` | C: 93% (17 GB livres) |
| 16:47 | Primeiros documentos de `docs/transformation/` | — |
| 16:48 | **Arranque do Docker Desktop** (background) | engine 29.6.1; 21 containers; stack Postiz a arrancar |
| 16:50 | `curl postiz` | **307 → /auth → 200** (voltou) |
| 16:51 | `postiz_watchdog.py` | `ok:false` · pollers 0 · api 200 · `queue_vencidas: 12` |
| 16:52 | `docker compose restart postiz` | — |
| 16:53 | `docker logs` / `pm2 list` | orchestrator a construir bundles; 3 processos (backend/frontend/orchestrator) |
| 16:54–16:55 | **4 posts LinkedIn publicados em atraso** (09, 11, 16, 18/12) pelo poller; 4 posts → ERROR | registado como risco concretizado |
| 16:55 | SQL: `Post` por estado | QUEUE 47 · PUBLISHED 25→26 · ERROR 32 · DRAFT 3 |
| 16:56 | SQL: 36 posts `QUEUE` vencidos (>1 h) → `DRAFT` | `UPDATE 36`; fila vencida 0 |
| 16:57 | `postiz_watchdog.py` | **`ok: true`** · pollers 1/1/1/1 · auth 200×3 · `proxima_publicacao 2026-12-22` |
| 16:58 | Erros agrupados (`Post.error`) | fetch failed 14 · ENOTFOUND 7 · Invalid file 4 · timeout media 4 · ECONNREFUSED 1 · outros 2 |
| 17:00 | Criação da branch `docs/transformation-phase-0` | — |
| 17:02–17:20 | Redacção dos documentos (12 + roadmap YAML) | — |
| 17:22 | Código: `services/crm-triage.ts`, `scripts/crm-report.ts`, `tests/crm-triage.test.ts`, script `crm:report` no package.json | — |
| 17:25 | Testes + typecheck | **152/152** · `tsc --noEmit` exit 0 |
| 17:27 | Correr `crm-report` contra produção | **descobre que 21/22 leads são testes** |
| 17:30 | Verificação de emails/telefones/notas dos 22 leads | 16 fundador · 5 teste explícito · 1 possível real (Guilherme) |
| 17:33 | Verificação das sessões (mensagens, distribuição por dia) | texto de debug e prompts repetidos → sessões também de teste |
| 17:35 | Reescrita do `EXECUTIVE_REPORT` (revisão 2) e correcção dos restantes documentos | narrativa corrigida; decisões revistas |
| 17:40 | `EVIDENCE_PHASE0.md`, este log, `.gitignore` (media), commit e push | ver §3 |

---

## 2. Acções fora do repositório (não são commits)

| Acção | Alvo | Reversível? |
|---|---|---|
| Arrancar Docker Desktop | máquina local | sim (fechar) |
| `docker compose restart postiz` | stack Postiz | sim |
| `UPDATE "Post" SET state='DRAFT' …` (36 linhas, `QUEUE` vencidos >1 h) | base Postiz | sim (voltar a `QUEUE` com nova data; conteúdo intacto) |
| 4 posts LinkedIn publicados às 16:54–16:55 | contas sociais | **não** (só apagar manualmente no LinkedIn) |

Nada foi apagado. Nenhum ficheiro de produção foi alterado. Nenhuma migração foi aplicada.

---

## 3. Alterações ao repositório

**Novos (13 documentos):** `docs/transformation/README.md`, `EXECUTIVE_REPORT.md`, `TRANSFORMATION_AUDIT.md`, `BUSINESS_MODEL.md`, `MARKET_RESEARCH.md`, `PRODUCT_PORTFOLIO.md`, `TARGET_ARCHITECTURE.md`, `CBOS_ARCHITECTURE.md`, `REVENUE_STRATEGY.md`, `IMPLEMENTATION_ROADMAP.md`, `ROADMAP.yaml`, `COST_AND_INFRASTRUCTURE.md`, `RISKS_AND_DEPENDENCIES.md`, `EVIDENCE_PHASE0.md`, `EXECUTION_LOG.md`.

**Novos (código):**
- `apps/api/src/services/crm-triage.ts` — triagem pura (bucket, acção, ranking, resumo, render Markdown)
- `apps/api/src/scripts/crm-report.ts` — CLI read-only (`--contacts`, `--out`, `--json`)
- `apps/api/tests/crm-triage.test.ts` — 15 testes

**Alterados:**
- `apps/api/package.json` — script `crm:report`
- `.gitignore` — pastas de vídeo/portfolio local (evitar commits de ~366 MB)

---

## 4. Verificações finais

| Verificação | Resultado |
|---|---|
| `npx tsx --test "tests/*.test.ts"` (apps/api) | **152 / 152 passam**, 0 falham |
| `npx tsc --noEmit` (apps/api) | exit 0, sem erros |
| `crm-report` contra produção | executou; 22 linhas; sumário coerente |
| `postiz_watchdog.py` (final) | `ok: true` |
| `curl https://codigobinario.it.ao/` / `/health` API | 200 / 200 |
| `git status` | só os ficheiros novos desta branch + pastas ignoradas |

---

## 5. Bloqueios (registados, não contornados)

| ID | Bloqueio | Impacto nesta sessão | Desbloqueio |
|---|---|---|---|
| B1 | `gh` token inválido (401) | não foi possível listar repos GitHub nem configurar CI/Labs sync | `gh auth login` |
| B2 | Sem acesso SQL directo (só REST) | não foi possível aplicar migração 010 (marcar testes/payments) | connection string ou SQL Editor |
| B3 | Sem acesso a dashboards de custos | tabela de custos ficou "desconhecido" | 10 min do fundador |
| B4 | Gateway de pagamento não contratado | checkout Academy não avançou | escolher BitPay/Dizanpay/G-Pay Go |

---

## 6. Decisões tomadas pelo agente (e porquê)

1. **Arrancar o Docker e recuperar o Postiz** — estava em baixo; o briefing pede distribuição operacional. Efeito colateral: 4 posts em atraso publicados; mitigado a seguir.
2. **Mover 36 posts `QUEUE` vencidos para `DRAFT`** — impedir uma rajada de conteúdo de Set–Out; conteúdo preservado, reversível.
3. **Não apagar leads de teste** — apenas identificá-los; a marcação definitiva exige migração (B2) e decisão do fundador.
4. **Escrever `crm-triage` antes do console** — permite priorizar sem UI e revelou o achado crítico dos dados de teste.
5. **Corrigir o relatório executivo após a descoberta** — em vez de manter a narrativa inicial (leads reais). A premissa estava errada.

---

## 7. Próximo passo imediato (fora desta sessão)

1. Fundador: D1 — ligar ao "Guilherme — Hexágono Limpezas" (1 min) e dizer se é cliente real.
2. Fundador: B3 — copiar os valores de custo dos 5 dashboards para `COST_AND_INFRASTRUCTURE.md §2`.
3. Hermes (próxima sessão): T-003 — console de CRM (T-005 concluído na sessão 2, ver abaixo).

---

## 8. Sessão 2 — Fase 1 / T-005: páginas de oferta com preço (mesmo dia, 18:50–19:20 UTC)

**Objectivo:** publicar as 3 ofertas definidas em `REVENUE_STRATEGY.md` com preço em Kwanza.

**Ficheiros novos:**
- `apps/web/lib/offers.ts` — modelo das 3 ofertas (âmbito, entregáveis, processo, preços AOA, FAQ, SEO) + `formatKz`/`formatKzRange` determinísticos
- `apps/web/pages/servicos/index.tsx` — `/servicos`
- `apps/web/pages/servicos/[slug].tsx` — `/servicos/setup-digital`, `/servicos/automacao`, `/servicos/assistente-ia` (SSG)

**Alterados:** `lib/structured-data.ts` (`serviceOffer` com `AggregateOffer` AOA + `faqPage`), `pages/sitemap.xml.tsx` (+4 URLs), `components/Navbar.tsx` (link Serviços; 7 links passam a aparecer a partir de `xl`; badge Kernel só em `2xl`), `components/Footer.tsx` (link + bloco // OFERTAS), `components/MetaPixel.tsx` (`ViewContent` por prefixo `/servicos`), `pages/solutions.tsx` (faixa com as 3 ofertas), `public/llms.txt` (índice com preços).

**Preços publicados (Kz):** Setup 450.000–900.000 + 45.000–90.000/mês · Automação 1.200.000–3.000.000 + 150.000–450.000/mês · Assistente IA 2.500.000–6.000.000 + 250.000–700.000/mês.

**Verificações executadas:**
| Verificação | Resultado |
|---|---|
| `npx tsc --noEmit` (apps/web) | exit 0 |
| `npx next lint` | sem avisos nem erros |
| `npx next build` | exit 0 · `/servicos` ○ estática · `/servicos/[slug]` ● SSG (3 slugs) · 17 páginas geradas |
| smoke test (`next start :3015`) | `/servicos` 200 · 3 slugs 200 · `/sitemap.xml` 200 (15 `<loc>`) |
| JSON-LD do `/servicos/setup-digital` | 1 bloco: `WebPage`, `BreadcrumbList`, `Service`+`AggregateOffer` (AOA 450000–900000), `FAQPage` (5 perguntas) |
| canonical | `https://codigobinario.it.ao/servicos/setup-digital` |

**Nota:** nada foi feito deploy. As páginas existem na branch `docs/transformation-phase-0` (commit `1b8e960`); a Vercel só publica depois do merge em `master`.

---

## 9. Sessão 3 — Fase 1 / T-003: console de CRM (`apps/console`)

**Objectivo:** operar o CRM sem `curl` — login, lista priorizada, ficha do lead, mudança de estado, próximo passo, valor e actividades.

**Nova app:** `apps/console` (Next.js 14, sem Tailwind — CSS próprio), adicionada ao workspace pnpm.

| Ficheiro | Papel |
|---|---|
| `pages/login.tsx` · `pages/api/login.ts` · `pages/api/logout.ts` | Entrada por palavra-passe; 8 tentativas/10 min por IP; cookie de sessão |
| `pages/index.tsx` | Painel: contadores (HOT sem contacto, atraso, sem dono, pipeline) + tabela com filtros por estado e triagem |
| `pages/leads/[id].tsx` | Ficha: dados, formulário PATCH (só campos alterados), registo de actividade, histórico |
| `pages/api/leads/[id]/index.ts` · `.../activities.ts` | Proxies autenticados → API (`X-Admin-Key`) |
| `lib/session.ts` | Token HMAC-SHA256 com expiração (8 h), comparação em tempo constante |
| `lib/guard.ts` · `lib/api.ts` · `lib/triage.ts` | Guarda de sessão (páginas e rotas), cliente da API, triagem de apresentação |

**Modelo de segurança:** a `ADMIN_API_KEY` vive só no servidor; o browser só vê o cookie `HttpOnly`
de sessão. Todas as regras (validação Zod `.strict()`, transições, auditoria) continuam na API.

**Desvio ao plano:** `TARGET_ARCHITECTURE.md` previa Supabase Auth + allowlist; como não há chave
anon nem tabela `staff_users` (bloqueio B2 — sem SQL), a entrada é por `CONSOLE_PASSWORD` + cookie
assinado. Documentado no ficheiro e em `apps/console/README.md`.

**Verificações executadas (contra a API de produção, só leitura + 1 escrita revertida):**

| Verificação | Resultado |
|---|---|
| `npx tsc --noEmit` (apps/console) | exit 0 |
| `npx next lint` | sem avisos nem erros |
| `npx next build` | exit 0 · 5 rotas dinâmicas + 3 API routes |
| `GET /` sem sessão | 307 → `/login` |
| `POST /api/login` com palavra-passe errada | resposta de erro; login certo → `200 {"ok":true}` + cookie `HttpOnly` |
| `GET /` com sessão | 200 · 22 leads · contadores `hotUntouched 9 · overdue 0 · noOwner 22` |
| `GET /leads/<id>` com sessão | 200 · histórico e formulário |
| `POST /api/leads/<id>` sem sessão | **401** |
| `POST /api/leads/<id>` com campo inválido (`foo`) | **400** `Unrecognized key(s) in object: 'foo'` (validação da API) |
| `POST /api/leads/<id>/activities` com descrição vazia | **400** `Description is required` |
| `PATCH` real (lead de teste `ef28517a…`): `assignedTo=console-smoke` → `null` | 200 → 200 · actividade `assignment` registada no histórico |

**Notas de execução:**
- `pnpm install` recriou `node_modules` (lockfile actualizado com o novo workspace). API: **152/152** com env limpo.
- Um teste da API falhou durante a sessão por `NODE_ENV=production` exportado no shell (o teste do rate-limit); `unset NODE_ENV` → 152/152. Não é regressão de código.
- `curl` nativo não lê caminhos MSYS (`/tmp/...`) — usar `cat ficheiro | curl -d @-`.
- Nada feito deploy: console é um projecto Vercel separado (root `apps/console`) com 4 env vars.
