# 04 — Pedidos de reunião

Módulo `meeting-requests` (`apps/api/src/modules/meeting-requests`). Prefixo: `/api/v1/meeting-requests`.

Um **pedido de reunião** é uma proposta de horário que ainda não é evento. Só depois de **aprovado** é que o evento (`type = MEETING`, `status = CONFIRMED`) é criado — com verificação de conflitos e lock.

## Estados do pedido

```
                 ┌───────────┐  aprovar ──▶ EVENTO CONFIRMED (novo)
  criado ──▶ PENDING ────────┤
                 │           ├  recusar ──▶ DECLINED
                 │           ├  cancelar ─▶ CANCELLED
                 │           └  expirar ──▶ EXPIRED (automático)
                 └───────────┘
```

- `PENDING` — aguarda decisão; pode ser reagendado (`reschedule`).
- `APPROVED` — aprovado; o evento criado fica ligado por `eventId`.
- `DECLINED` — recusado (motivo em `decisionReason`).
- `CANCELLED` — cancelado pelo solicitante (ou SUPER_ADMIN).
- `EXPIRED` — `expiresAt` atingido sem decisão (marcação automática na listagem/consulta via `expirePending()`).

## Endpoints

| Método | Rota                 | Descrição                                   |
| ------ | -------------------- | ------------------------------------------- |
| GET    | `/`                  | Lista (filtros por status/agenda + paginação) |
| GET    | `/:id`               | Detalhe (marca EXPIRED se vencido)          |
| POST   | `/`                  | Criar pedido                                |
| POST   | `/:id/approve`       | Aprovar → cria evento CONFIRMED             |
| POST   | `/:id/decline`       | Recusar (motivo)                            |
| POST   | `/:id/reschedule`    | Alterar horário proposto (só PENDING)       |
| POST   | `/:id/cancel`        | Cancelar (só o solicitante ou SUPER_ADMIN)  |

## Criação (`POST /`)

1. Valida `calendarId`, `title`, `requestedStartAt`, `requestedEndAt`, `suggestedSlots` (opcional) e `expiresAt` (opcional).
2. Confirma que a agenda existe na organização.
3. Rejeita horários no passado (`EVENT_IN_PAST`).
4. Regista na base + auditoria `MEETING_REQUEST_CREATE`.

## Aprovação (`POST /:id/approve`) — o fluxo crítico

Passos (`meeting-request-service.approve`):

1. O pedido tem de estar `PENDING` (`MEETING_REQUEST_INVALID_STATUS`).
2. **Quem decide** — `assertCanDecide`: SUPER_ADMIN ou quem tem escopo `write` na agenda.
3. **Verificação preliminar** de conflitos no horário pedido (todas as agendas da pessoa, sem sobreposição com `allowsOverlap=false`).
4. **Transação**:
   a. `lockCalendar(tx, calendarId)` — advisory lock da agenda;
   b. **re-verifica conflitos dentro do lock** (proteção contra dupla aprovação concorrente);
   c. cria o evento (`type=MEETING`, `status=CONFIRMED`, `version=1`);
   d. atualiza o pedido para `APPROVED` com `decidedBy`, `decidedAt` e `eventId` (mesmo `tx`);
   e. regista histórico `EVENT_CREATED` e auditoria `MEETING_REQUEST_APPROVE`.

O evento passa a imutável pelo lado do pedido — alterações posteriores usam os fluxos de eventos ([02 — Ciclo de vida dos eventos](02-fluxo-eventos.md)).

## Decisões restantes

- **Decline** — só `PENDING`; motivo obrigatório; auditoria `MEETING_REQUEST_DECLINE`.
- **Reschedule** — só `PENDING`; atualiza `requestedStartAt/EndAt` e `suggestedSlots`; auditoria `MEETING_REQUEST_RESCHEDULE`. A re-verificação de conflitos ocorre na aprovação.
- **Cancel** — só `PENDING`; apenas o **solicitante** (ou SUPER_ADMIN); auditoria `MEETING_REQUEST_CANCEL`.

## Expiração

- `expirePending()` marca como `EXPIRED` pedidos `PENDING` cujo `expiresAt` já passou (chamado na listagem).
- Na consulta de detalhe, o vencimento também é aplicado antes de devolver.

## Referências

- `meeting-request-service.ts` — criação, `approve` (com lock + re-check), `decline`, `reschedule`, `cancel`
- `meeting-request-repository.ts` — CRUD + `updateStatus` (aceita `tx` para atomicidade)
- Lock e conflitos partilhados com eventos: [02 — Ciclo de vida dos eventos](02-fluxo-eventos.md)