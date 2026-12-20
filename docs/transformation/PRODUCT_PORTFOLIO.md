# Portefólio de Produtos

**Data:** 20/12/2026 · Fonte: código em `apps/`, dados Supabase de produção, Docker local, `~/kairos-research`, `CB_Academy_Campanha_Entrega`.
**Legenda:** ✅ implementado · 🟡 parcial · ❌ inexistente · ⛔ descontinuar

---

## 1. Visão de conjunto

| # | Produto | Estado | % pronto | Receita hoje | Potencial comercial | Decisão |
|---|---|---|---:|---|---|---|
| 1 | Website `codigobinario.it.ao` | ✅ | 85% | indirecta | alto | **manter + acrescentar páginas de oferta** |
| 2 | API `binary-code-api` | ✅ | 90% | — | plataforma | **manter** |
| 3 | Binary Diagnostic | ✅ | 90% | via leads | **muito alto** | **manter + afinar scoring** |
| 4 | CRM | 🟡 | 60% | 0 | **muito alto** | **corrigir (console)** |
| 5 | Academy | 🟡 | 45% | 0 (1 lead) | médio-alto | **manter + checkout** |
| 6 | Postiz | 🟠 | 60% | — | alto | **manter + corrigir erros** |
| 7 | Série audiovisual Academy | ✅ produzida | 100% | 0 | médio | **distribuir** |
| 8 | kAIrOS | 🟡 investigação | 20% | 0 | marca / longo prazo | **Labs (RESEARCH)** |
| 9 | Labs | ❌ | 0% | 0 | médio | **construir (Fase 3)** |
| 10 | Tools | ❌ | 0% | 0 | médio | **construir 1 (Fase 3)** |
| 11 | CBOS | ❌ | 0% | 0 | eficiência | **especificado, Fase 5** |
| 12 | Forex-Intelligence-System | (adjacente) | — | 0 | não é CB | **fora do âmbito CB** |

---

## 2. Fichas por produto

### 1) Website — `apps/web` (Next.js 14)
- **Estado:** ✅ produção em `codigobinario.it.ao` (Vercel). 8 páginas + 3 perfis.
- **Implementado:** home (problemas, pilares, processo 6 etapas, CTA), `/solutions` (6 capacidades), `/projects` (3 cases descritos como sistemas, sem métricas inventadas), `/diagnostic` (chat IA, 247 linhas), `/academy` (8 cursos, filtros por categoria, formulário), `/developers` (3 engenheiros com perfis completos), `/privacidade`, `/termos`, `sitemap.xml`, `robots.txt`, `llms.txt`, `manifest.json`.
- **Incompleto:** sem preços; sem páginas de oferta; sem Labs; sem Analytics (só Meta Pixel); sem blog/artigos; sem área de cliente; sem estado de erro 404 personalizado verificado.
- **Problemas:** nenhum erro funcional detectado (8/8 → 200). Design é forte ("Terminal Noir") — **não reconstruir**.
- **Utilidade comercial:** alta — é o funil de entrada e a prova técnica.
- **Custo manutenção:** baixo (estático).
- **Reutilização:** componentes reutilizáveis (SeoHead, SectionHeader, particles).
- **Próximos passos:** 3 páginas de oferta com preço; `/labs`; analytics; `schema.org` Service com preço.

### 2) API — `apps/api` (Fastify 5)
- **Estado:** ✅ produção Render; `/health` 200 (4,6 s); 137/137 testes.
- **Implementado:** health com ping Supabase; CORS allow-list; security headers; rate-limit; 12 módulos de rotas; auth por `ADMIN_API_KEY`; validação Zod; redacção de PII em logs; notificações Resend; `RetentionService`.
- **Incompleto:** sem CI; sem observabilidade externa (logs Render apenas); sem métricas; 8 tabelas de projecto nunca usadas.
- **Problemas:** cold start 4,6 s (instância baixa) — aceitável mas a monitorizar; env duplicado raiz vs `apps/api`.
- **Utilidade comercial:** plataforma de todos os produtos.
- **Custo:** desconhecido (Render).
- **Reutilização:** alta (base para CBOS/CBTools).
- **Próximos passos:** CI (GitHub Actions), `/metrics` simples, rota de triagem (feita nesta missão), versionamento de API.

