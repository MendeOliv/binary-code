# Evidência — Fase 0

Registo dos comandos e resultados que sustentam a auditoria. Valores sensíveis omitidos (chaves, emails completos, telefones completos). Execução: 20/12/2026, 16:30–17:40 UTC, máquina `C:\Users\UTILIZADOR`.

---

## 1. Repositório

```
$ git -C "Binary Code" branch -vv
* master                          c6a3801 [origin/master] fix(academy): correct the 009 migration contract for Academy requests
  feat/academy-error-handling     9b2ec5a [origin/feat/academy-error-handling] ...
  fix/academy-form-error-handling c6a3801 ...

$ git log -1 --format='%ci %an'
2026-10-31 21:23:32 +0100 MendeOliv

$ git log --oneline --since="2026-08-01" | wc -l
85

$ git status --short
?? AUDIT_REPORT_ACADEMY_PGRST204.md
?? CB_Academy_Campanha_Entrega/
?? MISSION_REPORT_ACADEMY.md
?? codigo-binario-academy-30s/
?? codigo-binario-academy/

$ git ls-remote origin | head -3
c6a3801...  HEAD
... (credenciais git válidas)

$ gh auth status
X Failed to log in to github.com account MendeOliv (keyring) — token in keyring is invalid
$ gh repo list → HTTP 401: Bad credentials
```

Ficheiros por app: `apps/api 67 · apps/web 71 · apps/frontend 1 · apps/web-backup 0 · packages/shared 9 · packages/core 0 · packages/db 0`.
Pastas não versionadas: `CB_Academy_Campanha_Entrega 125M`, `codigo-binario-academy 154M`, `codigo-binario-academy-30s 82M`.
Disco: `C: 238G total, 221G used, 17G avail, 93%`.

---

## 2. Testes e typecheck

```
$ cd apps/api && npx tsx --test "tests/*.test.ts"     (antes das alterações)
ℹ tests 137
ℹ pass 137
ℹ fail 0
ℹ duration_ms 12391

$ cd apps/api && npx tsc --noEmit
typecheck_exit=0
```

Depois da nova suite (`tests/crm-triage.test.ts`, 15 testes):

```
ℹ tests 152
ℹ pass 152
ℹ fail 0
ℹ duration_ms 21163
$ npx tsc --noEmit  → exit 0
```

---

## 3. Endpoints em produção

```
GET https://binary-code-api.onrender.com/health   → 200 {"status":"ok","version":"1.0.0","name":"Código Binário API"}  (4.604 s)
GET https://binary-code-api.onrender.com/         → 200 {"name":"Código Binário API","status":"ok","health":"/health"}
GET https://codigobinario.it.ao/                  → 200  (Server: Vercel, X-Vercel-Cache: HIT, Last-Modified: 17/12/2026 11:01, CSP completo, HSTS)
GET /solutions /projects /diagnostic /academy /developers /sitemap.xml /robots.txt → todos 200
sitemap: 11 <loc> (8 páginas + 3 perfis /developers/*)
GET https://codigobinario.io                      → sem resposta (descontinuado)
GET https://postiz.codigobinario.it.ao            → 530 (16:36)   →  307→/auth 200 (16:50, após recuperação)
```

---

## 4. Supabase — contagens (REST, service-role, 20/12 ~16:40)

| Tabela | Total |
|---|---:|
| `leads` | 22 |
| `diagnostics` | 25 |
| `discovery_sessions` | 148 |
| `discovery_messages` | 521 |
| `lead_activities` | 29 |
| `company_knowledge` | 25 |
| `projects`, `tasks`, `decisions`, `requirements`, `conflicts`, `memory_items`, `request_logs`, `discovery_locks` | 0 |
| `academy_requests` | tabela inexistente (`PGRST205`) → os pedidos Academy vivem em `leads` (colunas `source`, `academy_course_id`, `request_id`) |

Leads por mês: `2026-09: 18 · 2026-10: 3 · 2026-11: 1 · 2026-12: 0`.
Diagnósticos por mês: `2026-09: 20 · 2026-10: 5`.
Diagnósticos: classificação `WARM 12 · HOT 11 · LOW 2`; complexidade `medium 18 · low 6 · high 1`; `on_site_required` false em 25/25; score 0–92 (média 71,1).
Leads: `status` all `new`; `classification` HOT 9 · WARM 8 · null 5; `priority` high 9 · medium 8 · null 5; `assigned_to` 0/22; `follow_up_at` 0/22; `estimated_value` 0/22; `next_action` 17/22; `requires_human_review` true 11; score 61–92 (média 77,2).

