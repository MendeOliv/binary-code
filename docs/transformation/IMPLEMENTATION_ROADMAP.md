# Roadmap de Implementação

**Data:** 20/12/2026 · **Regra:** cada fase só começa quando a anterior tem critério de conclusão verificado. A ordem pode mudar se houver oportunidade económica — a razão fica registada aqui.

**Ajuste à ordem pedida no briefing:** mantém-se 0→6. A antecipação é **publicar a oferta com preço e iniciar captação directa no dia 0** (T-005 e T-002), antes de qualquer construção nova. Justificação: a base tem 22 registos mas **21 são testes** — não há pipeline herdado; o primeiro lead externo exige oferta visível e contactos directos.

---

## Fase 0 — Auditoria ✅ (concluída 20/12/2026)

| Entregável | Estado | Evidência |
|---|---|---|
| `docs/transformation/*` (13 documentos) | ✅ | esta branch |
| Auditoria de código, dados, infra, marketing | ✅ | `TRANSFORMATION_AUDIT.md` |
| Postiz recuperado | ✅ | watchdog `ok: true`, 4 pollers activos |
| Script de triagem de leads | ✅ | `apps/api/src/scripts/crm-report.ts` + 12 testes |
| Bloqueios registados | ✅ | `RISKS_AND_DEPENDENCIES.md` |

**Critério de conclusão da Fase 0:** auditoria escrita, sem invenções, com bloqueios explícitos. **Cumprido.**

---

## Fase 1 — Fundamentos comerciais (1–2 semanas)

| ID | Tarefa | Dono | Dep. | Critério de conclusão |
|---|---|---|---|---|
| T-001 | Confirmar "Guilherme — Hexágono Limpezas" (único possível lead real) e marcar os 21 registos de teste | Fundador | — | lead classificado real/teste; 21 registos de teste identificados sem apagar |
| T-002 | Lista de 30 empresas-alvo + 15 contactos directos (LinkedIn/WhatsApp) com oferta de diagnóstico gratuito | Fundador | T-005 | 15 contactos feitos; ≥2 respostas; 1º lead externo criado |
| T-003 | `apps/console`: login Supabase (allowlist) + lista + ficha de lead + mudar estado | Hermes | — | fundador move um lead sem `curl` |
| T-004 | Migração 010: `staff_users`, `payments`, `subscriptions` | Hermes | T-003 | migração aplicada e verificada |
| T-005 | 3 páginas de oferta com preço (`/servicos/*`) + link no menu | Hermes | — | páginas publicadas; CTA para `/diagnostic` |
| T-006 | Calibrar scoring (banda QUALIFIED/LOW realista) | Hermes | — | distribuição dos 25 diagnósticos deixa de ser 100% ≥60 |
| T-007 | Analytics + Search Console | Hermes | — | dados a chegar ao painel |
| T-008 | CI GitHub Actions (install → typecheck → test → build) | Hermes | token gh | PR bloqueado se testes falharem |

**Conclusão da Fase 1:** 1º lead externo criado e trabalhado em <24 h; console em uso diário; 3 ofertas públicas; 1 proposta enviada.

---

## Fase 2 — Distribuição (1–2 semanas)

| ID | Tarefa | Dono | Dep. | Critério |
|---|---|---|---|---|
| T-010 | Corrigir Postiz: DNS interno dos media + `Invalid file` FB | Hermes | Docker | 0 novos `ERROR` em 7 dias |
| T-011 | Backup `pg_dump` da base Postiz (diário, retenção 7) | Hermes | — | ficheiro de backup verificável |
| T-012 | Revisão do calendário: confirmar 22/12, 06/01, 08/01; apagar sonda 2027 e duplicados em DRAFT | Fundador | — | 9 posts em fila, 0 duplicados |
| T-013 | Publicar 30 s + 90 s (orgânico) e preparar campanha paga (só com oferta pública) | Fundador | T-005 | vídeos publicados |
| T-014 | Alerta no watchdog (email/Telegram em falha) | Hermes | — | alerta recebido em teste |
| T-015 | Decidir Postiz: portátil vs VPS (5–10 USD/mês) | Fundador | receita | decisão registada |

**Conclusão:** 4 semanas de calendário cumprido sem erros novos; modo de falha conhecido deixa de ser silencioso.

---

## Fase 3 — Labs e Tools (2–3 semanas)