### 3) Binary Diagnostic — motor de diagnóstico (IA + RAG)
- **Estado:** ✅ produção. 148 sessões (123 activas, 25 `diagnosis_ready`), 521 mensagens, 25 diagnósticos.
- **Implementado:** entrevista guiada por IA (Gemini primário, fallback Groq→NVIDIA→Anthropic), extracção estruturada (Zod), `diagnostic-engine` determinístico (score 0–100, classificação HOT/WARM/QUALIFIED/LOW, prioridade, `requires_human_review`, `on_site_required`), RAG de 25 entradas da empresa (`company_knowledge`), relatório formatado para o cliente, preço de visita só quando aplicável, criação de lead com idempotência por sessão.
- **Números:** 25 diagnósticos → HOT 11 · WARM 12 · LOW 2; complexidade média 18 · baixa 6 · alta 1; score 0–92 (média 71,1); **0** com visita presencial.
- **Incompleto:** sem histórico por cliente; sem envio automático do PDF; sem presença de "concorrente"; mensagens limitadas a 12 h.
- **Problemas:** **scoring pouco discriminante** — nos leads, mínimo 61 (22/22 ≥ 61); nos diagnósticos só existe 1 LOW e nenhum QUALIFIED → a classificação não separa o trigo do joio. Rever pesos.
- **Utilidade comercial:** **altíssima** — é a oferta de entrada gratuita e o diferenciador.
- **Custo manutenção:** baixo (IA ~ frações de dólar por sessão — não medido).
- **Reutilização:** o pipeline (sessão → diagnóstico → lead → notificação) serve Academy, Labs e futuros produtos.
- **Próximos passos:** (a) calibrar scoring com os 25 casos; (b) exportar relatório em PDF partilhável; (c) medir custo por diagnóstico.

### 4) CRM — `leads` + `lead_activities` + `routes/leads.ts` + `lead-service.ts`
- **Estado:** 🟡 motor pronto, operação zero.
- **Implementado:** estados `new → contacted → consultation → proposal → won|lost` com validação de transições; prioridade; campos `assigned_to`, `next_action`, `follow_up_at`, `estimated_value`, `on_site_required`; `lead_activities` (auditoria); `deriveNextAction`; rotas admin (listar, ver, editar, actividades); idempotência por sessão.
- **Dados:** 22 leads · **22 `new`** · 0 atribuídos · 0 follow-up · 0 valor · 29 actividades (só sistema) · 1 lead Academy. **21/22 são registos de teste** (16 do fundador, 5 explícitos); 1 possível real.
- **Incompleto:** ❌ interface; ❌ lista de trabalho diária; ❌ lembretes; ❌ relatórios; ❌ exportação.
- **Problemas:** ninguém o usa — não por falha técnica, por não haver sítio onde clicar.
- **Utilidade comercial:** altíssima (o dinheiro está aqui).
- **Próximos passos:** console (Fase 1) + script de triagem (feito nesta missão).

### 5) Academy — `pages/academy.tsx`, `lib/academy.ts`, `public/academy-pdfs/`, `routes/academy-requests.ts`
- **Estado:** 🟡 conteúdo pronto, transacção ausente. 1 pedido em 7 semanas (lead criado 01/11/2026, sem classificação nem score porque não vem de diagnóstico).
- **Implementado:** 8 cursos em 3 categorias com módulos, duração ("1, 3 ou 5 dias"), modalidade ("híbrida e individual"), preço ("a partir de 10.000 Kz"), PDF por curso (v2), formulário público → `leads` (source `academy`) + notificação + email de confirmação, idempotência por `request_id`.
- **Incompleto:** pagamento; turmas/datas; área de aluno; vídeos; certificados; página de curso individual.
- **Problemas:** pedido Academy não tem `score`/`classification` → aparece "sem classificação" no CRM (5 dos 22 leads).
- **Utilidade comercial:** média-alta (10.000 Kz × N alunos; in-company 3–5 dias).
- **Custo manutenção:** baixo.
- **Próximos passos:** checkout (gateway angolano), turma piloto, página por curso.

