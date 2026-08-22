# Ecrã: Pedidos de reunião (`/pedidos`)

## 1. Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Pedidos de reunião |
| **Rota** | `/pedidos` (file route `/_app/pedidos/`) |
| **Tipo** | Página de listagem com ações inline (aprovar/recusar/reagendar/cancelar) + dialog de criação de pedido |
| **Acesso** | Layout privado `_app` com `authGuard`; item de navegação visível apenas com a permissão `meeting-request:read` (a rota em si não tem guarda de permissão própria — Não identificado na implementação atual.) |
| **Layout** | [AppLayout](../LAYOUTS.md) — Shell flex `h-dvh` sobre `bg-canvas`, sidebar desktop `w-60` (240px) ≥md, header `h-16`, `main` flex-1 com scroll independente e `mb-16`, MobileSidebar overlay `w-64` <md |
| **Permissões relacionadas** | Navegação: `meeting-request:read` (sidebar, ícone `ClipboardCheck`, label "Pedidos de reunião"). Papéis com esta permissão por omissão: SUPER_ADMIN, ADMIN, SECRETARY, EXECUTIVE, RECEPTIONIST, MEMBER. A autorização efetiva é validada no servidor. A UI não esconde botões por permissão — as ações aparecem para todos os registos PENDING |
| **Objetivo** | Gerir propostas de reunião enviadas e recebidas: filtrar pendentes/todas, criar novos pedidos com sugestão automática de horários livres e executar as ações aprovar, recusar (com motivo), propor novo horário e cancelar |
| **Ficheiros principais** | `src/routes/_app/pedidos/index.tsx`; `src/features/meeting-requests/pages/meeting-requests-page.tsx`; `src/features/meeting-requests/components/meeting-request-form.tsx`; `src/features/meeting-requests/components/available-slots-picker.tsx`; `src/features/meeting-requests/schemas.ts`; `src/features/meeting-requests/queries.ts`; `src/features/meeting-requests/api.ts`; `src/features/scheduling/api.ts` |
| **Componentes partilhados** | [PageHeader](../DESIGN-SYSTEM.md), Tabs/TabsList/TabsTrigger, Dialog family, AlertDialog family, Badge, Button, EmptyState, ErrorState, PageSkeleton, FormField, Input, Textarea, Select, DateTimePicker |

## 2. Descrição geral do layout

Página vertical dentro do `main` do AppLayout:

1. Contentor raiz `flex flex-col gap-4 p-4` (coluna única, espaçamento 16px, padding 16px).
2. `PageHeader` com título "Pedidos de reunião" (h1 `text-display-sm` = 32px/500), descrição "Propostas de reunião enviadas e recebidas." e ação primária "Novo pedido" à direita.
3. Filtro por tabs Radix (`TabsList` pill sobre `bg-surface-soft`): "Pendentes" (valor `PENDING`, tab default) e "Todos" (valor `ALL`). O valor controla o parâmetro `status` da query de listagem.
4. Listagem em coluna única `flex flex-col gap-3` (12px) — **não é grelha**: cada pedido é um bloco full-width `rounded-lg border border-border bg-background p-4` com:
   - Cabeçalho (título + agenda à esquerda, Badge de estado à direita);
   - Linha de metadados (data/hora + autor);
   - Descrição opcional;
   - Fila de 4 botões de ação quando o estado é `PENDING`.
5. Sem pedidos → `EmptyState` com ação "Criar pedido".
6. Dialogs montados ao nível da página: criação (`max-w-2xl`), Recusa, Reagendamento e AlertDialog de cancelamento.

## 3. Hierarquia visual

