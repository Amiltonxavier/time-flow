# Dashboard

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| Nome | Dashboard (título do browser: «Painel») |
| Rota | `/` (rota index de `/_app`) |
| Tipo | Página privada autenticada (SPA) |
| Acesso | Requer sessão autenticada — `authGuard` no `beforeLoad` de `routes/_app/layout.tsx`; sem verificação adicional de permissão na rota |
| Layout | AppLayout — ver [LAYOUTS](../LAYOUTS.md) |
| Permissões necessárias | Nenhuma específica: o item «Dashboard» da sidebar não define `permission` e a rota apenas exige autenticação. O conteúdo apresentado depende das queries (`calendars`, `events`, `meeting-requests`) autorizadas no servidor |
| Objetivo | Resumo dos compromissos confirmados/solicitados para os próximos 7 dias e dos pedidos de reunião pendentes, com atalhos para a agenda e para os pedidos |
| Ficheiros principais | `src/routes/_app/index.tsx`, `src/features/dashboard/pages/dashboard-page.tsx` |
| Componentes | `PageHeader`, `Button`, `Badge`, `Card`/`CardHeader`/`CardTitle`/`CardContent`, `EmptyState`, `PageSkeleton`, ícones `lucide-react` (`CalendarPlus`, `ChevronRight`, `UserPlus`) |

## Descrição geral do layout