### 6) Postiz (self-hosted, `~/postiz`)
- **Estado:** 🟠 recuperado hoje 16:57; `ok: true`. 107 posts: 26 publicados, 32 erro, 10 em fila, 39 rascunho. 3 canais ligados (Instagram, Facebook, LinkedIn Page) com tokens válidos (200).
- **Implementado:** docker-compose com 11 serviços (Postiz, Postgres 17, Redis, Spotlight, Temporal + ES + UI), túnel Cloudflare, API pública, agendamento, watchdog próprio, scripts de calendário (21 posts).
- **Problemas:** 32 erros (DNS interno, `fetch failed`, `Invalid file` FB, timeout de media); sem backup da BD; imagem `:latest`; depende do portátil; 4 posts publicados em atraso hoje; 1 sonda de teste agendada para 15/06/2027.
- **Utilidade comercial:** alta — é a máquina de distribuição.
- **Próximos passos:** corrigir DNS interno e imagem; backup `pg_dump`; alerta em falha; decidir VPS.

### 7) Série audiovisual Academy
- **Estado:** ✅ produzida (Nov/2026), ❌ nunca distribuída.
- **Conteúdo:** `CB_Academy_Principal_90s_1080x1920.mp4`, `CB_Academy_Curta_30s_1080x1920.mp4`, legendas SRT/TXT, narração WAV por linha (TTS), BGM, SFX, projecto-fonte HyperFrames, `CHECKSUMS.sha256` (verificável), `LEIA-ME.md`.
- **Incompleto:** publicação (orgânico + pago); versão quadrada/horizontal.
- **Utilidade:** média — alimenta Instagram/Reels/TikTok e anúncios.
- **Próximos passos:** publicar 30 s; usar 90 s como criativo de campanha.

### 8) kAIrOS — `~/kairos-research`
- **Estado:** 🟡 investigação (Out/2026). **Sem código, sem repositório GitHub, sem produto.**
- **Conteúdo:** 7 ADRs (camada multiplataforma, MCP nativo, Tauri, Ollama, memória partilhada, segurança planear/autorizar/executar, licenças), 5 fases (SO, IA, UX, repos, arquitectura), `fontes.md` (14 KB), `00-criterios.md`.
- **Riscos:** ser apresentado como "sistema operativo" sem código = perda de credibilidade.
- **Utilidade:** marca/posicionamento; recrutamento; conteúdo.
- **Próximos passos:** ficha honesta em `/labs` com estado `RESEARCH` e link para os ADRs; **não** prometer prazos.

### 9) Labs
- **Estado:** ❌.
- **Definição:** ver `BUSINESS_MODEL.md §3`.
- **Próximos passos:** página `/labs` com 3 projectos reais + estados; sincronização GitHub quando o token for renovado.

### 10) Tools
- **Estado:** ❌.
- **Prioridade:** Calculadora de Lote/Risco Forex → Diagnóstico de Website → resto.
- **Próximos passos:** construir a primeira na Fase 3 (1–2 dias).

### 11) CBOS
- **Estado:** ❌ (especificado em `CBOS_ARCHITECTURE.md`).
- **Nota:** tabelas `projects`, `tasks`, `decisions`, `requirements`, `conflicts`, `memory_items`, `request_logs`, `discovery_locks` já existem vazias — podem ser a base de dados do CBOS sem novo schema.

### 12) Forex-Intelligence-System (adjacente, não é Código Binário)
- **Estado:** activo (último commit 15/12/2026, F7.7); repo local separado com `src/`, `tests/`, `mt5/`, scripts `.bat`.
- **Relação com o CB:** competência técnica do fundador; alimenta a ferramenta Forex e o curso de Bot Trading. **Não** deve ser gerido como projecto CB sem decisão explícita.

---

## 3. Priorização (impacto × esforço)

```
IMPACTO
  alto │  [Console CRM]    [1º lead real*]         [Checkout Academy]
       │  [Corrigir Postiz] [Páginas de oferta]     [Assistente IA PME]
       │  [Calculadora Forex] [Labs]  [Diagnóstico Website]
  baixo│  [Blog] [kAIrOS código] [CBOS completo] [Marketplace]
       └──────────────────────────────────────────────────────────
         baixo esforço                          alto esforço

* já iniciado nesta missão (script crm-triage)
```