Sessões por dia (picos): `09-07: 25 · 09-27: 31 · 09-29: 13 · 10-06: 12`; 30 dias distintos.

---

## 5. Verificação dos leads (o achado crítico)

Amostra de mensagens de sessão (mais antigas):
```
2026-09-06T10:32 user | Tenho uma empresa e quero automatizar o atendimento aos clientes pelo WhatsApp.
2026-09-06T11:39 user | Teste final através do proxy do frontend na porta 3000.
2026-09-06T11:39 assistant | Qual foi o resultado obtido nesse teste através do proxy na porta 3000...
2026-09-06T12:33 user | Tenho uma empresa e quero automatizar o atendimento aos clientes pelo WhatsApp.   (repetido)
```

Leads (email/telefone mascarados):
```
 1 Teste                                  | —                 | —     | diagnostic 2026-09-07
 2 TESTE SMOKE EUTYCHIA (SmokeTest)        | te…@exemplo.ao    | …0000 | diagnostic 2026-09-09
 3 Teste                                  | —                 | —     | diagnostic 2026-09-12
 4 Cliente Sintetico Audit (Empresa Sintetica Lda) | au…@example.com | …111 | diagnostic 2026-09-12  notes: "Lead artificial criado para auditoria..."
 5–14, 16–19, 21–22  Fábio Bessa De Oliveira (empresas inventadas) | fa…@gmail.com | …7220 | diagnostic/academy
15 TESTE SMOKE — Auditoria frontend       | —                 | —     | diagnostic 2026-09-15
20 Guilherme (Hexágono Limpezas)           | mb…@gmail.com     | …1670 | diagnostic 2026-10-06  ← possível real
```
Contagem: 16 do fundador (mesmo email/telefone) + 5 de teste explícito + 1 possível real = 22.
O pedido Academy de 01/11 (notes "Vamos a isso") é do próprio fundador.

---

## 6. Postiz — estado antes e depois

Antes (16:36–16:46):
```
docker ps → "failed to connect to the docker API ... dockerDesktopLinuxEngine"
GET https://postiz.codigobinario.it.ao → 530
watchdog (último registo 2026-12-17T11:31): ok=False crit=container_postiz_desconhecido,pm2_ilegivel,sem_pollers_main,api_http_-1
```

Depois de arrancar o Docker Desktop (16:49) e `docker compose restart postiz` (16:52):
```
docker info → ServerVersion 29.6.1 containers=21
docker ps → postiz (healthy), postiz-postgres, postiz-redis, spotlight, temporal, temporal-postgresql,
            temporal-elasticsearch, temporal-admin-tools, temporal-ui, postiz-cloudflared-1  (todos Up)
postiz local: 307 → /auth 200
postiz_watchdog.py (17:05):
  "ok": true, "api": 200, "pollers": {"main":1,"facebook":1,"instagram":1,"linkedin":1},
  "auth": {"instagram":200,"facebook":200,"linkedin-page":200}, "queue_vencidas": 0,
  "proxima_publicacao": "2026-12-22 08:00:00"
```

Estado da base Postiz (`Post`, 107 registos):

| Estado | Antes | Depois |
|---|---:|---:|
| PUBLISHED | 25 | 26 (uma das publicações ocorreu durante as verificações) |
| ERROR | 32 | 32 |
| QUEUE | 47 | 10 |
| DRAFT | 3 | 39 |

Erros agrupados (`Post.error`):
```
{"cause":{"failure":{"message":"fetch failed"}}}                       14
{"cause":{"failure":{"message":"getaddrinfo ENOTFOUND postiz.codigobinario.it.ao"}}}  7
{"cause":{"failure":{"message":"Invalid file"}}}                     4   (FacebookProvider)
{"cause":{"failure":{"message":"Timeout downloading media..."}}}     4
{"cause":{"failure":{"message":"connect ECONNREFUSED 127.0.0.1:4007"}}} 1
Unknown Error                                                          1
"missing some permissions..."                                         1
```

