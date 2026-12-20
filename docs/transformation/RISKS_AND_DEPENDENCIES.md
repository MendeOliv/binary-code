# Riscos e Dependências

**Data:** 20/12/2026 · Probabilidade (P) e Impacto (I): Alto/Médio/Baixo

---

## 1. Matriz de riscos

| # | Risco | P | I | Sinal de alerta | Mitigação | Dono | Estado |
|---|---|---|---|---|---|---|---|
| R1 | **Pipeline comercial nunca arranca** (leads ficam em `new`) | Alta | Crítico | 0 actividades novas em 7 dias | T-001 (chamadas hoje) + T-003 (console) | Fundador/Hermes | 🔴 aberto |
| R2 | **Postiz cai em silêncio** (como em 16/12) | Alta | Alto | watchdog `ok:false` | T-014 alerta; auto-start Docker; VPS na Fase 6 | Hermes | 🟠 mitigado hoje |
| R3 | **Rajada de conteúdo antigo** | Média | Médio | `queue_vencidas > 0` | 36 posts movidos a DRAFT nesta sessão; rever calendário (T-012) | Hermes | 🟢 mitigado |
| R4 | **Erros de publicação repetidos** (32/107) | Alta | Médio | novos `ERROR` | T-010 corrigir DNS interno + formato de imagem | Hermes | 🔴 aberto |
| R5 | **Perda da base Postiz** (sem backup) | Média | Alto | — | T-011 `pg_dump` diário | Hermes | 🔴 aberto |
| R6 | **Custos de IA sem tecto** | Média | Médio | factura inesperada | orçamento por chave + `ai_usage` | Hermes | 🟡 por fazer |
| R7 | **Segredos expostos** (ficheiros `.env` locais) | Baixa | Alto | partilha de máquina/backup | `.env` fora do Git ✅; política de rotação; cofre | Fundador | 🟡 parcial |
| R8 | **Disco cheio quebra builds/Docker** | Média | Médio | 17 GB livres | mover vídeos para Storage (T-024) | Hermes | 🟠 aberto |
| R9 | **Dependência de um único portátil** | Alta | Alto | máquina desligada = Postiz off | VPS na Fase 6 (T-050) | Fundador | 🟠 aberto |
| R10 | **Token GitHub inválido** bloqueia CI e Labs sync | Certa | Médio | 401 | `gh auth login` (B1) | Fundador | 🔴 aberto |
| R11 | **Publicações em atraso geraram ruído** (4 posts LinkedIn hoje) | Baixa | Baixo | comentários/reações | rever no LinkedIn; apagar se necessário | Fundador | 🟡 a rever |
| R12 | **Scoring não discrimina** → priorização errada | Média | Médio | todo o pipeline é "HOT/WARM" | T-006 calibrar com 25 casos | Hermes | 🟠 aberto |
| R13 | **kAIrOS prometido como "SO" sem código** → credibilidade | Média | Médio | comunicação pública | publicar como `RESEARCH` no Labs, sem promessas | Fundador | 🟡 |
| R14 | **Sem dados de analytics/SEO** → decisões cegas | Alta | Baixo | — | T-007 | Hermes | 🔴 aberto |
| R15 | **Imagem Postiz `:latest`** → actualização inesperada | Baixa | Médio | após pull | fixar tag/versão | Hermes | 🟡 |
| R16 | **Sem CI** → regressões chegam a produção | Média | Médio | — | T-008 (depende de B1) | Hermes | 🟠 bloqueado |
| R17 | **Conta única admin (chave partilhada)** | Média | Médio | — | T-003 auth por utilizador + allowlist | Hermes | 🟡 |
| R18 | **Academy sem pagamento** → receita de formação zero | Alta | Médio | — | Fase 4 (T-030..T-032) | Fundador | 🟠 |

---

## 2. Dependências externas e bloqueios de credenciais