```
main (scroll próprio, mb-16)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader ─────────────────────────────────────────────
    │   ├─ h1 "Pedidos de reunião"              text-display-sm (32px/500)
    │   ├─ p  "Propostas de reunião enviadas…"  text-body-md (16px)
    │   └─ [Botão primário ▸ Plus "Novo pedido"] h-11
    ├── Tabs ┌──────────────────────────┐
    │        │ (Pendentes)  Todos       │ ← pill bg-surface-soft p-1
    │        └──────────────────────────┘
    ├── lista flex flex-col gap-3
    │   └── Pedido (card border rounded-lg p-4)
    │       ├─ linha 1: título (font-medium) + agenda · Badge estado
    │       ├─ linha 2: 🕐 dd/MM/yyyy HH:mm – HH:mm · "por {nome}"
    │       ├─ descrição (opcional)
    │       └─ se PENDING: [Aprovar] [Propor novo horário] [Recusar] [Cancelar]
    ├── EmptyState "Sem pedidos" (+ botão "Criar pedido")
    ├── Dialog "Novo pedido de reunião" (max-w-2xl, MeetingRequestForm
    │   + AvailableSlotsPicker)
    ├── Dialog "Recusar pedido" (motivo obrigatório)
    ├── Dialog "Propor novo horário" (início/fim propostos)
    └── AlertDialog "Cancelar pedido" (max-w-md)
```

## 4. Estrutura dos componentes (Tailwind → px reais)

