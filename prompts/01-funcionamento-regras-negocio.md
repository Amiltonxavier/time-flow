# Prompt 1 — Funcionamento e regras de negócio da TimeFlow

> Este documento descreve o domínio e as regras de negócio da plataforma. Serve de base para construir o front-end. Leia também: [02 — Integração com a API](02-integracao-api.md), [03 — UI/UX](03-ui-ux.md), [04 — Ferramentas e stack](04-ferramentas-stack.md), [05 — Plano de implementação](05-plano-implementacao.md), [06 — Arquitetura](06-arquitetura.md), [07 — Regras do projeto](07-regras-do-projeto.md), [08 — Configuração do TanStack Router](08-tanstack-router.md).

---

## Tarefa

Constrói o **front-end oficial da TimeFlow** — uma plataforma profissional de gestão de agendas e linha temporal. O produto é usado por equipas de apoio (secretárias, rececionistas) para gerir a agenda de executivos e dirigentes de uma organização.

**Idioma da interface: português (PT-PT), em todo o UI/UX** — rótulos, mensagens, datas, números.

## Conceito central

O **evento** é a entidade central. Uma **reunião** é um evento com `type = MEETING`. Não existem entidades "reunião" separadas: a UI deve tratar a reunião como um evento normal com tipo MEETING, mas oferecer atalhos específicos (ex.: "Agendar reunião" abre o formulário de evento com tipo pré-selecionado).

## Entidades e vocabulário de domínio

| Entidade | Descrição |
| -------- | --------- |
| **Organização** | Tenant (isolamento total entre organizações). O utilizador pertence a uma organização. |
| **Pessoa** | Profissional (executivo, dirigente), assistente ou contacto. |
| **Agenda (Calendar)** | Agenda de uma pessoa. Pode ser de tipos `INSTITUTIONAL`, `PROFESSIONAL`, `PERSONAL`, `OTHER`. Tem horário de funcionamento por dia da semana. |
| **CalendarAccess** | Acesso de um utilizador a uma agenda com escopo `read` ou `write`. |
| **Evento** | Compromisso na linha temporal com estado, margens, prioridade e participante. |
| **Local (Location)** | Sala, gabinete, auditório, externo, online, outro. |
| **Participante** | Interno (utilizador), pessoa, externo ou convidado; com estado PENDING/ACCEPTED/DECLINED/TENTATIVE. |
| **Pedido de reunião (MeetingRequest)** | Proposta de horário pendente de aprovação; só se torna evento quando aprovada. |
| **Papel (Role)** | SUPER_ADMIN, ADMIN, EXECUTIVE, SECRETARY, RECEPTIONIST, MEMBER. |
| **Permissão (Permission)** | 35 permissões granulares (ex.: `event:create`, `meeting-request:approve`). |

## Tipos de evento

`MEETING`, `AUDIENCE` (audiência), `VISIT`, `TRAVEL` (deslocação), `LUNCH`, `CEREMONY`, `CONFERENCE`, `INTERVIEW`, `PRESENTATION`, `DISPATCH`, `CALL`, `TRAINING`, `APPOINTMENT`, `PERSONAL`, `INSTITUTIONAL`, `BLOCK` (bloqueio), `RESERVED_TIME` (tempo reservado), `OTHER`.

Cada tipo tem um ícone e cor próprios na UI (a equipa de design define a paleta; mantém coerência semântica: BLOCK/RESERVED_TIME visualmente "bloqueados", TRAVEL com deslocação, etc.).

## Estados de evento (máquina de estados)

```
DRAFT ──► REQUESTED ──► CONFIRMED ──► IN_PROGRESS ──► COMPLETED
   │          │            │               │
   └────┬─────┘            ├──── CANCELLED
        └── CANCELLED      └──── NO_SHOW
```

Regras:

- `DRAFT` → `REQUESTED` / `CONFIRMED` / `CANCELLED`
- `REQUESTED` → `CONFIRMED` / `CANCELLED`
- `CONFIRMED` → `IN_PROGRESS` / `COMPLETED` / `CANCELLED` / `NO_SHOW`
- `IN_PROGRESS` → `COMPLETED` / `NO_SHOW` / `CANCELLED`
- `COMPLETED`, `CANCELLED`, `NO_SHOW` são **terminais** — o evento não pode ser alterado nem reaberto.

