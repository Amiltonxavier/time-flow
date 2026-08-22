# Agenda

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| Nome | Agenda (título do browser: «Agenda») |
| Rota | `/agenda` (`/_app/agenda/`) |
| Tipo | Página privada autenticada com estado sincronizado nos search params da URL |
| Acesso | Requer sessão autenticada — `authGuard` no `beforeLoad` de `routes/_app/layout.tsx` |
| Layout | AppLayout — ver [LAYOUTS](../LAYOUTS.md) |
| Permissões necessárias | Visibilidade do item na sidebar exige `calendar:read`; a rota em si apenas valida autenticação. As operações do drawer não são condicionadas por permissão no cliente (`canModify` = `onEdit` fornecido) — a autorização efetiva é validada no servidor |
| Objetivo | Visualizar e gerir eventos em 5 vistas (dia, semana, mês, lista, tabela), criar eventos por clique ou formulário, filtrar por agenda/tipo/estado/local, navegar no tempo e exportar PDF |
| Ficheiros principais | `src/routes/_app/agenda/index.tsx`, `src/features/calendar/pages/agenda-page.tsx`, `src/features/calendar/schemas.ts`, `src/features/calendar/services.ts` |
| Componentes | `AgendaToolbar`, `DayView`, `WeekView`, `MonthView`, `ListView`, `TableView`, `EventBlock`/`EventBlockCompact`, `EventDrawer`, `EventFormDialog`, `EventOperationDialog`, `ParticipantsPanel`, `PageSkeleton`, `ErrorState` |

## Descrição geral do layout

Página de altura total dentro da `main` do AppLayout: contêiner raiz `flex h-full min-h-0 flex-col gap-3 p-4`
(padding **16px**, gutter **12px**) composto por três blocos verticais:

1. **Toolbar** (`AgendaToolbar`) — duas linhas empilhadas (`flex flex-col gap-2`): navegação temporal +
   seletor de vista + ações na primeira linha; filtros na segunda.
2. **Área de vista** (`min-h-0 flex-1`) — renderiza a vista ativa dentro de um wrapper `h-full min-h-[480px]`;
   enquanto os eventos carregam mostra skeleton, em erro mostra `ErrorState`.
3. **Overlays** — `EventDrawer` (detalhe do evento), `EventFormDialog` (criar/editar) e diálogos derivados,
   montados sempre mas visíveis apenas quando abertos.

O estado de vista/data/filtros vive nos search params da URL (validados por `agendaSearchSchema`);
cada alteração faz `navigate({ replace: true })`.

## Hierarquia visual

```text
AppLayout (ver ../LAYOUTS.md)
└── main (scroll independente, mb-16)
    └── div.flex.h-full.min-h-0.flex-col.gap-3.p-4
        ├── AgendaToolbar (secção própria abaixo)
        │   ├── linha 1: ◀ | Hoje | ▶ · rótulo do período · Tabs vista · PDF · Novo evento
        │   └── linha 2: MultiSelect agendas · Select tipo · Select estado · Select local
        ├── div.min-h-0.flex-1
        │   ├── [loading] PageSkeleton rows=6
        │   ├── [erro] ErrorState (Tentar novamente)
        │   └── div.h-full.min-h-[480px]
        │       ├── DayView   (view=day)
        │       ├── WeekView  (view=week)
        │       ├── MonthView (view=month)
        │       ├── ListView  (view=list)
        │       └── TableView (view=table)
        ├── EventDrawer (+ EventOperationDialog + AlertDialog eliminar)
        └── EventFormDialog → EventForm
```

## Estrutura dos componentes

### Toolbar — ver secção [Toolbar](#toolbar)

### DayView / WeekView / MonthView / ListView / TableView — ver secção [Vistas](#vistas)

### EventDrawer / EventFormDialog / EventOperationDialog / ParticipantsPanel — ver secção [Modais e drawers](#modais-e-drawers)

### EventBlock (bloco de evento absoluto nas vistas dia/semana)

`<button type="button">` posicionado absolutamente na coluna do dia:

- Classes: `group absolute overflow-hidden rounded-md border text-left transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-ring`
  → raio **12px**, borda 1px colorida por tipo de evento, fundo `${cor}1a` (≈10% de opacidade).
- Geometria (serviço `services.ts`, `HOUR_PX = 60px/hora` ⇒ **1px por minuto**):
  - `top = occupiedFromMin × (60/60)` px — minutos desde 00:00 do bloco *ocupado*
    (início real − `preparationMargin`; ver abaixo).
  - `height = (occupiedUntilMin − occupiedFromMin)` px — inclui `preparationMargin` antes e `closingMargin` depois.
  - Barra interna colorida (`${cor}55` para tipos bloqueantes `BLOCK`/`RESERVED_TIME`, `${cor}d9` restantes):
    `marginTop = startOffset` px (compensa a margem de preparação) e
    `height = max(endOffset − startOffset, 0)` px (duração efetiva).
  - Sobreposição: `computeDayLayout` distribui eventos em colunas;
    `width = (100/columnCount) × 0.97 %`, `left = (100/columnCount) × column + 0.5 %`
    (com 1 coluna: `width: 100%`, `left: 0%`).
- Etiqueta: `block truncate px-0.5 font-medium` com `{HH:MM} {título}`;
  modo normal `text-xs leading-5` (**12px/20px**), modo compacto `text-[10px] leading-4` (**10px/16px**);
  cor do texto calculada por luminância (`isLight`: limiar 150) → `#0f172a` sobre cor clara, `#fff` caso contrário.
- Padding interno: normal `px-1.5 py-0.5` (6px/2px); compacto `px-1 py-0` (4px/0).

### EventBlockCompact (usado na vista mês)

`<button>` `flex w-full items-center gap-1.5 overflow-hidden rounded border px-1.5 py-0.5 text-left text-xs hover:brightness-95`
→ raio **12px** (`rounded` usa o valor `DEFAULT` deste projeto), padding 6px/2px, texto 12px;
ponto circular `size-1.5` (6px) com a cor do tipo; fundo `${cor}1a`, borda `${cor}66`;
conteúdo truncado `{HH:MM} {título}`.

