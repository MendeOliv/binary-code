# Custos e Infraestrutura

**Data:** 20/12/2026 · **Câmbio:** 1 USD = 913 Kz
**Regra:** custos **confirmados** só com factura/dashboard lido; **estimados** com base técnica; **desconhecidos** quando não houve acesso. Nenhum valor foi inventado.

---

## 1. Mapa de infraestrutura

| Camada | Serviço | Onde | Estado |
|---|---|---|---|
| Website | Vercel (Next.js) | root `apps/web` | ✅ produção |
| API | Render (Fastify) | root `apps/api` | ✅ produção |
| Base de dados | Supabase Postgres | projecto `nzawrfxraroqsoyrofeh` | ✅ produção |
| Email | Resend | domínio `codigobinario.it.ao` | ✅ configurado |
| IA | Gemini (primário) → Groq → NVIDIA → Anthropic | chaves no `.env` | ✅ 4 activos |
| IA (reserva) | OpenAI | — | ❌ sem chave |
| Domínio principal | `codigobinario.it.ao` | registrador desconhecido | ✅ activo |
| Domínio aposentado | `codigobinario.io` | — | ⛔ retirado |
| Postiz | Docker local + Cloudflare Tunnel | `~/postiz` | 🟠 recuperado hoje |
| Automação de conteúdo | scripts Python (`~/postiz/ops`) | máquina local | ✅ |
| Servidor local | Windows 11, Docker Desktop 29.6.1 | máquina do fundador | 🟠 93% disco |
| n8n / WAHA | Docker local | não integrados | 🟡 parados |

---

## 2. Custos — tabela para preencher (10 minutos)

> Onde está **desconhecido**, é necessário abrir o dashboard. Sem isso, não se pode calcular margem real.

| Serviço | Plano actual | Valor mensal | Valor anual | Onde verificar | Estado |
|---|---|---|---:|---|---|
| Vercel | ? | ? | ? | vercel.com → Team → Usage | 🔴 desconhecido |
| Render | ? | ? | ? | dashboard.render.com → Billing | 🔴 desconhecido |
| Supabase | ? | ? | ? | supabase.com → Organization → Billing | 🔴 desconhecido |
| Resend | ? (free = 3 000 emails/mês) | ? | ? | resend.com → Settings → Usage | 🔴 desconhecido |
| Google AI (Gemini) | ? | ? | ? | aistudio.google.com → Usage | 🔴 desconhecido |
| Groq | ? | ? | ? | console.groq.com → Usage | 🔴 desconhecido |
| NVIDIA NIM | ? | ? | ? | build.nvidia.com | 🔴 desconhecido |
| Anthropic | ? | ? | ? | console.anthropic.com → Billing | 🔴 desconhecido |
| OpenAI | não usado | 0 | 0 | — | ✅ confirmado (sem chave) |
| Domínio `.it.ao` | ? | — | ? | registador | 🔴 desconhecido |
| Domínio `.io` | ? | — | ? | registador | 🔴 desconhecido |
| Cloudflare Tunnel | gratuito | 0 | 0 | — | ✅ confirmado |
| Postiz (software) | self-hosted, licença 0 | 0 | 0 | — | ✅ confirmado |
| Docker Desktop | gratuito (pessoal) | 0 | 0 | — | ✅ confirmado |
| Electricidade / máquina local | — | ~ | — | — | 🟠 não quantificado |

**Totais:** confirmado 0 Kz · estimado 0 Kz (sem base) · **desconhecido: todos os serviços pagos**.

---

## 3. Estimativas técnicas (não são facturas)

| Item | Estimativa | Base |
|---|---|---|
| Vercel Hobby | 0 USD | plano gratuito suficiente para o tráfego actual |
| Vercel Pro (se aplicável) | ~20 USD/mês | preço público |
| Render instância baixa | 0–7 USD/mês | latência 4,6 s sugere plano baixo |
| Supabase Free | 0 USD | 500 MB DB / 1 GB storage |
| Resend Free | 0 USD | 3 000 emails/mês |
| Gemini Flash | < 5 USD/mês no volume actual | 148 sessões em 3 meses |
| Postiz em VPS (Fase 6) | 5–15 USD/mês | VPS 2 vCPU / 4 GB |
| Worker CBOS | 5–25 USD/mês | Render Background Worker / VPS |
| WhatsApp API (por cliente, Oferta 3) | 0,004 USD/msg (utility) · 0,0225 USD/msg (marketing) | Meta, Angola, Out/2026 |
| Gateway de pagamento (Academy) | ~1–3% por transacção (H) | política típica de gateways angolanos — **confirmar** |

