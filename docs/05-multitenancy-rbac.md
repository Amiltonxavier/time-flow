# 05 — Multi-tenancy e RBAC

## Multi-tenancy estrito

Cada organização é um **tenant** isolado:

- O utilizador pertence a **uma** organização (`User.organizationId`).
- **Todas** as entidades (agendas, eventos, pessoas, locais, pedidos) carregam `organizationId` e **todas as queries de escrita e leitura são filtradas por ele** (ex.: `findFirst({ where: { id, organizationId, deletedAt: null } })`).
- O token JWT transporta `organizationId` — o servidor nunca confia no cliente para escolher o tenant.
- Testes de isolamento garantem que o utilizador da organização A **não** vê dados da organização B (`tests/integration/tenant-isolation.test.ts`).

## Acesso por agenda (`CalendarAccess`)

Além da organização, o acesso pode ser restringido **por agenda**:

```
CalendarAccess (calendarId + userId)
   scope: "read"  → vê a agenda e eventos (privados mascarados)
   scope: "write" → gere eventos na agenda
```

- `assertCalendarAccess(...)` exige escopo `write` para criar/alterar eventos e aprovar pedidos.
- SUPER_ADMIN tem acesso total (`permissionService.isSuperAdmin`).
- A listagem respeita os acessos: cada utilizador só vê as agendas a que tem acesso.

## Papéis e permissões

Papéis de sistema (`ROLE_PERMISSIONS` em `packages/types` e `prisma/seed.ts`):

| Papel          | Resumo                                                  |
| -------------- | ------------------------------------------------------- |
| `SUPER_ADMIN`  | Todas as permissões + bypass de acesso por agenda       |
| `ADMIN`        | Todas as permissões (sem bypass de escopo por agenda)   |
| `EXECUTIVE`    | Leitura de calendário, eventos, disponibilidade, pessoas e locais |
| `SECRETARY`    | Gestão de agendas, eventos, pessoas e pedidos de reunião; reuniões |
| `RECEPTIONIST` | Agenda, eventos e pedidos (criação), pessoas e locais em leitura |
| `MEMBER`       | Leitura básica de agenda, eventos, disponibilidade, pessoas |

### Permissões (35)

Agrupadas por domínio:

- **Calendars**: `calendar:read`, `calendar:create`, `calendar:update`, `calendar:delete`
- **Events**: `event:read`, `event:create`, `event:update`, `event:cancel`, `event:reschedule`, `event:postpone`, `event:complete`
- **Meetings**: `meeting:create`, `meeting:update`, `meeting:cancel`, `meeting:reschedule`
- **Users**: `user:read`, `user:create`, `user:update`, `user:delete`
- **People**: `people:read`, `people:create`, `people:update`, `people:delete`
- **Locations**: `location:read`, `location:create`, `location:update`, `location:delete`
- **Disponibilidade**: `availability:read`
- **Pedidos de reunião**: `meeting-request:create`, `meeting-request:approve`, `meeting-request:read`
- **Auditoria**: `audit:read`
- **Papéis**: `role:read`, `role:create`, `role:update`

## Como funciona o guard

O plugin `auth-guard` (`apps/api/src/app/plugins/auth-guard.ts`):

```ts
// Rota típica
app.get('/api/v1/events', {
  preHandler: [authenticate, authorize('event:read')],
  ...
})
```

1. `authenticate` — valida o JWT e injeta `request.user` (com `userId` e `organizationId`).
2. `authorize(key)` — `permissionService.hasPermission(userId, key)`:
   - percorre os papéis do utilizador;
   - SUPER_ADMIN → sempre `true`;
   - senão, verifica se algum papel contém a permissão (mapa `RolePermission` na BD).
3. Falha → `403 FORBIDDEN` (`AUTH_FORBIDDEN`) ou `401 UNAUTHORIZED` se sem token.

A autorização por **permissão** decide o *que* se pode fazer; o **escopo por agenda** (`CalendarAccess`) decide *onde*.

## Exemplo: fluxo completo de uma secretária

1. Login → token com `roles: [SECRETARY]`.
2. `GET /calendars` → lista agendas com acesso (via `CalendarAccess`).
3. `POST /events` (requer `event:create` ✓ e escopo `write` na agenda ✓).
4. `POST /meeting-requests/:id/approve` (requer `meeting-request:approve` ✓ e escopo `write` ✓) — ver [04 — Pedidos de reunião](04-fluxo-pedidos-reuniao.md).

## Referências

- `packages/types/src/index.ts` — `PERMISSIONS`, `PermissionKey`, `RoleKey`, `ROLE_PERMISSIONS`
- `apps/api/src/app/plugins/auth-guard.ts` — `authenticate` + `authorize`
- `apps/api/src/modules/roles/permission-service.ts` — `hasPermission`, `isSuperAdmin`
- `apps/api/src/modules/calendars/calendar-repository.ts` — `getAccessScope`
- Seed: `apps/api/prisma/seed.ts` (35 permissões, 6 papéis, organização de exemplo)