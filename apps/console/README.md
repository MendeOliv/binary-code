# Código Binário Console (`apps/console`)

Ferramenta interna para trabalhar o CRM: lista de leads ordenada por urgência (triagem), ficha do
lead, mudança de estado com transições válidas, próximo passo, valor estimado, dono, data de
seguimento e registo de actividades.

**Não é público.** `X-Robots-Tag: noindex, nofollow`,sem links a partir do site, e todas as rotas
(exceto `/login` e `/api/login`) exigem sessão.

## Como funciona a segurança

- `CONSOLE_PASSWORD` — palavra-passe única de entrada (comparada em tempo constante; 8 tentativas
  erradas por IP em 10 min bloqueiam temporariamente).
- Sessão = cookie `HttpOnly` + `SameSite=Lax` (+ `Secure` em produção) com um payload
  `{ exp }` assinado por HMAC-SHA256 com `CONSOLE_SESSION_SECRET`. Validade: 8 horas.
- `ADMIN_API_KEY` (chave da API) fica **só no servidor**. As páginas (SSR) e as rotas `/api/*` do
  console falam com a API usando-a; o browser nunca a vê.
- Todas as escritas passam por `POST /api/leads/:id` e `POST /api/leads/:id/activities` do console,
  que reenviam para a API (PATCH/POST) com o cabeçalho `X-Admin-Key`.
- As regras de negócio continuam na API: validação Zod (`.strict()`), transições de estado
  (`409` em transição inválida) e trilho de auditoria (`lead_activities`).

## Variáveis de ambiente

Ver `.env.example`:

| Variável | Obrigatória | Descrição |
|---|---|---|
| `CONSOLE_API_BASE` | sim | ex.: `https://binary-code-api.onrender.com` |
| `ADMIN_API_KEY` | sim | chave de admin da API |
| `CONSOLE_PASSWORD` | sim | palavra-passe de entrada |
| `CONSOLE_SESSION_SECRET` | sim | 32+ caracteres aleatórios (assina o cookie) |

Sem `CONSOLE_PASSWORD`/`CONSOLE_SESSION_SECRET` o login responde `503` (fail closed).

## Correr localmente

```bash
cd apps/console
cp .env.example .env.local   # preencher os 4 valores
pnpm --filter=@binary-code/console dev   # http://localhost:3100
```

## Verificação

```bash
pnpm --filter=@binary-code/console typecheck
pnpm --filter=@binary-code/console lint
pnpm --filter=@binary-code/console build
```

## Deploy (Vercel — projecto separado)

- Root Directory: `apps/console`
- Framework: Next.js
- Env vars: as 4 acima (produção e preview)
- Domínio sugerido: `console.codigobinario.it.ao` (mantido fora do sitemap e do `llms.txt`)

## Rotas

| Rota | Descrição |
|---|---|
| `/login` | Entrada com palavra-passe |
| `/` | Painel: contadores + lista com filtros por estado e triagem |
| `/leads/[id]` | Ficha do lead, formulário de actualização, registo de actividade e histórico |
| `POST /api/login` · `/api/logout` | Sessão |
| `POST /api/leads/[id]` | Proxy autenticado → `PATCH /api/leads/:id` da API |
| `POST /api/leads/[id]/activities` | Proxy autenticado → `POST /api/leads/:id/activities` |
