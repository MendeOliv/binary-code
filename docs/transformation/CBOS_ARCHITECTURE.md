# CBOS — Código Binário Operating System

**Data:** 20/12/2026 · **Estado:** especificação (Fase 5). Nada construído.
**Objectivo:** a operação diária da empresa corre em serviços persistentes e independentes — não depende do Hermes nem do fundador estar ao computador.

---

## 0. Decisão de arquitectura (antes de qualquer código)

| Opção | Custo | Complexidade | Veredicto |
|---|---|---|---|
| **Temporal** (já corre no stack Postiz: `temporal`, `temporal-postgresql`, `temporal-elasticsearch`) | 0 adicional | alta (cluster, workers, ES) | ❌ Não começar por aqui. Já existe para o Postiz; usar para workflows críticos só se necessário |
| **Vercel Workflows / Workflow SDK (WDK)** | incluído no plano Vercel | média; acopla ao ecossistema Vercel (Next.js) | 🟡 Interessante para fluxos ligados ao web; **não** serve para pollers/cron contínuos em background |
| **pg-boss / tabela-fila em Postgres (Supabase)** | 0 | baixa | ✅ **Recomendado para o MVP**: `SELECT … FOR UPDATE SKIP LOCKED`, retries, visibilidade, tudo na BD que já existe |
| **BullMQ + Redis** | precisa de Redis gerido | média | ❌ Redis extra sem necessidade |
| **n8n** (já corre localmente) | 0 | baixa para integrações; péssimo para lógica testável | 🟡 Usar só como "cola" para integrações pontuais, nunca como cérebro |
| **9 serviços/agentes separados** | alto | alto | ❌ Rejeitado por princípio |

**Decisão:** **1 worker Node (`apps/worker`)** + **fila em Postgres (Supabase)** + **cron do sistema** (ou Vercel Cron a bater num endpoint autenticado). Os 9 papéis são **funções** dentro do mesmo worker, não processos.

```
┌──────────────┐   ┌──────────────────────────────┐   ┌─────────────────┐
│ Cron/Vercel  │──▶│ POST /api/internal/tick      │──▶│  agent_tasks    │
│ (1 min/1 h)  │   │ (auth: chave interna)        │   │  (fila Postgres)│
└──────────────┘   └──────────────────────────────┘   └────────┬────────┘
                                                               │ SKIP LOCKED
                                                    ┌──────────▼──────────┐
                                                    │  apps/worker (Node) │
                                                    │  ┌───────────────┐  │
                                                    │  │ Orchestrator  │  │
                                                    │  └──┬─────────┬──┘  │
                                                    │  Research  Product  │
                                                    │  Engineering Sales  │
                                                    │  Marketing Support  │
                                                    │  Finance   QA       │
                                                    └──┬─────────────┬────┘
                                          ferramentas │             │ resultados
                                  (HTTP, Supabase, GitHub,  ┌─────▼──────────┐
                                   Postiz API, Resend, LLM) │ agent_runs     │
                                                            │ audit_log      │
                                                            │ ai_usage       │
                                                            └────────────────┘
```

---

## 1. Modelo de dados (aditivo, 3 tabelas)

```sql
-- uma linha por unidade de trabalho
create table agent_tasks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  created_by text not null,             -- 'human:<email>' | 'agent:<role>' | 'system'
  agent text not null,                  -- orchestrator|research|product|engineering|marketing|sales|support|finance|qa
  title text not null,
  input jsonb not null default '{}',
  status text not null default 'pending',  -- pending|running|waiting_approval|done|failed|cancelled
  priority int not null default 50,
  requires_approval boolean not null default false,
  approval_reason text,
  approved_by text, approved_at timestamptz,
  attempts int not null default 0,
  max_attempts int not null default 3,
  run_after timestamptz default now(),
  locked_at timestamptz, locked_by text,
  result jsonb, error text,
  parent_task_id uuid references agent_tasks(id)
);

-- histórico de execuções (observabilidade + auditoria)
create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references agent_tasks(id) on delete cascade,
  agent text not null,
  started_at timestamptz default now(),
  finished_at timestamptz,
  status text not null,                 -- ok|error|skipped
  model text, provider text,
  tokens_in int, tokens_out int, cost_estimate numeric,
  log text
);

-- custo de IA (por chamada) — controlo de gasto
create table ai_usage (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  feature text not null,                -- diagnostic|agent:<role>|console|other
  provider text, model text,
  tokens_in int, tokens_out int, cost_estimate numeric,
  ref_id uuid
);
```

