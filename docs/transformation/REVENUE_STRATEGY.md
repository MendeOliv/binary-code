# Estratégia de Receita

**Data:** 20/12/2026 · **Preços em Kwanza (Kz)** · **Câmbio:** 1 USD = 913 Kz (BNA, 18/12/2026)
**Situação de partida:** 22 registos de lead em base — **21 são testes do fundador/smoke** e 1 é um possível contacto real por confirmar. 0 vendas, 0 Kz de receita, **0 leads externos reais**.

---

## 1. O funil comercial (com SLA)

```
VISITANTE → LEAD → QUALIFICAÇÃO → DIAGNÓSTICO → PROPOSTA → VENDA → IMPLEMENTAÇÃO → ACOMPANHAMENTO
```

| Etapa | Onde vive | Critério de saída | SLA | Dono |
|---|---|---|---|---|
| Visitante | site / conteúdo / ferramenta | abre diagnóstico ou submete formulário | — | Marketing |
| **Lead** | `leads` (`new`) | classificado (HOT/WARM/QUALIFIED/LOW) | imediato (automático) | Sistema |
| **Qualificação** | `contacted` | conversa realizada; dor confirmada; orçamento | **24 h** após criação | Fundador |
| **Diagnóstico** | `consultation` | sessão técnica feita; âmbito definido | 48 h | Fundador |
| **Proposta** | `proposal` | proposta enviada (PDF + valor + prazo) | 48 h após diagnóstico | Fundador |
| **Venda** | `won` | contrato/adiantamento recebido | 7 dias | Fundador |
| **Implementação** | tarefas do projecto | entrega aceite pelo cliente | conforme oferta | Engenharia |
| **Acompanhamento** | pós-entrega | mensalidade activa / caso de estudo | contínuo | Fundador |

**Regras não negociáveis:**
1. Todo o lead tem `assigned_to` no próprio dia.
2. Todo o lead tem `follow_up_at` e `next_action` (o CRM já os guarda).
3. **Nenhum lead em `new` por mais de 24 h.**
4. Estado só avança com actividade registada (`lead_activities`).
5. Todo o `won` tem `estimated_value` preenchido.

---

## 2. O que os 22 leads valem: **nada — são registos de teste**

Verificação feita a 20/12/2026 nos campos `email`, `phone` e `notes`:

| Origem | Qtde | Evidência |
|---|---:|---|
| Testes do fundador | 16 | mesmo email (`fa…@gmail.com`) e telefone (`…7220`); empresas inventadas ("Cuecas coo", "Anaconda"…) |
| Testes explícitos | 5 | "Teste" ×3, "TESTE SMOKE…" ×2, "Cliente Sintetico Audit" |
| Possível prospecto | 1 | "Guilherme — Hexágono Limpezas" (`mb…@gmail.com`) — confirmar |
| **Total** | **22** | **0 leads externos confirmados** |

**Consequência:** não há pipeline herdado. A prioridade deixa de ser "reactivar" e passa a ser **gerar o primeiro lead real** — 30 contactos directos por semana a empresas-alvo (lista a construir) com oferta de diagnóstico gratuito. Meta: 1º lead externo em 14 dias; 1ª proposta em 30 dias.

**Cenário (H):** 30 contactos/semana × 4 semanas = 120 contactos → ~10% de resposta = 12 conversas → 4 diagnósticos → 1–2 propostas → **1 venda a 450.000–900.000 Kz** no primeiro mês.

---

## 3. Tabela de ofertas (resumo executável)

| Oferta | Preço (Kz) | Setup | Mensalidade (Kz) | Prazo | Margem est. | Onde publicar |
|---|---:|---|---:|---|---:|---|
| **Business Digital Setup** | 450.000 – 900.000 | website 5–7 páginas + domínio + email + GBProfile + CRM | 45.000 – 90.000 | 2–4 sem | 75–85% | `/servicos/setup-digital` |
| **Business Automation** | 1.200.000 – 3.000.000 | 1–3 fluxos em produção + formação | 150.000 – 450.000 | 2–5 sem | 60–75% | `/servicos/automacao` |
| **AI Business Assistant** | 2.500.000 – 6.000.000 | RAG + WhatsApp/site + handoff | 250.000 – 700.000 | 4–8 sem | 55–70% | `/servicos/assistente-ia` |
| **Diagnóstico Técnico Presencial** | 25.000 (creditável na proposta) | visita + relatório | — | 1 dia | — | já existe |
| **Academy** (curso) | 10.000+ | 1/3/5 dias híbrido | — | — | alto | `/academy` |
| **Academy in-company** | a orçamentar (H: 450.000–1.200.000 por turma) | 3–5 dias na empresa | — | — | alto | vendas directas |

**Regra de preço:** preço *fechado* por oferta (não hora), sinal de 50% para começar, 30 dias de garantia de correcção. Descontos só em troca de algo (case study, pagamento a 100%, 3 clientes).

---

## 4. Processo comercial diário (30 minutos)

