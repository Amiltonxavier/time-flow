# Ecrã: Agendas (`/calendarios`)

## 1. Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Agendas |
| **Rota** | `/calendarios` (file route `/_app/calendarios/`) |
| **Tipo** | Página de gestão (CRUD em grelha de cards + dialogs) |
| **Acesso** | Layout privado `_app` com `authGuard`; item de navegação visível apenas com a permissão `calendar:update` (a rota em si não tem guarda de permissão própria — Não identificado na implementação atual.) |
| **Layout** | [AppLayout](../LAYOUTS.md) — Shell flex `h-dvh` sobre `bg-canvas`, sidebar desktop `w-60` (240px) ≥md, header `h-16`, `main` flex-1 com scroll independente e `mb-16`, MobileSidebar overlay `w-64` <md |
| **Permissões relacionadas** | Navegação: `calendar:update` (sidebar, ícone `CalendarDays`, label "Agendas"). Papéis com esta permissão por omissão: SUPER_ADMIN, ADMIN, SECRETARY. A autorização efetiva é validada no servidor |
| **Objetivo** | Gerir as agendas da organização: criar, editar, eliminar, gerir acessos de utilizadores (leitura/escrita) e definir horários de trabalho semanais |
| **Ficheiros principais** | `src/routes/_app/calendarios/index.tsx`; `src/features/calendar/pages/calendars-page.tsx`; `src/features/calendar/components/calendar-form.tsx`; `src/features/calendar/components/access-dialog.tsx`; `src/features/calendar/components/working-hours-dialog.tsx`; `src/features/calendar/api.ts`; `src/features/calendar/mutations.ts` |
| **Componentes partilhados** | [PageHeader](../DESIGN-SYSTEM.md), Card/CardHeader/CardTitle/CardContent, Dialog family, AlertDialog family, Badge, Button, EmptyState, ErrorState, PageSkeleton, CalendarForm interno (FormField, Input, Select, Switch) |

## 2. Descrição geral do layout

Página vertical simples dentro do `main` do AppLayout:

1. Contentor raiz `flex flex-col gap-4 p-4` (coluna única, espaçamento 16px, padding 16px).
2. `PageHeader` com título "Agendas" (h1 `text-display-sm` = 32px/500), descrição "Gestão de agendas, acessos e horários de trabalho." e ação primária "Nova agenda" à direita; borda inferior `border-hairline`.
3. Grelha de cards: `grid gap-4 md:grid-cols-2 xl:grid-cols-3`
   - `< 768px`: 1 coluna
   - `≥ 768px` (md): 2 colunas
   - `≥ 1280px` (xl): 3 colunas
   - Espaçamento entre cards: 16px (`gap-4`)
   - Sem largura máxima de contentor — a grelha ocupa toda a largura do `main`.
4. Cada agenda é um `Card` (fundo `bg-canvas #fffaf0`, borda `hairline #e5e5e5`, radius lg 16px) com cabeçalho (nome + Badge de tipo) e corpo (badges de estado + botões-ícone de ação).
5. Quando não há agendas, a grelha é substituída por um `EmptyState`.
6. Os dialogs (criar/editar/acessos/horário) e o AlertDialog de eliminação são montados ao nível da página.

## 3. Hierarquia visual

```
main (scroll próprio, mb-16)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader ──────────────────────────────────────────
    │   ├─ h1 "Agendas"                        text-display-sm (32px/500)
    │   ├─ p  "Gestão de agendas, acessos e…"  text-body-md (16px)
    │   └─ [Botão primário ▸ CalendarPlus "Nova agenda"]  h-11
    ├── grid gap-4 | md:grid-cols-2 | xl:grid-cols-3
    │   └── Card (por agenda)
    │       ├── CardHeader (px-6 py-4, border-b)
    │       │   ├─ Nome da agenda (truncate, ~16px)
    │       │   └─ Badge tipo (muted): Institucional/Profissional/Pessoal/Outro
    │       └── CardContent (p-6)
    │           ├─ esquerda: Badge "{n} acesso(s)" (info) · Badge "Padrão" (success)
    │           └── direita: [Clock] [KeyRound] [Pencil] [Trash2] (ghost icon 40×40)
    ├── Dialog "Nova agenda" / "Editar agenda" (max-w-lg, CalendarForm)
    ├── AccessDialog "Acessos — {nome}" (listagem + conceder/revogar)
    ├── WorkingHoursDialog "Horário de trabalho" (7 dias, switches + inputs time)
    └── AlertDialog "Eliminar agenda" (max-w-md)
```