### Skeletons e estados partilhados

- `PageSkeleton({ rows })`: contêiner `flex flex-col gap-4 p-6` com `aria-busy="true"` e
  `aria-label="A carregar conteúdo"`; 1 skeleton `h-10 w-64 rounded-xl`, 2 skeletons `h-10 w-32 rounded-md`,
  `rows` skeletons `h-20 w-full rounded-lg` (`animate-pulse bg-surface-card`).
- `ErrorState`: `role="alert"`, contêiner `flex flex-col items-center justify-center gap-3 rounded-xl bg-error/5 p-10 text-center`,
  ícone `TriangleAlert` `size-10 text-error`, mensagem `text-title-sm font-semibold text-ink`
  (default «Não foi possível carregar os dados.») e botão outline sm «Tentar novamente».

## Medidas e espaçamentos

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Página | `p-4 gap-3` | padding 16px, gutter entre blocos 12px |
| Linhas da toolbar | `gap-2` (vertical) | 8px |
| Grupo de botões temporais | `gap-1` | 4px |
| Rótulo do período | `ml-2 min-w-40 truncate` | margem esquerda 8px, largura mínima 160px |
| Botões de navegação icon | `size="icon"` | 40×40px (`h-10 w-10`) |
| Botão «Hoje»/«Novo evento» | `md` | altura 44px, `px-5` (20px) |
| Triggers das tabs | `px-4 py-2` | 16px horizontal, 8px vertical |
| Gutter dos filtros | `gap-2` | 8px |
| MultiSelect agendas | `h-11 min-w-44` | altura 44px, largura mínima 176px |
| Selects tipo/estado | `w-40` | 160px |
| Select local | `w-44` | 176px |
| Gutter vertical da página de vista | `gap-3` | 12px |
| Altura mínima da área de vista | `min-h-[480px]` | 480px |
| Calha de horas (dia/semana) | `w-14` | 56px |
| Escala temporal | `HOUR_PX = 60` | 60px por hora (**1px/minuto**), grelha total 25 linhas × 60px = 1500px |
| Cabeçalho semana (colunas dia) | `px-1 py-1.5` | 4px horizontal, 6px vertical |
| Célula mês | `p-1 gap-0.5` | 4px de padding, gutter 2px |
| Cabeçalho mês | `px-2 py-1.5` | 8px horizontal, 6px vertical |

## Tipografia

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Título no banner do Shell («Agenda») | `text-title-md font-semibold` (Shell) | 18px/1.4, peso 600 |
| Rótulo do período | `text-sm font-medium capitalize` | 14px, peso 500 |
| Trigger de vista ativa/inativa | `text-nav-link font-medium` | 14px/1.4, peso 500 |
| Dia da semana (semana/mês) | `text-xs font-medium` | 12px/1.4, peso 500 |
| Número do dia | `text-sm tabular-nums` (semana) / `text-xs tabular-nums` (mês) | 14px ou 12px |
| Hora da calha | `text-[10px] tabular-nums` | 10px |
| Título do cartão/lista | `text-sm font-medium` / `text-sm` (DataTable) | 14px, peso 500 |
| Cabeçalho tabela | `text-xs font-semibold uppercase tracking-wider text-muted` | 12px, peso 600, maiúsculas, tracking largo |
| Contagem «+N mais» / dica do dia | `text-[10px]` | 10px |

Fonte da aplicação: **Inter** (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)).

## Cores

| Elemento | Token/classe | Valor |
| --- | --- | --- |
| Fundo das vistas | `bg-background` (= canvas) | `#fffaf0` |
| Bordas das vistas/grelha | `border-border` | `#e5e5e5` |
| Linhas de hora finas | `border-border/60` | `#e5e5e5` a 60% |
| Linha de «agora» | `border-t-2 border-destructive` | `#ef4444`, 2px |
| Tab list | `bg-surface-soft` | `#faf5e8` |
| Tab ativa | `data-[state=active]:bg-canvas text-ink shadow-sm` | fundo `#fffaf0`, texto `#0a0a0a` |
| Tab inativa | `text-muted` | `#6a6a6a` |
| Dia atual (número) | `bg-primary text-primary-foreground` | `#0a0a0a` / `#ffffff` |
| Texto fora do mês | `bg-muted/40` na célula | `#6a6a6a` a 40% |
| Hover célula mês | `hover:bg-accent/50` | tom accent a 50% |
| Cabeçalho da tabela | `bg-surface-soft` / `hover:bg-surface-soft/50` nas linhas | `#faf5e8` |
| Badge de estado (vista lista/tabela) | `STATUS_TONE` | CONFIRMED/COMPLETED → `success` `#22c55e`; REQUESTED → `warning` `#f59e0b`; IN_PROGRESS → `info` `#3b82f6`; CANCELLED/NO_SHOW → `destructive` `#ef4444`; DRAFT → `muted` (`bg-surface-card text-muted`) |
| Dica «clique num espaço vazio» | `bg-muted/80 text-muted-foreground` | `#6a6a6a` a 80% / texto cinzento |

Cores por tipo de evento (`EVENT_TYPE_COLORS`, `src/shared/constants/enums.ts`) — usadas na borda/fundo dos blocos:

| Tipo | Hex | Tipo | Hex |
| --- | --- | --- | --- |
| MEETING (Reunião) | `#2563eb` | CALL (Chamada) | `#059669` |
| AUDIENCE (Audiência) | `#7c3aed` | TRAINING (Formação) | `#65a30d` |
| VISIT (Visita) | `#0d9488` | APPOINTMENT (Compromisso) | `#0e7490` |
| TRAVEL (Deslocação) | `#0891b2` | PERSONAL (Pessoal) | `#9333ea` |
| LUNCH (Almoço) | `#d97706` | INSTITUTIONAL | `#1d4ed8` |
| CEREMONY (Cerimónia) | `#c026d3` | BLOCK (Bloqueio) | `#475569` |
| CONFERENCE | `#4f46e5` | RESERVED_TIME | `#64748b` |
| INTERVIEW | `#0284c7` | OTHER (Outro) | `#6b7280` |
| PRESENTATION | `#ea580c` | DISPATCH (Despacho) | `#334155` |

