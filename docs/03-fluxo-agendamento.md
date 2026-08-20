# 03 — Agendamento e disponibilidade

Módulos `availability` e `scheduling` (`apps/api/src/modules`). Prefixos: `/api/v1/availability` e `/api/v1/scheduling`.

## Endpoints

| Método | Rota                                     | Descrição                                             |
| ------ | ---------------------------------------- | ----------------------------------------------------- |
| GET    | `/api/v1/availability`                   | Janelas livres + ocupados no intervalo                |
| GET    | `/api/v1/availability/next`              | Próximo evento (ou próximo horário livre)             |
| POST   | `/api/v1/scheduling/available-slots`     | Slots disponíveis com duração/margens/passo           |
| POST   | `/api/v1/scheduling/check-conflict`      | Verifica se um horário entra em conflito              |

## Como a disponibilidade é calculada

Fluxo (`availability-service`):

```
1. resolveCalendars()        → persona ou agenda(s) (multi-tenancy por organizationId)
2. loadWorkingHours()        → janelas de funcionamento por dia (workingHours da agenda)
3. workingWindows()          → [from, to] ∩ janelas de trabalho
4. occupiedIntervals()       → eventos com ocupação efetiva (margens aplicadas)
5. freeIntervals()           → complemento: janela − ocupações fundidas
```

1. **Resolve as agendas** — `personId` ou `calendarId` (quando uma pessoa tem várias agendas, todas são consideradas).
2. **Carrega horário de funcionamento** — dias da semana com abertura/fecho definidos no calendário.
3. **Calcula janelas de trabalho** — interseção do intervalo pedido com as janelas diárias.
4. **Calcula intervalos ocupados** — cada evento contribui `startAt − preparationMargin` → `endAt + closingMargin` (ver [02 — Ciclo de vida dos eventos](02-fluxo-eventos.md)). Eventos `allowsOverlap` não bloqueiam. Estados considerados: `DRAFT`, `REQUESTED`, `CONFIRMED`, `IN_PROGRESS`.
5. **Subtrai** — `freeIntervals` devolve os intervalos livres entre as ocupações fundidas.

### Slots disponíveis (`POST /scheduling/available-slots`)

Parâmetros: `personId` **ou** `calendarId`, `from`, `to`, `durationMinutes`, margens (`preparationMargin`, `delayMargin`, `closingMargin`), `stepMinutes` (default 15) e `allowOverlap`.

- Gera candidatos a cada `stepMinutes` dentro dos intervalos livres.
- Verifica que o slot candidato (com margens) cabe inteiramente no intervalo livre.
- Devolve lista de slots com `startAt`, `endAt` e duração.

### Verificação de conflito (`POST /scheduling/check-conflict`)

- Recebe `calendarId`, `startAt`, `endAt`, margens e `ignoreEventId` (opcional — usado para reagendamentos do próprio evento).
- Aplica a ocupação do candidato e compara com as ocupações existentes na(s) agenda(s) da pessoa.
- Devolve `{ hasConflict, conflicts: [...] }`.

## Ocupação vs. disponibilidade (exemplo)

```
 09:00       10:00        11:00       12:00
   │          │            │           │
   │  [prep]  ████████████ [fecho]     │
   │ 09:45    10:00      11:00   11:15  │
   │          └── EVENTO ──┘            │
   │                                    │
   ▼                                    ▼
   livre 09:00–09:45      livre 11:15–12:00
```

Evento 10:00 → 11:00 com `preparationMargin=15`, `closingMargin=15` ocupa 09:45–11:15; os intervalos 09:00–09:45 e 11:15–12:00 ficam livres (se o horário de funcionamento assim o permitir).

## Referências

- `availability-service.ts` — `occupiedIntervals`, `workingWindows`, `getAvailability`, `findNextEvent`, `findAvailableSlots`, `checkConflict`
- `scheduling-service.ts` — schemas Zod dos endpoints de conveniência
- `event-occupation.ts` — cálculo de ocupação e intervalos