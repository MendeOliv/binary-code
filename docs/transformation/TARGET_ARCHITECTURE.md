# Arquitectura-Alvo

**Data:** 20/12/2026 · **Princípio:** simples, modular, sustentável. **Sem microsserviços.**

---

## 1. Decisão central

**Manter o monorepo.** A arquitectura actual (2 apps + 1 pacote) está correcta para o tamanho da empresa. O que falta não é uma nova arquitectura: é **um console de operação**, **domínio partilhado** e **um worker** para trabalho longo. Tudo o resto é gordura.

```
                      ┌──────────────────────────────────────────┐
  Visitante ─────────▶│  apps/web  (Next.js 14 · Vercel)         │
                      │  site · diagnóstico · academy · labs     │
                      └───────────────┬──────────────────────────┘
                                      │ HTTPS + CORS allow-list
                      ┌───────────────▼──────────────────────────┐
  Fundador ──────────▶│  apps/console (NOVO · Next.js · Vercel)  │
  (staff)             │  CRM · leads · propostas · custos        │
                      └───────────────┬──────────────────────────┘
                                      │ (server-side, nunca no browser)
                      ┌───────────────▼──────────────────────────┐
                      │  apps/api (Fastify 5 · Render)           │
                      │  rotas públicas + admin · Zod · rate-lim │
                      └───┬───────────────┬──────────────┬───────┘
                          │               │              │
                 ┌────────▼──────┐  ┌─────▼──────┐  ┌────▼────────┐
                 │ packages/core │  │ Supabase   │  │ AI providers│
                 │ (NOVO: puro)  │  │ Postgres   │  │ Gemini→Groq │
                 │ scoring,      │  │ + Storage  │  │ →NVIDIA→…   │
                 │ triagem,      │  │ + Auth     │  └─────────────┘
                 │ preços        │  └─────┬──────┘
                 └───────────────┘        │
                                   ┌──────▼───────────────────┐
                                   │ apps/worker (NOVO · CBOS)│
                                   │ Node longo · fila Postgres│
                                   │ cron · agentes · alertas  │
                                   └──────────────────────────┘
```

---

## 2. O que entra, o que sai

| Acção | Componente | Justificação |
|---|---|---|
| **+** | `apps/console` | CRM operacional; autenticação; é o bloqueio nº 1 |
| **+** | `packages/core` | lógica pura partilhada (triagem, scoring, preços) — hoje está dentro de `apps/api` |
| **+** | `apps/worker` | só na Fase 5 (CBOS): processos longos, cron, filas |
| **+** | `packages/db` (ou remover) | decidir: mover `apps/api/src/lib/db` para pacote próprio **ou** apagar a pasta fantasma |
| **−** | `apps/frontend` (1 ficheiro) | resíduo |
| **−** | `apps/web-backup` (vazio) | resíduo |
| **~** | `packages/core` / `packages/db` vazios | ou preencher ou remover |

---

## 3. CB Core — camada central

Objectivo: não repetir identidade, CRM, IA, notificações e pagamentos em cada produto.

| Capacidade | Decisão | Fase |
|---|---|---|
| **Identidade** | ✅ Implementado: palavra-passe única (`CONSOLE_PASSWORD`) + cookie de sessão assinado (HMAC-SHA256, 8 h, HttpOnly/SameSite=Lax/Secure em prod). Supabase Auth (OTP) fica para depois — falta a chave anon e a tabela `staff_users` | 1 |
| **Papéis** | Adiado: 1 utilizador (fundador). Tabela `staff_users` quando existir Supabase Auth (migração 010) | 1 |
| **Organizações** | ❌ não criar agora — não há multi-tenant; criar quando houver produto SaaS | 5+ |
| **CRM** | já existe no backend; expor no console; adicionar "vista de trabalho" (hoje) | 1 |
| **Projectos e tarefas** | reutilizar `projects/tasks/decisions` (0 linhas) como base do CBOS | 5 |
| **IA + routing** | já existe (4 provedores). Adicionar: tabela `ai_usage` (tokens, custo estimado, rota), tecto diário por chave | 1–2 |
| **Notificações** | Resend já existe; adicionar alertas internos (falha Postiz, lead novo) | 1–2 |
| **Pagamentos** | adiar até à Academy (Fase 4). Gateway angolano com API REST: BitPay, Dizanpay ou G-Pay Go (Multicaixa Express + Referência) — **avaliar 1 antes de integrar** | 4 |
| **Ficheiros** | Supabase Storage (bucket `labs-media`, `academy`) — hoje os vídeos estão só no portátil | 3 |
| **Analytics** | Vercel Analytics (ou Plausible) + eventos de conversão; Search Console | 1 |
| **Agentes** | só na Fase 5 (ver `CBOS_ARCHITECTURE.md`) | 5 |
| **Auditoria** | `lead_activities` já existe; criar `agent_runs` / `audit_log` para o CBOS | 5 |
| **Controlo de custos** | orçamento mensal por serviço; alertas; `ai_usage` | 2 |
| **Permissões** | admin key actual serve para API; no console entra auth de sessão | 1 |