## Componentes interativos

### Button (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#buttons))

Usos nesta tela: variantes `outline` (navegação temporal, «Hoje», exportar PDF, «Adicionar», «Cancelar», «Voltar»,
«Verificar conflito»), `primary` (default — «Novo evento», submissão de formulários, «Confirmar»),
`secondary` (operações do drawer), `destructive` («Cancelar»/«Eliminar» do drawer e dialog de operação),
`ghost` (remover participante). Estados: hover conforme variante; focus `outline-2 outline-offset-2 outline-ink`;
disabled/loading `opacity-50` + spinner interno de 16px com `aria-busy`.

### Tabs (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#tabs))

`TabsList` = `inline-flex items-center gap-1 rounded-lg bg-surface-soft p-1` (raio **16px**, padding 4px);
`TabsTrigger` = `rounded-md px-4 py-2` com `data-[state=active]:bg-canvas data-[state=active]:text-ink
data-[state=active]:shadow-sm`. Controlado por `value={view}` e `onValueChange` → atualiza `?view=`.

### MultiSelect (agendas) — ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#multi-select)

Trigger `Button outline h-11 min-w-44` com `role="combobox"` e `aria-expanded`;
mostra até 2 badges `tone="muted"` com os nomes escolhidos ou «N selecionados» acima de 2;
popover com largura do trigger (`w-[var(--radix-popover-trigger-width)]`), lista `max-h-64` (256px)
com `role="listbox"`/`aria-multiselectable`, opções `role="option"` com check `Check size-4`,
rodapé «Limpar filtro». Placeholder: «Todas as agendas».

### Select (tipo/estado/local/hora) — ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#selects)

`SelectTrigger` com `aria-label` dedicado («Filtrar por tipo», «Filtrar por estado», «Filtrar por local», «Hora»).
Opções iniciais: «Todos os tipos» / «Todos os estados» / «Todos os locais»; escolher a opção «todos» remove o
parâmetro da URL.

### Tooltip (exportar PDF)

