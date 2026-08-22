# Design System — TimeFlow Web

Especificação do DNA visual do sistema, extraída de `tailwind.config.ts`, `src/styles/globals.css` e `src/shared/components/*`. As telas em `docs/screens/` referenciam este documento (DRY) em vez de repetir estes valores.

> Conversões Tailwind→px usadas nesta documentação: `p-4` = 16px, `gap-2` = 8px, `rounded-xl` = 24px (neste projeto os raios são customizados — ver [Raios](#raios-de-borda)).

---

## Índice

1. [Cores](#cores)
2. [Tipografia](#tipografia)
3. [Espaçamento](#espacamento)
4. [Raios de borda](#raios-de-borda)
5. [Borders e sombras](#borders-e-sombras)
6. [Breakpoints](#breakpoints)
7. [Ícones](#icones)
8. <a id="buttons"></a>[Botões](#buttons) *(alias: #button)*
9. <a id="inputs"></a>[Inputs e Textarea](#inputs)
10. <a id="selects"></a>[Selects](#selects)
11. [Multi-select](#multi-select)
12. <a id="form-field"></a>[FormField](#form-field)
13. <a id="cards"></a>[Cards](#cards)
14. <a id="badges"></a>[Badges](#badges)
15. <a id="alerts"></a>[Alerts](#alerts)
16. [Tabs](#tabs)
17. [Tooltips](#tooltips)
18. <a id="drawers-dialogs"></a>[Drawers e Dialogs](#drawers-dialogs) *(alias: #dialogs)*
19. <a id="tabelas"></a>[Tabelas (DataTable)](#tabelas) *(alias: #tables)*
20. [Empty state](#empty-state)
21. [Error state](#error-state)
22. [Skeleton e Spinner](#skeleton-e-spinner) *(alias: #spinner)*
23. <a id="page-header"></a>[PageHeader](#page-header)
24. [Pagination](#pagination)
25. [Outros controlos](#outros-controles)
26. [Padrões transversais](#padroes-transversais)

---

## Cores

Tokens definidos em `styles/globals.css` (`:root`) e espelhados em `tailwind.config.ts`. Não existe tema escuro ativo nos tokens (o toggle "Modo claro/escuro" existe no menu do utilizador mas os tokens são fixos).

### Superfícies

| Token | Valor | Utilização |
|---|---|---|
| `canvas` / `background` | `#fffaf0` | Fundo global da app, cards base |
| `surface-soft` | `#faf5e8` | Superfícies subtis, hover de nav, empty-state |
| `surface-card` | `#f5f0e0` | Cabeçalhos de tabela, badges muted, item ativo do sidebar |
| `surface-strong` | `#ebe6d6` | Superfície mais forte |
| `surface-dark` | `#0a1a1a` | Superfícies escuras |
| `surface-dark-elevated` | `#1a2a2a` | Superfícies escuras elevadas |
| `hairline` / `border` / `input` | `#e5e5e5` | Todas as bordas do sistema |

### Texto

| Token | Valor | Utilização |
|---|---|---|
| `ink` / `foreground` | `#0a0a0a` | Texto primário |
| `body-strong` | `#1a1a1a` | Texto forte; hover de botão primary |
| `body` | `#3a3a3a` | Corpo de texto |
| `muted` | `#6a6a6a` | Texto secundário, labels, descrições |
| `muted-soft` | `#9a9a9a` | Placeholders, ícones de empty-state |
| `on-primary` | `#ffffff` | Texto sobre botão primary |

### Marca

| Token | Valor |
|---|---|
| `primary` | `#0a0a0a` (foreground `#ffffff`) |
| `brand-pink` | `#ff4d8b` |
| `brand-teal` | `#1a3a3a` |
| `brand-lavender` | `#b8a4ed` |
| `brand-peach` | `#ffb084` |
| `brand-ochre` | `#e8b94a` |
| `brand-mint` | `#a4d4c5` |
| `brand-coral` | `#ff6b5a` |

### Semânticas

| Token | Valor | Foreground |
|---|---|---|
| `success` | `#22c55e` | `#ffffff` |
| `warning` | `#f59e0b` | `#000000` |
| `error` / `destructive` | `#ef4444` | `#ffffff` |
| `info` | `#3b82f6` | `#ffffff` |

---

## Tipografia

Fonte: **Inter** (`font-sans` = Inter, fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`). Escala definida em `tailwind.config.ts > theme.extend.fontSize`; cada token inclui size, line-height, weight e letter-spacing:

| Classe | Size | Line-height | Weight | Letter-spacing | Uso típico |
|---|---|---|---|---|---|
| `text-display-sm` | 32px | 1.15 | 500 | −0.016em | Títulos de página (PageHeader usa esta com tracking-tight) |
| `text-title-lg` | 24px | 1.3 | 600 | −0.013em | Títulos de auth ("Inicie sessão") |
| `text-title-md` | 18px | 1.4 | 600 | 0 | Título no header do Shell |
| `text-title-sm` | 16px | 1.4 | 600 | 0 | CardTitle, títulos de secção |
| `text-body-lg` | 18px | 1.55 | 400 | 0 | — |
| `text-body-md` | 16px | 1.55 | 400 | 0 | Inputs, descrições de página |
| `text-body-sm` | 14px | 1.55 | 400 | 0 | Texto corrente, células de tabela |
| `text-caption` | 13px | 1.4 | 500 | 0 | Badges, texto secundário pequeno |
| `text-caption-upper` | 12px | 1.4 | 600 | +0.094em | Labels uppercase (`.section-eyebrow`, thead) |
| `text-button` | 14px | 1.0 | 600 | 0 | Labels de botões |
| `text-nav-link` | 14px | 1.4 | 500 | 0 | Itens do sidebar |

---

## Espaçamento

Escala customizada (`theme.extend.spacing`) — **substitui** a escala default do Tailwind:

| Token | Valor | Token | Valor |
|---|---|---|---|
| `xxs` | 4px | `xl` | 32px |
| `xs` | 8px | `xxl` | 48px |
| `sm` | 12px | `section` | 96px |
| `md` | 16px | `lg` | 24px |

Os tokens numéricos utilitários do Tailwind (ex.: `p-2` = 8px, `gap-3` = 12px, `py-2.5` = 10px) mantêm-se disponíveis para espaçamentos intermédios.

## Raios de borda

| Token | Valor | Uso |
|---|---|---|
| `rounded-xs` | 6px | — |
| `rounded-sm` | 8px | Botões de paginação, inputs pequenos |
| `rounded-md` / DEFAULT | 12px | Inputs, botões? (ver Button), itens nav |
| `rounded-lg` | 16px | Cards (`Card`), `.dt-container`, dropdowns |
| `rounded-xl` | 24px | Dialogs, cards de auth, PageHeader vazio-state |
| `rounded-pill` / `full` | 9999px | Badges |

## Borders e sombras

- **Border padrão:** `1px solid var(--hairline)` (#e5e5e5) — usada em todos os cards, inputs, tabelas, header, sidebar.
- **Sombras:** o sistema evita box-shadows; profundidade é dada por bordas hairline e contraste de superfícies. Únicas exceções: thumb do Switch (`shadow-sm`) e scrollbar.
- **Focus ring global** (`:focus-visible`): `outline: 2px solid var(--ink); outline-offset: 2px; border-radius: 6px`.
- **Inputs em focus:** `ring-2 ring-ink ring-offset-2`.

## Breakpoints

Breakpoints **default do Tailwind v3** (config não define `screens`):

| Prefixo | Largura mínima |
|---|---|
| `sm:` | 640px |
| `md:` | 768px — principal corte desktop/mobile (sidebar fixa vs. overlay) |
| `lg:` | 1024px — usado pontualmente (ex.: grid 3 colunas em /calendarios) |
| `xl:` | 1280px |

## Ícones

Biblioteca: **lucide-react**. Padrão de dimensões: `size-4` (16px) em botões/itens de menu/nav, `size-5` (20px) em ícones de header/logo, `size-10` (40px) em empty-states. Sempre com `aria-hidden` quando decorativos.

---

<a name="buttons"></a><a name="button"></a>
## Buttons

`src/shared/components/button.tsx` — base: `inline-flex items-center justify-center gap-* rounded-md text-button font-semibold transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50`. Estado loading: spinner próprio (`Loader2`/círculo animado 16px) substitui o conteúdo visual.

| Variante | Classes |
|---|---|
| `primary` (default) | `bg-ink text-on-primary hover:bg-body-strong` |
| `secondary` | `bg-canvas text-ink border border-hairline hover:bg-surface-card` |
| `outline` | `bg-transparent text-ink border border-hairline hover:bg-surface-soft` |
| `ghost` | `bg-transparent text-ink hover:bg-surface-soft` |
| `destructive` | `bg-error text-white hover:bg-red-600` |
| `on-color` | `bg-white text-ink hover:bg-white/90` |

| Size | Dimensões |
|---|---|
| `sm` | h 32px, px 12px, gap 6px, texto 14px/600 |
| `md` (default) | h 44px, px 20px, gap 8px |
| `lg` | h 44px, px 24px, gap 8px |
| `icon` | 40×40px quadrado |

<a name="inputs"></a>
## Inputs e Textarea

`Input`: altura **44px** (`h-11`), largura 100%, `rounded-md` (12px), borda `hairline`, fundo `canvas`, padding `px-4 py-3` (16px), texto `body-md` (16px) `ink`, placeholder `muted-soft` (#9a9a9a). Focus: `ring-2 ring-ink ring-offset-2`. Disabled: opacity 50% + cursor not-allowed.

`Textarea`: mesmo tratamento, `min-h-24` (96px).

<a name="selects"></a>
## Selects

Dois tipos coexistem:

1. **Radix Select** (`select.tsx`) — trigger estilo input (h-11 onde usado como campo de formulário); content: popover `rounded-lg border-hairline bg-canvas` com sombra suave; item selecionado destacado.
2. **`<select>` nativo** — usado em filtros compactos (ex.: estado de participante, filtros da auditoria): `h-8 rounded-md border-border bg-background px-2 text-xs`.

<a name="form-field"></a>
## FormField

`form-field.tsx` — wrapper de campo: container `flex flex-col gap-2` (8px). Ordem: Label → control → hint/error. Liga automaticamente `id=name` e `aria-describedby={name}-hint|-error` ao control. Label com marcador `*` quando `required`. Erro renderizado em vermelho (`text-error`, 13–14px) abaixo do control.

<a name="cards"></a>
## Cards

`card.tsx`:
- `Card`: `rounded-lg` (16px), borda `hairline`, fundo `canvas`.
- `CardHeader`: `flex flex-col gap-1 px-6 py-4 border-b border-hairline`.
- `CardTitle`: `text-title-sm` (16px/600) `ink`.
- `CardDescription`: `text-body-sm` (14px) `muted`.
- `CardContent`: `p-6` (24px).
- `FeatureCard`: variante colorida sólida (pink/teal/lavender/peach/ochre/cream) com `rounded-xl p-xl`.

<a name="badges"></a>
## Badges

`badge.tsx` — pill: `inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-caption whitespace-nowrap` (padding-x 10px, y 2px, texto 13px/500).

| Tone | Estilo |
|---|---|
| `default` | `bg-ink text-on-primary` (invertido sólido) |
| `success` | `bg-success/15 text-success` |
| `warning` | `bg-warning/15 text-warning` |
| `destructive` | `bg-error/15 text-error` |
| `info` | `bg-info/15 text-info` |
| `muted` | `bg-surface-card text-muted` |
| `outline` | transparente + borda hairline, texto ink |
| `pink`/`teal`/`lavender`/`peach`/`ochre` | `bg-brand-*/15–20 text-brand-*` |

<a name="alerts"></a>
## Alerts

`alert.tsx` — caixa arredondada com ícone à esquerda (lucide 16–20px). Variantes:

| Variante | Ícone | Classes |
|---|---|---|
| `info` (default) | Info | `bg-info/10 text-info border-info/20` |
| `success` | CheckCircle2 | `bg-success/10 text-success border-success/20` |
| `warning` | TriangleAlert | `bg-warning/10 text-warning border-warning/20` |
| `destructive` | AlertCircle | `bg-error/10 text-error border-error/20` |

<a name="tabs"></a>
## Tabs

Radix Tabs; trigger inativo texto `muted`, ativo com indicador/sublinhado ou fundo suave conforme uso (ver telas que usam Tabs, ex. `/pedidos`). Content sem padding próprio.

<a name="tooltips"></a>
## Tooltips

Radix Tooltip; content `rounded-md bg-ink px-2 py-1 text-caption text-on-primary`, delay curto, posicionado acima por defeito.

<a name="drawers-dialogs"></a>
## Drawers e Dialogs

Ambos Radix com **overlay `fixed inset-0 z-50 bg-black/40`**.

**Dialog** (`dialog.tsx`):
- Content: centrado — `fixed left-1/2 top-1/2 -translate-x/y-1/2 z-50`;
- Largura: `w-[calc(100%-2rem)] max-w-lg` (**512px** máx.);
- Altura máx.: `max-h-[calc(100dvh-2rem)]` com scroll interno;
- Aparência: `rounded-xl` (24px) borda hairline fundo canvas;
- Header: `px-6 py-4 border-b border-hairline` com botão fechar absoluto right-4 top-4 (32×32, X 16px, `sr-only "Fechar"`).

**Drawer** (`drawer.tsx`):
- Content: painel lateral direito (`side="right"`) `inset-y-0 right-0`, largura `max-w-[calc(100dvw-1rem)] sm:max-w-md` (**448px** ≥640px);
- Header/footer com bordas hairline; corpo com scroll próprio;
- Animação slide-in pela direita (data-state).

<a name="tabelas"></a><a name="tables"></a>
## Tabelas (DataTable)

`data-table.tsx` envolve **DataTables.net** com opções base partilhadas:

- Container `.dt-container`: `rounded-lg` (16px) + borda hairline + fundo canvas + `overflow-hidden`.
- **thead th**: fundo `surface-soft`, `12px/600 uppercase letter-spacing .094em` cor `muted`, padding `12px 16px`, border-bottom hairline.
- **tbody td**: `14px` cor `ink`, padding `12px 16px`, border-bottom hairline.
- **Paginação**: botões `rounded-sm` (8px) borda hairline `13px/500` padding `6px 12px`; página atual invertida (`bg-ink text-on-primary`).
- **Layout DOM**: toolbar de botões + filtro acima (flex wrap, gap 8px), tabela com `overflow-x-auto`, length + info + pager abaixo.
- **Botões export**: "Exportar CSV" e "Exportar PDF" (`.btn-outline`).
- **Idioma**: `DATATABLES_PT_PT` (`shared/utils/datatables.ts`).
- Defaults: `pageLength: 20`.

<a name="empty-state"></a>
## Empty state

`empty-state.tsx` — bloco centralizado: `rounded-xl bg-surface-soft p-10` (40px), flex-col gap-3, ícone lucide **40px** `muted-soft` (default `Inbox`), título `title-sm` 16px/600, descrição `body-sm muted` max-w-sm, slot de ação com margem-top 8px.

<a name="error-state"></a>
## Error state

`error-state.tsx` — mensagem de erro com ícone; usado dentro das páginas e também no root (404 e erro global, ambos centrados em `h-dvh p-4`).

<a name="spinner"></a>
## Skeleton e Spinner

`skeleton.tsx`:
- `Skeleton`: `animate-pulse rounded-lg bg-surface-card` (bloco cinza-creme pulsante).
- `Spinner`: círculo 20px (`size-5`) `border-2 border-current border-t-transparent animate-spin` — aceita `className` para redimensionar (auth usa `size-8`).
- `PageSkeleton`: composição pronta de blocos skeleton com `aria-busy="true"`.

<a name="page-header"></a>
## PageHeader

`page-header.tsx` — cabeçalho de página interna: `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline`. Título `text-display-sm font-medium tracking-tight text-ink` (**32px**); descrição opcional `mt-1 body-md muted`; ações à direita `flex flex-wrap items-center gap-3` (12px).

## Pagination

`pagination.tsx` — barra `flex flex-wrap items-center justify-between gap-3 py-4`: contagem à esquerda (`body-sm muted`), botões prev/next (ChevronLeft/Right 16px) e números à direita com gap 6px.

## Outros controlos

- **Checkbox/Switch** (Radix): switch 44×24px track, thumb 20px `translate-x-5` checked, track checked `bg-ink`.
- **Avatar** (`avatar.tsx`): iniciais sobre fundo `surface-card` com texto `ink`; usado no menu do utilizador (header) e em listagens.
- **Popover/DropdownMenu** (Radix): content `rounded-lg border-hairline bg-canvas` + shadow; alinhamento `end` nos menus do header.
- **DateTimePicker**: calendário popover + seleção de hora; usado nos formulários de datas (agenda, pedidos).

## Padrões transversais

- **Scroll**: `* { scrollbar-width: thin; scrollbar-color: var(--hairline) transparent }`.
- **Reset**: `box-sizing/margin/padding: 0` global; `html/body/#root { height: 100% }`.
- **Body**: fundo `canvas`, texto `ink`, antialiasing.
- **Toasts**: biblioteca **sonner**, canto inferior; mensagens PT exatas documentadas por tela.
- **Responsividade**: mobile-first; cortes reais encontrados nas telas: `sm:` (grids 2 colunas), `md:` (sidebar fixa/hamburger, grids 2–3 colunas), `lg:` (grid 3 colunas em /calendarios), `xl:` (grid 3 colunas alternativo). Sem media queries CSS custom.