**IMPORTANTE**: `POSTPONED` e `RESCHEDULED` **não são estados** — são operações. Depois de postergar/reagendar, o evento **continua CONFIRMED** (ou no estado em que estava) e a alteração fica no histórico com motivo.

## Ocupação de um evento (crítico para a UI)

```
occupiedFrom  = startAt − preparationMargin
occupiedUntil = endAt + closingMargin
```

- `preparationMargin` — tempo de preparação antes do evento (bloqueia a agenda).
- `closingMargin` — tempo de fecho após o evento (bloqueia a agenda).
- `delayMargin` — tolerância operacional de atraso; **NÃO bloqueia** a agenda.

Na visualização da agenda (timeline/dia/semana), **pinta a ocupação real** (incluindo as margens), não apenas o intervalo do evento. Exemplo: evento 10:00–11:00 com margens 15/15/15 ocupa visualmente 09:45–11:15.

## Proteção de conflitos (comportamento esperado na UI)

- Ao criar/editar um evento ou aprovar um pedido, o servidor verifica conflitos dentro de um lock transacional; erros de concorrência são retornados com `EVENT_CONFLICT`.
- A UI **não tenta prever o conflito**: envia e trata o erro com elegância. Idealmente, antes de enviar, oferece um botão "Verificar conflito" que usa `POST /scheduling/check-conflict`.
- Eventos com `allowsOverlap = true` podem sobrepor-se (ex.: bloqueios de reserva). A UI mostra um aviso "permite sobreposição" mas não bloqueia.
- Edições concorrentes devolvem `EVENT_CONCURRENT_MODIFICATION` → a UI deve recarregar o evento e perguntar ao utilizador se quer continuar.

## Pedidos de reunião (workflow de aprovação)

```
PENDING ──► APPROVED (cria evento CONFIRMED automaticamente)
   │        DECLINED (motivo obrigatório)
   │        CANCELLED (só o solicitante ou SUPER_ADMIN)
   └──────► EXPIRED (automático quando expiresAt passa)
```

- O pedido tem `requestedStartAt/EndAt`, `suggestedSlots` opcionais e `expiresAt` opcional.
- A aprovação cria o evento **dentro da mesma transação**; a UI deve navegar para o evento criado.
- Recusar exige motivo; reagendar um pedido PENDING só altera a proposta (não cria evento).
- Pedidos EXPIRED não podem ser decididos; na listagem, mostrá-los como "Expirado".

## Privacidade de eventos

- Eventos `isPrivate` são mascarados para quem tem apenas escopo `read`: título aparece como "Indisponível", sem descrição, participantes nem local.
- A UI **nunca deve inferir** dados mascarados; exibe exatamente o que a API devolve.
- Apenas SUPER_ADMIN e utilizadores com escopo `write` veem o conteúdo real.

## Prioridades

`LOW`, `NORMAL`, `HIGH`, `URGENT` — com peso visual (badge/ícone) em listas e agenda.

## Papéis e o que a UI deve mostrar

| Papel | Experiência esperada |
| ----- | -------------------- |
| SUPER_ADMIN | Tudo: gestão de utilizadores, papéis, permissões, auditoria, todas as agendas. |
| ADMIN | Como SUPER_ADMIN sem bypass de escopo por agenda. |
| EXECUTIVE | Leitura: agenda própria, eventos, disponibilidade, pessoas, locais. |
| SECRETARY | Gestão total de agendas/eventos/pessoas/locais/pedidos — o "power user" da plataforma. |
| RECEPTIONIST | Cria eventos e pedidos, vê agendas/pessoas/locais (leitura). |
| MEMBER | Leitura básica (agenda, eventos, disponibilidade, pessoas). |

Regra de ouro: **a UI esconde o que o papel não pode fazer** (botões, menu, abas) com base nas permissões do token — mas a segurança é sempre validada no servidor.

## Regras de negócio transversais