Botão `outline icon` com `aria-label="Exportar agenda em PDF"` envolvido em `Tooltip`;
conteúdo: «Exportar em PDF» (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#tooltips)).

<a id="toolbar"></a>
## Toolbar

Estrutura: duas linhas `flex flex-wrap items-center justify-between gap-2` dentro de `flex flex-col gap-2`.

### Linha 1 — navegação temporal, vista e ações

| Controlo | Implementação real | Comportamento |
| --- | --- | --- |
| Período anterior | `Button outline size="icon"` (40×40px), ícone `ChevronLeft size-4` (16px), `aria-label="Período anterior"` | `onNavigate(-1)`: day → ±1 dia (`addDays`), week/list/table → ±1 semana (`addWeeks`), month → ±1 mês (`addMonths`); escreve `?date=` |
| Hoje | `Button outline` (altura 44px, `px-5`) | Escreve `?date=` com a data atual (`today()`) |
| Período seguinte | `Button outline size="icon"`, `ChevronRight size-4`, `aria-label="Período seguinte"` | `onNavigate(1)` |
| Rótulo do período | `p ml-2 min-w-40 truncate text-sm font-medium capitalize` (largura mínima 160px) | `agendaDateLabel(view, date)`: semana → `d – d 'de' MMMM yyyy` (mesmo mês) ou `d MMM – d MMM yyyy` (locale pt); mês → `MMMM yyyy`; dia/lista/tabela → `EEEE, dd 'de' MMMM` (`formatLongDate`) |
| Vista | `Tabs` com 5 triggers fixos: **Dia, Semana, Mês, Lista, Tabela** (`VIEW_LABELS`) | Altera `?view=` (`day` \| `week` \| `month` \| `list` \| `table`); default `week` |
| Exportar PDF | `Button outline size="icon"`, ícone `FileDown size-4`, `aria-label="Exportar agenda em PDF"`, tooltip «Exportar em PDF» | Vista dia → `exportDayPdf(anchor, events)`; outras vistas → `exportEventsPdf('Agenda {rótulo}', events)`; eventos ordenados por `startAt` |
| Novo evento | `Button primary`, ícone `Plus size-4` (16px) | Abre `EventFormDialog` em modo criação com prefill `startAt` = âncora atual (segundos a zero) e `endAt` = +1 hora |

### Linha 2 — filtros

| Controlo | Implementação real | Comportamento |
| --- | --- | --- |
| Agendas | `MultiSelect` (largura mínima 176px, placeholder «Todas as agendas») | Escreve `?calendars=` como IDs separados por vírgula; vazio remove o parâmetro. Com >1 agenda selecionada, o filtro adicional é aplicado no cliente |
| Tipo | `Select w-40` (160px), `aria-label="Filtrar por tipo"`, opções «Todos os tipos» + 18 tipos (`EVENT_TYPES` com `EVENT_TYPE_LABELS`) | Escreve/removes `?type=` |
| Estado | `Select w-40` (160px), `aria-label="Filtrar por estado"`, opções «Todos os estados» + `EVENT_STATUSES` | Escreve/remove `?status=` |
| Local | `Select w-44` (176px), `aria-label="Filtrar por local"`, opções «Todos os locais» + locais (`useLocations`) | Escreve/remove `?locationId=` |

**Pesquisa por texto livre:** Não identificado na implementação atual.

<a id="vistas"></a>
## Vistas

Contêiner comum: `div.h-full.min-h-[480px]`. Intervalo pedido à API (`rangeFor`):
`day` → dia da âncora; `week`/`list`/`table` → segunda a domingo da semana da âncora (`weekDays`, início segunda-feira);
`month` → grelha completa do mês (`monthGrid`, 42 dias começando na segunda-feira anterior ou igual ao dia 1).

### Vista Dia (DayView)

- Moldura: `flex h-full overflow-y-auto border border-border rounded-lg bg-background` (raio **16px**, borda 1px `#e5e5e5`).
- Coluna única de dia com calha de horas à esquerda `w-14` (56px, borda direita):
  rótulos «00:00…23:00» (`h < 24`), posicionados `absolute -top-2 right-2` (deslocamento −8px),
  `text-[10px] tabular-nums`.
- Grelha: 25 linhas horizontais (`hourLines()` = 0..24) em `top = h × 60px`, `border-t border-border/60`
  (a linha `h=0` é omitida). Altura total da grelha: **1500px**.
- Linha de «agora» (`NowLine`): só no dia corrente, `absolute inset-x-0 z-10 border-t-2 border-destructive`
  a `top = (horas×60+minutos) × 1px`.
- Blocos de evento: `EventBlock` absoluto (ver estrutura acima), sem modo compacto.
- Interação de criação: clique em qualquer ponto do fundo calcula `minutes = yToMinutes(clientY − rect.top, rect.height)`
  e arredonda para baixo em blocos de **30 min** (`Math.floor(minutes/30) × 30`), abrindo o formulário com
  `startAt` nesse instante e `endAt` +1h.
- Dica fixa: rodapé `sticky bottom-0` centrado com pílula `bg-muted/80 px-2 py-0.5 text-[10px]`
  — «Clique num espaço vazio para criar evento» (`pointer-events-none`, `aria-hidden`).

### Vista Semana (WeekView)

- Moldura: `flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background` (raio **16px**).
- Cabeçalho de 7 colunas (`flex`, cada uma `min-w-0 flex-1 border-l border-border px-1 py-1.5 text-center`,
  calha vazia `w-14` à esquerda): abreviatura do dia (`format(day,'EEE', locale pt)`) em `text-xs font-medium capitalize`
  — fica `text-primary` se for hoje; número do dia num círculo `size-6` (24×24px) `mt-0.5 rounded-full text-sm tabular-nums`
  — hoje recebe `bg-primary font-semibold text-primary-foreground`.
- Corpo: `flex min-h-0 flex-1`; calha de horas `w-14` (idêntica ao dia) + 7 colunas
  `relative min-w-0 flex-1 border-l cursor-pointer` com as mesmas 25 linhas-guia (60px/hora).
- Linha de «agora»: desenhada apenas na coluna do dia corrente (`border-t-2 border-destructive z-10`).
- Blocos: `EventBlock` com prop `compact` (etiqueta 10px/16px).
- Clique no fundo de um dia: igual ao dia — snap de 30 min sobre a posição Y relativa à grelha, abre criação pré-preenchida.

### Vista Mês (MonthView)

- Moldura: `flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background` (raio **16px**).
- Cabeçalho: `grid grid-cols-7 border-b` com «Seg Ter Qua Qui Sex Sáb Dom» em células
  `px-2 py-1.5 text-center text-xs font-medium text-muted-foreground first:border-l-0`.
- Grelha: `grid grid-cols-7 grid-rows-6 min-h-0 flex-1` (**42 células** fixas). Cada célula é um `<button>`
  `flex min-h-0 flex-col gap-0.5 overflow-hidden border-l border-t p-1 text-left first:border-l-0
  hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring`; dias fora do mês recebem `bg-muted/40`.
- Número do dia: círculo `size-6` (24px) `text-xs tabular-nums`; hoje → `bg-primary font-semibold text-primary-foreground`.
- Eventos por dia: ordenados por `startAt`; máximo **3 visíveis** (`MAX_VISIBLE = 3`) como `EventBlockCompact`;
  excedente mostrado como `+{N} mais` em `text-[10px]`.
- `aria-label` da célula: `{dd/MM/yyyy} — {N} eventos`.
- Clique na célula (fora do `EventBlockCompact`, que faz `stopPropagation`): muda para a **vista dia**
  dessa data — escreve `?view=day&date={YYYY-MM-DD}`.

### Vista Lista (ListView)

- Moldura: `div.rounded-lg.border.border-border.bg-background.p-2` (raio **16px**, padding 8px) a envolver a DataTable.
- Componente: `DataTableShared` ([DataTables](../DESIGN-SYSTEM.md#tables) — datatables.net com linguagem PT-PT,
  `pageLength` 20, botões CSV/PDF no DOM base). Configuração concreta:
  - Colunas: **Data** (`formatDate` dd/MM/yyyy) · **Início** (`formatTime`) · **Fim** (`formatTime`) ·
    **Título** (botão `text-left text-sm text-primary hover:underline` que abre o drawer; título vazio → «—») ·
    **Tipo** (`Badge tone="default"`) · **Estado** (`Badge` com `STATUS_TONE`) · **Agenda** (`calendar?.name ?? '—'`).
  - Opções: `pageLength: 20`, `order: [[0, 'asc']]` (por data), botões «Exportar CSV» (`csvHtml5`) e
    «Exportar PDF» (`pdfHtml5`, orientação landscape).
- Sem paginação server-side; ordenação/pesquisa/paginação são as defaults do DataTables.

### Vista Tabela (TableView)

Tabela HTML nativa com ordenação própria (React state):

- Moldura: `rounded-lg border border-border bg-background overflow-hidden` + `overflow-x-auto` interno.
- `<table className="w-full text-sm">` (texto base 14px).
- Cabeçalho: linha `border-b border-border bg-surface-soft`; células `th`
  `px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted` (**16px/10px** de padding);
  cada cabeçalho é um botão `flex items-center gap-1 hover:text-ink transition-colors` que alterna a ordenação
  (novo critério → ascendente; mesmo critério → inverte). Ícone: `ChevronUp`/`ChevronDown size-3` (12px) quando ativo,
  espaço reservado `size-3` quando inativo.
- Colunas e larguras: Data `w-28` (**112px**, `tabular-nums`) · Início `w-20` (**80px**, `tabular-nums`) ·
  Título (auto) · Tipo `w-32` (**128px**) · Estado `w-32` (**128px**) · Agenda `w-36` (**144px**).
- Linhas: `border-b border-border/60 last:border-b-0 hover:bg-surface-soft/50 transition-colors`;
  células `td px-4 py-2.5`. Data/hora em `text-body-sm text-muted-foreground`;
  título é botão `text-left text-sm font-medium text-ink hover:underline` (abre o drawer; vazio → «—»);
  tipo em `Badge tone="default"`; estado em `Badge` com `STATUS_TONE`; agenda em texto `text-muted-foreground`.
- Ordenação inicial: `startAt` ascendente. Critérios: `date`/`startAt` (timestamp), `title` (lowercase),
  `type`, `status`, `calendar` (nome).

<a id="modais-e-drawers"></a>
## Modais e drawers

### EventDrawer — detalhe do evento

Base [`Drawer`](../DESIGN-SYSTEM.md#drawers-dialogs) (Radix Dialog lateral):

- Posição: lado direito (`side='right'`), `fixed top-0 h-full right-0 border-l border-hairline bg-canvas`.
- Largura: `w-full max-w-md` com `max-w-[calc(100dvw-1rem)] sm:max-w-md` → **448px** em ≥640px;
  abaixo disso, viewport − 16px. Nota: o código aplica ainda a classe `max-5xl`, que **não corresponde a nenhuma
  utility Tailwind definida** (seria `max-w-5xl`), pelo que a largura efetiva mantém-se a do Drawer base.
- Overlay: `fixed inset-0 z-50 bg-black/40`.
- Header (`px-6 py-4 border-b`): linha de badges (`EventTypeBadge` — pílula `bg-surface-card px-2.5 py-0.5 text-caption`
  com ponto `size-2` na cor do tipo; `EventStatusBadge` — `Badge` com `EVENT_STATUS_TONE`; `EventPriorityBadge` —
  `URGENT`→`destructive`, `HIGH`→`warning`, restantes→`muted`), `DrawerTitle break-words` (`text-title-md` = 18px/600)
  e descrição com `EventRange` (ícone `Clock size-3.5`, formato `{dd/MM/yyyy} · {HH:MM} – {HH:MM}`, `whitespace-nowrap`)
  e nome da agenda com ícone `CalendarDays size-3.5` + ponto de cor `size-2`. Em loading: `Spinner size-4` +
  «A carregar evento…». Botão fechar `DrawerCloseButton` (32×32px, X 16px, `sr-only` «Fechar»).
- Body (`p-6`, scroll próprio):
  - Grelha `grid gap-3 sm:grid-cols-2` com `DetailItem` (ícone 16px `mt-0.5 text-muted`, etiqueta `text-body-sm text-muted`,
    valor `text-body-md`): Início e Fim (`formatDateTime` dd/MM/yyyy HH:mm), Local (`location?.name ?? '—'`),
    Participantes (contagem).
  - Evento privado: aviso `rounded-md border-warning/40 bg-warning/15 px-3 py-2 text-sm` —
    «Evento privado — apenas utilizadores com acesso de escrita veem o conteúdo.»
  - Descrição: etiqueta `mb-1 text-xs text-muted-foreground` + valor `whitespace-pre-wrap text-sm`.
  - Motivos (cancelamento/postergação/reagendamento): blocos `rounded-md border-border bg-muted/50 px-3 py-2 text-sm`
    com prefixo a negrito («Motivo do cancelamento:», «Motivo da postergação:», «Motivo do reagendamento:»).
  - Separador + `ParticipantsPanel` + separador.
  - Histórico: cabeçalho `text-sm font-medium` com ícone `History size-4`; lista `ul divide-y divide-border rounded-md
    border border-border` com itens `px-3 py-2` — ação (`HISTORY_ACTION_LABELS`, `text-sm font-medium`),
    data `formatDateTime` à direita (`text-xs text-muted-foreground`), motivo e autor (`Por {nome}`) em `text-xs`.
    Vazio: «Sem registos de histórico.»
- Footer (`flex flex-col-reverse gap-2 border-t bg-surface-soft p-4 sm:flex-row sm:justify-end`):
  - **PDF** (`outline`, `FileDown`) — exporta o evento via `exportEventPdf`.
  - **Editar** (`outline`, `Pencil`) — oculto em estados terminais (`COMPLETED`/`CANCELLED`/`NO_SHOW`);
    fecha o drawer e abre o `EventFormDialog` em modo edição.
  - Operações contextuais (`allowedOperations(event)`): botões `variant="destructive"` para `cancel`/`delete`,
    `variant="secondary"` para as restantes; todos `disabled` enquanto alguma mutação estiver pendente.
    Regras por estado: `confirm` (DRAFT/REQUESTED), `start` (CONFIRMED/DRAFT/REQUESTED), `complete`
    (CONFIRMED/IN_PROGRESS), `postpone`+`reschedule` (CONFIRMED/IN_PROGRESS/DRAFT/REQUESTED), `cancel` (≠CANCELLED),
    `delete` (sem `cancelledAt`). Estados terminais não apresentam operações.
- **Eliminar**: `AlertDialog` próprio — título «Eliminar evento», descrição «Tem a certeza que pretende eliminar este
  evento? Esta ação não pode ser revertida.», botões «Voltar» (`outline`) e «Eliminar» (`destructive`, com loading).
- Feedback (sonner): «Evento confirmado.», «Evento iniciado.», «Evento concluído.», «Evento cancelado.»,
  «Evento postergado.», «Evento reagendado.», «Evento eliminado.»; erros mapeados por código
  (`EVENT_CONFLICT`, `EVENT_CONCURRENT_MODIFICATION`, `EVENT_IN_PAST`, transição inválida, validação).

### EventFormDialog — criar/editar evento

[`Dialog`](../DESIGN-SYSTEM.md#drawers-dialogs) central com `DialogContent className="lg:max-w-6xl"`:
base `w-[calc(100%-2rem)] max-w-lg rounded-xl border border-hairline bg-canvas` (raio **24px**),
**≥1024px: largura máxima 1152px**; altura máxima `calc(100dvh-2rem)` com corpo em scroll e header/footer fixos;
overlay `bg-black/40`; botão fechar 32×32px no canto superior direito do header.

- Título: «Novo evento» / «Editar evento» (`text-title-md`).
- Descrição: criação — «Preencha os dados do novo evento. Pode verificar conflitos antes de guardar.»;
  edição — «Alterações ao horário devem ser feitas através de postergar/reagendar.»
- Conteúdo: `EventForm` (abaixo) com `submitLabel` «Criar evento» / «Guardar alterações».
- Prefill de criação: `startAt` = instante clicado/âncora (segundos zerados) ou `new Date()`;
  `endAt` = +1 hora (`Date.now() + 3 600 000ms`).
- Erros: `EVENT_CONCURRENT_MODIFICATION` → toast «O evento foi alterado noutro lugar. Recarregue a página e tente novamente.»

### EventOperationDialog — confirmar/iniciar/concluir/cancelar/postergar/reagendar

`DialogContent` default (**512px**, mesmas regras do Dialog base).

- Título: `{operação} evento` (ex.: «Cancelar evento»); descrição contextual — operações de tempo:
  «Indique o novo horário e o motivo da alteração.»; cancelamento: «Indique o motivo do cancelamento
  (mínimo 3 caracteres).»; outras: «Confirme a operação.»
- Postergar/Reagendar: grelha `grid gap-4 sm:grid-cols-2` com `DateTimePicker` «Novo início»/«Novo fim» +
  campo «Motivo» (Input, placeholder «Motivo da alteração»).
- Cancelar: campo «Motivo» obrigatório com `autoFocus`, placeholder «Motivo do cancelamento».
- Confirmar/Iniciar/Concluir: apenas confirmação (sem campos).
- Footer (`DialogFooter`): «Voltar» (`outline`) e «Confirmar» (`variant="destructive"` no cancelamento,
  `primary` nas restantes; `loading={busy}`).

### ParticipantsPanel — participantes do evento (no drawer)

`section aria-label="Participantes do evento"` (`flex flex-col gap-3`):

- Cabeçalho: `h3` «Participantes» (`text-sm font-semibold`) + botão «Adicionar» (`outline sm`, ícone `UserPlus`),
  visível apenas com edição permitida.
- Lista (`ul flex flex-col gap-2`): item = `li flex items-center justify-between gap-2 rounded-lg border border-border p-2`
  (raio **16px**, padding 8px) com nome (`truncate text-sm font-medium`), tipo/e-mail
  (`text-xs text-muted-foreground`, labels `PARTICIPANT_TYPE_LABELS`), e à direita:
  - Edição permitida: `<select>` nativo `h-8 rounded-md border px-2 text-xs` com
    `aria-label="Estado de {nome}"` (Pendente/Aceite/Recusado/Tentativo) que dispara `updateParticipant`;
    botão remover `ghost icon size-7` (28×28px) `text-destructive` com `aria-label="Remover {nome}"` (X 14px).
  - Badge de estado sempre visível: ACCEPTED→`success`, TENTATIVE→`warning`, DECLINED→`destructive`, PENDING→`muted`.
- Loading: «A carregar participantes…»; vazio: «Sem participantes registados.»
- Painel de adição (`adding`): caixa `rounded-lg border p-3 flex flex-col gap-2` com
  Select de tipo (Pessoa da organização / Convidado / Externo); para PERSON um Input «ID da pessoa (uuid)»;
  para GUEST/EXTERNAL Inputs «Nome do participante» e «E-mail (opcional)»; ações «Cancelar» (`outline sm`) e
  «Adicionar» (`sm`, loading da mutação, desativado quando `PERSON` sem ID ou nome < 2 caracteres).

## Formulários

### EventForm (dentro de EventFormDialog)

`<form noValidate className="flex flex-col gap-4">` com grelha `grid gap-4 sm:grid-cols-2` (gutter 16px).
Campos com `FormField` (label + asterisco vermelho `text-error` para obrigatórios; erro em
`text-caption text-error` com `role="alert"` e ligação `aria-describedby`; input recebe `aria-invalid`).

| Campo | Controlo | Default | Obrigatório |
| --- | --- | --- | --- |
| Título | `Input`, placeholder «Título do evento», `autoFocus`, ocupa 2 colunas ≥640px | `''` | Sim |
| Agenda | `Select`, placeholder «Selecionar agenda», opções = calendários | `''` | Sim |
| Tipo | `Select` com `EVENT_TYPES` (Reunião, Audiência, …) | `MEETING` | Sim |
| Local | `Select` ocupa 2 colunas, opção «Sem local» + `{nome} ({tipo})` | `null` | Não |
| Início | `DateTimePicker` (DatePicker + Select de hora `w-28` = 112px, passo **15 min**) | agora / slot clicado | Sim |
| Fim | `DateTimePicker` idêntico | +1 hora | Sim |
| Prioridade | `Select` com `EVENT_PRIORITIES` (Baixa/Normal/Alta/Urgente) | `NORMAL` | Sim (enum) |
| Preparação (min) | `Input type="number" min=0 step=5` (grelha de 3 colunas) | `15` | Sim (≥0) |
| Atraso (min) | `Input number` igual | `10` | Sim (≥0) |
| Fecho (min) | `Input number` igual | `15` | Sim (≥0) |
| Descrição | `Textarea rows={3}`, placeholder «Descrição do evento (opcional)», 2 colunas | `''` | Não (≤2000) |
| Evento privado | `Switch` em linha `rounded-md border px-3 py-2` | `false` | — |
| Permite sobreposição | `Switch` com ajuda «Pode sobrepor-se a outros eventos (ex.: bloqueios).» | `false` | — |

Verificação de conflitos: botão «Verificar conflito» (`outline`, ocupa metade do rodapé ≥640px) chama
`checkConflict({ calendarId, startAt, endAt, preparationMargin, delayMargin, closingMargin, ignoreEventId })`;
enquanto corre mostra `Spinner size-3.5`. Resultado:
- Conflito → `Alert variant="warning"` «Conflito detetado» — «Este horário sobrepõe-se a outro compromisso.
  Se o evento permite sobreposição pode guardar mesmo assim; caso contrário escolha outro horário.»
- Sem conflito → `Alert variant="success"` «Sem conflitos» com ícone `CheckCircle2` — «O horário está livre.»
- Dados incompletos → erro no campo `startAt`: «Preencha agenda, início e fim para verificar conflitos.»

Rodapé do formulário: `flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between` —
«Verificar conflito» (esquerda), «Cancelar» (`outline`) e submissão (`primary`, `loading={busy}`) à direita.

Validação Zod exacta (`features/events/schemas.ts`, mensagens em PT tal como definidas):

```ts
calendarId: uuid → 'Selecione a agenda'
title: trim, min 1 → 'Título obrigatório', max 200
description: opcional, max 2000
type: enum EVENT_TYPES → 'Tipo de evento inválido'
startAt: min 1 → 'Data de início obrigatória'
endAt: min 1 → 'Data de fim obrigatória'
estimatedDuration: int positivo, opcional
preparationMargin / delayMargin / closingMargin: int min 0 → 'Margens não podem ser negativas'
priority: enum EVENT_PRIORITIES
refine endAt > startAt → path ['endAt'], 'O fim deve ser posterior ao início'
refine startAt ≥ now − 60 000 ms → path ['startAt'], 'Não é possível criar eventos no passado'
```

### Motivo de cancelamento (`cancelReasonSchema`)

```ts
reason: trim, min 3 → 'Motivo obrigatório (mínimo 3 caracteres)', max 500
```

### Postergação/Reagendamento (`rescheduleFormSchema`)

```ts
newStartAt: min 1 → 'Nova data de início obrigatória'
newEndAt: min 1 → 'Nova data de fim obrigatória'
reason: trim, min 3 → 'Motivo obrigatório (mínimo 3 caracteres)', max 500
refine newEndAt > newStartAt → path ['newEndAt'], 'O fim deve ser posterior ao início'
```

## Tabelas

Duas vistas usam tabelas — detalhes completos nas respetivas secções: [Vista Lista](#vista-lista-listview)
(DataTables partilhada, 7 colunas, ordenação por data, exportações CSV/PDF) e
[Vista Tabela](#vista-tabela-tableview) (tabela nativa, 6 colunas com larguras fixas, ordenação asc/desc por
qualquer coluna, ações: abrir drawer pelo título).

## Estados da tela

- **Loading inicial** (calendários ou locais pendentes): `<PageSkeleton />` (4 linhas) substitui toda a página.
- **Loading de eventos** (`eventsQuery.isPending`): `<PageSkeleton rows={6} />` dentro da área de vista
  (toolbar permanece visível).
- **Erro de eventos** (`eventsQuery.isError`): `ErrorState onRetry={() => refetch()}` — mensagem padrão
  «Não foi possível carregar os dados.» + botão «Tentar novamente». O drawer mostra o seu próprio estado
  de loading («A carregar evento…») e o painel de participantes o seu («A carregar participantes…»).
- **Vazio**:
  - Lista/Tabela: `EmptyState` com ícone `CalendarX2`, título «Sem eventos neste período», descrição
    «Não existem eventos agendados para o período selecionado.» (fundo `bg-surface-soft`, raio 24px, padding 40px).
  - Dia/Semana/Mês: sem mensagem específica — apenas a grelha sem blocos (dia mostra a dixa de clique).
- **Permissões**: nenhum ramo visual depende de permissões no cliente; a visibilidade da rota na sidebar exige
  `calendar:read` e as operações são autorizadas pelo servidor.

## Responsividade

Classes responsivas existentes no código desta tela (Tailwind default: `sm` 640px, `md` 768px, `lg` 1024px):

- Toolbar: `flex-wrap` nas duas linhas (quebra por falta de espaço, sem breakpoint explícito).
- Drawer de evento (body): `grid gap-3 sm:grid-cols-2` → 1 coluna <640px, 2 colunas ≥640px.
- Drawer footer: `flex-col-reverse … sm:flex-row sm:justify-end`.
- Largura do drawer: `max-w-[calc(100dvw-1rem)] sm:max-w-md`.
- EventFormDialog: `lg:max-w-6xl` (máximo 1152px apenas ≥1024px).
- EventForm: grelha principal `sm:grid-cols-2`; datas `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`;
  margens `grid-cols-3`; rodapé `sm:flex-row sm:justify-between`.
- EventOperationDialog: campos de novo horário `grid gap-4 sm:grid-cols-2`.
- Dialog base: `w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)]` (ajuste fluido, não breakpoint).
- As próprias vistas calendário (day/week/month/list/table) não têm classes responsivas — comportam-se
  por flex/grid fluido.

Comportamento global (<768px sidebar móvel) — ver [LAYOUTS](../LAYOUTS.md).

## Comportamento e interações

### Search params (validados por `agendaSearchSchema`)

| Parâmetro | Tipo/Zod | Default | Efeito |
| --- | --- | --- | --- |
| `view` | enum `day\|week\|month\|list\|table` (`.catch('week')`) | `week` | Vista ativa |
| `date` | string regex `^\d{4}-\d{2}-\d{2}$` (mensagem «Data inválida») | hoje (`parseAgendaDate` cria a data às 12:00) | Âncora temporal |
| `calendars` | string (IDs CSV) | — | Filtro multi-agenda (>1 → filtragem client-side adicional) |
| `type` | string | — | Filtro por tipo de evento (enviado à API) |
| `status` | string | — | Filtro por estado (enviado à API) |
| `locationId` | string | — | Filtro por local (enviado à API) |

Qualquer alteração faz `navigate({ to: '/agenda', search: prev => ({...prev, ...patch}), replace: true })`
(sem histórico no browser). `calendars`, `type`, `status` e `locationId` vazios são removidos da URL.

### Atalhos de teclado (global na página)

Ignorados quando o foco está em `INPUT`/`TEXTAREA`/`SELECT`:

| Tecla | Ação |
| --- | --- |
| `N` / `n` | Novo evento com `startAt` = âncora atual (segundos zerados) e `endAt` = +1h |
| `T` / `t` | Saltar para hoje (`?date=` atual) |
| `←` | Período anterior (conforme vista) |
| `→` | Período seguinte |

### Outras interações

- Clique num bloco de evento (dia/semana/mês) ou no título (lista/tabela) → abre `EventDrawer` com esse evento
  (`stopPropagation` impede o clique-fundo).
- Clique no fundo (dia/semana) → snap 30 min → criação pré-preenchida.
- Clique numa célula do mês → muda para vista dia dessa data.
- Exportar PDF (jsPDF A4 210mm, margem 14mm): cabeçalho 16pt bold + subtítulo «Gerado a {data}»,
  tabela autoTable (fontSize 8, cabeçalho `rgb(37,99,235)`) com colunas Data · Hora · Título · Tipo · Estado ·
  Agenda · Local, rodapé «Página X de Y» + «TimeFlow»; ficheiro `{título-normalizado}.pdf`.

## Acessibilidade

Atributos ARIA presentes no código desta tela:

- Toolbar: `aria-label="Período anterior"`, `aria-label="Período seguinte"`, `aria-label="Exportar agenda em PDF"`,
  `aria-label="Filtrar por tipo"`, `aria-label="Filtrar por estado"`, `aria-label="Filtrar por local"`.
- MultiSelect: `role="combobox"`, `aria-expanded`, popover com `role="listbox"` + `aria-multiselectable`,
  opções `role="option"` + `aria-selected`.
- Ícones decorativos: `aria-hidden`.
- Blocos de evento: `aria-label="{título} {HH:MM}–{HH:MM}"`; versão compacta `aria-label="{título}"`;
  célula do mês: `aria-label="{dd/MM/yyyy} — {N} eventos"`.
- Linhas-guia, linha de «agora» e dica do dia: `aria-hidden`.
- Participantes: `aria-label="Participantes do evento"` na section, `aria-label="Estado de {nome}"` no select,
  `aria-label="Remover {nome}"`, `aria-label`s nos inputs de adição.
- Skeleton: `aria-busy="true"`, `aria-label="A carregar conteúdo"`; Spinner: `role="status"`,
  `aria-label="A carregar"`; ErrorState: `role="alert"`; erros de formulário: `role="alert"` + `aria-describedby`
  via `FormField`; inputs inválidos com `aria-invalid`.
- Diálogos Radix fornecem automaticamente `role="dialog"`, foco preso e fecho por `Esc`
  (botões de fechar incluem `<span class="sr-only">Fechar</span>`).
- Tabs Radix gerem `aria-selected`/setas; gatilhos têm texto visível.

## Dependências

- **Router**: `@tanstack/react-router` — rota `/_app/agenda/` com `validateSearch: agendaSearchSchema`;
  `useNavigate` com `replace: true`.
- **Queries (TanStack Query)**:
  - `useCalendars()` — chave `queryKeys.calendars`, `staleTime` 15s.
  - `useEvents({ from, to, calendarId?, type?, status?, locationId? })`.
  - `useLocations()` (`@/features/locations`).
  - Drawer: `useEventDetail(id, open)`, `useEventHistory(id, open)`.
  - Participantes: `useParticipants(eventId)` (chave `['events', eventId, 'participants']`).
- **Mutations**: `useCreateEvent`, `useUpdateEvent`, `useConfirmEvent`, `useStartEvent`, `useCompleteEvent`,
  `useCancelEvent`, `usePostponeEvent`, `useRescheduleEvent`, `useDeleteEvent` (invalidam `['events']` e
  `['availability']`; toasts sonner de sucesso/erro por código de API) e `useAddParticipant`,
  `useUpdateParticipant`, `useRemoveParticipant`.
- **Serviços locais**: `services.ts` (`HOUR_PX`, `hourLines`, `yToMinutes`, `eventOccupationMinutes`,
  `eventsOverlap`, `computeDayLayout`, `isBlockingType`, `allowedOperations`, `isTerminal`, `operationLabel`);
  `pdf.ts` (`exportDayPdf`, `exportEventsPdf` — jsPDF + autotable); `api-check.checkConflict`.
- **Utilitários**: `date.ts` (`addDays/addWeeks/addMonths`, `weekDays`, `monthGrid`, `dayStart/dayEnd`,
  `formatDate/formatTime/formatDateTime/formatLongDate`, `toIso`); constantes de enums e cores.
- **Formulários**: `react-hook-form` + `@hookform/resolvers/zod` (Zod).
- **UI**: componentes partilhados listados nas Informações gerais + `MultiSelect`, `Select`, `Tooltip`,
  `Separator`, `Alert`, `AlertDialog`, `Input`/`Textarea`, `Label`, `Switch`, `DatePicker`, `DataTableShared`
  (datatables.net), `lucide-react`, `sonner`, `date-fns` (locale pt).

## Estrutura visual final

```text
┌───────────────────────────────────────────────────────────────────────────────┐
│ main (scroll próprio)                                  p-4 · gap-3            │
│ ┌───────────────────────────────────────────────────────────────────────────┐ │
│ │ ◀  [Hoje]  ▶   «22 – 28 de agosto 2026»     (Dia|Semana|Mês|Lista|Tabela) │ │
│ │                                              [⬇ PDF] [+ Novo evento]     │ │
│ │ [Todas as agendas ▾][Todos os tipos ▾][Todos os estados ▾][Todos os locais▾]│
│ ├───────────────────────────────────────────────────────────────────────────┤ │
│ │ área da vista (min-h 480px)                                               │ │
│ │  day/week : calha 56px + coluna(s) 60px/hora · blocos coloridos · ─ agora │ │
│ │  month    : 7×6 células · máx. 3 chips/dia · «+N mais»                    │ │
│ │  list     : DataTable (Data|Início|Fim|Título|Tipo|Estado|Agenda)         │ │
│ │  table    : tabela ordenável (6 colunas, th uppercase 12px)               │ │
│ └───────────────────────────────────────────────────────────────────────────┘ │
│                                                                               │
│  overlays: ┌ Drawer direito 448px ───────────┐ ┌ Dialog centro (max 1152px) ┐  │
│            │ badges · título · intervalo     │ │ «Novo evento»              │  │
│            │ início/fim · local · nº partic. │ │ formulário completo        │  │
│            │ privado · descrição · motivos   │ │ verificar conflito/alertas │  │
│            │ participantes · histórico       │ │ [Cancelar] [Criar evento]  │  │
│            │ [PDF][Editar][ops…]             │ └────────────────────────────┘  │
│            │ ↳ dialog de operação / eliminar │                                 │
│            └─────────────────────────────────┘                                 │
└───────────────────────────────────────────────────────────────────────────────┘
```