| ID | Bloqueio | O que impede | Como desbloquear | Esforço |
|---|---|---|---|---|
| B1 | `gh` CLI: **token inválido** (`HTTP 401 Bad credentials`) | CI (T-008), sincronização Labs (T-021), gestão de issues | `gh auth login` ou novo PAT com scope `repo` | 2 min |
| B2 | **Sem acesso SQL directo ao Supabase** (apenas REST) | aplicar migrações 010+ (T-004, T-040) | connection string Postgres (Settings → Database) **ou** colar SQL no SQL Editor | 5 min |
| B3 | **Sem acesso aos dashboards de custos** | preencher custos confirmados | abrir Vercel/Render/Supabase/Resend/Google AI e copiar valores | 10 min |
| B4 | **Gateway de pagamento angolano não contratado** | checkout Academy | escolher entre BitPay (`bitpay.ao`), Dizanpay (`dizanpay.com`), G-Pay Go (`gpaygo.com`) — todos com API REST + webhooks (verificado na pesquisa) | 1–3 dias |
| B5 | **Docker Desktop não arranca com o Windows** (não verificado se tem auto-start) | Postiz offline após reboot | configurar arranque automático | 10 min |
| B6 | **Registador de domínios** | confirmar custos/renovação `.it.ao`/`.io` | login no registador | 5 min |
| B7 | **Search Console / Google** | verificar indexação | conta Google + propriedade DNS | 15 min |

**Regra:** cada bloqueio tem dono e tempo estimado; nenhum impede as tarefas independentes (Fase 1 pode começar sem B1–B7).

---

## 3. Dependências internas (ordem obrigatória)

```
T-000c (feito) ──▶ T-001 (chamadas) ──▶ receita
        │
        └──▶ T-003 (console) ──▶ T-004 (migração 010) ──▶ T-040 (CBOS)

T-005 (ofertas) ──▶ T-013 (campanha) 
        └──▶ T-030 (gateway) ──▶ T-031 (checkout) ──▶ T-032 (turma)

B1 (token gh) ──▶ T-008 (CI) e T-021 (Labs sync)
B2 (SQL)       ──▶ T-004 (migração 010)
B3 (custos)    ──▶ COST_AND_INFRASTRUCTURE §2
```

---

## 4. Checklist de rotação de segredos (a fazer quando houver partilha/backup)

- [ ] Supabase `service_role` (Settings → API → reset) — actualiza `.env`, Render e Vercel
- [ ] `ADMIN_API_KEY` / `HERMES_API_KEY`
- [ ] `GEMINI_API_KEY`, `GROQ_API_KEY`, `NVIDIA_API_KEY`, `ANTHROPIC_API_KEY`
- [ ] `RESEND_API_KEY`
- [ ] Token GitHub (`gh auth login`)
- [ ] Senhas do Postiz (UI) e Postgres do Postiz
- [ ] Tokens de integração do Postiz (Instagram, Facebook, LinkedIn) — expiram; verificar via watchdog (`auth` 200)

**Onde estão os segredos (não versionados, verificado):** `~/Binary Code/.env`, `~/Binary Code/apps/api/.env`, `~/Binary Code/.env.backup`, e variáveis de ambiente em Vercel/Render.

---

## 5. O que aconteceu hoje (risco concretizado, registo honesto)

1. Ao recuperar o Postiz (Docker + `restart`), o poller processou a fila vencida:
   - **4 posts de LinkedIn** (agendados para 09, 11, 16 e 18/12) foram publicados hoje às 16:54–16:55.
   - 4 posts adicionais falharam nesse processamento (`ERROR`).
2. Imediatamente a seguir, **36 posts antigos em fila** (duplicados do plano de Set–Out) foram movidos para `DRAFT` para impedir uma rajada.
3. Resultado: 0 posts vencidos, próximo agendamento 22/12 08:00.
4. **Recomendação:** o fundador revê os 4 posts no LinkedIn e apaga os que não façam sentido (são conteúdo normal de campanha).