**Idempotência:** cada tarefa tem `input_hash` único por (agent, chave de negócio) para não duplicar (ex.: "relatório diário de 20/12" só uma vez).
**Retentativas:** `attempts < max_attempts`, backoff exponencial via `run_after`.
**Recuperação:** tarefas `running` com `locked_at` > 30 min voltam a `pending`.
**Aprovações:** `waiting_approval` nunca executa sozinho — aparece no console (`/aprovacoes`) e só passa com `approved_by`.

---

## 2. Os nove papéis (agentes) — catálogo funcional

Cada papel é uma **função pura** `run(ctx): Promise<TaskResult>` que recebe ferramentas por injecção (testável com mocks, como já se faz no `lead-service`).

| Papel | Gatilho | Entrada | Saída | Ferramentas | Modelo sugerido | Aprovação humana? |
|---|---|---|---|---|---|---|
| **Orchestrator** | cron 15 min | estado das filas + objectivos | novas tarefas, prioridades | BD, fila | modelo barato (Gemini Flash) | não (só cria tarefas) |
| **Research** | cron diário/semanal | tópicos definidos | resumos com fontes (Markdown) | web search, fetch | Gemini Flash + busca | não (relatório) |
| **Product** | semanal / trigger | backlog, tarefas, uso | propostas de roadmap, critérios de aceitação | BD, GitHub (quando token) | Gemini Flash | não (proposta) |
| **Engineering** | tarefa aprovada | issue/descrição | branch + PR + testes **em sandbox** | git worktree, testes, Codex/Claude Code CLI | modelo de código | **sim** para merge/deploy |
| **Marketing** | cron diário | calendário, temas, assets | drafts de post, artigos, legendas | Postiz API (**draft**), banco de conteúdo | Gemini Flash | **sim** para publicar |
| **Sales** | lead criado / diário | leads `new`/HOT, diagnóstico | próximo passo, mensagem sugerida, follow-up | CRM API, Resend | Gemini Flash | **sim** para enviar email/WhatsApp |
| **Support** | mensagem recebida | pergunta, base de conhecimento | resposta + escalar | RAG, canais | Gemini Flash | parcial (auto-resposta apenas em FAQ) |
| **Finance** | cron diário/semanal | `ai_usage`, custos, leads `won` | relatório de custos/receita + alertas | BD, cálculos | sem LLM (SQL + regras) | não (relatório) |
| **QA** | pós-deploy / diário | endpoints, testes, logs | relatório de saúde, issues | HTTP checks, testes | sem LLM + LLM para resumo | não (relatório) |

**Regra:** modelos caros (Anthropic/OpenAI) só para tarefas com impacto directo em receita ou código; o resto em Gemini Flash / Groq. **Sem 9 modelos**: 2–3 níveis.

---

## 3. Política de autonomia (execução)

| Nível | O que pode | Como se garante |
|---|---|---|
| **Autonomia total** | pesquisa, análise, documentação, criar tarefas, testes, desenvolvimento em branch, correcções reversíveis, rascunhos de conteúdo, relatórios, monitorização | sem efeitos externos irreversíveis; tudo em branch/draft; auditado em `agent_runs` |
| **Autonomia condicionada** | deploy produção, publicação comercial, alterações de dados relevantes, migrações, permissões, infraestrutura | `requires_approval=true` + validação técnica + backup + aprovação registada (`approved_by`) |
| **Aprovação humana obrigatória** | pagamentos, transferências, contratos, compromissos legais, publicidade paga, eliminação irreversível, operações financeiras externas | nunca implementado como "tool" nos agentes — apenas proposta registada para execução manual |

Implementação: a lista de ferramentas disponíveis por papel é fechada; ferramentas "perigosas" (deploy, publish, delete, spend) não existem no worker — existe só `request_approval(...)` que cria uma tarefa `waiting_approval`.

---

## 4. Ferramentas (tool layer)