> **Conversão:** 10 USD ≈ 9.130 Kz · 25 USD ≈ 22.825 Kz · 50 USD ≈ 45.650 Kz.

---

## 4. Estrutura de custos por oferta (para margem)

### Oferta 1 — Business Digital Setup (preço H: 450.000–900.000 Kz)
| Componente | Custo (H) |
|---|---|
| Domínio (.com ≈ 15.000 Kz/ano) | ~1.250 Kz/mês |
| Vercel | 0–20 USD/mês (rateado) |
| IA (diagnóstico do cliente) | < 1 USD |
| Tempo de engenharia | 20–30 h |
| **Margem bruta** | **75–85%** |

### Oferta 2 — Business Automation (1.200.000–3.000.000 Kz + 150.000–450.000 Kz/mês)
| Componente | Custo (H) |
|---|---|
| VPS/worker | 5–15 USD/mês |
| WhatsApp API | por mensagem |
| IA | 5–20 USD/mês |
| Tempo de engenharia | 40–80 h |
| **Margem bruta** | **60–75%** |

### Oferta 3 — AI Business Assistant (2.500.000–6.000.000 Kz + 250.000–700.000 Kz/mês)
| Componente | Custo (H) |
|---|---|
| Infra (VPS + storage) | 10–30 USD/mês |
| WhatsApp API | 0,004–0,0225 USD/msg |
| IA (RAG + respostas) | 10–40 USD/mês com tecto |
| Tempo de engenharia | 80–160 h |
| **Margem bruta** | **55–70%** |

---

## 5. Guardrails de custo (a implementar)

| Guardrail | Onde | Fase |
|---|---|---|
| Tecto diário por chave de IA (ex.: 2 USD/dia) | worker/CBOS + API | 1–2 |
| Registo `ai_usage` por chamada (tokens, custo estimado) | API | 1 |
| Alerta a 80% do orçamento mensal | email interno | 2 |
| Modelo barato por omissão (Gemini Flash); modelos caros só para código/receita | `ai-provider.ts` | 1 |
| Limite de mensagens por sessão de diagnóstico (existe) | API | ✅ |
| Rate limit por IP (existe) | API | ✅ |
| Revisão mensal de facturas (dia 1) | fundador | recorrente |
| Sem novos serviços pagos sem decisão escrita | regra | — |

---

## 6. Infraestrutura local (riscos e manutenção)

| Item | Estado | Risco | Acção |
|---|---|---|---|
| Docker Desktop | ✅ a correr (arrancado hoje) | não arranca sozinho no boot → Postiz cai | Configurar auto-start; considerar serviço |
| Disco C: | **93% usado (17 GB livres)** | builds/Docker falham | Mover 366 MB de vídeo para Storage + limpeza |
| Memória | 73% usada com a stack Postiz | lentidão | vigiar; VPS na Fase 6 |
| Containers parados `kanda-*`, `waha` | 3–4 meses parados | ocupam espaço/imagens | decidir remover (≥ 8 GB de imagens) |
| Imagens Docker | Postiz 5,66 GB + frontend/backend 3,4 GB + n8n 2,5 GB + waha 4 GB | disco | `docker image prune` após decisão |
| Backups | só `docker-compose.yaml.bak` | perda da base Postiz | `pg_dump` diário (T-011) |

---

## 7. Plano de custo mínimo para operar 30 dias

| Item | Custo |
|---|---:|
| Infra actual (Vercel + Render + Supabase + Resend + IA) | desconhecido — provável 0 a 25 USD |
| Postiz (local) | 0 |
| Domínios | desconhecido |
| **Total adicional para executar Fase 1** | **0 Kz** (só tempo) |
| **Total adicional para Fase 5 (CBOS)** | ~5–25 USD/mês |

**Conclusão:** a empresa pode operar e facturar os primeiros 600.000+ Kz **sem aumentar custos** — o investimento necessário é tempo de execução comercial, não infraestrutura.
