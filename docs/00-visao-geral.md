# 00 — Visão geral e arquitetura

> Documentação de fluxos da TimeFlow. Índice completo no [README](../README.md).

## O que é a TimeFlow

Plataforma profissional de gestão de agendas e linha temporal. O **evento** é a entidade central; a **reunião** é uma especialização (`Event.type = MEETING`). Cada organização usa a plataforma de forma **estritamente isolada** (multi-tenancy), com papéis e permissões configuráveis.

## Arquitetura

```
                 ┌─────────────────────┐
   Cliente ───▶  │  Fastify API        │  (apps/api, porta 3000)
                 │  /api/v1/*          │
                 └──┬──────┬──────┬────┘
                    │      │      │
              ┌─────▼─────┐ ┌──▼────┐ ┌▼──────────┐
              │ PostgreSQL│ │ Redis │ │ Swagger UI│
              │ Prisma ORM│ │sessões│ │ /docs     │
              └───────────┘ └───────┘ └───────────┘
```

- **API**: Fastify v5 com TypeScript e Zod v4; autenticação JWT (access + refresh).
- **Base de dados**: PostgreSQL via Prisma ORM. Migrações em `apps/api/prisma/migrations`.
- **Redis**: guarda sessões de refresh token (rotação e revogação).
- **Swagger**: documentação interativa em `/docs` (ativa com `SWAGGER_ENABLED=true`).

## Módulos (apps/api/src/modules)

| Módulo             | Responsabilidade                                              |
| ------------------ | ------------------------------------------------------------- |
| `auth`             | Registo, login, refresh, logout, recuperação de password, verificação de email |
| `users`            | Utilizadores da organização (perfil, ativação, papéis)        |
| `roles`            | Papéis (SUPER_ADMIN, ADMIN, EXECUTIVE, SECRETARY, RECEPTIONIST, MEMBER) e mapeamento de permissões |
| `permissions`      | Consulta de permissões do sistema                             |
| `people`           | Pessoas (profissionais, assistentes, contactos)               |
| `calendars`        | Agendas de uma pessoa + `CalendarAccess` (acesso por escopo read/write) |
| `events`           | Eventos: ciclo de vida, ocupação, conflitos, histórico        |
| `locations`        | Locais de reunião                                             |
| `participants`     | Participantes internos/externos de um evento                  |
| `availability`     | Janelas livres, slots disponíveis, próximo evento, verificação de conflito |
| `scheduling`       | Endpoints de conveniência (`/available-slots`, `/check-conflict`) |
| `meeting-requests` | Pedidos de reunião com aprovação                              |
| `event-history`    | Histórico de alterações por evento                            |
| `audit-logs`       | Auditoria de ações sensíveis (login, criações, decisões)      |
| `health`           | Liveness (`/health`) e readiness (`/health/ready`)            |

## Conceitos transversais

- **Multi-tenancy estrito** — todas as queries são filtradas por `organizationId`; nunca há leitura entre organizações. Ver [05 — Multi-tenancy e RBAC](05-multitenancy-rbac.md).
- **Ocupação de eventos** — um evento ocupa `startAt − preparationMargin` até `endAt + closingMargin`; `delayMargin` é tolerância operacional e não bloqueia. Ver [02 — Ciclo de vida dos eventos](02-fluxo-eventos.md).
- **Proteção de conflitos** — advisory lock por calendário (`pg_advisory_xact_lock`) + re-check dentro da transação + optimistic locking (`version`).
- **Auditoria** — ações sensíveis registadas com ator, IP e user-agent. Ver [06 — Auditoria](06-auditoria.md).

## Endpoints principais

| Recurso               | Endpoint                                        |
| --------------------- | ----------------------------------------------- |
| Autenticação          | `POST /api/v1/auth/login` e `/refresh`          |
| Agendas               | `/api/v1/calendars`                             |
| Eventos               | `/api/v1/events` (+ `/:id/postpone`, `/:id/reschedule`, `/:id/confirm`, `/:id/complete`, `/:id/start`, `/:id/cancel`) |
| Disponibilidade       | `/api/v1/availability` e `/availability/next`   |
| Agendamento           | `POST /api/v1/scheduling/available-slots` e `/check-conflict` |
| Pedidos de reunião    | `/api/v1/meeting-requests` (+ `/:id/approve`, `/:id/decline`, `/:id/reschedule`, `/:id/cancel`) |
| Auditoria             | `/api/v1/audit-logs`                            |