| ID | Tarefa | Dono | Dep. | Critério |
|---|---|---|---|---|
| T-020 | Página `/labs` + 3 fichas reais (Diagnostic RELEASED, kAIrOS RESEARCH, série RELEASED) | Hermes | — | página publicada com links funcionais |
| T-021 | Sincronização GitHub (releases/README) | Hermes | token gh | ficha actualiza sem mão humana |
| T-022 | Calculadora de Lote/Risco Forex | Hermes | — | ferramenta publicada + evento de uso |
| T-023 | Diagnóstico de Website (versão 1: 5 verificações) | Hermes | — | publicado com relatório |
| T-024 | Bucket Supabase Storage + upload dos vídeos (libertar 366 MB locais) | Hermes | — | vídeos servidos por URL |

**Conclusão:** `/labs` indexada; 1 ferramenta com tráfego; 0 MB de vídeo só no portátil.

---

## Fase 4 — Academy (2–4 semanas)

| ID | Tarefa | Dono | Dep. | Critério |
|---|---|---|---|---|
| T-030 | Escolher gateway (BitPay / Dizanpay / G-Pay Go) e testar sandbox | Hermes | T-005 | pagamento de teste confirmado |
| T-031 | Checkout por curso + estado de pagamento no lead | Hermes | T-030 | 1 inscrição paga de ponta a ponta |
| T-032 | Turma piloto (1 curso, 10 alunos) | Fundador | T-031 | 10 inscrições |
| T-033 | Decisão plataforma de aprendizagem | Fundador | T-032 | ≥30 alunos/3 meses → construir; senão manter manual |

**Conclusão:** receita de formação registada; decisão de plataforma tomada com dados.

---

## Fase 5 — CBOS (4 semanas, só depois de existir receita)

| ID | Tarefa | Dono | Dep. | Critério |
|---|---|---|---|---|
| T-040 | Migrações `agent_tasks`, `agent_runs`, `ai_usage` + worker + fila | Hermes | T-003 | tarefa criada por API executada e registada |
| T-041 | Rotina A1 (relatório diário de pipeline) | Hermes | T-040 | 7 dias seguidos sem falha |
| T-042 | Rotina A2 (monitor de infra) | Hermes | T-040 | alerta real recebido |
| T-043 | Rotina A3 (triagem de leads — proposta de próximo passo) | Hermes | T-041 | 1 lead com próximo passo gerado |
| T-044 | Página `/saude` + alertas | Hermes | T-042 | dashboard acessível |
| T-045 | Rotina A4 (drafts de conteúdo semanal) | Hermes | T-040 | 1 draft aprovado e publicado |

**Conclusão:** operação diária corre sem o fundador abrir o computador; relatórios chegam sozinhos.

---

## Fase 6 — Optimização (contínua)

| ID | Tarefa | Critério |
|---|---|---|
| T-050 | Mover Postiz e worker para VPS; desligar máquina local à noite | uptime ≥ 99% num mês |
| T-051 | Tecto de custos por chave + alerta | 0 surpresas na factura |
| T-052 | Limpeza: remover `apps/frontend`, `apps/web-backup`, `packages/*` vazios; decidir tabelas vazias | repositório sem resíduos |
| T-053 | SEO contínuo: artigos, casos de estudo verificáveis | 5 páginas indexadas com impressões |
| T-054 | Revisão trimestral do modelo de negócio | documento actualizado |

---

## 30 / 60 / 90 dias

| Janela | Foco | Entregável único que define o sucesso |
|---|---|---|
| **30 dias** | Fase 1 + início Fase 2 | **1 cliente pago** e console de CRM em uso diário |
| **60 dias** | Fase 2 + Fase 3 | **MRR ≥ 90.000 Kz**; Labs e 1 ferramenta online |
| **90 dias** | Fase 4 (+ início 5) | **≥ 3 vendas acumuladas e ≥ 25 alunos Academy**; rotina diária automática a correr |

---

## Dependências críticas (bloqueiam fases)

| Dependência | Bloqueia | Como desbloquear |
|---|---|---|
| Token `gh` válido | T-008 (CI), T-021 (Labs sync) | `gh auth login` ou novo PAT |
| Docker a correr no portátil | Postiz | já resolvido nesta sessão; automatizar no arranque |
| Gateway de pagamento angolano | Fase 4 | escolher 1 de 3 candidatos; conta de merchant |
| Acesso aos dashboards de custos | `COST_AND_INFRASTRUCTURE.md` | 10 min do fundador |
| Fundador disponível para chamadas | T-001, T-002 (receita) | **é a única tarefa que não se delega** |
