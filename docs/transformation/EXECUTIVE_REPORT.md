# Relatório Executivo — Fase 0 (revisão 2 — corrigida com evidência)

**Data:** 20 de Dezembro de 2026 · **Âmbito:** Código Binário (monorepo `MendeOliv/binary-code`, produção, infraestrutura local, activos satélite)
**Método:** auditoria directa ao repositório, à base de dados Supabase de produção, aos endpoints públicos e ao Docker local.

> **Nota de correcção (importante):** a primeira leitura desta auditoria assumiu que os 22 leads em base eram oportunidades comerciais reais. Ao gerar a lista de triagem verificou-se que **21 dos 22 são registos de teste do próprio fundador e de smoke tests**; o 22.º é um possível contacto real por confirmar. O relatório foi reescrito. O que estava errado era a premissa — não os números.

---

## 1. A conclusão em cinco linhas

1. **A parte técnica existe e funciona.** Site em produção (Vercel), 8 páginas, API em produção (Render) com **137/137 testes** (agora 152), motor de diagnóstico com IA que já correu **148 sessões** e gerou **25 diagnósticos** com classificação, score e relatório.
2. **Nunca houve um cliente real.** Dos 22 leads em base: 16 têm o **mesmo email e telefone do fundador** (com nomes de empresa inventados: "Cuecas coo", "Anaconda", "Frutas do amanha"…), 5 são identificados como testes ("Teste", "TESTE SMOKE…", "Cliente Sintetico Audit") e 1 é um possível prospecto ("Guilherme — Hexágono Limpezas") por confirmar. As mensagens das sessões incluem texto de desenvolvimento ("Teste final através do proxy do frontend na porta 3000").
3. **A distribuição estava morta.** O Postiz (self-hosted na máquina local) estava offline (HTTP 530) e o seu watchdog falhava desde 16/12. Ao recuperá-lo hoje: **32 publicações em ERROR** (de 107) e **36 posts antigos em fila** prestes a disparar em bloco (movidos para DRAFT).
4. **O problema é procura, não produto.** O diagnóstico e o site estão bons; o que falta é **alguém a quem vender**. Sem uma oferta com preço público e sem canal de aquisição, o funil está vazio à entrada.
5. **Prioridade revista:** (a) confirmar se o Guilherme é real; (b) marcar/limpar os dados de teste; (c) **publicar as 3 ofertas com preço**; (d) 30 contactos directos por semana até aparecer o primeiro lead externo; (e) console de CRM para operar (só faz sentido depois de haver leads reais a entrar). Custo: ~0 Kz.

---

## 2. Funil real (dados de produção, 20/12/2026)

| Etapa | Total | Set | Out | Nov | Dez | Leitura |
|---|---:|---:|---:|---:|---:|---|
| Sessões de discovery | **148** | 119 | 25 | 2 | 2 | picos em 07/09 (25), 27/09 (31), 29/09 (13) — padrão de testes de carga, não de tráfego |
| Mensagens | **521** | — | — | — | — | incluem prompts repetidos e texto de debug |
| Diagnósticos gerados | **25** | 20 | 5 | 0 | 0 | HOT 11 · WARM 12 · LOW 2 |
| Leads criados | **22** | 18 | 3 | 1 | 0 | 16 fundador · 5 teste explícito · 1 possível real |
| Leads externos reais | **0 (por confirmar 1)** | | | | | `leads.email`/`phone` = dados do fundador em 16/22 |
| Vendas | **0** | | | | | nenhum `won` registado |

**Taxas:** sessão → diagnóstico 16,9% · diagnóstico → lead 88% · **lead externo → venda: não aplicável (não houve leads externos)**.

**Verificação dos leads (padrão):**