1. Abrir a lista de triagem (`crm-pipeline-report`), ver `overdue` + `untouched`.
2. Para cada HOT sem contacto: **ligar**. Se não atender → WhatsApp no mesmo dia; email no dia seguinte.
3. Registar actividade (`POST /api/leads/:id/activities`) e actualizar estado/próximo passo (`PATCH /api/leads/:id`).
4. Quem responde "não agora": marcar `lost` com motivo, ou `follow_up_at` +30 dias.
5. Fim do dia: 0 leads em `new` com mais de 24 h.

---

## 5. Guião de primeiro contacto (WhatsApp — lead externo)

> **Msg 1 (contacto)**
> Olá {nome}, aqui é o Mendes Bessa da Código Binário.
> Em {mês} fez connosco um diagnóstico sobre {problema_do_diagnóstico}. O diagnóstico ficou concluído e recomenda {solução_recomendada}.
> Estou a retomar os diagnósticos de Setembro para ver o que mudou desde então. Faz sentido falarmos 15 minutos esta semana?
> (Sugestão: terça 10h ou quinta 15h.)

> **Msg 2 (se sem resposta, 48 h depois)**
> {nome}, só a fechar o assunto: o diagnóstico que fez indica {problema} e uma solução de complexidade {complexidade}. Se já resolveu, óptimo — digo-lhe já que fica arquivado. Se não, posso enviar-lhe a proposta em 48 h.

> **Msg 3 (email, dia 5)**
> Assunto: O seu diagnóstico de {mês} — proposta pronta?
> Corpo curto: problema → solução recomendada → oferta com preço → próximo passo (chamada de 15 min) → link `/diagnostic`.

**Regras:** personalizar com o diagnóstico real (não copiar em massa), nunca enviar preço sem contexto, registar tudo no CRM.

---

## 6. Aquisição — onde vêm os próximos leads

| Canal | Custo | Esforço | Tempo até resultado | Prioridade |
|---|---|---|---|---|
| **Reactivação da base (22)** | 0 | baixo | **dias** | 1 |
| **LinkedIn orgânico** (fundador + página) | 0 | 3 posts/sem | 2–6 sem | 2 |
| **Conteúdo existente** (21 posts Postiz + 2 vídeos) | 0 | baixo | contínuo | 2 |
| **SEO** (páginas de oferta + Labs + Tools) | 0 | médio | 2–4 meses | 3 |
| **Ferramenta gratuita** (Calculadora Forex) | 0 | 1–2 dias | 1–3 meses | 3 |
| **Parcerias** (contabilistas, agências, revendedores) | comissão 10% | baixo | 1–2 meses | 3 |
| **Meta Ads** (pixel já instalado) | ≥ 50.000 Kz/mês | baixo | imediato | 4 (só com oferta validada) |
| **Email/Newsletter** | 0 (Resend) | baixo | lento | 4 |

**Não fazer:** comprar seguidores; publicar em todos os canais ao mesmo tempo; anúncios antes de existir uma oferta com preço público.

---

## 7. Metas 90 dias (H)

| Métrica | Hoje | D+30 | D+60 | D+90 |
|---|---:|---:|---:|---:|
| Registos de teste não identificados | 21 | 0 | 0 | 0 |
| Leads externos reais | 0 | ≥ 1 | ≥ 3 | ≥ 5 |
| Leads trabalhados (com actividade) | 0 | ≥ 15 | ≥ 20 | ≥ 25 |
| Propostas enviadas | 0 | ≥ 3 | ≥ 5 | ≥ 8 |
| Vendas fechadas (`won`) | 0 | ≥ 1 | ≥ 2 | ≥ 3 |
| Receita acumulada | 0 Kz | ≥ 600.000 Kz | ≥ 1.500.000 Kz | ≥ 3.000.000 Kz |
| Mensalidades activas (MRR) | 0 | 0 | ≥ 90.000 Kz | ≥ 300.000 Kz |
| Alunos Academy pagantes | 0 | ≥ 3 | ≥ 10 | ≥ 25 |
| Tempo médio 1º contacto | ∞ | < 48 h | < 24 h | < 24 h |

---

## 8. Estrutura de proposta (1 página + anexo)

1. **O problema** (3 linhas, extraídas do diagnóstico)
2. **A solução** (o que vamos construir, em linguagem de negócio)
3. **O que recebe** (entregáveis numerados)
4. **Prazo** (data de início e fim)
5. **Investimento** (valor fixo, condições 50/50, o que está incluído)
6. **Garantia** (30 dias de correcção; o que não inclui)
7. **Próximo passo** (assinar + pagar sinal; link de pagamento)
8. **Validade** (15 dias)

**Ferramenta:** gerar a partir do diagnóstico numa página do console (Fase 1, 1–2 dias).

---

## 9. Registo de receita (mínimo viável)

| Campo | Onde | Obrigatório |
|---|---|---|
| `estimated_value` no lead | `leads` | ao enviar proposta |
| Estado `won`/`lost` + motivo | `leads` | sempre |
| Actividade `status_change` | `lead_activities` | automático |
| Tabela `payments` (valor, data, meio, cliente, serviço) | **criar na Fase 1** (migração 010) | ao receber |
| Mensalidades (cliente, valor, próxima cobrança) | tabela `subscriptions` | ao fechar |