---

## 4. `apps/console` — desenho mínimo (Fase 1)

**Razão:** operar o CRM por `curl` é inviável — e o funil tem de começar a receber leads reais (hoje: 0 externos).

```
/                     → Painel: leads por estado, HOT sem contacto, tarefas de hoje
/leads               → Lista filtrável (estado, classificação, prioridade, atraso)
/leads/[id]          → Ficha: contacto, diagnóstico (link), histórico, próximo passo,
                       mudar estado (transições válidas), atribuir, agendar follow-up,
                       valor estimado, notas
/academy             → Pedidos de formação (os mesmos leads, source=academy)
/saude               → /health da API, último watchdog do Postiz, últimas publicações
```

**Regras técnicas:**
- Chamadas à API **sempre server-side** (Route Handlers / Server Actions) — a `ADMIN_API_KEY` nunca chega ao browser.
- Auth **implementada**: palavra-passe única (`CONSOLE_PASSWORD`) + cookie de sessão `HttpOnly` assinado (HMAC-SHA256, 8 h) — `apps/console/lib/session.ts`. A `ADMIN_API_KEY` fica só no servidor; o browser nunca a vê.
- Supabase Auth (OTP) + allowlist `staff_users`: evolução prevista, bloqueada hoje por falta de chave anon e de acesso SQL (B2).
- Reutiliza `lead-service` através das rotas existentes (`GET/PATCH /api/leads`), sem duplicar lógica.
- Sem framework de UI novo: Tailwind, mesma identidade (Terminal Noir).
- Uma página nova, uma rota API existente. Zero alterações no comportamento público.

---

## 5. Dados — mudanças propostas (mínimas, aditivas)

| Mudança | Motivo | Migração |
|---|---|---|
| `staff_users(email PK, role, created_at)` | auth do console | 010 |
| `ai_usage(id, route, provider, model, tokens_in, tokens_out, cost_estimate, created_at)` | controlo de custo | 011 |
| `lead_activities` já cobre auditoria de CRM | — | — |
| `leads` já tem todos os campos do funil | — | — |
| `projects/tasks/decisions/...` existem (0 linhas) | CBOS | — |
| `agent_runs(id, agent, task_id, status, started_at, finished_at, cost, log)` | CBOS | 012 (Fase 5) |
| `content_posts` (opcional) | plano editorial se Postiz não servir | Fase 2 |

**Nunca:** migrações destrutivas sem backup; alterações de tipos em colunas com dados.

---

## 6. Segurança

- Segredos apenas em variáveis de ambiente do fornecedor (Vercel/Render) e num `.env` local **único** (eliminar a duplicação raiz vs `apps/api`).
- RLS activo; `service_role` só no servidor.
- `ADMIN_API_KEY` actual → substituir gradualmente por sessão no console; manter a chave para scripts/automação.
- Rotação de chaves documentada (checklist em `RISKS_AND_DEPENDENCIES.md §4`).
- Rate limiting mantém-se; adicionar limites específicos para o console (por utilizador).
- `npm audit`/`pnpm audit` no CI.

---

## 7. Deploy e CI (estado-alvo)

| Pipeline | Onde | Grelha |
|---|---|---|
| CI | GitHub Actions | `pnpm install` → `pnpm typecheck` → `pnpm --filter=@binary-code/api test` → `next build` |
| Web | Vercel (root `apps/web`) | deploy em push para `master`; preview por PR |
| Console | Vercel (root `apps/console`) | idem |
| API | Render (root `apps/api`) | build actual |
| Worker (CBOS) | Render Background Worker / VPS 5 USD | Fase 5 |

**Nota:** `gh` CLI está com token inválido → configurar GitHub Actions e a sincronização Labs exige renovar o token (bloqueio registado).

---

## 8. Evolução sem reconstruções

| Novo produto | O que reutiliza | O que acrescenta |
|---|---|---|
| Labs | web, Storage, GitHub API | página + sync job |
| Tools | web, pixel, CRM | páginas estáticas + função de captura |
| Academy paga | web, leads, notificações | gateway + tabela `enrollments` |
| Assistente PME | api (RAG), worker | canal WhatsApp + instância por cliente |
| CBOS | tabelas existentes, api, worker | agentes e filas |

Cada produto novo = **1 app ou 1 pasta + 0 microsserviços**.
