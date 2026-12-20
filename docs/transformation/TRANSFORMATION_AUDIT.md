# Auditoria Integral — Fase 0

**Data:** 20/12/2026 · **Método:** inspecção directa (repositório local, Supabase de produção via REST, endpoints públicos, Docker local, ficheiros de ops).
**Regra seguida:** nenhum valor foi inferido sem evidência; o que não pôde ser verificado está marcado **não verificado** com o motivo.

---

## A. Código e arquitectura

### A.1 Repositório e Git

| Facto | Valor |
|---|---|
| Repositório | `https://github.com/MendeOliv/binary-code.git` (privado) |
| Branch principal | `master` @ `c6a3801` — *fix(academy): correct the 009 migration contract* |
| Data do último commit | **31/10/2026 21:23** (7 semanas sem commits) |
| Commits desde 01/08/2026 | 85 |
| Branches locais | `master`, `feat/academy`, `feat/academy-error-handling`, `fix/academy-form-error-handling` |
| Estado da árvore | limpa excepto 5 pastas não versionadas (~366 MB — ver A.5) |
| Autenticação git | funcional (`git ls-remote` devolve refs) via `.git-credentials` |
| `gh` CLI | ❌ **token inválido** → `HTTP 401 Bad credentials` (bloqueia API GitHub) |

### A.2 Estrutura do monorepo

