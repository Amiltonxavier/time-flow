# Inventário — Back-end pronto vs. Front-end implementado

> Última atualização: 2026-08-22
> Âmbito: `apps/api` (Fastify) vs. `apps/web` (React)
>
> Comparação entre os endpoints expostos em `apps/api/src/app/app.ts`
> e as chamadas reais efetuadas pelo front-end (`api.get/post/patch/delete`
> em `apps/web/src/features/**`, `apps/web/src/core/**`).

## Legenda

| Símbolo | Significado |
|---|---|
| ✅ | Implementado e consumido na UI |
| ⚠️ | Parcialmente implementado / definido mas não consumido |
| ❌ | Back-end pronto, front-end sem qualquer uso |

---

## 1. Auth (`/api/v1/auth`)

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| POST | `/login` | ✅ | Página de login (`features/auth`) |
| POST | `/refresh` | ✅ | Fila única em `core/auth/session.ts` |
| POST | `/logout` | ✅ | Via `useLogout` |
| POST | `/logout-all` | ✅ | Via `useLogout({ allDevices })` |
| POST | `/forgot-password` | ✅ | Rota `/recuperar-password` |
| POST | `/reset-password` | ✅ | Rota `/redefinir-password` |
| POST | `/register` | ⚠️ | `register()` existe em `features/auth/api.ts`, mas **não existe página nem fluxo de registo** |
| GET | `/me` | ⚠️ | `fetchMe()`/`useMe()` definidos, **nunca consumidos** pela UI |
| POST | `/verify-email` | ❌ | Sem qualquer uso no front-end |
| DELETE | `/sessions/:userId` | ❌ | Admin não consegue revogar sessões de um utilizador |

## 2. Users (`/api/v1/users`)

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| GET | `/` | ⚠️ | Lista usada em Utilizadores; front envia filtro `role=`, mas o back-end só suporta `search` e `status` |
| GET | `/:id` | ❌ | Detalhe isolado de utilizador não é usado (só via lista) |
| POST | `/` | ⚠️ | Formulário existe, mas envia `role` (string) enquanto o back-end espera `roleIds[]` → **papéis ignorados na criação** |
| PATCH | `/:id` | ⚠️ | Front envia `{ name, password, role }`; back-end aceita `{ name, email, password, status }` → **alteração de papel silenciosamente ignorada**; `status` (ativar/desativar) não exposto na UI |
| DELETE | `/:id` | ✅ | Soft delete usado em Utilizadores |

## 3. Roles & Permissions

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| GET | `/roles` | ✅ | Página "Papéis e permissões" (leitura) |
| GET | `/roles/system` | ❌ | Papéis de sistema não listados separadamente |
| POST | `/roles` | ❌ | Criação de papéis personalizados sem UI |
| PUT | `/roles/users/:userId/roles` | ❌ | **Mecanismo correto para atribuir papéis** — hoje a UI tenta fazê-lo via PATCH /users (ignorado pelo back-end) |
| GET | `/permissions` | ❌ | Catálogo de permissões não consumido (UI usa constantes locais) |

## 4. People (`/api/v1/people`)

| Método | Endpoint | Estado |
|---|---|---|
| GET | `/` | ✅ |
| GET | `/:id` | ✅ |
| POST | `/` | ✅ |
| PATCH | `/:id` | ✅ |
| DELETE | `/:id` | ✅ |

## 5. Locations (`/api/v1/locations`)

| Método | Endpoint | Estado |
|---|---|---|
| GET | `/` | ✅ |
| GET | `/:id` | ✅ |
| POST | `/` | ✅ |
| PATCH | `/:id` | ✅ |
| DELETE | `/:id` | ✅ |

## 6. Calendars (`/api/v1/calendars`)

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| GET | `/` | ✅ | Usado na Agenda/Dashboard |
| GET | `/:id` | ✅ | |
| POST | `/` | ❌ | Criar calendários sem UI |
| PATCH | `/:id` | ❌ | Editar calendários sem UI |
| DELETE | `/:id` | ❌ | Eliminar calendários sem UI |
| POST | `/:id/access` | ❌ | Conceder acesso (read/write) a utilizadores |
| DELETE | `/:id/access/:userId` | ❌ | Revogar acessos |
| PUT | `/:id/working-hours` | ❌ | Definir horário de trabalho |
| GET | `/:id/working-hours` | ❌ | Consultar horário de trabalho |