1. **Multi-tenancy estrito** — nenhum dado de outra organização pode aparecer na UI; o token carrega `organizationId`.
2. **Horários** — o servidor trabalha com UTC (ISO 8601). A UI mostra sempre no fuso local do utilizador, com indicação clara de datas.
3. **Registo em passado** — criar eventos no passado é rejeitado (`EVENT_IN_PAST`).
4. **Cancelamento/postergação exigem motivo** (mín. 3 caracteres) — obrigatório no formulário.
5. **Margens** — inteiros ≥ 0 (minutos). Valores sugeridos: preparação 15, fecho 15, atraso 10.
6. **Soft delete** — apagar eventos/locais é soft delete; não existem "restaurar" na UI (pode surgir depois).
7. **Auditoria** — ações sensíveis ficam registadas; utilizadores com `audit:read` podem consultar.
8. **Sessões** — access token ~15m, refresh token 7d com rotação. A UI deve renovar silenciosamente e deslogar quando a sessão expira. O refresh token vive em cookie via **js-cookie**; o access token apenas em memória (ver [02 — Integração](02-integracao-api.md)).
9. **Feedback de ações** — toda mutação concluída com sucesso/erro mostra um **toast (Sonner)**; erros de domínio (conflitos, validação, permissões) usam toast com ação quando aplicável (ver [03 — UI/UX](03-ui-ux.md)).
10. **Listas ricas** — listas com ordenação, pesquisa, paginação e exportação usam **DataTables React** com i18n PT-PT; a paginação server-side respeita o contrato `meta` da API (ver [04 — Ferramentas](04-ferramentas-stack.md)).
11. **Exportação PDF (jsPDF)** — agenda do dia/semana, detalhe de evento e listas podem ser exportados em PDF; o PDF **só contém dados que o utilizador tem direito de ver** (eventos privados mascarados, sem dados de outras organizações) e a geração tem testes obrigatórios (Regra 22 do [07 — Regras do projeto](07-regras-do-projeto.md)).

## Fluxos de utilizador que a UI deve suportar

1. **Login** — email + password; recuperação de password (token devolvido na resposta em dev).
2. **Painel (Dashboard)** — hoje do utilizador: próximos eventos, agenda em destaque, pedidos pendentes de aprovação (para quem pode aprovar).
3. **Agenda (timeline)** — vista por dia/semana/mês + lista; navegação entre dias; saltar para "hoje".
4. **Criar/editar evento** — formulário completo (tipo, margens, prioridade, privacidade, local, participantes, permitir sobreposição); validação em tempo real; verificação de conflito.
5. **Operações de evento** — confirmar (DRAFT/REQUESTED), iniciar (→ IN_PROGRESS), completar, cancelar (motivo), postergar (novo horário + motivo), reagendar (novo horário + motivo); ver histórico.
6. **Pedidos de reunião** — criar, listar, aprovar (navega para o evento), recusar (motivo), reagendar proposta, cancelar; ver expirados.
7. **Pessoas** — CRUD; detalhe com agendas e acesso por escopo (conceder/revogar read/write).
8. **Locais** — CRUD com tipo e capacidade.
9. **Utilizadores** (admin) — CRUD, atribuição de papéis, ativar/suspender.
10. **Papéis e permissões** (admin) — consultar mapa papel→permissões; criar papéis personalizados.
11. **Auditoria** (audit:read) — tabela paginada com filtros por ação/recurso/ator (DataTables).
12. **Disponibilidade** — pedir "próximo horário livre" para uma pessoa; lista de slots livres num intervalo.
13. **Exportação PDF** — agenda do dia/semana, detalhe de evento e listas filtradas em PDF (jsPDF), respeitando privacidade e permissões (Regra transversal 11).

## Não fazer

- Não inventar funcionalidades fora da API existente (consultar [02 — Integração](02-integracao-api.md) para a lista de endpoints).
- Não mostrar dados mascarados de eventos privados.
- Não exportar em PDF dados que o utilizador não vê na UI (mascarados/privados).
- Não implementar estados POSTPONED/RESCHEDULED na UI como estados.
- Não permitir na UI o que a permissão do utilizador não permite (esconder, não desabilitar em cascata).