```
binary-code/
├── apps/
│   ├── web/            Next.js 14.2.35 + Tailwind 3 · 71 ficheiros · deploy Vercel
│   ├── api/            Fastify 5 + TypeScript · 67 ficheiros · deploy Render
│   ├── frontend/       ⚠️ 1 ficheiro apenas (.env.local) — resíduo
│   └── web-backup/     ⚠️ pasta vazia (só public/) — resíduo
├── packages/
│   ├── shared/         9 ficheiros (modelos TS partilhados)
│   ├── core/           ⚠️ vazia (node_modules + src sem ficheiros)
│   └── db/             ⚠️ vazia — o alias `@db/*` aponta para apps/api/src/lib/db
├── pnpm-workspace.yaml · turbo.json · vercel.json
└── docs/               (antes: 1 ficheiro — ACADEMY_IMPLEMENTATION_REPORT.md)
```

`apps/api/tsconfig.json` define os aliases: `@db/* → ./src/lib/db/*`, `@core/* → ./src/services/*`, `@shared/* → ../../packages/shared/src/*`. Ou seja: **`packages/db` e `packages/core` são directorias fantasma** — o código real está dentro de `apps/api`.

### A.3 API — superfície

| Método | Rota | Acesso | Ficheiro |
|---|---|---|---|
| GET | `/`, `/health`, `/test-db` (admin) | público / admin | `index.ts` |
| POST | `/api/discovery/chat` | público + rate-limit | `routes/discovery.ts` |
| GET | `/api/discovery/session/:id` | admin | idem |
| POST | `/api/leads` · GET/PATCH `/api/leads/:id` · GET/POST `/api/leads/:id/activities` | POST público; resto admin | `routes/leads.ts` |
| POST | `/api/academy-requests` | público + rate-limit | `routes/academy-requests.ts` |
| CRUD | `/api/projects/*` (projects, chat, memory, state, decisions, requirements, tasks, conflicts, logs) | **admin (hook global)** | 9 módulos |

Autenticação: **chave única de admin** (`HERMES_API_KEY`/`ADMIN_API_KEY` via header) — não existe sistema de utilizadores, sessões, papéis ou organizações. CORS com allow-list explícita (`resolveAllowedOrigins`), fallback produção `https://codigobinario.it.ao`. Cabeçalhos de segurança em todas as respostas. Rate limiting em endpoints públicos. `trustProxy` limitado a N hops.

### A.4 Base de dados (Supabase Postgres, 9 migrações aplicadas)

| Tabela | Linhas (20/12) | Notas |
|---|---:|---|
| `discovery_sessions` | 148 | 123 `active` · 25 `diagnosis_ready`; segredo de sessão em SHA-256 (mig. 008) |
| `discovery_messages` | 521 | |
| `diagnostics` | 25 | HOT 11 · WARM 12 · LOW 2; complexidade medium 18 · low 6 · high 1; score 0–92 |
| `leads` | 22 | 21 diagnósticos + 1 academy; todas `new`; score 61–92. **21/22 são registos de teste** (16 com email/telefone do fundador, 5 "Teste"/"TESTE SMOKE"/"Cliente Sintetico"); 1 possível real ("Guilherme — Hexágono Limpezas") |
| `lead_activities` | 29 | só eventos de sistema (`lead_created`, `diagnostic_review`) |
| `company_knowledge` | 25 | base RAG (mig. 005–007) |
| `projects`, `tasks`, `decisions`, `requirements`, `conflicts`, `memory_items`, `request_logs`, `discovery_locks` | **0** | schema do "Hermes project OS" — **nunca usado** |
| `academy_requests` | — | **não existe como tabela**: os pedidos Academy vivem em `leads` (source=`academy`) — verificado pelas colunas `source`, `academy_course_id`, `request_id` (mig. 009 aplicada) |

**Achado crítico (20/12):** os leads em produção são, na sua maioria, **dados de teste**. 16 dos 22 têm o email `fa…@gmail.com` e o telefone `…7220` do fundador (empresas como "Cuecas coo", "Anaconda", "Frutas do amanha"); 5 têm nome de teste; 1 é um possível prospecto ("Guilherme — Hexágono Limpezas", `mb…@gmail.com`). As sessões de discovery também são de teste (mensagem "Teste final através do proxy do frontend na porta 3000", prompts repetidos). **Não há evidência de um único lead externo real.** Consequência: o CRM nunca foi usado porque nunca houve leads reais.

Retenção: `RetentionService` apaga mensagens >12 h e locks expirados; nunca dados comerciais (leads/diagnostics).

### A.5 Conteúdo não versionado (~366 MB)

| Pasta | Tamanho | Natureza |
|---|---:|---|
| `CB_Academy_Campanha_Entrega/` | 125 MB | pacote de entrega: 2 MP4 1080×1920, SRT, WAV, SFX, projecto-fonte, CHECKSUMS |
| `codigo-binario-academy/` | 154 MB | projecto HyperFrames (90 s) + renders + snapshots |
| `codigo-binario-academy-30s/` | 82 MB | projecto HyperFrames (30 s) |
| `Código Binário Academy PDFs/`, `Codigo binario Logos finalizadas/`, `Codigo binario Pages 2.1/` | ~11 MB | PDFs e identidade visual (fontes) |
| `AUDIT_REPORT_ACADEMY_PGRST204.md`, `MISSION_REPORT_ACADEMY.md` | 20 KB | relatórios de missões anteriores, fora de `docs/` |

### A.6 Testes, lint, build

| Verificação | Resultado |
|---|---|
| `apps/api` testes (`tsx --test tests/*.test.ts`) | ✅ **137 passaram · 0 falharam** (15 ficheiros, 12,4 s) |
| Cobertura temática | validação, auth, CORS, rate-limit, custo/abuso, hardening admin, sessão-secreta, diagnóstico, knowledge-base, lead-service, notificação, academy |
| `typecheck` API/Web | scripts existem (`tsc --noEmit`, `next lint`); gates completos a re-executar no CI (ver EXECUTION_LOG) |
| `apps/web` | sem testes automatizados (apenas `next lint`/`typecheck`) |

### A.7 Integrações externas

| Integração | Estado | Evidência |
|---|---|---|
| **Gemini** (primário) | configurado | `PRIMARY_PROVIDER=gemini`, modelo `gemini-flash-latest` |
| **Groq** (fallback 1) | chave presente | `ai-provider.ts` |
| **NVIDIA** (fallback 2) | chave presente | modelo `nvidia/llama-3.3-nemotron-super-49b-v1.5` |
| **Anthropic** (fallback 3) | chave presente | `claude-3-5-sonnet-20241022` |
| **OpenAI** (fallback 4) | ⚠️ chave **ausente** no `.env` (só no exemplo) | `apps/api/.env` |
| **Resend** (email) | configurado no `.env` da raiz (`NOTIFICATION_PROVIDER=resend`) — não no `apps/api/.env` | dois ficheiros `.env` divergentes |
| **Meta Pixel** | `1134226625609683`, `Lead` só após `201` | `lib/meta-pixel.ts` |
| **Conversions API** | inexistente no repo (previsto via Gateway) | README |
| **Postiz** | see §B.4 | |
| **GitHub API** | ❌ bloqueado (token inválido) | `gh auth status` |

### A.8 Configuração e segredos (sem revelar valores)

- `apps/api/.env` (8 chaves) e `.env` da raiz (16 chaves, inclui `ADMIN_API_KEY`, `RESEND_API_KEY`, `CORS_ORIGINS`, `NOTIFICATION_*`) → **duplicação e divergência** de configuração.
- `.env`, `.env.local`, `.env.backup` estão no `.gitignore` (verificado) — nenhum segredo está versionado.
- Não existe política documentada de rotação de chaves nem cofre (vault) partilhado.

### A.9 Deployments

| Componente | Onde | Evidência |
|---|---|---|
| Web | Vercel (`Server: Vercel`, `X-Vercel-Cache: HIT`, `Last-Modified: 17/12/2026`) | domínio oficial `codigobinario.it.ao` |
| API | Render (`binary-code-api.onrender.com`) | `/health` → `{"status":"ok","version":"1.0.0"}` em 4,6 s |
| Domínio secundário | `codigobinario.io` — **descontinuado** (README) ; não respondeu à verificação | |
| Postiz | Docker local + túnel Cloudflare (`postiz.codigobinario.it.ao`) | |

---

## B. Infraestrutura

### B.1 Endpoints verificados (20/12/2026, 16:34–16:40 UTC)

| URL | Resultado |
|---|---|
| `https://binary-code-api.onrender.com/health` | 200 · `ok` · 4,60 s |
| `https://binary-code-api.onrender.com/` | 200 |
| `https://codigobinario.it.ao/` + `/solutions` `/projects` `/diagnostic` `/academy` `/developers` | 200 |
| `/sitemap.xml` | 200 · 11 `<loc>` (inclui 3 perfis de developer) |
| `/robots.txt` | 200 |
| `https://codigobinario.io` | sem resposta (descontinuado) |
| `https://postiz.codigobinario.it.ao` | **530** (Cloudflare — origem em baixo) às 16:36 → **307 → /auth, 200** às 16:50 |

### B.2 Docker local

- Engine Docker Desktop **não estava a correr** (pipe ausente). Arrancado nesta sessão → `ServerVersion 29.6.1`, 21 containers.
- Stack Postiz (11 containers): `postiz`, `postiz-postgres` (postgres:17), `postiz-redis`, `spotlight`, `temporal`, `temporal-postgresql`, `temporal-elasticsearch`, `temporal-admin-tools`, `temporal-ui`, `cloudflared`, mais volumes.
- Imagem `ghcr.io/gitroomhq/postiz-app:latest` — **tag flutuante** (sem versão fixa) → risco de mudança silenciosa.
- Outros containers presentes: `n8n`, `kali-mcp`, `kanda-*` (parados há 3–4 meses), `waha` (WhatsApp bridge, parado).
- Disco: **93% usado (17 GB livres)**.

### B.3 Domínios e DNS

- `codigobinario.it.ao` → Vercel (canonical definido em `apps/web/lib/site.ts`, hard-wired em produção).
- `postiz.codigobinario.it.ao` → túnel Cloudflare para `localhost:4007`.
- `codigobinario.io` → aposentado por decisão registada no README (o briefing da missão refere-o; **está desactualizado**).
- Registo DNS, datas de expiração e custos: **não verificados** (sem acesso ao registrador).

### B.4 Postiz — auditoria detalhada

| Item | Antes (16:36) | Depois da recuperação (16:57) |
|---|---|---|
| HTTP público | 530 | 307 → `/auth` → 200 |
| Container | em baixo | `running \| healthy` |
| Orquestrador | — | online, 0 restarts |
| Pollers (`main`/`facebook`/`instagram`/`linkedin`) | 0/0/0/0 | 1/1/1/1 |
| API interna | `-1` | 200 |
| Tokens dos canais (IG, FB, LinkedIn Page) | não verificável | **200/200/200** |
| Fila vencida | 12 | **0** |
| Erros 24 h | 0 | 0 |
| Watchdog `ok` | `false` (desde 16/12 09:01, ~26 h de falhas registadas) | **`true`** |
| Próxima publicação | — | 22/12 08:00 |

**Estado da base Postiz (`Post`, 107 registos):**

| Estado | Qtde | Leitura |
|---|---:|---|
| PUBLISHED | 26 | 4 dos quais publicados hoje em atraso (LinkedIn: 09, 11, 16, 18/12 saíram às 16:54–16:55) |
| ERROR | **32** | 30% dos posts |
| QUEUE | 10 | 3 (22/12) + 3 (06/01) + 3 (08/01) + 1 sonda de teste em 15/06/2027 |
| DRAFT | 39 | 36 duplicados antigos (Set–Out) movidos para DRAFT nesta sessão + 3 pré-existentes |

**Causas dos erros (agrupadas):**

| Mensagem | Qtde | Diagnóstico |
|---|---:|---|
| `fetch failed` | 14 | falha de rede do container (stack em baixo / DNS) |
| `getaddrinfo ENOTFOUND postiz.codigobinario.it.ao` | 7 | **o container não resolve o próprio domínio público** — as imagens são referenciadas por URL público e o DNS interno (hairpin via Cloudflare) falha |
| `Invalid file` (Facebook provider) | 4 | ficheiro/ formato rejeitado pelo Facebook (validar dimensões/peso/formato) |
| `Timeout downloading media` | 4 | download lento da media alojada no próprio Postiz |
| `connect ECONNREFUSED 127.0.0.1:4007` | 1 | API interna em baixo durante publicação |
| `Unknown Error` / permissões | 1 / 1 | conta sem permissão para uma acção |

**Capacidades presentes vs. ausentes (self-hosted):** existe API pública (`/api/public/v1/posts`), agendamento, fila Temporal, integrações IG/FB/LinkedIn e watchdog próprio. **Não confirmado** (não testado): MCP, webhooks de saída, analytics por post, inbox social (inbound). O `compose` não define webhooks; a UI expõe analytics básicos — **não verificado**.

**Backups:** existe apenas `docker-compose.yaml.bak-20261205-192942` (backup de configuração). **Não há backup da base Postiz** (volumes sem rotina de dump) — risco registado.

**Automação existente:** `postiz_watchdog.py` (verifica pollers, API, tokens, erros, fila; auto-repara orquestrador 1×/h), `criar_21_agendamentos.py`, `plano_21_agendamentos.json`, `resultados_21.json` (21 posts × 3 canais = 7 temas, 09/12→08/01). `watchdog.cmd` corre no Windows via Git Bash.

### B.5 n8n / WAHA (não fazem parte do stack CB, mas existem localmente)

Containers `n8n` e `kali-mcp` arrancaram com o Docker; `waha` e `kanda-*` estão parados. Não estão integrados no Código Binário. Sem custo. Decidir: usar n8n como cola de automações (Fase 2/5) ou ignorar.

---

## C. Produtos

*(detalhe completo em `PRODUCT_PORTFOLIO.md`)*

| Produto | Estado | Utilidade comercial | Próximo passo |
|---|---|---|---|
| Website `codigobinario.it.ao` | ✅ produção | alta (vitrine + diagnóstico) | páginas de oferta com preço; página Labs; analytics |
| API (Render) | ✅ produção | plataforma | aplicar no console; CI; monitorização |
| Binary Diagnostic | ✅ produção | **alto** — é o lead engine | afinar scoring (hoje 22/22 leads ≥61) e publicar como serviço |
| CRM | 🟡 backend só | alto | console (D2) |
| Academy | 🟡 catálogo + PDFs, 1 pedido | médio | checkout de pagamento + turma piloto |
| Postiz | 🟠 recuperado hoje | alto (distribuição) | corrigir causas de erro; backup; sair do portátil |
| Série audiovisual | ✅ pronta | médio | publicar 30 s orgânico; 90 s como anúncio |
| kAIrOS | 🟡 investigação | baixo curto prazo / alto marca | página Labs honesta; não prometer SO |
| Labs | ❌ | médio | Fase 3 |
| Tools | ❌ | médio | Fase 3 |

---

## D. Marketing e vendas

| Item | Estado | Evidência |
|---|---|---|
| Páginas | 8 públicas + 3 perfis de developer | `apps/web/pages` |
| SEO técnico | ✅ forte: canonical fixo, OG, JSON-LD (`webPage`, `serviceList`), sitemap, robots, `llms.txt`, meta `theme-color` | `lib/structured-data.ts`, `public/llms.txt` |
| SEO de conteúdo | ❌ sem blog/artigos; site é estático (7 páginas informativas) | |
| Indexação Google / Search Console | **não verificado** (sem acesso) | |
| Analytics | ❌ só Meta Pixel (PageView, ViewContent, Contact, Lead) | `lib/meta-pixel.ts` |
| Diagnóstico → CRM | ✅ funciona (25 diagnósticos → 22 leads, idempotente por sessão) — mas 21/22 são de teste | `leads` |
| CRM → contacto | ❌ **nunca aconteceu** (22/22 `new`) | `lead_activities` |
| Notificações por email | ✅ Resend configurado na raiz (envio por lead novo + confirmação ao cliente) — entrega real **não verificada** | `services/notification*.ts` |
| Postiz | 🟠 21 posts calendarizados (7 temas × 3 canais), 26 publicados, 32 erros | §B.4 |
| Captação paga | evidência indirecta (Meta Pixel + queda abrupta) — **não confirmado** | 119 sessões em Set |
| Atendimento social inbound | ❌ inexistente (sem WAHA/WhatsApp API, sem inbox) | |
| Conteúdo educativo | ✅ 8 formações + PDFs (Academy) já produzidos | `public/academy-pdfs` |
| Proposta comercial / preçário | ❌ inexistente no site (soluções descritas sem preço) | `pages/solutions.tsx` |

---

## E. Auditoria financeira operacional

**Nenhum custo foi inventado.** Sem acesso aos dashboards, a coluna "valor" fica como **desconhecido** salvo onde a evidência é directa.

| Serviço | Plano | Custo | Base |
|---|---|---|---|
| Vercel (web) | desconhecido — provável Hobby/Pro | desconhecido | headers `X-Vercel-Cache` |
| Render (API) | desconhecido — resposta 4,6 s sugere instância baixa | desconhecido | latência de cold start |
| Supabase (Postgres) | desconhecido | desconhecido | |
| Resend | desconhecido (free tier = 3 000 emails/mês) | desconhecido | `NOTIFICATION_PROVIDER=resend` |
| Gemini API | free tier / pago | desconhecido | `PRIMARY_PROVIDER=gemini` |
| Groq / NVIDIA / Anthropic | free tier / créditos | desconhecido | chaves presentes |
| OpenAI | **não usado** (sem chave) | 0 | `.env` |
| Domínios `.it.ao`, `.io` | renovação anual | desconhecido | registador não acessível |
| Cloudflare Tunnel | gratuito | 0 | `cloudflared:latest` |
| Postiz self-hosted | 0 licença, custo = máquina local + electricidade | ~0 directo | `docker-compose.yaml` |
| Docker Desktop | gratuito (uso pessoal) | 0 | |
| WhatsApp Business API (futuro) | $0,0225/msg marketing; $0,004/msg utility (Meta, Angola) | não contratado | pricing público Meta (Out/2026) |

**Risco financeiro conhecido:** 4–5 chaves de IA activas sem `Usage` budgets documentados. O código tem protecções (rate-limit, `cost-abuse` tests) mas não há tecto de gasto definido.

---

## 1. Inventário completo (consolidado)

| # | Activo | Tipo | Localização |
|---|---|---|---|
| 1 | Website | Next.js 14 | `apps/web` · `codigobinario.it.ao` |
| 2 | API | Fastify 5 | `apps/api` · `binary-code-api.onrender.com` |
| 3 | Modelos partilhados | TS | `packages/shared` |
| 4 | Motor de diagnóstico | serviço + RAG | `apps/api/src/services/*` · `diagnostics` (25) · `company_knowledge` (25) |
| 5 | CRM | rotas + tabelas | `routes/leads.ts` · `leads`, `lead_activities` |
| 6 | Academy | páginas + PDFs + formulário | `pages/academy.tsx` · `public/academy-pdfs` (8 PDFs) |
| 7 | Postiz | Docker 11 serviços | `~/postiz` |
| 8 | Série audiovisual Academy | 2 MP4 + assets | `CB_Academy_Campanha_Entrega` (125 MB) |
| 9 | Projectos HyperFrames | fonte | `codigo-binario-academy*` (236 MB) |
| 10 | kAIrOS | investigação | `~/kairos-research` (23 ficheiros, 7 ADRs) |
| 11 | Automação Postiz | scripts Python | `~/postiz/ops` (12 scripts) |
| 12 | Forex-Intelligence-System | sistema de trading (adjacente, **fora do CB**) | `~/Forex-Intelligence-System` (activo, 15/12/2026) |
| 13 | n8n / WAHA / kanda-* | containers locais | Docker local |
| 14 | Identidade visual | logos, páginas 2.1 | `Codigo binario Logos finalizadas/`, `Codigo binario Pages 2.1/` |
| 15 | Relatórios de missões anteriores | docs não versionados | `AUDIT_REPORT_ACADEMY_PGRST204.md`, `MISSION_REPORT_ACADEMY.md` |

---

## 2. Estado de cada activo (semáforo)

| Activo | Estado | % pronto (est.) | Evidência-chave |
|---|---|---|---|
| Website | 🟢 | 85% | 8/8 páginas 200, SEO sólido, sem analytics/preços |
| API | 🟢 | 90% | /health ok, 137 testes |
| Diagnostic engine | 🟢 | 90% | 25 diagnósticos reais, RAG activo |
| CRM (motor) | 🟢 | 85% | estados + transições + auditoria testados |
| CRM (operação) | 🔴 | **0%** | 22/22 leads `new` |
| Academy (conteúdo) | 🟢 | 70% | 8 cursos + PDFs |
| Academy (transacção) | 🔴 | 15% | 1 pedido, sem pagamento |
| Postiz | 🟠 | 60% | recuperado hoje, 32 erros históricos |
| Série audiovisual | 🟡 | 100% produzida · 0% distribuída | 2 MP4 |
| kAIrOS | 🟡 | 20% (só investigação) | 7 ADRs, 0 linhas de código |
| Labs | 🔴 | 0% | — |
| Tools | 🔴 | 0% | — |
| CBOS | 🔴 | 0% | — |

---

## 3. Problemas encontrados (com severidade)

| Sev. | Problema | Evidência |
|---|---|---|
| 🔴 | **Zero leads externos reais** (22 registos, 21 de teste) e nenhum seguimento | `leads.email`/`phone` = fundador em 16/22; nomes "Teste"/"TESTE SMOKE"; `leads.status` = `new` ×22 |
| 🔴 | Não existe UI de CRM; operar exige chave de admin + `curl` | `apps/web/pages` |
| 🔴 | Postiz teve 32 falhas de publicação; estava offline há ≥26 h | `"Post".state='ERROR'`, watchdog |
| 🔴 | 36 posts antigos (Set–Out) duplicados na fila → rajada iminente | `"Post"` QUEUE→DRAFT hoje |
| 🟠 | Captação caiu 119→2 sessões/mês | `discovery_sessions` |
| 🟠 | Zero receita registada; sem `estimated_value`; sem estado `won` | `leads` |
| 🟠 | Sem analytics (só Pixel) e sem Search Console | `apps/web` |
| 🟠 | Dois `.env` divergentes (raiz vs apps/api) | §A.8 |
| 🟠 | Token `gh` inválido → bloqueia GitHub API (Labs) | `gh auth status` |
| 🟠 | Disco local a 93%, 366 MB de vídeo fora do Git | `df -h`, `du -sh` |
| 🟡 | Directorias fantasma `apps/frontend`, `apps/web-backup`, `packages/core`, `packages/db` | §A.2 |
| 🟡 | 8 tabelas vazias de um "project OS" que nunca foi usado | contagem Supabase |
| 🟡 | Postiz sem backup de dados; imagem `:latest` | §B.4 |
| 🟡 | Sem CI (workflows) apesar de testes existirem | `.github` inexistente (não listado no repo) |
| 🟡 | Scoring pouco discriminante: 22/22 leads ≥ 61 (min 61) — nenhum QUALIFIED/LOW nos leads | `leads.score` |
| 🟡 | OpenAI referenciado sem chave | `.env` |
| 🟢 | `llms.txt`, GEO, CSP, HSTS, headers de segurança | verificados |

---

## 4. Riscos

*(matriz completa em `RISKS_AND_DEPENDENCIES.md`)*

| Risco | Prob. | Impacto | Mitigação curta |
|---|---|---|---|
| Pipeline comercial nunca arranca | Alta | Crítico | D1 + D2 (48 h / 5 dias) |
| Postiz volta a cair em silêncio | Alta | Alto | alerta no watchdog; VPS quando houver receita |
| Rajada de conteúdo antigo | Média | Médio | já mitigado: 36 posts → DRAFT |
| Chaves expostas/Esquecidas | Baixa | Alto | rotação + cofre; `.env` fora do Git ✅ |
| Custo de IA sem tecto | Média | Médio | orçamento por chave + modelos baratos |
| Dependência de um único portátil | Alta | Alto | mover Postiz/CBOS para VPS (~5–10 USD/mês) |
| Disco cheio quebra builds | Média | Médio | limpar 366 MB ou mover para storage |

---

## 5. Custos identificados

Ver §E. **Confirmados:** 0 (Cloudflare Tunnel, Postiz self-hosted, Docker, OpenAI não usado). **Estimados:** nenhum com base sólida. **Desconhecidos:** Vercel, Render, Supabase, Resend, Gemini, Groq, NVIDIA, Anthropic, domínios. **Acção:** preencher a tabela `COST_AND_INFRASTRUCTURE.md §2` com os valores reais dos dashboards na próxima sessão (10 minutos).

---

## 6. Oportunidades

| # | Oportunidade | Base | Esforço | Receita potencial |
|---|---|---|---|---|
| O1 | **Obter o primeiro lead externo real** (o CRM tem 22 registos, 21 de teste) | ausência de leads externos | dias–semanas | 1–3 projectos (ver `REVENUE_STRATEGY.md`) |
| O2 | Console de CRM + estados + follow-up | backend pronto | 5 dias | destrava O1 de forma permanente |
| O3 | Serviço "Diagnóstico + Implementação" empacotado (diagnóstico grátis → proposta) | diagnóstico já em produção | 3 dias | oferta de entrada |
| O4 | Academy como curso pago (checkout Multicaixa Express via BitPay/Dizanpay/G-Pay) | 8 cursos + PDFs prontos | 10 dias | formação a partir de 10.000 Kz/aluno |
| O5 | Labs público com 3 projectos reais (Diagnostic, kAIrOS research, série Academy) | activos existentes | 5–10 dias | autoridade, SEO, leads |
| O6 | Ferramentas: calculadora de lote/custo Forex (público já existe: `Forex-Intelligence-System`), diagnóstico de website, gerador de proposta | competência interna | 2–4 dias cada | SEO + captura de leads |
| O7 | Reaproveitar tabelas vazias (`projects`, `tasks`, `decisions`) como núcleo do CBOS | schema pronto | baixo | menos código novo |
| O8 | Conteúdo: 21 posts já calendarizados + 2 vídeos prontos | assets | baixo | recuperar presença |

---

## 7. Manter (sem alterações estruturais)

- Monorepo pnpm + Turborepo (funciona, 2 apps, 1 pacote).
- Stack web (Next.js 14) e API (Fastify 5).
- SEO técnico, CSP, headers, `llms.txt`, JSON-LD.
- Motor de diagnóstico + RAG (25 entradas).
- Regras de CRM no backend (`lead-service.ts`) — estão boas e testadas.
- Sistema de migrações numeradas (001–009).
- Academy: catálogo, PDFs, formulário → lead.
- Postiz self-hosted + watchdog (funciona quando o Docker está de pé).
- Pacote audiovisual e projectos HyperFrames (produção concluída).
- Documentação de investigação do kAIrOS (ADRs).

## 8. Corrigir

- Fila Postiz: 36 duplicados → DRAFT (feito); mapear e corrigir as 4 causas de erro.
- DNS interno do container Postiz para media (`ENOTFOUND postiz.codigobinario.it.ao`).
- Formato/validação de imagem para Facebook (`Invalid file`).
- Unificar `.env` (fonte única; remover duplicação raiz vs `apps/api`).
- `packages/db`/`packages/core` fantasma: remover ou dar-lhes o conteúdo.
- `apps/frontend`, `apps/web-backup`: remover.
- Scoring: introduzir banda QUALIFIED/LOW realista (calibrar com os 25 diagnósticos).
- `gh` auth: renovar token (bloqueio de automação).
- Backup Postiz: `pg_dump` periódico.
- Adicionar analytics (Vercel Analytics/Plausible) e Search Console.
- CI mínimo (GitHub Actions: install → typecheck → test → build).

## 9. Reconstruir (com justificação)

| Componente | Porquê reconstruir | Nota |
|---|---|---|
| Interface de CRM / admin | **não existe** — não é reconstrução, é construção | `apps/console` (Next.js) com Supabase Auth + allowlist; a API já tem tudo |
| Página de soluções/ofertas | actual descreve capacidades sem preço nem entrega concreta | evoluir, não deitar fora: manter identidade "Terminal Noir" |
| Página Academy | catálogo bonito, sem compra | adicionar checkout e turmas |
| Website (resto) | **não reconstruir** | está sólido; só acrescentar secções |
| Postiz | **não substituir** | está funcional; corrigir e mover para VPS quando justificar |

## 10. Descontinuar

| Item | Razão |
|---|---|
| `codigobinario.io` | já aposentado no README; garantir que não há referências |
| Tabelas vazias `projects/tasks/decisions/requirements/conflicts/memory_items/request_logs` | 0 linhas desde sempre → decidir: reutilizar no CBOS (recomendado) ou remover na Fase 1 |
| `apps/frontend`, `apps/web-backup` | resíduos |
| Fallback OpenAI (sem chave) | remover do código ou documentar como inactivo |
| Posts duplicados antigos do Postiz | DRAFT → apagar após confirmação do fundador |
| Sonda `PROBE PIPELINE` (15/06/2027) | apagar do calendário |
| Docker `kanda-*`, `waha` parados há meses | libertar recursos (decisão do fundador) |