Publicações em atraso (ao retomar a fila):
```
16:54:45  linkedin-page  publishDate 2026-12-16  "Nem todo o projecto digital começa num pedido de p…"
16:55:01  linkedin-page  publishDate 2026-12-09  "DO CÓDIGO AO IMPACTO..."
16:55:08  linkedin-page  publishDate 2026-12-11  "IA NÃO É O FUTURO. É UMA FERRAMENTA."
16:55:49  linkedin-page  publishDate 2026-12-18  "DO DIAGNÓSTICO À IMPLEMENTAÇÃO..."
```

Acção tomada (para impedir rajada):
```
$ docker exec postiz-postgres psql ... "select count(*) from \"Post\" where state='QUEUE' and \"publishDate\" < now() - interval '1 hour';"
36
$ update "Post" set state='DRAFT', "updatedAt"=now() where state='QUEUE' and "publishDate" < now() - interval '1 hour';
UPDATE 36
Depois: DRAFT 39 · ERROR 32 · PUBLISHED 26 · QUEUE 10
QUEUE restante: 3 (22/12) + 3 (06/01) + 3 (08/01) + 1 sonda "PROBE PIPELINE" (15/06/2027)
```

---

## 7. Triagem de leads (novo script, dados reais)

```
$ cd apps/api && npx tsx src/scripts/crm-report.ts
# Triagem de leads — 2026-12-20
Total: 22 · abertos: 22 · fechados: 0
HOT abertos: 9 (sem contacto: 9) · em atraso: 0 · sem dono: 22 · sem próximo passo: 5
Pipeline estimado: 0 Kz · lead sem contacto mais antigo: 104 d · pedidos Academy abertos: 1
Buckets — em atraso 0 · sem contacto 22 · novos 0 · sem seguimento 0 · agendados 0 · fechados 0
| # | Lead | Estado | Classificação | Score | Dias | Triagem | Próxima acção | Dono |
| 1 | Cliente Sintetico Audit (Empresa Sintetica Lda) | new | HOT | 80 | 99 | Sem contacto | Primeiro contacto: Agendar consulta técnica | — |
... (22 linhas)
[crm-report] ATENÇÃO: 9 HOT sem contacto · 0 em atraso · 22 sem dono.
```
Saída completa (com contactos, uso local): `$TMPDIR/cb_leads_triage_2026-12-20.md` — **não versionar** (contém PII).

---

## 8. Mercado — fontes

- DCSC Tecnologias — `https://dcsc.ao/precos` (websites desde 100.000 Kz, 2–4 semanas)
- Fortec Angola — `https://fortecangola.com/servicos/criacao-sites` (desde 270.000 Kz)
- ByteKwanza — `https://bytekwanza.online` (450.000–800.000 Kz)
- Rodasil — `https://rodasil-angola.com/precos` (99.400 Kz)
- Lyrical Corp — `https://lyricalcorp.com/en/services/websites` (landing pages desde 800.000 Kz)
- DataReportal Digital 2025 Angola — 28,7 M ligações móveis (74,6%), 17,2 M utilizadores de internet (44,8%, Jan/2025)
- OPAÍS 30/04/2025 — 17,2 M utilizadores de internet (44,8%)
- Expansão (2026) — mesa redonda IA Angola; barreiras: rede, computação, engenheiros, capital
- PTI (Deloitte Angola, 2026) — empresas passam de piloto a agentes de IA em produção
- KPMG Angola (Nov/2026) — empresas com retorno de IA dependem 3× menos de um fornecedor único
- AllFixAI (Dez/2026) — retainers de agências de automação $220–$5.000/mês
- AI Strike Force (2026) — workflow $400–$5.000; agente $5k–$25k
- BigIdeasDB — micro-SaaS mediana $25–$49/mês
- Câmbio BNA 18/12/2026 — 1 USD = 913 Kz (`finda.ao/cambio/usd-aoa`)
- Gateways angolanos — `bitpay.ao`, `dizanpay.com/docs`, `gpaygo.com/document` (API REST + webhooks, Multicaixa Express)
- WhatsApp Business API Angola — $0,0225/msg marketing, $0,004/msg utility (Meta, desde 01/10/2026)

---

## 9. Outros activos verificados

```
~/kairos-research: 23 ficheiros, 7 ADRs, 5 fases, zero código
CB_Academy_Campanha_Entrega: 2 MP4 (90s/30s 1080x1920), SRT, WAV, BGM, SFX, CHECKSUMS.sha256
~/postiz: docker-compose.yaml (11 serviços), ops/ (12 scripts Python + backup compose)
~/Forex-Intelligence-System: último commit 2026-12-15 (F7.7), activo — fora do âmbito CB
```