| Ferramenta | Descrição | Papéis |
|---|---|---|
| `db.query` (read-only, views dedicadas) | leitura de leads, diagnósticos, custos | todos |
| `crm.*` | criar/actualizar lead, actividade, próximo passo (via API admin) | Sales, Orchestrator |
| `llm.complete(route)` | chamada a modelo com routing e registo em `ai_usage` | Research, Marketing, Product, Sales, Support |
| `web.search` / `web.fetch` | pesquisa com fontes | Research |
| `postiz.draft` / `postiz.schedule` | criar rascunho / agendar (nunca publicar sem aprovação) | Marketing |
| `email.draft` / `email.send` | Resend — envio só com aprovação | Sales, Support |
| `github.*` | issues, PRs, releases (bloqueado enquanto token inválido) | Engineering, Product |
| `http.check` | health checks | QA |
| `fs.*` (workdir isolado) | ler/escrever ficheiros num workspace temporário | Engineering, QA |
| `sandbox.exec` | correr testes/build num contentor descartável | Engineering, QA |
| `approval.request` | criar tarefa `waiting_approval` | todos |

**MCP:** usar como **cliente** quando existirem servidores úteis (GitHub, Postiz, browser) em vez de reinventar integrações — desde que cada servidor seja registado com allowlist de ferramentas.

---

## 5. Automações iniciais (MVP do CBOS — 4 semanas, Fase 5)

| # | Rotina | Frequência | Autonomia | Valor |
|---|---|---|---|---|
| A1 | **Relatório diário de pipeline**: leads novos, HOT sem contacto, atrasos, propostas | 1×/dia 08:00 | total | gestão sem memória |
| A2 | **Monitor de infraestrutura**: `/health` API, site 200, watchdog Postiz, disco, erros | cada 15 min | total | detecta falhas antes do cliente |
| A3 | **Triagem de leads**: propõe próximo passo + mensagem de WhatsApp/email para cada lead novo | por lead | condicionada (envio) | velocidade de resposta |
| A4 | **Draft de conteúdo semanal** (3 posts a partir do calendário) para aprovação | semanal | condicionada | distribuição contínua |
| A5 | **Relatório de custos de IA** por feature/modelo | semanal | total | controlo |

**Não fazer no MVP:** Engineering Agent a abrir PRs, Support Agent a atender clientes, Finance Agent com pagamentos, Orchestrator com objectivos próprios.

---

## 6. Custos e limites

| Item | Custo estimado | Controlo |
|---|---|---|
| Worker (Render Background Worker / VPS) | 5–25 USD/mês | escolher o mais barato que corra Node 22 |
| Chamadas LLM | < 10 USD/mês nas rotinas A1–A5 (Gemini Flash: milhares de chamadas por cêntimos) | registo `ai_usage`, tecto diário (ex.: 2 USD/dia), alerta a 80% |
| Supabase | já existente | fila em Postgres (sem custo extra) |
| Postiz | já existente | |

**Regra de ouro:** se uma rotina automática custar mais do que o tempo humano que poupa, desligar.

---

## 7. Observabilidade

- `agent_runs` = log estruturado por execução (agente, duração, tokens, custo, resultado).
- Página `/saude` no console: última execução de cada rotina, falhas, custo do dia.
- Alertas por email (`Resend`) para: rotina falhada 2×, custo diário > tecto, API em baixo, leads HOT sem contacto há 48 h.
- Sem ferramenta de observabilidade externa no MVP.

---

## 8. Segurança

- Chave interna `WORKER_TOKEN` (rotable) para `/api/internal/*`; nada exposto sem auth.
- O worker usa `service_role` do Supabase — nunca sai do servidor.
- Ferramentas destrutivas ausentes por desenho (ver §3).
- Conteúdo de emails/posts gerado por IA marcado como rascunho até aprovação.
- Registo de quem aprovou o quê (`approved_by`, timestamp) — imutável em `agent_runs`.

---

## 9. Plano de implementação (Fase 5, após receita)

| Semana | Entrega | Critério de conclusão |
|---|---|---|
| 1 | Migração `agent_tasks`/`agent_runs`/`ai_usage`; endpoint `/api/internal/tick`; worker com fila `SKIP LOCKED`; teste de integração | tarefa criada por API é executada e registada |
| 2 | Rotinas A1 (relatório diário) e A2 (monitor) | 7 dias seguidos sem intervenção |
| 3 | A3 (triagem de leads, só proposta) e A5 (custos) | 1 lead novo com próximo passo proposto automaticamente |
| 4 | A4 (drafts de conteúdo) + página `/saude` + alertas | draft semanal a chegar para aprovação |

**Critério para começar a Fase 5:** existir pelo menos 1 cliente pago e 5 leads/semana a entrar por rotina. Antes disso, o CBOS não tem o que automatizar.