| Lead | Email | Telefone | Leitura |
|---|---|---|---|
| "Teste" (×3) | — | — | teste |
| "TESTE SMOKE EUTYCHIA" | te…@exemplo.ao | …0000 | teste |
| "Cliente Sintetico Audit" | au…@example.com | …111 | teste (notes: "Lead artificial criado para auditoria") |
| 16 leads "Fábio Bessa De Oliveira" (inclui o pedido Academy de 01/11, notes "Vamos a isso") | fa…@gmail.com | …7220 | **fundador** |
| "Guilherme — Hexágono Limpezas" | mb…@gmail.com | …1670 | **possível real** — confirmar |
| "TESTE SMOKE — Auditoria frontend" | — | — | teste |

---

## 3. Estado dos activos (resumo)

| Activo | Estado real | Evidência |
|---|---|---|
| Website (`codigobinario.it.ao`) | ✅ Produção · 8 páginas 200 · sitemap 11 URLs · CSP + HSTS · `llms.txt` | verificado por HTTP |
| API (`binary-code-api.onrender.com`) | ✅ Produção · `/health` `ok` em 4,6 s | HTTP 200 |
| Testes API | ✅ 137 → **152/152** (15 novos desta missão) | `tsx --test` |
| Binary Diagnostic | ✅ Implementado (Gemini→Groq→NVIDIA→Anthropic), RAG 25 entradas | código + `diagnostics` |
| CRM | 🟡 Backend completo (estados, transições, auditoria) · **sem interface, nunca usado** | 22/22 `new`, 0 atribuições |
| Academy | 🟡 8 cursos + 8 PDFs + formulário → lead; **0 pedidos externos** | 1 pedido = fundador |
| Postiz | 🟠 Recuperado hoje (`ok:true`); 32/107 posts em ERROR; 3 canais com tokens válidos | watchdog |
| Série audiovisual | ✅ 2 vídeos (90 s/30 s) + legendas + narração — nunca publicados | `CB_Academy_Campanha_Entrega/` (125 MB) |
| kAIrOS | 🟡 Investigação (7 ADRs), zero código, sem repo GitHub | `~/kairos-research` |
| Labs / Tools / CBOS | ❌ não existem | — |

---

## 4. Problemas que custam dinheiro

| # | Problema | Impacto | Evidência |
|---|---|---|---|
| 1 | **Zero leads externos em 3,5 meses de produto em produção** | não há receita nem validação de mercado | `leads` — 21/22 testes |
| 2 | Site não tem oferta com preço (só "capacidades") | visitante não sabe o que comprar | `pages/solutions.tsx` |
| 3 | Sem interface de CRM (`curl` + chave de admin) | operação comercial impossível | `apps/web/pages` |
| 4 | Postiz: 32 erros de publicação; 4 posts saíram hoje em atraso | distribuição falha em silêncio | `"Post".state='ERROR'` |
| 5 | 36 posts antigos duplicados em fila | rajada de conteúdo fora de época (mitigado: DRAFT) | `"Post"` |
| 6 | Sem analytics (só Meta Pixel) e sem Search Console | decisões cegas | `apps/web` |
| 7 | Sem pagamento online na Academy | receita de formação bloqueada | `pages/academy.tsx` |
| 8 | Token `gh` inválido (401) | bloqueia CI e sincronização Labs | `gh auth status` |
| 9 | Disco 93% (17 GB livres), 366 MB de vídeo fora do Git | risco de builds/Docker | `df -h` |
| 10 | Scoring pouco discriminante (leads 61–92; 0 QUALIFIED) | priorização errada quando houver leads reais | `leads.score` |
| 11 | 8 tabelas vazias (`projects`, `tasks`, …) nunca usadas | peso morto | contagens Supabase |

---

## 5. Decisões recomendadas (revistas)