Página de coluna única dentro da `main` do AppLayout. O conteúdo é um contêiner `flex flex-col gap-8 p-8`
(espaçamento vertical de 32px, padding de 32px em todos os lados). No topo existe um
[`PageHeader`](../DESIGN-SYSTEM.md#page-header) com saudação personalizada («Bom dia, {primeiro nome}»),
descrição e uma ação primária à direita («Abrir agenda»). Abaixo, uma grelha
`grid gap-6 lg:grid-cols-2` (gutter de 24px; duas colunas a partir de 1024px) apresenta dois cartões:

1. **Próximos compromissos** — lista até 8 eventos com estado `CONFIRMED` ou `REQUESTED` nos próximos 7 dias.
2. **Pedidos de reunião pendentes** — lista até 5 pedidos com estado `PENDING`.

Cada cartão tem cabeçalho com título + ação fantasma («Ver agenda» / «Ver pedidos») e corpo com a lista
ou um [`EmptyState`](../DESIGN-SYSTEM.md#empty-state).

## Hierarquia visual

```text
AppLayout (ver ../LAYOUTS.md)
└── main (scroll independente, mb-16)
    └── div.flex.flex-col.gap-8.p-8
        ├── PageHeader
        │   ├── h1 "Bom dia, {nome}"
        │   ├── p descrição
        │   └── actions → Button "Abrir agenda" (CalendarPlus)
        └── div.grid.gap-6.lg:grid-cols-2
            ├── Card "Próximos compromissos"
            │   ├── CardHeader → CardTitle + Button ghost sm "Ver agenda" (ChevronRight)
            │   └── CardContent
            │       ├── [vazio] EmptyState "Sem compromissos" + Button sm "Criar evento"
            │       └── [lista] div.flex.flex-col.gap-2
            │           └── linha ×N (máx. 8)
            │               ├── p título (truncate) + p meta (data · tipo · agenda)
            │               └── Badge success "Confirmado" | info "Solicitado"
            └── Card "Pedidos de reunião pendentes"
                ├── CardHeader → CardTitle + Button ghost sm "Ver pedidos" (ChevronRight)
                └── CardContent
                    ├── [vazio] EmptyState "Sem pedidos pendentes" + Button sm "Criar pedido"
                    └── [lista] div.flex.flex-col.gap-2
                        └── linha ×N (máx. 5)
                            ├── p título (truncate) + p meta (data · hora · agenda)
                            └── Badge warning "{estado}" ("Pendente")
```

## Estrutura dos componentes

### PageHeader (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#page-header))

Uso concreto nesta página:

- Contêiner: `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline`
  (padding inferior 24px; separador inferior 1px `#e5e5e5`; quebra de linha abaixo de larguras insuficientes).
- Título `h1`: `text-display-sm font-medium tracking-tight text-ink` → **32px/1.15, peso 500**, tracking −0.016em, cor `#0a0a0a`.
- Descrição: `mt-1 text-body-md text-muted` → 16px/1.55, margem superior 4px, cor `#6a6a6a`.
- Ações: `flex flex-wrap items-center gap-3` (gutter 12px).

### Button (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#button))

Instâncias usadas:

- «Abrir agenda» — variante `primary` (default), tamanho `md`: `h-11 px-5` (**44px** de altura, padding horizontal 20px),
  `rounded-md` (**12px**), `text-button` (14px/600), ícone `size-4` (16px).
- «Ver agenda» / «Ver pedidos» — variante `ghost`, tamanho `sm`: `h-8 px-3` (**32px**, padding 12px), `gap-1.5` (6px).
- «Criar evento» / «Criar pedido» (dentro dos EmptyState) — variante `primary`, tamanho `sm`.

### Card (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#cards))

- `Card`: `rounded-lg border border-hairline bg-canvas` → raio **16px**, borda 1px `#e5e5e5`, fundo `#fffaf0`.
- `CardHeader`: base `flex flex-col gap-1 px-6 py-4 border-b border-hairline`; aqui sobrescrito com
  `flex-row items-center justify-between` (padding 24px horizontal / 16px vertical).
- `CardTitle`: `h3` com `text-title-sm font-semibold text-ink` → **16px/1.4, peso 600**, cor `#0a0a0a`.
- `CardContent`: `p-6` (**24px**).

### Linha de evento / pedido

`div.flex.items-center.justify-between.gap-3.rounded-lg.border.border-hairline.bg-surface-soft.px-4.py-3`

- Raio **16px**, borda 1px `#e5e5e5`, fundo `#faf5e8`, padding **16px horizontal / 12px vertical**, gutter 12px.
- Coluna esquerda (`min-w-0`): título `truncate text-body-md font-semibold text-ink`
  (16px, peso 600; eventos privados mostram literalmente «Evento privado»);
  metadados `text-body-sm text-muted` (14px/1.55, `#6a6a6a`) no formato
  `{data} {hora} · {tipo do evento} · {agenda}` (eventos) ou `{data} {hora} · {agenda}` (pedidos).
- Coluna direita: `Badge`.

### Badge (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#badges))

`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-caption whitespace-nowrap`
→ raio **pill (9999px)**, padding 10px/2px, **13px/500**, altura resultante aprox. 22px.

Tons usados nesta página: `success` (`bg-success/15 text-success`), `info` (`bg-info/15 text-info`),
`warning` (`bg-warning/15 text-warning`).

### EmptyState (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#empty-state))

`flex flex-col items-center justify-center gap-3 rounded-xl bg-surface-soft p-10 text-center`
→ raio **24px**, fundo `#faf5e8`, padding **40px**, ícone default `Inbox` `size-10` (40px).

## Medidas e espaçamentos

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Padding da página | `p-8` | 32px em todos os lados |
| Espaço entre header e grelha | `gap-8` | 32px |
| Gutter da grelha de cartões | `gap-6` | 24px |
| Separador do PageHeader | `pb-6 border-b` | 24px + borda 1px |
| Cabeçalho do cartão | `px-6 py-4` | 24px horizontal, 16px vertical |
| Corpo do cartão | `p-6` | 24px |
| Entre linhas de lista | `gap-2` | 8px |
| Padding da linha | `px-4 py-3` | 16px horizontal, 12px vertical |
| Altura dos botões | `h-11` / `h-8` | 44px (md) / 32px (sm) |
| Ícones | `size-4` / `size-10` | 16px / 40px |

## Tipografia

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium tracking-tight` | 32px/1.15, peso 500, tracking −0.016em |
| Descrição da página | `text-body-md text-muted` | 16px/1.55, peso 400 |
| Título do cartão | `text-title-sm font-semibold` | 16px/1.4, peso 600 |
| Título da linha | `text-body-md font-semibold` | 16px/1.55, peso 600 |
| Metadados da linha | `text-body-sm text-muted` | 14px/1.55, peso 400 |
| Etiquetas de badge/botão | `text-caption` / `text-button` | 13px/500 e 14px/600 |

Fonte da aplicação: **Inter** (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)).

## Cores

| Elemento | Token/classe | Valor |
| --- | --- | --- |
| Fundo da página (herdado da `main`) | `bg-canvas` | `#fffaf0` |
| Cartão | `bg-canvas` + `border-hairline` | `#fffaf0` / borda `#e5e5e5` |
| Linha de lista | `bg-surface-soft` | `#faf5e8` |
| Texto principal | `text-ink` | `#0a0a0a` |
| Texto secundário | `text-muted` | `#6a6a6a` |
| Botão primário | `bg-ink text-on-primary hover:bg-body-strong` | `#0a0a0a` / texto `#ffffff` / hover `#1a1a1a` |
| Botão fantasma hover | `hover:bg-surface-soft` | `#faf5e8` |
| Badge «Confirmado» | tone `success` | `bg-success/15 text-success` → `#22c55e` a 15% / `#22c55e` |
| Badge «Solicitado» | tone `info` | `bg-info/15 text-info` → `#3b82f6` a 15% / `#3b82f6` |
| Badge pedido pendente | tone `warning` | `bg-warning/15 text-warning` → `#f59e0b` a 15% / `#f59e0b` |
| EmptyState | `bg-surface-soft`, ícone `text-muted-soft` | `#faf5e8` / ícone `#9a9a9a` |

## Componentes interativos

Todos os botões partilham o comportamento do componente `Button`
(ver [DESIGN-SYSTEM — Buttons](../DESIGN-SYSTEM.md#buttons)); resumo dos estados:

- **Normal**: conforme variante (`primary`: fundo `#0a0a0a`, texto branco; `ghost`: transparente, texto `#0a0a0a`).
- **Hover**: `primary` → `bg-body-strong` (`#1a1a1a`); `ghost` → `bg-surface-soft` (`#faf5e8`).
- **Focus visível**: `outline-2 outline-offset-2 outline-ink` (contorno 2px preto com offset 2px).
- **Disabled/loading**: `disabled:pointer-events-none disabled:opacity-50`; quando `loading`,
  o botão fica desativado, recebe `aria-busy="true"` e mostra spinner circular de 16px
  (`border-2 border-current border-t-transparent animate-spin`). Nesta página nenhum botão usa `loading`.
- Badges e linhas de lista não são interativos.

## Formulários

Não existem formulários nesta tela. As ações «Criar evento» e «Abrir agenda» apenas navegam para `/agenda`
(não abrem diálogos diretamente).

## Tabelas

Sem tabelas nesta tela.

## Estados da tela

- **Loading**: enquanto `useCalendars`, `useEvents` ou `useMeetingRequests` estiverem `isPending`,
  a página inteira é substituída por `<PageSkeleton />`:
  contêiner `flex flex-col gap-4 p-6` com `aria-busy="true"` e `aria-label="A carregar conteúdo"`
  composto por: 1 skeleton `h-10 w-64 rounded-xl` (título), 2 skeletons `h-10 w-32 rounded-md`
  (botões/filtros) e 4 skeletons `h-20 w-full rounded-lg` (linhas). Todos com `animate-pulse bg-surface-card`.
- **Vazio**: tratado por cartão com `EmptyState`:
  - Compromissos: título «Sem compromissos», descrição «Não existem eventos confirmados para os próximos 7 dias.»,
    ação «Criar evento» (navega para `/agenda`).
  - Pedidos: título «Sem pedidos pendentes», descrição «Não existem propostas de reunião por decidir.»,
    ação «Criar pedido» (navega para `/pedidos`).
- **Erro**: não existe tratamento dedicado (nenhum `ErrorState`). Se uma query falhar após o carregamento,
  a página renderiza as listas vazias correspondentes.
- **Permissões**: sem ramificação client-side; o acesso depende apenas da autenticação.

## Responsividade

Única classe responsiva presente no código da página:

- Grelha de cartões: `grid gap-6 lg:grid-cols-2` → 1 coluna por defeito, **2 colunas ≥1024px**.

Para além disso, o comportamento responsivo vem do layout partilhado
(sidebar fixa ≥768px, MobileSidebar <768px — ver [LAYOUTS](../LAYOUTS.md)). Sem outros breakpoints específicos.

## Comportamento e interações

- **Título da página**: `usePageTitle('Painel')` define o título do browser e o título exibido no banner do Shell.
- **Saudação**: `Bom dia, {user.name.split(' ')[0]}` (primeiro nome do utilizador em sessão); sem nome → `visitante`.
- **Período analisado**: `from` = início do dia atual (`dayStart(new Date())`), `to` = fim do dia
  `Date.now() + 7 × 86 400 000 ms` (7 dias). Se o utilizador tiver exactamente 1 calendário,
  os eventos são filtrados por `calendarId`; caso contrário a query vai sem filtro.
- **Seleção de compromissos**: filtra `status ∈ {CONFIRMED, REQUESTED}`, ordena por `startAt`
  ascendente e limita a **8** itens.
- **Pedidos**: query `useMeetingRequests({ status: 'PENDING' })`, renderiza os primeiros **5** itens.
- **Navegação** (sem parâmetros de URL nesta rota):
  - «Abrir agenda» / «Ver agenda» / «Criar evento» → `/agenda`.
  - «Ver pedidos» / «Criar pedido» → `/pedidos`.
- Não existem atalhos de teclado nem filtros via search params nesta tela.

## Acessibilidade

- Ícones decorativos marcados com `aria-hidden` (`CalendarPlus`, `ChevronRight`, `UserPlus`).
- `PageSkeleton` expõe `aria-busy="true"` e `aria-label="A carregar conteúdo"`.
- Botões usam texto visível (sem depender só do ícone); restantes atributos vêm do componente `Button`.
- Não foram identificados `aria-live`, papéis ARIA adicionais nem navegação por teclado específica desta página.

## Dependências

- **Rotas**: `@tanstack/react-router` (`useNavigate`); rota index de `/_app` sem `validateSearch`.
- **Queries (TanStack Query)**:
  - `useCalendars()` — chave `queryKeys.calendars`, `staleTime: 15 000ms`.
  - `useEvents({ from, to, calendarId? })`.
  - `useMeetingRequests({ status: 'PENDING' })`.
- **Store**: `useUserStore` (nome do utilizador).
- **Utilitários**: `formatDate`, `formatTime`, `toIso`, `dayStart`, `dayEnd` (`@/shared/utils/date`);
  constantes `EVENT_TYPE_LABELS`, `MEETING_REQUEST_STATUS_LABELS` (`@/shared/constants/enums`).
- **UI**: `PageHeader`, `Button`, `Badge`, `Card*`, `EmptyState`, `PageSkeleton`, `lucide-react`.

## Estrutura visual final

```text
┌──────────────────────────────────────────────────────────────────────┐
│ main (bg-canvas, scroll próprio, mb-16)                              │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ p-8 / gap-8                                                      │ │
│ │ ┌──────────────────────────────────────────────────────────────┐ │ │
│ │ │ Bom dia, Amilton                     [ Abrir agenda ]        │ │ │
│ │ │ Resumo da sua agenda…                  (32px/500)            │ │ │
│ │ └─────────────────── border-b hairline ────────────────────────┘ │ │
│ │ ┌────────────────────────────┐  ┌────────────────────────────┐   │ │
│ │ │ Próximos compromissos      │  │ Pedidos de reunião         │   │ │
│ │ │                 Ver agenda >│  │ pendentes      Ver pedidos >│   │ │
│ │ ├────────────────────────────┤  ├────────────────────────────┤   │ │
│ │ │ ▢ linha evento (soft)  [✓] │  │ ▢ linha pedido    [Pendente]│  │ │
│ │ │ ▢ … (até 8)                │  │ ▢ … (até 5)                │   │ │
│ │ │ ou EmptyState              │  │ ou EmptyState              │   │ │
│ │ └────────────────────────────┘  └────────────────────────────┘   │ │
│ │ (1 coluna <1024px · 2 colunas ≥1024px)                           │ │
│ └──────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```