## 4. Estrutura dos componentes (Tailwind → px reais)

### PageHeader
- Raiz: `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` → padding inferior 24px, borda `#e5e5e5`.
- Título: `text-display-sm font-medium tracking-tight text-ink` → Inter 32px, line-height 1.15, peso 500, cor `#0a0a0a`.
- Descrição: `mt-1 text-body-md text-muted` → 4px acima, 16px/1.55, peso 400, `#6a6a6a`.
- Ações: `flex flex-wrap items-center gap-3` (12px).

### Botão "Nova agenda"
- `Button variant="primary" size="md"`: `bg-ink text-on-primary hover:bg-body-strong` (#0a0a0a → hover #1a1a1a, texto branco), `h-11 px-5 text-button gap-2` → altura 44px, padding horizontal 20px, texto 14px/600, gap 8px.
- Base: `rounded-md` (12px), `font-semibold`, foco `outline-ink offset-2`, `aria-busy` quando loading.
- Ícone `CalendarPlus` `size-4` (16px) com `aria-hidden`.

### Card de agenda
- `Card`: `rounded-lg border border-hairline bg-canvas` → radius 16px, borda 1px `#e5e5e5`, fundo `#fffaf0`.
- `CardHeader`: `flex flex-col gap-1 px-6 py-4 border-b border-hairline` → padding 24px horizontal / 16px vertical, gap 4px.
- `CardTitle` com override `flex items-center justify-between text-base`: nome truncado à esquerda; Badge de tipo à direita. Tamanho final aprox. 16px (o `text-base` Tailwind sobrepõe o token `text-title-sm` do componente).
- `CardContent`: `p-6` (24px); linha `flex items-center justify-between gap-2` (8px).
- Badges de estado: `{n} acesso(s)` `tone="info"` quando `accesses.length > 0`; `Padrão` `tone="success"` quando `isDefault === true`. Ver Badge na secção Cores.
- Botões-ícone (direita): `Button variant="ghost" size="icon"` → `h-10 w-10` (40×40px), transparentes, hover `bg-surface-soft`; ícones lucide `size-4` (16px):
  - `Clock` — abre WorkingHoursDialog — `aria-label="Horário de {nome}"`
  - `KeyRound` — abre AccessDialog — `aria-label="Acessos de {nome}"`
  - `Pencil` — abre dialog de edição — `aria-label="Editar {nome}"`
  - `Trash2` — abre AlertDialog de eliminação — `aria-label="Eliminar {nome}"`, com classe extra `text-destructive` (#ef4444)

### Dialog base (DialogContent partilhado)
Ver [Dialogs](../DESIGN-SYSTEM.md#drawers-dialogs). Medidas reais usadas nesta página:
- Overlay: `fixed inset-0 z-50 bg-black/40` (preto a 40%).
- Content: centrado (`left-1/2 top-1/2 -translate-*`), `w-[calc(100%-2rem)] max-w-lg` (largura máx. 512px), `max-h-[calc(100dvh-2rem)]`, `rounded-xl` (24px), borda hairline, fundo canvas.
- Header: faixa `px-6 py-4 border-b border-hairline` com botão fechar `X` absoluto `right-4 top-4`, `h-8 w-8` (32×32px), `rounded-md`, `sr-only "Fechar"`.
- Corpo: `overflow-y-auto p-6` (única zona com scroll, padding 24px).

## 5. Medidas e espaçamentos

| Elemento | Token/classe | Valor real |
| --- | --- | --- |
| Padding da página | `p-4` | 16px |
| Gap vertical entre blocos | `gap-4` | 16px |
| Gap da grelha de cards | `gap-4` | 16px |
| Padding do CardHeader | `px-6 py-4` | 24px / 16px |
| Padding do CardContent | `p-6` | 24px |
| Altura botão primário | `h-11` | 44px |
| Altura botões-ícone | `h-10 w-10` | 40×40px |
| Ícones lucide | `size-4` / `size-10` | 16px / 40px |
| Radius card/dialog/alert | `rounded-lg` / `rounded-xl` | 16px / 24px |
| Radius botões/inputs | `rounded-md` | 12px |
| Altura Input/SelectTrigger | `h-11` | 44px |
| Altura Switch | `h-6 w-11` (thumb `size-5`) | 24×44px (polegar 20px) |

## 6. Tipografia

| Elemento | Classe/token | Real |
| --- | --- | --- |
| Título da página (h1 no PageHeader) | `text-display-sm` | Inter 32px / 1.15 / 500 / tracking −0.016em |
| Título do header do AppLayout ("Agendas") | `text-title-md` | 18px / 1.4 / 600 (ver [AppLayout](../LAYOUTS.md)) |
| Descrição da página | `text-body-md` | 16px / 1.55 / 400 |
| Título dos cards | `text-title-sm` + override `text-base` | aprox. 16px |
| Título dos dialogs | `DialogTitle` → `text-title-md font-semibold` | 18px / 600 |
| Descrição dos dialogs | `DialogDescription` → `text-body-sm` | 14px / 1.55 / 400 |
| Labels de formulário | `Label` (ver DESIGN-SYSTEM) | aprox. 14px / 500 |
| Mensagem de erro de campo | `text-caption text-error` | 13px / 1.4 / 500 |
| Texto do botão | `text-button` | 14px / 1.0 / 600 |

Fonte da aplicação: **Inter** (`font-sans` no `tailwind.config.ts`).

## 7. Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo da página/cards/dialogs | `canvas` / `bg-canvas` | `#fffaf0` |
| Fundo suave (hover ghost, EmptyState, footer AlertDialog) | `surface-soft` | `#faf5e8` |
| Fundo alternativo (Badge muted, skeleton) | `surface-card` | `#f5f0e0` |
| Bordas (cards, dialogs, inputs) | `hairline` / `border-border` | `#e5e5e5` |
| Texto principal | `ink` | `#0a0a0a` |
| Texto secundário | `muted` | `#6a6a6a` |
| Placeholder | `muted-soft` | `#9a9a9a` |
| Teal institucional (logo TimeFlow na sidebar) | `brand-teal` | `#1a3a3a` |
| Badge tipo (muted) | `bg-surface-card text-muted` | `#f5f0e0` / `#6a6a6a` |
| Badge "{n} acesso(s)" (info) | `info` | fundo `#3b82f6` a 15%, texto `#3b82f6` |
| Badge "Padrão" (success) | `success` | fundo `#22c55e` a 15%, texto `#22c55e` |
| Botão eliminar/destrutivo | `error` / `destructive` | `#ef4444` |
| Switch ativo / inativo | `bg-ink` / `bg-surface-card` | `#0a0a0a` / `#f5f0e0` |
| Overlay de dialogs | `bg-black/40` | preto a 40% |

Todos os badges usam `rounded-pill` (9999px), `px-2.5 py-0.5` (10px/2px), `text-caption` (13px/500).

## 8. Formulários

### 8.1 CalendarForm (criar e editar agenda)

Usado nos dialogs "Nova agenda" e "Editar agenda". React Hook Form + `zodResolver`, `noValidate`.

Schema Zod exacto (`calendarFormSchema`):

```ts
z.object({
  personId: z.string().min(1, 'Selecione a pessoa'),
  name: z.string().trim().min(2, 'Nome obrigatório').max(120),
  type: z.string().min(2),
  timezone: z.string().trim().min(1).max(64),
  color: z.string().max(20).optional(),
  isDefault: z.boolean()
})
```

Campos renderizados:

| Campo | Label | Controlo | Obrigatório | Default | Notas |
| --- | --- | --- | --- | --- | --- |
| `personId` | "Pessoa" | `Select` (Radix), placeholder "Selecione a pessoa", opções de `usePeople()` | Sim — erro "Selecione a pessoa" | `''` | **Só é renderizado fora do modo edição** (`!editMode`) |
| `name` | "Nome" | `Input`, placeholder "Ex.: Agenda do Gabinete", `autoFocus` | Sim — erros "Nome obrigatório" (<2 após trim) ou limite 120 caracteres | `initialValues?.name ?? ''` | — |
| `type` | "Tipo" | `Select`, opções `CALENDAR_TYPES` com labels `CALENDAR_TYPE_LABELS`: INSTITUTIONAL→Institucional, PROFESSIONAL→Profissional, PERSONAL→Pessoal, OTHER→Outro | Sim (`min(2)` sem mensagem custom) | `initialValues?.type ?? 'PROFESSIONAL'` | Partilha `grid gap-4 sm:grid-cols-2` com timezone |
| `timezone` | "Fuso horário" | `Input` texto livre | Sim (`min(1)`/`max(64)` sem mensagens custom) | `'Europe/Lisbon'` (constante `DEFAULT_TIMEZONE`) | — |
| `color` | *(sem campo visível)* | — | — | `''` | Existe no schema e payload mas **não tem input no formulário**; submetido como `undefined` quando vazio (`color: values.color || undefined`) |
| `isDefault` | "Agenda padrão da pessoa" | `Switch` Radix com `aria-label="Agenda padrão"`, label `text-sm` (14px) | Não | `initialValues?.isDefault ?? false` | `onCheckedChange` ligado via `Controller` (`field.onChange`) |

Estrutura do form: `flex flex-col gap-4` (16px). Inputs: `h-11` (44px), `px-4 py-3`, `rounded-md` (12px), borda hairline, `text-body-md` (16px/1.55), placeholder `#9a9a9a`, foco `ring-ink` com offset 2px. SelectTrigger idêntico (44px, chevron 16px `#6a6a6a`); `SelectContent` `max-h-72` (288px), `rounded-lg`, itens `py-2 pl-8 pr-3 text-body-sm` com check 16px.

Cada campo usa `FormField`: wrapper `flex flex-col gap-2`, label com asterisco vermelho (`text-error`) quando required, erro em `role="alert"` `text-caption` ligado por `aria-describedby`.

Rodapé do form: `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` — botão "Cancelar" (`variant="outline"`) e botão de submissão (`loading={busy}`) com texto **"Criar agenda"** (criação) ou **"Guardar alterações"** (edição).

Payload submetido: `{ personId, name, type, timezone, color?, isDefault }` — em criação via `POST /calendars`; em edição o dialog passa só `{ name, type, isDefault }` como `initialValues` (personId fica oculto mas continua validado — mantém o valor vazio inicial; ver Fluxos de dados).

### 8.2 Acessos — conceder (AccessDialog)

Sem schema Zod dedicado; estado local `userId`/`scope`:

| Campo | Controlo | Default | Validação |
| --- | --- | --- | --- |
| Utilizador | `Select` `aria-label="Utilizador"`, placeholder "Selecione o utilizador", opções de `useUsers()` (GET `/users?limit=100`), ocupa `flex-1` | `''` | Botão "Conceder" desativado enquanto `userId` vazio ou `busy` |
| Âmbito (`scope`) | `Select` `w-32` (128px), `aria-label="Âmbito"` | `'read'` | Opções fixas: `read`→"Leitura", `write`→"Escrita" |

Linha de concessão: `flex items-end gap-2 border-t border-border pt-3` (gap 8px, padding-top 12px). Botão "Conceder" primário `disabled={!userId || busy}` `loading={busy}`; após sucesso limpa `userId`.

### 8.3 Horário de trabalho (WorkingHoursDialog)

Sem formulário RHF; estado local `DayState[]` (7 entradas `{ enabled, start, end }`):

- Dias: `DAYS_PT = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']` (diaOfWeek = índice + 1).
- Defaults: Segunda a Sexta ativos (`index < 5`), todos com `start = '09:00'` e `end = '18:00'` (`WORK_START`/`WORK_END`).
- Ao carregar, `GET /calendars/{id}/working-hours` preenche os dias existentes (conversão `startMinutes`/`endMinutes` → `HH:mm`); dias sem entrada ficam desativados.
- Cada linha: `Switch` `aria-label="Ativar {Dia}"` + nome do dia (`w-24` = 96px, `text-sm font-medium`) +, se ativo, dois `<input type="time">` (`h-8` = 32px, `rounded-md`, `px-2`, `aria-label="Início em {Dia}"` / `"Fim em {Dia}"`) separados por "—" (`aria-hidden`); se inativo mostra o texto "Fechado" (`text-sm text-muted-foreground`).
- Guardar converte cada dia ativo para `{ dayOfWeek, startMinutes, endMinutes }` e chama `PUT /calendars/{id}/working-hours` com `{ entries }`.
- Rodapé: `flex justify-end gap-2` — "Cancelar" (outline) e "Guardar horário" (primário, `loading={busy}`).

## 9. Dialogs

### 9.1 Nova agenda
- `DialogContent` default: `max-w-lg` (512px).
- Título: "Nova agenda"; descrição: "As agendas organizam os eventos por pessoa."
- Conteúdo: `CalendarForm` (secção 8.1); sucesso fecha o dialog (`setCreating(false)`).

### 9.2 Editar agenda
- Mesmo formato (512px). Título: "Editar agenda"; descrição: "Atualize os dados da agenda."
- `CalendarForm` com `initialValues={{ name, type, isDefault }}` e `editMode` (esconde o select "Pessoa"); sucesso chama `PATCH /calendars/{id}` e fecha.

### 9.3 AccessDialog — "Acessos — {nome}"
- Montado condicionalmente (`{managingAccess && ...}`), `Dialog open` com `onOpenChange` que chama `onClose`.
- Título: `Acessos — {calendar.name}`; descrição: "Conceda acesso de leitura ou escrita a utilizadores."
- Listagem de acessos (`calendar.accesses ?? []`), coluna `flex flex-col gap-2`:
  - Item: `flex items-center justify-between gap-2 rounded-lg border border-border p-2` (radius 16px… nota: `rounded-lg` aqui = 16px pelo config estendido; padding 8px).
    - Esquerda: nome do utilizador (`access.user?.name ?? access.userId`, truncate, `text-sm font-medium`) + email (`text-xs text-muted-foreground`, truncate).
    - Direita: Badge de âmbito — `write` → `tone="info"` "Escrita"; caso contrário `tone="muted"` "Leitura" (`CALENDAR_ACCESS_LABELS`) — e botão-ícone `UserMinus` ghost destructive (`aria-label="Revogar acesso de {nome}"`, `disabled={busy}`, 40×40px).
  - Lista vazia: parágrafo "Nenhum acesso adicional concedido." (`text-sm text-muted-foreground`).
- Rodapé próprio: linha de concessão (secção 8.2) + linha final `flex justify-end` com botão outline "Fechar".

### 9.4 WorkingHoursDialog — "Horário de trabalho"
- Título: "Horário de trabalho"; descrição: "Defina a disponibilidade semanal desta agenda."
- Query interna `['calendars', 'working-hours', calendarId]` → `GET /calendars/{id}/working-hours`.
- 7 linhas de dia (secção 8.3), container `flex flex-col gap-2`.
- Rodapé: "Cancelar" (outline) + "Guardar horário" (primário, `loading={busy}`) → `PUT /calendars/{id}/working-hours`.

### 9.5 Eliminar agenda (AlertDialog)
- `AlertDialogContent`: igual ao Dialog mas `max-w-md` (448px); overlay `bg-black/40`; footer `bg-surface-soft border-t border-hairline px-6 py-4`.
- Título: "Eliminar agenda" (`text-title-md` 18px/600); descrição: `Tem a certeza que pretende eliminar “{deleting?.name}”?` (`text-body-sm`, aspas curvas “”).
- Footer (`AlertDialogFooter`: `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`):
  - `AlertDialogCancel asChild` → Button outline "Voltar".
  - `AlertDialogAction asChild` → Button destructive "Eliminar" com `loading={deleteMutation.isPending}`; onClick executa `DELETE /calendars/{id}` e fecha imediatamente o dialog.

## 10. Componentes interativos

| Componente | Interação | Detalhe |
| --- | --- | --- |
| Botão "Nova agenda" | click | Abre dialog de criação |
| Botões-ícone Clock/KeyRound/Pencil/Trash2 | click | Abrem WorkingHoursDialog / AccessDialog / dialog de edição / AlertDialog de eliminação, respetivamente; todos `ghost size-icon` 40×40px com `aria-label` específico |
| `Switch` isDefault (CalendarForm) | `onCheckedChange` | Via `Controller` → `field.onChange`; visual: 24×44px pill, polegar 20px, ativo `bg-ink` com polegar deslocado 20px (`translate-x-5`), inativo `bg-surface-card`; foco `outline-ring` |
| `Switch` de cada dia (horário) | `onCheckedChange` | Liga/desliga o dia; desligado mostra "Fechado" e remove os inputs de hora |
| Inputs `type="time"` | change | Atualizam `start`/`end` do dia; guardados como minutos desde meia-noite |
| Botão "Conceder" | click | `POST /calendars/{id}/access`; desativado sem utilizador selecionado; spinner integrado quando `loading` |
| Botão UserMinus (revogar) | click | `DELETE /calendars/{id}/access/{userId}`; desativado durante `busy` |
| Botão "Eliminar" (AlertDialog) | click | `DELETE /calendars/{id}`; mostra spinner enquanto `deleteMutation.isPending` |
| Todos os `Button` | loading | `aria-busy`, `disabled`, spinner CSS (`size-4 animate-spin rounded-full border-2 border-current border-t-transparent`) |

## 11. Fluxos de dados

API client: `src/core/http/api-client.ts` (`api.get/post/patch/delete` sobre `API_BASE + API_PREFIX`). Feature: `src/features/calendar/api.ts` + `mutations.ts`.

| Ação | Endpoint | Mutation hook | Sucesso (toast sonner) | Erro (toast sonner) |
| --- | --- | --- | --- | --- |
| Listar agendas | `GET /calendars` | query `['calendars']` (na página) | — | ErrorState na página |
| Criar agenda | `POST /calendars` | `useCreateCalendar` | "Agenda criada." | mensagem da API ou "Não foi possível criar a agenda." |
| Editar agenda | `PATCH /calendars/{id}` | `useUpdateCalendar` | "Agenda atualizada." | mensagem da API ou "Não foi possível atualizar a agenda." |
| Eliminar agenda | `DELETE /calendars/{id}` | `useDeleteCalendar` | "Agenda eliminada." | mensagem da API ou "Não foi possível eliminar a agenda." |
| Conceder acesso | `POST /calendars/{id}/access` body `{ userId, scope }` | `useGrantCalendarAccess` | "Acesso concedido." | mensagem da API ou "Não foi possível conceder o acesso." |
| Revogar acesso | `DELETE /calendars/{id}/access/{userId}` | `useRevokeCalendarAccess` | "Acesso revogado." | mensagem da API ou "Não foi possível revogar o acesso." |
| Ler horário | `GET /calendars/{id}/working-hours` | query `['calendars','working-hours',id]` | — | Não identificado na implementação atual. (sem tratamento dedicado no dialog) |
| Guardar horário | `PUT /calendars/{id}/working-hours` body `{ entries }` | `useSetWorkingHours` | "Horário de trabalho guardado." | mensagem da API ou "Não foi possível guardar o horário." |

- Todas as mutations invalidam a query key `['calendars']` (`invalidateCalendars`), refrescando a grelha e os dados de acessos.
- Dependências de apoio: `usePeople()` → `GET /people?limit=100` (options do select Pessoa, queryKey `['people', …]`); `useUsers()` → `GET /users?limit=100` (options do AccessDialog, queryKey `['users', …]`, staleTime 30s).
- Payloads: `CreateCalendarPayload = { personId, name, type?, timezone?, color?, isDefault? }`; `UpdateCalendarPayload = { name?, type?, timezone?, color?, isDefault?, status? }`; `WorkingHoursEntry = { dayOfWeek: number, startMinutes: number, endMinutes: number }`.

## 12. Estados do ecrã

| Estado | Renderização |
| --- | --- |
| Loading | `<PageSkeleton />`: `p-6`, skeleton `h-10 w-64 rounded-xl` (título) + dois skeletons `h-10 w-32 rounded-md` + 4 linhas `h-20 w-full rounded-lg`; container com `aria-busy="true"` e `aria-label="A carregar conteúdo"` |
| Erro | `<ErrorState onRetry={() => refetch()} />`: `role="alert"`, `bg-error/5 rounded-xl p-10`, ícone TriangleAlert 40px `#ef4444`, mensagem "Não foi possível carregar os dados." e botão outline sm "Tentar novamente" |
| Vazio | `<EmptyState title="Sem agendas" description="Crie a primeira agenda da organização." />`: fundo `surface-soft`, radius 24px, padding 40px, ícone Inbox 40px `#9a9a9a` (default), título 16px/600, descrição `body-sm` |
| Carregamento de mutations | Spinner dentro do botão (`loading` prop) — nenhum bloqueio global do ecrã |
| Feedback de sucesso/erro | Toasts sonner com os textos exactos da tabela de Fluxos de dados |

## 13. Responsividade

Apenas classes responsivas existentes nesta página:

- Grelha de cards: `grid gap-4 md:grid-cols-2 xl:grid-cols-3` → 1 coluna <768px; 2 colunas ≥768px; 3 colunas ≥1280px.
- Rodapé do CalendarForm: `flex-col-reverse gap-2 sm:flex-row sm:justify-end` → botões empilhados (submit em baixo... na ordem invertida, submit primeiro em mobile) <640px; alinhados à direita ≥640px.
- Grid interno do form (tipo + fuso): `grid gap-4 sm:grid-cols-2` → 1 coluna <640px, 2 colunas ≥640px.
- Restantes breakpoints vêm do AppLayout (sidebar/mobile sidebar) — ver [AppLayout](../LAYOUTS.md).

## 14. Acessibilidade

Elementos reais encontrados no código:

- `aria-hidden` em todos os ícones decorativos (CalendarPlus, Clock, KeyRound, Pencil, Trash2, X, UserMinus).
- `aria-label` descritivos nos botões-ícone dos cards (`Horário de {nome}`, `Acessos de {nome}`, `Editar {nome}`, `Eliminar {nome}`), no Switch ("Agenda padrão"), nos selects do AccessDialog ("Utilizador", "Âmbito") e no botão de revogar ("Revogar acesso de {nome}").
- Dialogs/AlertDialog Radix: `role="dialog"/"alertdialog"`, focus trap, `DialogTitle`/`DialogDescription` associados, botão fechar com `<span className="sr-only">Fechar</span>`.
- Erros de campo: `<p role="alert" id="{campo}-error">` e `aria-describedby` injetado pelo `FormField`; labels ligadas por `htmlFor`/`id`.
- `aria-busy` no Button em loading e no PageSkeleton; `aria-label="A carregar conteúdo"`.
- `ErrorState` com `role="alert"`.
- Sidebar: `nav aria-label="Navegação principal"` e `aria-current="page"` no item ativo (AppLayout).
- Foco visível global: `focus-visible:outline-2 outline-offset-2` (botões, inputs, selects, switch).

## 15. Dependências

- TanStack Router (`createFileRoute('/_app/calendarios/')`) e layout `_app` com `authGuard`.
- TanStack Query: 1 query de listagem + 6 mutations (todas invalidam `['calendars']`); queries auxiliares `people` e `users`.
- `react-hook-form` + `@hookform/resolvers/zod` + `zod` (CalendarForm).
- Componentes Radix: Dialog, AlertDialog, Select, Switch.
- `lucide-react`: CalendarPlus, KeyRound, Pencil, Trash2, Clock, UserMinus (+ X nos dialogs).
- `sonner` para toasts; `@/app/page-title` (`usePageTitle('Agendas')`) para o título do header/documento.
- Constantes partilhadas: `CALENDAR_TYPE_LABELS`, `CALENDAR_ACCESS_LABELS`; tipos `CalendarDetail`, `CalendarAccess`.

## 16. Estrutura visual final

```
╔══════════════════════════════════════════════════════════════════╗
║ AppLayout (h-dvh, bg-canvas #fffaf0)                             ║
║ ┌──────────┬─────────────────────────────────────────────────┐   ║
║ │ Sidebar  │ Header h-16 · "Agendas" (18px/600)              │   ║
║ │ w-60 ≥md ├─────────────────────────────────────────────────┤   ║
║ │          │ main (scroll próprio, mb-16)                    │   ║
║ │ ▸Agendas │  Agendas                              [Nova     │   ║
║ │          │  Gestão de agendas, acessos…           agenda]  │   ║
║ │ (item    │  ────────────────────────────────────────────── │   ║
║ │  activo) │  ┌──────────────────┐  ┌──────────────────┐     │   ║
║ │          │  │ Agenda A  [Tipo] │  │ Agenda B  [Tipo] │     │   ║
║ │          │  │ ⦿2 acessos ⦿Padrão│ │            ⚙ ⚙ ⚙ │     │   ║
║ │          │  │ 🕐 🔑 ✏️ 🗑      │  │                  │     │   ║
║ │          │  └──────────────────┘  └──────────────────┘     │   ║
║ │          │  (xl: 3.ª coluna)                               │   ║
║ └──────────┴─────────────────────────────────────────────────┘   ║
╚══════════════════════════════════════════════════════════════════╝

Dialog "Nova agenda"/"Editar agenda"        AlertDialog "Eliminar agenda"
┌───────────────────────────────┐           ┌──────────────────────────┐
│ Nova agenda                ✕ │ 512px     │ Eliminar agenda          │ 448px
│ As agendas organizam os…      │           │ Tem a certeza que        │
│───────────────────────────────│           │ pretende eliminar “X”?   │
│ Pessoa*            [Selec…]▼  │           │──────────────────────────│
│ Nome*    [Ex.: Agenda do Gab.]│           │ (bg surface-soft)        │
│ Tipo* [Profissional▼] Fuso* […│           │  [Voltar] [Eliminar]     │
│ ⬜ Agenda padrão da pessoa    │           └──────────────────────────┘
│             [Cancelar][Criar] │
└───────────────────────────────┘

AccessDialog "Acessos — X"                  WorkingHoursDialog
┌───────────────────────────────┐           ┌────────────────────────────┐
│ Acessos — X                ✕ │           │ Horário de trabalho     ✕ │
│ Conceda acesso de leitura…    │           │ Defina a disponibilidade…  │
│───────────────────────────────│           │────────────────────────────│
│ Ana ana@x.pt        [Leitura]⊖│           │ ⬛ Segunda 09:00—18:00     │
│ Bruno b@x.pt         [Escrita]⊖│           │ ⬛ … Sexta 09:00—18:00     │
│───────────────────────────────│           │ ⬜ Sábado  Fechado         │
│ [Selecione o utilizador▼][Lei.│           │ ⬜ Domingo Fechado         │
│                     ▼] [Conced]│           │────────────────────────────│
│                      [Fechar] │           │      [Cancelar][Guardar…]  │
└───────────────────────────────┘           └────────────────────────────┘
```
