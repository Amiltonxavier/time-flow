# Prompt 2 — Integração com a API TimeFlow

> Este documento define como o front-end comunica com a API. Leia também: [01 — Funcionamento e regras de negócio](01-funcionamento-regras-negocio.md), [03 — UI/UX](03-ui-ux.md), [04 — Ferramentas e stack](04-ferramentas-stack.md), [05 — Plano de implementação](05-plano-implementacao.md), [06 — Arquitetura](06-arquitetura.md), [07 — Regras do projeto](07-regras-do-projeto.md).

---

## Tarefa

Implementa a camada de integração HTTP do front-end com a API REST da TimeFlow, cumprindo exatamente os contratos abaixo. Toda a comunicação usa JSON; datas em ISO 8601 (UTC).

## Informação base

- **Base URL**: `http://localhost:3000` (dev via Docker Compose) — configurável via `VITE_API_URL`.
- **Prefixo**: `/api/v1`.
- **Swagger interativo** (fonte da verdade dos contratos): `GET /docs` da API.
- **Health checks**: `GET /health` (liveness), `GET /health/ready` (readiness — postgres + redis).
- **Rate limit**: 100 pedidos/minuto por IP (dev) — a UI deve lidar com `429` com mensagem amigável e backoff simples.

## Contrato de resposta

**Sucesso** (listas trazem `meta`):

```json
{ "success": true, "data": { ... } }
{ "success": true, "data": [ ... ], "meta": { "page": 1, "limit": 20, "total": 37, "totalPages": 2 } }
```

**Erro** (sempre com `code`; `details` e `requestId` opcionais):

```json
{ "success": false, "error": { "code": "EVENT_CONFLICT", "message": "Este horário entra em conflito com outro compromisso.", "details": [ { "eventId": "...", "title": "...", "conflictFrom": "...", "conflictUntil": "..." } ], "requestId": "..." } }
```

**Regras da camada de API:**

1. Um único cliente HTTP tipado com `fetch` (ou axios) — nunca chamadas dispersas.
2. Interceptor de autenticação: injeta `Authorization: Bearer <accessToken>`.
3. Interceptor de erros: normaliza `{ success: false, error }` numa exceção de domínio tipada (`ApiError` com `code`, `message`, `details`, `requestId`, `status`).
4. Interceptor de 401: tenta **um** refresh silencioso; se falhar, limpa a sessão e redireciona para `/login` com `?reason=session-expired`.
5. Interceptor de 429: espera e reintenta uma vez (com `Retry-After` se presente); senão mostra aviso.
6. Paginação: helper único que constrói `?page=&limit=` e tipa o `meta`.
7. AbortController/timeout (ex.: 15s) com tratamento de erro de rede ("sem ligação ao servidor").
8. Nunca cachear em memória dados mascarados de eventos privados.

## Autenticação

```
POST /api/v1/auth/register        { name, email, password, role? }
POST /api/v1/auth/login           { email, password } → { data: { tokens: { accessToken, refreshToken }, user } }
POST /api/v1/auth/refresh         { refreshToken } → novos tokens (rotação: invalida o anterior)
POST /api/v1/auth/logout          (auth) — revoga o refresh atual
POST /api/v1/auth/logout-all      (auth) — revoga todas as sessões
POST /api/v1/auth/forgot-password { email } → { data: { resetToken? } } (em dev o token vem na resposta)
POST /api/v1/auth/reset-password  { token, newPassword }
POST /api/v1/auth/verify-email    { token }
GET  /api/v1/auth/me              (auth) → perfil + papéis
```

**Gestão de sessão (obrigatória):**