### PageHeader
Ver documento das Agendas (componente partilhado idêntico): `pb-6 border-b border-hairline`, título 32px/500 `text-ink`, descrição `text-body-md text-muted` (#6a6a6a), ações `gap-3`.

### Botão "Novo pedido"
`Button primary md`: `h-11 px-5` (44px de altura, 20px horizontal), texto `text-button` 14px/600, `rounded-md` (12px), fundo `#0a0a0a`, hover `#1a1a1a`; ícone `Plus` 16px `aria-hidden`.

### Tabs de filtro
- `TabsList`: `inline-flex items-center gap-1 rounded-lg bg-surface-soft p-1` → container pill radius 16px, padding 4px, gap 4px, fundo `#faf5e8`.
- `TabsTrigger`: `px-4 py-2 text-nav-link font-medium` → padding 16px/8px, texto Inter 14px/1.4/500; inativo `text-muted` (#6a6a6a) com hover `text-ink`; ativo `data-[state=active]:bg-canvas data-[state=active]:text-ink data-[state=active]:shadow-sm` (fundo `#fffaf0`, sombra subtil); `rounded-md` (12px); foco `outline-ring`.
- Valores: `PENDING`→"Pendentes", `ALL`→"Todos". Sem conteúdo de `TabsContent` — o valor só alimenta a query.

### Cartão de pedido
- Raiz: `flex flex-col gap-3 rounded-lg border border-border bg-background p-4` → coluna, gap 12px, radius 16px, borda `#e5e5e5`, fundo `#fffaf0` (alias `background`), padding 16px.
- Linha superior: `flex flex-wrap items-start justify-between gap-2`
  - Esquerda (`min-w-0`): `<p class="font-medium">` com `request.title` (16px/500) e `<p class="text-sm text-muted-foreground">` com `request.calendar?.name ?? 'Agenda'` (14px).
  - Direita: `Badge` de estado com tone mapeado: `PENDING`→`warning`, `APPROVED`→`success`, `DECLINED`→`destructive`, restantes (`CANCELLED`, `EXPIRED`)→`muted`. Label de `MEETING_REQUEST_STATUS_LABELS`: Pendente/Aprovado/Recusado/Cancelado/Expirado.
- Linha de metadados: `flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground`
  - Ícone `CalendarClock` 16px `aria-hidden` + `{formatDate(start)} {formatTime(start)} – {formatTime(end)}` → formato real `dd/MM/yyyy HH:mm – HH:mm` (date-fns, locale pt).
  - `por {request.requester.name}` quando existe requester.
- Descrição (se existir): `<p class="text-sm text-muted-foreground">`.
- Ações (só `status === 'PENDING'`): `flex flex-wrap gap-2` (8px), todos `size="sm"` → `h-8 px-3` (32px de altura, 12px horizontal), texto `text-button` 14px/600, `gap-1.5` (6px) entre ícone e label:
  - "Aprovar" — `primary`, ícone `Check` 16px; `loading={approveMutation.isPending}`; chama `approveMutation.mutateAsync(request.id)` diretamente.
  - "Propor novo horário" — `outline`, ícone `RotateCcw` 16px; abre RescheduleDialog.
  - "Recusar" — `outline`, ícone `X` 16px; abre DeclineDialog.
  - "Cancelar" — `ghost`, sem ícone; abre AlertDialog de cancelamento.

### Dialog base
Ver [Dialogs](../DESIGN-SYSTEM.md#drawers-dialogs). Medidas reais usadas nesta página:
- Overlay `fixed inset-0 z-50 bg-black/40`; content centrado `w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] rounded-xl border border-hairline bg-canvas`.
- Header `px-6 py-4 border-b` com fecho `X` 32×32px + `sr-only "Fechar"`; corpo único com scroll `p-6`.
- Larguras: criação `max-w-2xl` (672px); recusa e reagendamento `max-w-lg` (512px); AlertDialog de cancelamento `max-w-md` (448px).

## 5. Medidas e espaçamentos

| Elemento | Token/classe | Valor real |
| --- | --- | --- |
| Padding da página / gaps verticais | `p-4` / `gap-4` | 16px |
| Gap entre cartões da lista | `gap-3` | 12px |
| Padding interno do cartão | `p-4` | 16px |
| Gap interno do cartão | `gap-3` | 12px |
| Altura botão primário ("Novo pedido") | `h-11 px-5` | 44px / 20px |
| Altura botões de ação dos pedidos | `h-8 px-3` (sm) | 32px / 12px |
| Altura inputs/selects dos formulários | `h-11` | 44px |
| Altura select de hora do DateTimePicker | `w-28` | 112px |
| Padding dos triggers das tabs | `px-4 py-2` (container `p-1`) | 16px/8px (4px) |
| Radius cartões/listas | `rounded-lg` | 16px |
| Radius dialogs | `rounded-xl` | 24px |
| Radius botões/inputs/chips | `rounded-md` | 12px |
| Ícones lucide | `size-4` | 16px |
| Textarea descrição/recusa | `min-h-24` | altura mínima 96px |
| Container do AvailableSlotsPicker | `p-3` | 12px |

## 6. Tipografia

| Elemento | Classe/token | Real |
| --- | --- | --- |
| Título da página | `text-display-sm` | Inter 32px / 1.15 / 500 |
| Título no header do AppLayout | `text-title-md` | 18px / 1.4 / 600 (ver [AppLayout](../LAYOUTS.md)) |
| Descrição da página | `text-body-md` | 16px / 1.55 / 400 |
| Título do pedido no cartão | `font-medium` (sem token de tamanho) | aprox. 16px / 500 |
| Agenda do pedido / metadados / descrição | `text-sm` / `text-muted-foreground` | 14px / 1.55 |
| Título dos dialogs | `DialogTitle` → `text-title-md font-semibold` | 18px / 600 |
| Descrição dos dialogs | `DialogDescription` → `text-body-sm` | 14px / 400 |
| Labels de formulário + erro | `Label`; erro `text-caption text-error` | aprox. 14px/500; erro 13px/500 |
| Tabs | `text-nav-link` | 14px / 1.4 / 500 |
| Botões | `text-button` | 14px / 600 |
| Chips de horários sugeridos | `text-xs` | 12px / 1.33 |

Fonte da aplicação: **Inter**.

## 7. Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo geral/cartões/dialogs | `canvas` / `background` | `#fffaf0` |
| Fundo tabs inativas | `surface-soft` | `#faf5e8` |
| Fundo tab ativa | `canvas` + `shadow-sm` | `#fffaf0` |
| Bordas (cartões, inputs, chips) | `border-border` / `hairline` | `#e5e5e5` |
| Texto principal | `ink` | `#0a0a0a` |
| Texto secundário | `muted` / `muted-foreground` | `#6a6a6a` |
| Placeholder | `muted-soft` | `#9a9a9a` |
| Badge Pendente (warning) | `warning` | fundo `#f59e0b` a 15%, texto `#f59e0b` |
| Badge Aprovado (success) | `success` | fundo `#22c55e` a 15%, texto `#22c55e` |
| Badge Recusado (destructive) | `error` | fundo `#ef4444` a 15%, texto `#ef4444` |
| Badge Cancelado/Expirado (muted) | `surface-card` + `muted` | `#f5f0e0` / `#6a6a6a` |
| Botão destrutivo (Recusar pedido / Cancelar pedido) | `error` | `#ef4444`, hover `red-600` |
| Hover dos chips de slots | `hover:bg-muted` | cinza neutro do Tailwind (Não identificado na implementação atual. valor exato não definido no config) |
| Overlay dialogs | `bg-black/40` | preto a 40% |
| Footer do AlertDialog | `bg-surface-soft` | `#faf5e8` |

Badges: `rounded-pill` (9999px), `px-2.5 py-0.5` (10px/2px), `text-caption` (13px/500).

## 8. Formulários

### 8.1 MeetingRequestForm (dialog "Novo pedido de reunião")

React Hook Form + `zodResolver(meetingRequestFormSchema)`, `noValidate`. Container `flex flex-col gap-4`.

Schema Zod exacto (`schemas.ts`):

```ts
export const meetingRequestFormSchema = z
  .object({
    calendarId: z.string().uuid('Selecione a agenda'),
    title: z.string().trim().min(1, 'Título obrigatório').max(200),
    description: z.string().max(2000).optional(),
    requestedStartAt: z.string().min(1, 'Data de início obrigatória'),
    requestedEndAt: z.string().min(1, 'Data de fim obrigatória'),
    expiresAt: z.string().optional()
  })
  .refine((values) => new Date(values.requestedEndAt) > new Date(values.requestedStartAt), {
    message: 'O fim deve ser posterior ao início',
    path: ['requestedEndAt']
  })
```

Campos campo a campo:

| Campo | Label | Controlo | Obrigatório | Default | Notas |
| --- | --- | --- | --- | --- | --- |
| `calendarId` | "Agenda" | `Select` Radix, placeholder "Selecione a agenda"; opções = prop `calendars` (resultado de `useCalendars()` → `GET /calendars`) | Sim — erro "Selecione a agenda" (uuid inválido ou vazio) | `''` | Controla a visibilidade do AvailableSlotsPicker |
| `title` | "Assunto" | `Input`, placeholder "Assunto da reunião", `autoFocus` | Sim — erros "Título obrigatório" ou limite 200 caracteres | `''` | — |
| `description` | "Descrição" | `<textarea>` nativa, classes `min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring`, placeholder "Descrição (opcional)" | Não (`max(2000)` sem mensagem custom) | `''` | Usa textarea nativa (não o componente `Textarea`) |
| `requestedStartAt` | "Início proposto" | `DateTimePicker` (DatePicker + Select de hora `w-28` `aria-label="Hora"`, passo 15min) ligado via `Controller`; guarda ISO string | Sim — erro "Data de início obrigatória" | `new Date().toISOString()` | — |
| `requestedEndAt` | "Fim proposto" | Igual ao anterior | Sim — erro "Data de fim obrigatória"; refine: "O fim deve ser posterior ao início" (anexado a este campo) | `new Date(Date.now() + 60 * 60_000).toISOString()` (agora + 1h) | Grid `grid gap-4 sm:grid-cols-2` com o início |
| `expiresAt` | "Válido até (opcional)" | `DateTimePicker` com `enableTime={false}` (apenas data) | Não | `''` | — |

AvailableSlotsPicker (renderizado condicionalmente sob os campos de data, quando `watch('calendarId')` tem valor):

- Props calculadas: `dayIso = watch('requestedStartAt') || new Date().toISOString()`; `durationMinutes = Math.max(5, Math.round((end − start)/60_000) || 60)`; `onPick` faz `setValue('requestedStartAt', start, { shouldValidate: true })` e o equivalente para o fim.
- Detalhe completo na secção 10.

Rodapé do form: `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` — "Cancelar" (outline) + "Enviar pedido" (primário, `loading={busy}`).

Payload submetido: o próprio objeto validado `{ calendarId, title, description?, requestedStartAt, requestedEndAt, expiresAt? }` → `POST /meeting-requests`.

### 8.2 Recusa — DeclineDialog

Definido inline na página como componente interno; RHF + `zodResolver(declineFormSchema)`.

```ts
export const declineFormSchema = z.object({
  reason: z.string().trim().min(3, 'Motivo obrigatório (mínimo 3 caracteres)').max(500)
})
```

| Campo | Label | Controlo | Obrigatório | Default |
| --- | --- | --- | --- | --- |
| `reason` | "Motivo" | Componente `Textarea` (`min-h-24` 96px, placeholder "Motivo da recusa", `autoFocus`) | Sim — erro "Motivo obrigatório (mínimo 3 caracteres)" (<3 após trim) ou limite 500 caracteres | `''` |

- Título: "Recusar pedido"; descrição: "Indique o motivo da recusa."
- Form `flex flex-col gap-4`; rodapé `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`: botão outline "Voltar" + botão **destructive** "Recusar pedido" (`type="submit"`, `loading={declineMutation.isPending}`).
- Sucesso: `POST /meeting-requests/{id}/decline` com `{ reason }` e fecha o dialog.

### 8.3 Reagendar — RescheduleDialog

Componente interno; RHF + `zodResolver(rescheduleRequestFormSchema)`.

```ts
export const rescheduleRequestFormSchema = z
  .object({
    requestedStartAt: z.string().min(1, 'Data de início obrigatória'),
    requestedEndAt: z.string().min(1, 'Data de fim obrigatória')
  })
  .refine((values) => new Date(values.requestedEndAt) > new Date(values.requestedStartAt), {
    message: 'O fim deve ser posterior ao início',
    path: ['requestedEndAt']
  })
```

Campos em `grid gap-4 sm:grid-cols-2`:

| Campo | Label | Controlo | Default |
| --- | --- | --- | --- |
| `requestedStartAt` | "Início proposto" | `DateTimePicker` via `Controller` | `new Date().toISOString()` |
| `requestedEndAt` | "Fim proposto" | `DateTimePicker` via `Controller` | `new Date(Date.now() + 60 * 60_000).toISOString()` (agora + 1h) |

- Título: "Propor novo horário"; descrição: "Proponha um novo horário para este pedido."
- Nota: os defaults são recalculados a partir da data corrente — não pré-preenchem com os horários atuais do pedido.
- Rodapé: outline "Voltar" + primário "Propor novo horário" (`loading={rescheduleMutation.isPending}`).
- Sucesso: `POST /meeting-requests/{id}/reschedule` com `{ requestedStartAt, requestedEndAt }` e fecha o dialog.

### 8.4 Cancelamento — AlertDialog (sem formulário)

Confirmação simples; ver secção 9.4.

## 9. Dialogs

### 9.1 Novo pedido de reunião
- `DialogContent className="max-w-2xl"` (672px).
- Título: "Novo pedido de reunião"; descrição: "Envie uma proposta de reunião para uma agenda."
- Conteúdo: `MeetingRequestForm` com `calendars={calendars}` (da query `useCalendars`), `busy={createMutation.isPending}`; sucesso fecha (`setCreateOpen(false)`).

### 9.2 Recusar pedido
- `max-w-lg` (512px). Aberto por `recusing`… estado `declining` (pedido selecionado); `Dialog open={declining !== null}`.
- Ver detalhe na secção 8.2.

### 9.3 Propor novo horário
- `max-w-lg` (512px). `Dialog open={rescheduling !== null}`.
- Ver detalhe na secção 8.3.

### 9.4 Cancelar pedido (AlertDialog)
- `AlertDialogContent` `max-w-md` (448px); footer fixo `bg-surface-soft border-t px-6 py-4`.
- Título: "Cancelar pedido"; descrição: `Tem a certeza que pretende cancelar o pedido “{cancelling?.title}”?` (aspas curvas “”).
- Footer (`AlertDialogFooter`, `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`):
  - Cancel → Button outline "Voltar";
  - Action → Button destructive "Cancelar pedido" com `loading={cancelMutation.isPending}`; onClick executa `cancelMutation.mutateAsync(cancelling.id)` e fecha imediatamente.

## 10. Componentes interativos

### AvailableSlotsPicker (`available-slots-picker.tsx`)

Container: `flex flex-col gap-2 rounded-lg border border-dashed border-border p-3` (coluna, gap 8px, radius 16px, borda tracejada, padding 12px).

- **Botão "Sugerir horários livres"**: `Button variant="outline" size="sm"` com `self-start` (não estica), ícone `Sparkles` 16px `aria-hidden`, `loading={loading}`. onClick (`handleFind`): `setLoading(true)` + `mutation.mutateAsync().finally(() => setLoading(false))`.
- **Pesquisa** (`useMutation` local):
  - `businessRange(dayIso)`: converte o dia de `requestedStartAt` num intervalo local das **08:00 às 20:00** desse dia (`from.setHours(8,0,0,0)`, `to.setHours(20,0,0,0)`) em ISO; data inválida lança erro `'Indique uma data válida.'`.
  - Chama `findAvailableSlots({ calendarId, from, to, durationMinutes, stepMinutes: 15 })` → `POST /scheduling/available-slots` (`src/features/scheduling/api.ts`), resposta `{ slots: Array<{ from, until }>, count }`.
  - Erro: toast sonner com `error.message` (ApiError) ou fallback `'Não foi possível obter horários.'`.
- **Estado vazio** (slots carregados, 0 resultados): parágrafo "Sem horários livres neste dia." (`text-sm text-muted-foreground`).
- **Chips de slots**: `slots.slice(0, 12)` (máximo 12 sugestões apresentadas), `flex flex-wrap gap-1.5` (6px). Cada chip é um `<button type="button">` com classes `rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-muted` (padding 8px/4px, texto 12px, radius 12px, hover com transição de cor). Label: hora de início e fim do slot em `toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })`, separadas por " – ".
  - **Clique**: calcula `end = from + durationMinutes` (ISO) e chama `onPick(slot.from, end)` → `setValue` nos campos `requestedStartAt`/`requestedEndAt` com validação imediata.
  - Estados: hover (`hover:bg-muted`) e loading do botão principal (spinner + disabled via Button); os chips não têm estado disabled/loading dedicado nem `aria-label` extra (Não identificado na implementação atual. para feedback de foco além do outline nativo).

### Outros interativos

| Componente | Interação | Detalhe |
| --- | --- | --- |
| Tabs Pendentes/Todos | `onValueChange` | Muda `tab` (`PENDING`/`ALL`) → refetch com filtro `status` |
| "Aprovar" | click direto no cartão | Sem dialog; executa mutation e mostra toast; spinner no próprio botão enquanto pendente |
| Botões "Recusar"/"Propor novo horário"/"Cancelar" | click | Definem o pedido em estado (`declining`/`rescheduling`/`cancelling`) e abrem o dialog correspondente |
| Selects de agenda/utilizador | Radix Select | Trigger 44px, conteúdo `max-h-72` (288px) com scroll |
| DateTimePicker | DatePicker + Select hora | Passo de minutos 15 (`minutesStep` default); `aria-label="Hora"` no select de tempo |
| Todos os `Button` | loading | `aria-busy`, `disabled`, spinner CSS 16px integrado |

## 11. Fluxos de dados

API client: `src/core/http/api-client.ts`. Feature: `src/features/meeting-requests/api.ts` + `queries.ts` (queries e mutations no mesmo ficheiro).

| Ação | Endpoint | Hook | Sucesso (toast sonner) | Erro (toast sonner) |
| --- | --- | --- | --- | --- |
| Listar pedidos | `GET /meeting-requests?status={PENDING\|ALL}&limit=100` | `useMeetingRequests({ status: tab })`, queryKey `['meeting-requests', filters]` | — | ErrorState na página |
| Criar pedido | `POST /meeting-requests` body do MeetingRequestForm | `useCreateMeetingRequest` | "Pedido de reunião criado." | mensagem da API ou "Não foi possível criar o pedido." |
| Aprovar | `POST /meeting-requests/{id}/approve` body `{}` | `useApproveMeetingRequest` | "Pedido aprovado. Evento criado." | conflito (ApiError `EVENT_CONFLICT`): "O horário proposto entra em conflito com outro compromisso." com descrição "Reagende a proposta ou escolha outro horário."; outros: mensagem da API ou "Não foi possível aprovar o pedido." |
| Recusar | `POST /meeting-requests/{id}/decline` body `{ reason }` | `useDeclineMeetingRequest` | "Pedido recusado." | mensagem da API ou "Não foi possível recusar o pedido." |
| Reagendar | `POST /meeting-requests/{id}/reschedule` body `{ requestedStartAt, requestedEndAt }` | `useRescheduleMeetingRequest` | "Proposta reagendada." | mensagem da API ou "Não foi possível reagendar a proposta." |
| Cancelar | `POST /meeting-requests/{id}/cancel` body `{}` | `useCancelMeetingRequest` | "Pedido cancelado." | mensagem da API ou "Não foi possível cancelar o pedido." |
| Sugerir horários | `POST /scheduling/available-slots` body `{ calendarId, from, to, durationMinutes, stepMinutes: 15 }` | `useMutation` local no picker | — (preenche os chips) | mensagem da API ou "Não foi possível obter horários." |

Invalidações (`invalidateRequests`): após qualquer mutation de pedidos são invalidadas as query keys `['meeting-requests']` e `['events']`; no sucesso da aprovação, se a resposta incluir `eventId`, é também invalidada `['events', 'detail', eventId]`.

Polling: `useMeetingRequests` usa `refetchInterval` de **60 segundos** enquanto existir algum pedido com `status === 'PENDING'` nos dados; caso contrário não refresca automaticamente.

Dependências auxiliares: `useCalendars()` → `GET /calendars` (queryKey `['calendars']`, staleTime 15s) alimenta o select "Agenda" do formulário de criação.

Tipos relevantes (`shared/types/api-types.ts`): `MeetingRequest` inclui `id, title, description, requestedStartAt, requestedEndAt, status, expiresAt, requester?, calendar?`, entre outros.

## 12. Estados do ecrã

| Estado | Renderização |
| --- | --- |
| Loading | `<PageSkeleton />`: skeleton título `h-10 w-64 rounded-xl` + dois skeletons `h-10 w-32 rounded-md` + 4 linhas `h-20 w-full rounded-lg`, `aria-busy="true"`, `aria-label="A carregar conteúdo"` |
| Erro | `<ErrorState onRetry={() => refetch()} />`: `role="alert"`, fundo `error/5`, ícone TriangleAlert 40px, mensagem "Não foi possível carregar os dados.", botão "Tentar novamente" |
| Vazio | `<EmptyState title="Sem pedidos" description="Não existem pedidos de reunião nesta lista." action={<Button>▸Plus "Criar pedido"</Button>} />` — abre o dialog de criação |
| Picker sem resultados | "Sem horários livres neste dia." |
| Mutations pendentes | Spinners nos próprios botões (`loading`); nenhum bloqueio global |
| Feedback | Toasts sonner com os textos exactos da secção 11 |

## 13. Responsividade

Apenas classes responsivas existentes nesta página:

- Grid dos campos início/fim (form de criação e de reagendamento): `grid gap-4 sm:grid-cols-2` → 1 coluna <640px, 2 colunas ≥640px.
- Rodapés dos formulários: `flex-col-reverse gap-2 sm:flex-row sm:justify-end` <640px vs ≥640px.
- Cartões de pedido e filas internas usam `flex-wrap` (`justify-between gap-2`, `items-center gap-x-4 gap-y-1`, `flex-wrap gap-2` nas ações) — adaptação por wrapping, não por breakpoints.
- Restantes breakpoints vêm do AppLayout (sidebar/mobile sidebar) — ver [AppLayout](../LAYOUTS.md).

## 14. Acessibilidade

Elementos reais encontrados no código:

- `aria-hidden` em todos os ícones decorativos (Plus, Check, X, RotateCcw, CalendarClock, Sparkles, X dos dialogs).
- Dialogs/AlertDialog Radix: focus trap, `DialogTitle`/`DialogDescription` associados, botão fechar com `sr-only "Fechar"`.
- Erros de formulário: `<p role="alert" id="{campo}-error">` + `aria-describedby` via `FormField`; labels ligadas por `htmlFor`.
- `autoFocus` no Input "Assunto" e na Textarea "Motivo".
- `aria-busy` nos botões em loading; foco visível global (`focus-visible:outline-2 offset-2`).
- `ErrorState` com `role="alert"`; PageSkeleton com `aria-busy` e `aria-label`.
- Tabs Radix gerem `role="tablist"/"tab"/"tabpanel"` e navegação por setas (comportamento da primitiva).
- Chips do AvailableSlotsPicker são `<button>` reais mas sem `aria-label` adicional (texto visível é a própria label).
- Sidebar: `nav aria-label="Navegação principal"` e `aria-current="page"` (AppLayout).

## 15. Dependências

- TanStack Router (`createFileRoute('/_app/pedidos/')`) + layout `_app` com `authGuard`.
- TanStack Query: `useMeetingRequests` (com polling condicional de 60s), `useCreateMeetingRequest`, `useApproveMeetingRequest`, `useDeclineMeetingRequest`, `useRescheduleMeetingRequest`, `useCancelMeetingRequest`; `useCalendars` (feature calendar) para o select de agendas; mutation local no AvailableSlotsPicker.
- `react-hook-form` + `@hookform/resolvers/zod` + `zod` (`meetingRequestFormSchema`, `declineFormSchema`, `rescheduleRequestFormSchema`).
- Radix: Dialog, AlertDialog, Tabs, Select (via componentes partilhados).
- `lucide-react`: Plus, Check, X, RotateCcw, CalendarClock, Sparkles (+ Menu/X no shell e dialogs).
- `sonner` (toasts), `date-fns` + locale pt (`formatDate`/`formatTime`), `@/app/page-title` (`usePageTitle('Pedidos de reunião')`).
- Constantes: `MEETING_REQUEST_STATUS_LABELS`; tipos `MeetingRequest`, `CalendarSummary`.

Nota de implementação: `DeclineDialog` e `RescheduleDialog` são definidos como componentes dentro do corpo de `MeetingRequestsPage` (recriados a cada render da página).

## 16. Estrutura visual final

```
╔══════════════════════════════════════════════════════════════════╗
║ AppLayout (h-dvh, bg-canvas #fffaf0)                             ║
║ ┌──────────┬─────────────────────────────────────────────────┐   ║
║ │ Sidebar  │ Header h-16 · "Pedidos de reunião" (18px/600)   │   ║
║ │ w-60 ≥md ├─────────────────────────────────────────────────┤   ║
║ │          │ main (scroll próprio, mb-16)                    │   ║
║ │ ▸Pedidos │ Pedidos de reunião                  [＋Novo     │   ║
║ │ de       │ Propostas de reunião enviadas…       pedido]   │   ║
║ │ reunião  │ ┌───────────────────────────┐                    │   ║
║ │          │ │ (Pendentes) │ Todos       │ ← tabs pill       │   ║
║ │          │ └───────────────────────────┘                    │   ║
║ │          │ ┌──────────────────────────────────────────────┐ │   ║
║ │          │ │ Reunião com X            [Pendente] (amber)  │ │   ║
║ │          │ │ Agenda do Gabinete                           │ │   ║
║ │          │ │ 🕐 22/08/2026 09:00 – 10:00 · por Ana        │ │   ║
║ │          │ │ [✓ Aprovar][↺ Propor novo horário]           │ │   ║
║ │          │ │ [✕ Recusar] [Cancelar]                       │ │   ║
║ │          │ └──────────────────────────────────────────────┘ │   ║
║ └──────────┴─────────────────────────────────────────────────┘   ║
╚══════════════════════════════════════════════════════════════════╝

Dialog "Novo pedido de reunião" (max-w-2xl)
┌──────────────────────────────────────────────────┐
│ Novo pedido de reunião                        ✕ │
│ Envie uma proposta de reunião para uma agenda.   │
│──────────────────────────────────────────────────│
│ Agenda*      [Selecione a agenda ▼]              │
│ Assunto*     [Assunto da reunião            ]    │
│ Descrição    [Descrição (opcional)          ]    │
│ Início proposto*[📅][09:00▼] Fim proposto*[📅][…] │
│ ┌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┐    │
│ ╎ ✨ Sugerir horários livres                ╎    │
│ ╎ [09:00 – 10:00] [10:15 – 11:15] … (≤12)   ╎    │
│ └╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘    │
│ Válido até (opcional)  [📅]                      │
│                     [Cancelar] [Enviar pedido]   │
└──────────────────────────────────────────────────┘

Dialog "Recusar pedido" (512px)   Dialog "Propor novo horário" (512px)
┌──────────────────────────┐      ┌──────────────────────────────────┐
│ Recusar pedido        ✕ │      │ Propor novo horário           ✕ │
│ Indique o motivo…        │      │ Proponha um novo horário…        │
│ Motivo*                  │      │ Início proposto*[…] Fim*[…]      │
│ [Motivo da recusa     ]  │      │                                  │
│ [                 ]      │      │ [Voltar] [Propor novo horário]   │
│ [Voltar][Recusar pedido] │      └──────────────────────────────────┘
└──────────────────────────┘

AlertDialog "Cancelar pedido" (448px)
┌────────────────────────────────────┐
│ Cancelar pedido                    │
│ Tem a certeza que pretende         │
│ cancelar o pedido “X”?             │
│────────────────────────────────────│
│ (bg surface-soft)                  │
│        [Voltar] [Cancelar pedido]  │
└────────────────────────────────────┘
```
