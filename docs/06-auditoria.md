# 06 — Auditoria

Módulo `audit-logs` (`apps/api/src/modules/audit-logs`). Prefixo: `/api/v1/audit-logs`.

## Objetivo

Registar **ações sensíveis** com contexto completo (quem, o quê, quando, de onde) para investigação e conformidade. A leitura exige a permissão `audit:read` (SUPER_ADMIN e ADMIN).

## Endpoint

| Método | Rota        | Descrição                          |
| ------ | ----------- | ---------------------------------- |
| GET    | `/api/v1/audit-logs` | Lista paginada com filtros (ação, recurso, ator) |

## O que é registado

O registo é chamado pelos serviços nos pontos relevantes do fluxo (não é middleware — é explícito no domínio):

| Ação                          | Quando                                        |
| ----------------------------- | --------------------------------------------- |
| `AUTH_LOGIN`                  | Login bem-sucedido                            |
| `AUTH_LOGOUT` / `AUTH_LOGOUT_ALL` | Logout (revogação de sessões)             |
| `AUTH_REFRESH`                | Renovação de sessão                           |
| `AUTH_PASSWORD_RESET`         | Reposição de password                         |
| `EVENT_CREATE`                | Criação de evento                             |
| `EVENT_UPDATE`                | Atualização de campos (lista de campos)       |
| `EVENT_CONFIRM`               | Confirmação                                   |
| `EVENT_POSTPONE` / `EVENT_RESCHEDULE` | Operações de horário (motivo)          |
| `EVENT_CANCEL` / `EVENT_COMPLETE` | Transições de estado                       |
| `EVENT_DELETE`                | Soft delete                                   |
| `MEETING_REQUEST_CREATE`      | Pedido de reunião criado                      |
| `MEETING_REQUEST_APPROVE`     | Aprovação (metadata: `eventId`)               |
| `MEETING_REQUEST_DECLINE`     | Recusa (metadata: motivo)                     |
| `MEETING_REQUEST_RESCHEDULE`  | Horário proposto alterado                     |
| `MEETING_REQUEST_CANCEL`      | Cancelamento do pedido                        |
| `USER_CREATE` / `USER_UPDATE` / `USER_DELETE` | Gestão de utilizadores      |
| `ROLE_*`, `PERMISSION_*`, `CALENDAR_*`, `PERSON_*`, `LOCATION_*` | Gestão de entidades |

## Estrutura de um registo

```
{
  id, organizationId,        // tenant
  action,                    // ex.: EVENT_CREATE
  resource, resourceId,      // ex.: Event, 0000...-id
  actorId,                   // utilizador que executou
  metadata,                  // JSON livre (ex.: { type, startAt, endAt })
  ip, userAgent,             // contexto de origem
  createdAt
}
```

- Escrita **sempre no mesmo transaction** do fluxo que a originou (ex.: `approve` de pedido de reunião regista a auditoria dentro da transação) — consistência garantida.
- Sem `actorId` (ex.: login mal-sucedido) → `actorId` nulo; o registo ainda é criado se houver `organizationId`.

## Consulta

```http
GET /api/v1/audit-logs?limit=100&action=EVENT_CREATE
Authorization: Bearer <token>   # requer audit:read
```

- Filtros: `action`, `resource`, `actorId`, `calendarId` (via query), paginação `page`/`limit` e `orderBy`.
- Resultado: `{ success, data: { rows, total, page, limit, totalPages } }`.

## Referências

- `audit-service.ts` — `record(data)` (ignora registos sem organização)
- `audit-repository.ts` — escrita e listagem filtrada por `organizationId`
- `audit-routes.ts` — validação Zod + `authorize('audit:read')`
- Permissões: [05 — Multi-tenancy e RBAC](05-multitenancy-rbac.md)