## 7. Events (`/api/v1/events`)

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| GET | `/` | ✅ | Agenda (mês/lista/dia) |
| GET | `/:id` | ✅ | Drawer de evento |
| GET | `/:id/history` | ✅ | Histórico no drawer |
| POST | `/` | ✅ | Criação de eventos |
| PATCH | `/:id` | ✅ | Edição de eventos |
| DELETE | `/:id` | ✅ | Eliminação no drawer |
| POST | `/:id/confirm` | ✅ | Operações de estado |
| POST | `/:id/start` | ✅ | Operações de estado |
| POST | `/:id/complete` | ✅ | Operações de estado |
| POST | `/:id/cancel` | ✅ | Com motivo |
| POST | `/:id/postpone` | ✅ | |
| POST | `/:id/reschedule` | ✅ | |

## 8. Participants (`/api/v1/events/:eventId/participants`)

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| GET | `/` | ❌ | Participantes apenas contados no drawer |
| POST | `/` | ❌ | Adicionar participante a um evento |
| PATCH | `/:participantId` | ❌ | Aceitar/recusar participação (RSVP) |
| DELETE | `/:participantId` | ❌ | Remover participante |

> O formulário de eventos não gere participantes; o tipo `Participant`
> existe em `shared/types/api-types.ts` mas só para leitura.

## 9. Availability (`/api/v1/availability`)

| Método | Endpoint | Estado |
|---|---|---|
| GET | `/` | ✅ Página Disponibilidade |
| GET | `/next` | ✅ Próximo slot livre |

## 10. Scheduling (`/api/v1/scheduling`)

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| POST | `/check-conflict` | ✅ | Validador no formulário de eventos |
| POST | `/available-slots` | ❌ | Sugestão de slots livres sem UI (ex.: agendamento assistido) |

## 11. Meeting Requests (`/api/v1/meeting-requests`)

| Método | Endpoint | Estado |
|---|---|---|
| GET | `/` | ✅ |
| GET | `/:id` | ✅ |
| POST | `/` | ✅ |
| POST | `/:id/approve` | ✅ |
| POST | `/:id/decline` | ✅ |
| POST | `/:id/reschedule` | ✅ |
| POST | `/:id/cancel` | ✅ |

## 12. Audit Logs (`/api/v1/audit-logs`)

| Método | Endpoint | Estado | Notas |
|---|---|---|---|
| GET | `/` | ✅ | Página Auditoria com filtros resource/action |

## 13. Health (`/health`, `/health/live`, `/health/ready`)

N/A — infraestrutura de monitorização, não aplicável à UI.

---

## Resumo das lacunas (por prioridade sugerida)

### Alta — quebras funcionais / desalinhamentos de contrato
1. **Gestão de papéis de utilizadores**: a UI envia `role` no POST/PATCH `/users`,
   mas o back-end espera `roleIds[]` (POST) ou nada (PATCH). A atribuição de papéis
   deve passar por `PUT /roles/users/:userId/roles` — endpoint ainda sem uso.
   Resultado atual: alterações de papel na página Utilizadores são **silenciosamente ignoradas**.
2. **Filtro inválido na listagem de utilizadores**: front envia `role=`; back-end
   suporta apenas `search=` e `status=`.

### Média — funcionalidades back-end prontas, sem UI
3. **Status do utilizador** (`PATCH /users/:id` com `status`) — ativar/desativar contas.
4. **CRUD de calendários** (criar/editar/eliminar) + gestão de acessos
   (`/:id/access`) + horários de trabalho (`/:id/working-hours`).
5. **Participantes de eventos** — adicionar/remover/responder (RSVP).
6. **Verificação de e-mail** (`/auth/verify-email`) + revogação de sessões
   por administrador (`DELETE /auth/sessions/:userId`).
7. **Slots sugeridos** (`/scheduling/available-slots`) — agendamento assistido.

### Baixa — completar módulo de papéis/permissões
8. Criar papéis personalizados (`POST /roles`) e listar papéis de sistema
   (`GET /roles/system`); consumir catálogo real (`GET /permissions`) em vez
   das constantes locais.
9. Registo de novas contas (`POST /auth/register`) — função já definida no
   front-end, falta o fluxo/página.

### Limpeza relacionada
10. `GET /users/:id` e `GET /auth/me`: endpoints/funções disponíveis mas sem
    consumo na UI (`useMe` morto em `features/auth`). Decidir: integrar ou remover.

---

*Documento gerado por análise estática dos routers Fastify
(`apps/api/src/modules/**/*-routes.ts`) e das chamadas HTTP do front-end
(`grep api.get/post/patch/delete apps/web/src`). Reavaliar após cada integração.*