- Guardar `accessToken` em memória (variável/estado) — **nunca** em cookie ou localStorage/sessionStorage.
- Guardar `refreshToken` em cookie (`tf_refresh_token`) via **js-cookie** (ver [04 — Ferramentas](04-ferramentas-stack.md)): `SameSite=Lax` (ou `Strict`), `Secure` em produção, `path=/`.
- Renovação silenciosa: antes de expirar (ou no 401), chamar `/refresh`; fila única de refresh (sem corridas concorrentes); atualizar UI sem interrupção.
- Payload do access token (JWT): `sub` (userId), `organizationId`, `email`, `name`, `roles[]`, `exp`. Decodificar com `jwt-decode` para leitura de `exp` e papéis — mas o perfil canónico vem de `/auth/me`.
- Logout em todos os separadores (evento `storage` para revogar sessão noutras abas).

## Endpoints por módulo

### Pessoas — `/api/v1/people`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| GET | `/` | Paginado; filtros (nome, status). |
| GET | `/:id` | Detalhe + agendas da pessoa. |
| POST | `/` | `{ name, email?, phone?, role, status?, calendarIds? }` |
| PATCH | `/:id` | Atualização parcial. |
| DELETE | `/:id` | Soft delete. |

### Agendas — `/api/v1/calendars`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| GET | `/` | Agendas acessíveis ao utilizador + escopo (`read`/`write`). |
| GET | `/:id` | Detalhe (inclui workingHours). |
| POST | `/` | `{ personId, name, type, color?, workingHours? }` |
| PATCH | `/:id` | Atualização (inclui workingHours por dia). |
| DELETE | `/:id` | Soft delete. |
| (acessos) | via pessoa | Conceder/revogar `CalendarAccess` com escopo read/write. |

### Eventos — `/api/v1/events`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| GET | `/` | Filtros: `calendarId`, `personId`, `from`, `to`, `type`, `status`, `locationId`; paginado. |
| GET | `/:id` | Detalhe (privados mascarados conforme permissão). |
| GET | `/:id/history` | Histórico de alterações (ações + motivo). |
| POST | `/` | `{ calendarId, locationId?, title, description?, type, startAt, endAt, estimatedDuration?, preparationMargin?, delayMargin?, closingMargin?, priority?, isPrivate?, allowsOverlap? }` |
| PATCH | `/:id` | Atualização **sem alteração de horário** (título, descrição, local, tipo, prioridade, privacidade, margens, ...). |
| DELETE | `/:id` | Soft delete. |
| POST | `/:id/confirm` | `{ reason? }` — DRAFT/REQUESTED → CONFIRMED. |
| POST | `/:id/start` | → IN_PROGRESS. |
| POST | `/:id/complete` | → COMPLETED. |
| POST | `/:id/postpone` | `{ newStartAt, newEndAt, reason }` — mantém estado; revalida conflitos. |
| POST | `/:id/reschedule` | `{ newStartAt, newEndAt, reason }` — idem. |
| POST | `/:id/cancel` | `{ reason }` (mín. 3 chars). |

### Locais — `/api/v1/locations`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| GET | `/` | Paginado; tipo, capacidade, ativo. |
| GET | `/:id` | Detalhe. |
| POST | `/` | `{ name, type, capacity?, isActive? }` |
| PATCH | `/:id` | Atualização. |
| DELETE | `/:id` | Soft delete. |

### Disponibilidade — `/api/v1/availability`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| GET | `/` | Query: `calendarId` ou `personId`, `from`, `to` → janelas livres + ocupados. |
| GET | `/next` | Query: `calendarId` ou `personId`, `date`, `duration?` → próximo horário livre/evento. |

### Agendamento — `/api/v1/scheduling`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| POST | `/available-slots` | `{ personId? | calendarId?, from, to, durationMinutes, preparationMargin?, delayMargin?, closingMargin?, stepMinutes?, allowOverlap? }` |
| POST | `/check-conflict` | `{ calendarId, startAt, endAt, preparationMargin?, delayMargin?, closingMargin?, ignoreEventId? }` → `{ hasConflict, conflicts[] }` |