| # | Decisão | Prazo | Custo | Como se mede |
|---|---|---|---|---|
| D1 | **Confirmar o contacto "Guilherme — Hexágono Limpezas"** (telefonar; 1 minuto) | hoje | 0 Kz | lead marcado real ou teste |
| D2 | **Higienizar a base**: marcar os 21 registos de teste (campo próprio, migração 010 — nunca apagar); adoptar convenção de nome/telefone para testes | 1 dia | 0 Kz | 0 leads "reais" ambíguos; relatório de triagem limpo |
| D3 | **Publicar as 3 ofertas com preço em Kz** (Business Digital Setup, Business Automation, AI Business Assistant) com CTA para o diagnóstico | 5–7 dias | 0 Kz | 3 páginas publicadas; visitante consegue comprar |
| D4 | **Primeiro canal de aquisição real**: lista de 30 empresas-alvo, contacto directo (LinkedIn/WhatsApp) com oferta de diagnóstico gratuito; medir respostas por semana | começa em 48 h | 0 Kz | ≥30 contactos/semana; ≥5 respostas; 1º lead externo |
| D5 | **Console de CRM** (Supabase Auth + allowlist) para operar quando os leads começarem a entrar | 5 dias | 0 Kz | lead movido sem `curl` |
| D6 | **Manter Postiz limpo e a funcionar**: corrigir causas de erro (DNS interno, imagem FB), backup, calendário 22/12–08/01 | 3 dias | 0 Kz | 7 dias sem erros novos |
| D7 | **Labs com 3 projectos reais** (Diagnostic, kAIrOS investigação, série Academy) — autoridade e SEO | 10 dias | 0 Kz | `/labs` publicada |
| — | **Não fazer agora**: reconstruir o site, criar microsserviços, 9 agentes CBOS, pagar infra antes de haver 1 cliente | — | — | — |

**Sequência:** D1+D2 (hoje/amanhã) → D3 (ofertas) → D4 (contactos) em paralelo com D5 (console) → D6/D7.

---

## 6. Riscos que não podem ser ignorados esta semana

1. **Segredos em `.env` locais** (Supabase service-role, 4 chaves de IA, Resend, chave de admin). Fora do Git (verificado), sem registo de rotação. Acção: rotação se houver partilha/backup.
2. **Postiz depende de um só portátil + túnel Cloudflare.** Quando o Docker não arranca (foi o caso), a distribuição pára em silêncio. Acção: alerta no watchdog; VPS (~5–15 USD/mês) quando houver receita.
3. **Publicações em atraso.** Ao recuperar o Postiz, 4 posts de LinkedIn (agendados 09, 11, 16 e 18/12) saíram hoje às 16:54–16:55. Rever no LinkedIn e apagar se não fizer sentido. Os 36 posts antigos duplicados foram movidos para DRAFT.

---

## 7. O que foi feito nesta missão (Fase 0)

- Auditoria completa (código, dados, endpoints, Docker) e **13 documentos** em `docs/transformation/`.
- **Postiz recuperado**: Docker arrancado, `docker compose restart postiz`, pollers 4×1, API 200, tokens dos 3 canais 200, `ok: true`, fila vencida 0; 36 posts duplicados → DRAFT.
- **`crm-triage` + `crm-report`** (novos, 15 testes, 152/152 no total): lista priorizada com bucket, dias em atraso, próximo passo; foi o que revelou que os leads eram testes.
- **Correcção do diagnóstico** (esta revisão): números reais sobre os leads; recomendações ajustadas.
- Nada apagado. Bloqueios registados: `gh` 401; sem SQL directo (só REST); sem acesso a dashboards de custos.

---

## 8. Próximos 14 dias

| Dia | Acção | Dono |
|---|---|---|
| D+0 | D1 (ligar ao Guilherme); D2 (marcar testes); correr `crm-report` para confirmar base limpa | Fundador / Hermes |
| D+1..2 | D3 — escrever e publicar as 3 páginas de oferta com preço | Hermes |
| D+2..5 | D4 — lista de 30 empresas-alvo e primeiros 15 contactos | Fundador |
| D+2..6 | D5 — console de CRM (branch + PR) | Hermes |
| D+3..7 | D6 — corrigir Postiz; confirmar 22/12, 06/01, 08/01 | Hermes |
| D+7 | Revisão: respostas obtidas, leads criados, propostas | Fundador |
| D+10 | D7 — página Labs | Hermes |
| D+14 | Retrospectiva: 1º lead externo? 1ª proposta? receita? | Fundador |
