# 02 — Ciclo de vida dos eventos

Módulo `events` (`apps/api/src/modules/events`). Prefixo: `/api/v1/events`.

O **evento** é a entidade central da plataforma. A **reunião** é um evento com `type = MEETING`.

## Ocupação de um evento

Fórmula adotada (decisão aprovada):

```
occupiedFrom  = startAt − preparationMargin
occupiedUntil = endAt + closingMargin
```

- `preparationMargin` — tempo de preparação antes (bloqueia a agenda).
- `closingMargin` — tempo de fecho/arrumo após (bloqueia a agenda).
- `delayMargin` — **tolerância operacional** durante a execução; **NÃO bloqueia** a agenda.

Exemplo: evento 10:00 → 11:00 com margens 15/15/15 ocupa **09:45 → 11:15**.

Implementação: `event-occupation.ts` (`calculateOccupation`, `overlaps`, `mergeIntervals`, `freeIntervals`).

## Estados de um evento

```
                     ┌────────┐
             ┌──────▶│ DRAFT  │──┐
             │       └────────┘  │ confirm
             │                   ▼
 REQUESTED ──┤ confirm      ┌────────────┐
             │             │ CONFIRMED   │──┐
             │             └────────────┘  │
             └───────▶ ... (ver máquina)   ▼
```

Máquina de estados (`event-state-machine.ts`):

| De            | Para                                 |
| ------------- | ------------------------------------ |
| `DRAFT`       | `REQUESTED`, `CONFIRMED`, `CANCELLED`|
| `REQUESTED`   | `CONFIRMED`, `CANCELLED`             |
| `CONFIRMED`   | `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `NO_SHOW` |
| `IN_PROGRESS` | `COMPLETED`, `NO_SHOW`, `CANCELLED`  |
| `COMPLETED`   | (terminal)                           |
| `CANCELLED`   | (terminal)                           |
| `NO_SHOW`     | (terminal)                           |

Eventos em `CANCELLED`, `COMPLETED` ou `NO_SHOW` são **imutáveis** (`assertMutable`).

> **Nota**: `RESCHEDULED` / `POSTPONED` são **operações**, não estados. O evento permanece `CONFIRMED` e a alteração fica registada no histórico com motivo.

## Endpoints

| Método | Rota                       | Descrição                                    |
| ------ | -------------------------- | -------------------------------------------- |
| GET    | `/`                        | Lista eventos (filtros + paginação)          |
| GET    | `/:id`                     | Detalhe (eventos privados são mascarados)    |
| GET    | `/:id/history`             | Histórico de alterações do evento            |
| POST   | `/`                        | Criar evento (proteção de conflitos)         |
| PATCH  | `/:id`                     | Atualizar campos (não altera horário)        |
| DELETE | `/:id`                     | Soft delete                                 |
| POST   | `/:id/confirm`             | `DRAFT`/`REQUESTED` → `CONFIRMED`            |
| POST   | `/:id/postpone`            | Adiar (operação; novo horário + motivo)      |
| POST   | `/:id/reschedule`          | Reagendar (operação; novo horário + motivo)  |
| POST   | `/:id/cancel`              | `→ CANCELLED` (motivo obrigatório)           |
| POST   | `/:id/complete`            | `→ COMPLETED`                                |
| POST   | `/:id/start`               | `→ IN_PROGRESS`                              |

## Criação de evento (`POST /`)

Passos dentro de **uma transação** (`event-service.create`):

1. Valida payload (Zod) e que `startAt` é no futuro (`assertEventInFuture`).
2. Verifica acesso de escrita à agenda (`CalendarAccess` scope `write` ou SUPER_ADMIN).
3. **Lock por calendário** — `lockCalendar(tx, calendarId)` (advisory lock transacional).
4. Se `allowsOverlap = false`: calcula ocupação do candidato e dos eventos existentes (`DRAFT`, `REQUESTED`, `CONFIRMED`, `IN_PROGRESS`); qualquer sobreposição → `EVENT_CONFLICT` com detalhes do(s) conflito(s).
5. Cria o evento com `status = DRAFT` e `version = 1`.
6. Regista histórico (`EVENT_CREATED`) e auditoria (`EVENT_CREATE`).

### Porque é seguro (anti double-booking)

- O lock por agenda (`pg_advisory_xact_lock`) serializa criações concorrentes na mesma agenda.
- A verificação de conflitos é feita **dentro** do lock — duas rececionistas a criar no mesmo slot: uma vence, a outra recebe `EVENT_CONFLICT`.
- O campo `version` (optimistic locking) protege atualizações concorrentes: `EVENT_CONCURRENT_MODIFICATION` se a versão divergir.

## Operações de horário

### Postpone (`POST /:id/postpone`)

- Requer `newStartAt`, `newEndAt` e `reason`.
- Valida transição (`assertTransition`) — só em estados mutáveis.
- Re-verifica conflitos no novo horário (mesmo mecanismo da criação).
- Mantém o **mesmo estado** (`CONFIRMED`) e regista histórico `EVENT_POSTPONED` + motivo + auditoria `EVENT_POSTPONE`.

### Reschedule (`POST /:id/reschedule`)

- Idêntico ao postpone, mas destinado a reagendamento por outra parte/agenda.
- Regista histórico `EVENT_RESCHEDULED` + motivo + auditoria `EVENT_RESCHEDULE`.

### Cancelar (`POST /:id/cancel`)

- Requer `reason`; transição para `CANCELLED`; histórico + auditoria `EVENT_CANCEL`.

## Privacidade

- Eventos `isPrivate` são mascarados para quem tem escopo `read` (título → "Indisponível", sem descrição, participantes ou local).
- Apenas SUPER_ADMIN ou quem tem escopo `write` vê o conteúdo real.

## Referências

- Ocupação e margens: `event-occupation.ts`
- Máquina de estados: `event-state-machine.ts`
- Serviço: `event-service.ts` (criação, `transition`, soft delete, `getNext`)
- Conflitos em pedidos de reunião: [04 — Pedidos de reunião](04-fluxo-pedidos-reuniao.md)