### Pedidos de reunião — `/api/v1/meeting-requests`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| GET | `/` | Filtros `status`, `calendarId`; paginado. |
| GET | `/:id` | Detalhe (marca EXPIRED se vencido). |
| POST | `/` | `{ calendarId, title, description?, requestedStartAt, requestedEndAt, suggestedSlots?, expiresAt? }` |
| POST | `/:id/approve` | Cria evento CONFIRMED (retorna pedido com `eventId`). |
| POST | `/:id/decline` | `{ reason }`. |
| POST | `/:id/reschedule` | `{ requestedStartAt, requestedEndAt, suggestedSlots? }`. |
| POST | `/:id/cancel` | Só solicitante/SUPER_ADMIN. |

### Auditoria — `/api/v1/audit-logs`

| Método | Rota | Notas |
| ------ | ---- | ----- |
| GET | `/` | Requer `audit:read`. Filtros: `action`, `resource`, `actorId`; paginado. |

### Utilizadores — `/api/v1/users` · Papéis — `/api/v1/roles` · Permissões — `/api/v1/permissions`

CRUD de utilizadores (com atribuição de papéis, ativação/suspensão), consulta de papéis (mapa papel → permissões), criação de papéis personalizados e listagem de permissões. Protegidos por permissões (`user:*`, `role:*`).

## Códigos de erro a tratar na UI

| Código | Ação na UI |
| ------ | ---------- |
| `AUTH_INVALID_CREDENTIALS` | Mensagem de erro no login. |
| `AUTH_ACCOUNT_INACTIVE` | "Conta inativa — contacte o administrador". |
| `AUTH_TOKEN_INVALID` / `AUTH_TOKEN_EXPIRED` | Refresh silencioso; se falhar → login. |
| `AUTH_FORBIDDEN` | Página "Sem permissão" (403). |
| `EVENT_CONFLICT` | Banner de conflito com **detalhes** (`details[]`: evento, intervalo conflituoso) + sugestão "Ver horários livres". |
| `EVENT_CONCURRENT_MODIFICATION` | Diálogo "O evento foi alterado noutro lugar. Recarregar?" |
| `EVENT_INVALID_TRANSITION` / `EVENT_INVALID_STATUS` | Aviso e refresh da listagem. |
| `EVENT_IN_PAST` | Erro no campo de data. |
| `MEETING_REQUEST_INVALID_STATUS` | Aviso; atualizar lista. |
| `NOT_FOUND` | Página 404 / "Registo eliminado" com refresh. |
| `VALIDATION_ERROR` | Mapear `details`/issues para os campos do formulário (Zod no servidor). |
| 429 | Aviso de limite + backoff. |
| Rede/timeout | Estado de erro com "Tentar novamente". |

## Estado dos dados no front-end

- **TanStack Query** para servidor: chaves por entidade (`['events', { calendarId, from, to }]`), invalidação após mutações (ex.: criar evento → invalidar eventos + disponibilidade da agenda), `staleTime` curto para agendas (dados vivos) e maior para catálogos (locais, pessoas).
- **Mutações otimistas apenas** onde o rollback é trivial (ex.: mudar estado num item da lista); para criar/agendar, esperar a resposta e só então atualizar (porque o servidor valida conflitos).
- Nunca duplicar estado do servidor em stores globais (Zustand) — apenas sessão, preferências de UI (vista atual da agenda, fuso, filtros) e cache de navegação.

## Requisitos de integração extra

1. Datas: tratar sempre como UTC (ISO); converter para fuso local na apresentação (`date-fns` + `Intl`); o backend devolve também `startAt/endAt` em UTC.
2. Uploads/ficheiros: não existem — ignorar.
3. WebSocket/SSE: não existem — polling só onde necessário (ex.: marcar EXPIRED de pedidos pendentes na listagem pode usar `refetchInterval` de 60s).
4. Suporte a `?reason=session-expired` no redirect de login para mostrar aviso.
5. Ambiente: `VITE_API_URL`, `VITE_APP_NAME`, `VITE_SWAGGER_URL` (link para /docs da API em dev).