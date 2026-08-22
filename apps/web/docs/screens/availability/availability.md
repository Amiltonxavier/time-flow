# Disponibilidade

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Disponibilidade |
| **Rota** | `/disponibilidade` (ficheiro de rota `src/routes/_app/disponibilidade/index.tsx`, renderiza `AvailabilityPage`) |
| **Tipo** | Página de consulta (leitura) — sem mutações nem formulário submetido |
| **Acesso** | Autenticado — rota aninhada em `/_app` com `authGuard`; item da sidebar condicionado à permissão `availability:read` |
| **Layout** | [AppLayout](../LAYOUTS.md) — shell flex h-dvh, sidebar desktop w-60 (≥md), header h-16, main flex-1 overflow-y-auto mb-16, MobileSidebar overlay w-64 (<md) |
| **Permissões** | `availability:read` — visibilidade do item «Disponibilidade» na sidebar (`app/sidebar.tsx`, ícone `CalendarClock`). Sem gates adicionais no interior da página (autorização efetiva validada no servidor) |
| **Objetivo** | Consultar os períodos ocupados e livres de uma agenda num dia, e o próximo compromisso a partir dessa data |
| **Ficheiros** | `src/routes/_app/disponibilidade/index.tsx`; `src/features/availability/pages/availability-page.tsx`; `src/features/availability/queries.ts`; `src/features/availability/api.ts`; `src/features/calendar/index.ts` → `queries.ts`/`api.ts` (`useCalendars`, `fetchCalendars`); `src/core/query/query-keys.ts`; `src/shared/utils/date.ts`; `src/app/page-title.ts` |
| **Componentes** | `PageHeader`, `Select/SelectTrigger/SelectValue/SelectContent/SelectItem`, `Input`, `Card/CardHeader/CardTitle/CardContent`, `Badge`, `EmptyState`, `ErrorState`, `PageSkeleton`; ícones lucide-react via componentes partilhados (`ChevronDown`, `Check`, `Inbox`, `TriangleAlert`) |

> Nota: `useCalendars` é importada da feature calendar (`@/features/calendar`); as queries `useAvailability`/`useNextAvailability` vêm do módulo próprio da feature availability (`../queries`) — apesar de existirem variantes com assinaturas diferentes em `features/calendar/api.ts`, estas **não são** as usadas por esta tela.

## Descrição geral do layout

Coluna única (`flex flex-col gap-4 p-4`) dentro da área principal do AppLayout:

1. **Cabeçalho da página** (`PageHeader`) — título «Disponibilidade», descrição «Consultar horários ocupados e livres numa agenda.»; borda inferior hairline; sem ações à direita.
2. **Barra de seletores** — caixa arredondada com o select «Agenda» e o input de data «Data»; as consultas são reativas (sem botão calcular/consultar).
3. **Resultado condicional em cascata**: `EmptyState` «Selecione uma agenda» enquanto nenhuma agenda está escolhida → skeleton durante a busca → grelha de dois cartões («Períodos ocupados» e «Períodos livres»).
4. **Cartão «Próximo compromisso»** — apresentado apenas se `GET /availability/next` devolver um evento.

## Hierarquia visual

```
main (flex-1 overflow-y-auto)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader ── «Disponibilidade» + descrição              ← border-b hairline
    ├── Barra de seletores (rounded-lg, p-4, flex-wrap items-end gap-3)
    │   ├── label Agenda ── Select w-56 («Todas as agendas»)     ← GET /calendars
    │   └── label Data ──── Input type=date w-40                 ← default: hoje
    ├── EmptyState «Selecione uma agenda»        ← se !calendarId
    ├── PageSkeleton rows={4}                    ← se query pendente
    ├── ErrorState                               ← se query em erro
    ├── EmptyState «Sem dados»                   ← se resposta indefinida
    └── grid gap-4 lg:grid-cols-2                ← caso normal
        ├── Card «Períodos ocupados» ── linhas HH:mm – HH:mm (ou texto vazio)
        └── Card «Períodos livres」 ─── linhas HH:mm – HH:mm + [Livre] (ou texto vazio)
    └── Card «Próximo compromisso»               ← condicional (nextEvent)
```

## Estrutura dos componentes

Conversões Tailwind→px reais do projeto (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)): `p-4`=16px, `gap-4`=16px, `gap-3`=12px, `gap-2`=8px, `gap-1`=4px, `p-6`=24px, `px-6 py-4`=24px×16px, `px-3 py-2`=12px×8px, `px-2.5 py-0.5`=10px×2px, `w-56`=224px, `w-40`=160px, `h-11`=44px, `rounded-md`=12px, `rounded-lg`=16px.

### PageHeader (`shared/components/page-header.tsx`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Raiz | `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` | padding-bottom 24px; borda inferior #e5e5e5 |
| Título | `text-display-sm font-medium tracking-tight text-ink` | Inter 32px/500, lh 1.15, ls −0.016em |
| Descrição | `mt-1 text-body-md text-muted` | 4px topo; 16px/400 lh 1.55, #6a6a6a |

### Barra de seletores
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Container | `flex flex-wrap items-end gap-3 rounded-lg border border-border bg-background p-4` | raio 16px, borda #e5e5e5, fundo #fffaf0, padding 16px, quebra de linha, controlos alinhados pela base |
| Label | `flex flex-col gap-1.5 text-sm` | etiqueta 14px acima do controlo, gap 6px; `<label>` envolve o controlo (associação implícita) |

### Select «Agenda» (`SelectTrigger` + override `w-56`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Trigger | `flex h-11 w-full … rounded-md border border-hairline bg-canvas px-4 py-3 text-body-md text-ink` + `w-56` | altura 44px, largura 224px, raio 12px, padding-x 16px, texto 16px/400; chevron `ChevronDown` 16px #6a6a6a `aria-hidden` |
| Placeholder | `SelectValue placeholder="Todas as agendas"` | visível quando nenhum valor selecionado (#9a9a9a) |
| Conteúdo | `max-h-72 min-w-32 overflow-y-auto rounded-lg border border-hairline bg-canvas` (portal Radix, posição popper, viewport `p-1`) | máx. 288px com scroll, raio 16px |
| Item | `rounded-md py-2 pl-8 pr-3 text-body-sm focus:bg-surface-card focus:text-ink` | 14px/400; foco fundo #f5f0e0; check 16px quando selecionado |

Opções: uma por agenda devolvida por `GET /calendars` — label = `calendar.name`, value = `calendar.id`. Não existe opção vazia para voltar a «Todas as agendas» depois de escolher (o placeholder só reaparece ao recarregar).

### Input «Data» (`Input` nativo)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Input | `flex h-11 w-full rounded-md border border-hairline bg-canvas px-4 py-3 text-body-md text-ink` + `w-40` + `type="date"` | altura 44px, largura 160px, raio 12px, borda #e5e5e5, fundo #fffaf0, texto 16px; picker de data nativo do browser |
| Valor inicial | `new Date().toISOString().slice(0, 10)` | hoje no fuso UTC (formato `yyyy-MM-dd`), definido uma única vez no `useState` |
| Foco | `focus-visible:ring-2 ring-ink offset-2` | anel 2px #0a0a0a offset 2px |

Derivação do intervalo consultado (sem validação Zod):
```ts
const from = `${date}T00:00:00.000Z`
const to   = `${date}T23:59:59.999Z`
```
Ou seja: **dia completo em UTC** construído por interpolação de strings a partir do valor do input.

### Cartões de resultado (`Card`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Grelha | `grid gap-4 lg:grid-cols-2` | coluna única (<1024px); 2 colunas (≥1024px); gap 16px |
| Card | `rounded-lg border border-hairline bg-canvas` | raio 16px, borda #e5e5e5, fundo #fffaf0 |
| CardHeader | `flex flex-col gap-1 px-6 py-4 border-b border-hairline` | padding 24px×16px, borda inferior |
| CardTitle | `text-base` (override de `text-title-sm font-semibold text-ink`) | 16px/600 |
| CardContent | `p-6` + `flex flex-col gap-2` (override) | padding 24px, gap 8px entre blocos |

### Bloco de janela (slot ocupado/livre)
| Variante | Classes | Resultado real |
| --- | --- | --- |
| Ocupado | `rounded-md border border-border px-3 py-2` > `p.text-sm.font-medium` | raio 12px, borda #e5e5e5, padding 12×8px; intervalo «HH:mm – HH:mm» a 14px/500 |
| Livre | `flex items-center justify-between rounded-md border border-border px-3 py-2` > `span.text-sm` + `Badge tone="success"` | mesma caixa; intervalo à esquerda 14px/400 e badge «Livre» à direita (`bg-success/15 text-success rounded-pill px-2.5 py-0.5 text-caption` → fundo #22c55e/15%, texto #22c55e, 13px/500) |

Horários formatados com `formatTime(slot.from/until)` → padrão `HH:mm` (date-fns, locale pt). Os slots têm origem nos arrays `occupied[]` / `free[]` da resposta, cada um `{ from: string; until: string }`.

### Cartão «Próximo compromisso» (condicional)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Visibilidade | `nextQuery.data?.event` truthy | cartão único abaixo da grelha, largura total |
| Título/times | `p.truncate.text-sm.font-medium` + `span.text-sm.text-muted-foreground` em `div.flex.flex-wrap.items-center.gap-3` | título do evento (ou «Evento privado» quando `isPrivate`) a 14px/500 truncado; intervalo `formatTime(startAt) – formatTime(endAt)` a 14px #6a6a6a |

## Medidas/espaçamentos

| Medida | Valor |
| --- | --- |
| Padding geral do conteúdo | 16px (`p-4`) |
| Espaçamento vertical entre blocos | 16px (`gap-4`) |
| Padding da barra de seletores | 16px (`p-4`) |
| Gap entre seletores | 12px (`gap-3`) |
| Altura dos controlos (select/input) | 44px (`h-11`) |
| Larguras | Agenda 224px (`w-56`); Data 160px (`w-40`) |
| Altura máx. do dropdown de agendas | 288px (`max-h-72`) com scroll |
| Gap da grelha de resultados | 16px (`gap-4`); 2 colunas ≥1024px |
| Padding interno dos cards (header/content) | 24px horizontal × 16px header / 24px content |
| Gap entre blocos de janela | 8px (`gap-2`) |
| Padding das caixas de janela | 12px horizontal × 8px vertical |

## Tipografia

| Elemento | Token Tailwind | Real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium` | 32px/500, lh 1.15, ls −0.016em |
| Descrição da página | `text-body-md` | 16px/400, lh 1.55 |
| Título no header do shell / tab browser | AppLayout `text-title-md`; `usePageTitle('Disponibilidade')` → document.title «Disponibilidade · TimeFlow» | 18px/600 |
| Etiquetas dos seletores | `text-sm` | 14px |
| Texto do select/input | `text-body-md` (controlo) / `text-body-sm` (itens do dropdown) | 16px / 14px |
| CardTitle | `text-base` (override) | 16px/600 |
| Intervalos de horas | `text-sm font-medium` (ocupado) / `text-sm` (livre/próximo) | 14px/500 ou 14px/400, lh 20px |
| Badge «Livre» | `text-caption` | 13px/500, lh 1.4 |
| Textos de vazio dentro dos cartões | `text-sm text-muted-foreground` | 14px, #6a6a6a |
| Erro/vazio (ErrorState/EmptyState título) | `text-title-sm font-semibold` | 16px/600 |

Família: Inter (token `font-sans`).

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/barra/cards/dropdown/input | `bg-background` / `bg-canvas` | #fffaf0 |
| Borda barra/caixas/cards/dropdown/input | `border-border` / `border-hairline` | #e5e5e5 |
| Texto principal | `text-ink` | #0a0a0a |
| Texto secundário | `text-muted` / `text-muted-foreground` | #6a6a6a |
| Placeholder | `placeholder:text-muted-soft` | #9a9a9a |
| Foco controlos | `ring-ink` | anel 2px #0a0a0a offset 2px |
| Item de dropdown em foco | `focus:bg-surface-card` | #f5f0e0 |
| Badge «Livre» | tone `success` | fundo #22c55e/15%, texto #22c55e |
| Skeleton | `bg-surface-card` | #f5f0e0 |
| EmptyState | `bg-surface-soft`, ícone `text-muted-soft` | #faf5e8 / #9a9a9a |
| ErrorState | `bg-error/5`, ícone `text-error` | #ef4444 a 5% / #ef4444 |

## Formulários/seletores

**Não existe formulário HTML nem schema Zod nesta tela.** Os parâmetros de consulta são estado local simples (`useState`), sem validação, sem botões «Calcular»/«Consultar» — cada alteração reativa imediatamente as queries (nova `queryKey` no TanStack Query).

| Controlo | Tipo | Estado | Valor inicial | Parâmetros derivados |
| --- | --- | --- | --- | --- |
| Agenda | Select Radix (`w-56`) | `calendarId: string` | `''` (placeholder «Todas as agendas») | enviado como `calendarId` apenas quando não vazio (`calendarId || undefined`) |
| Data | Input nativo `type="date"` (`w-40`) | `date: string` (`yyyy-MM-dd`) | hoje UTC (`new Date().toISOString().slice(0,10)`) | `from` = `${date}T00:00:00.000Z`; `to` = `${date}T23:59:59.999Z` |

Schema Zod exato: **Não identificado na implementação atual** (não há schema associado a estes seletores).
Seletor de pessoa: **Não identificado na implementação atual** (não existe na UI desta tela, apesar de `fetchAvailability` do módulo calendar suportar `personId`).
Duração alvo e botões calcular/consultar: **Não identificado na implementação atual** (idem — a variante `fetchNextAvailability` de `features/calendar/api.ts` aceitaria `date`+`duration`, mas é outra função, não usada aqui).

Gating das queries:
- `useAvailability(..., Boolean(date))` + condição interna `params.calendarId && params.from && params.to` → só executa com agenda escolhida.
- `useNextAvailability(..., Boolean(date))` + condição interna `params.calendarId && params.from` → idem.
- Com a data limpa, ambas ficam desativadas (`enabled=false`) e permanece visível a última resposta em cache.
- `useCalendars()` executa sempre no mount.

## Visualização de resultados

Grelha `grid gap-4 lg:grid-cols-2` com dois cartões:

**«Períodos ocupados»** — itera `availability.occupied` (`{ from, until }[]`):
```tsx
<div className="rounded-md border border-border px-3 py-2">
  <p className="text-sm font-medium">{formatTime(slot.from)} – {formatTime(slot.until)}</p>
</div>
```
Vazio (`length === 0`): `<p className="text-sm text-muted-foreground">Nenhum evento ocupado neste período.</p>`

**«Períodos livres»** — itera `availability.free`:
```tsx
<div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
  <span className="text-sm">{formatTime(slot.from)} – {formatTime(slot.until)}</span>
  <Badge tone="success">Livre</Badge>
</div>
```
Vazio: `<p className="text-sm text-muted-foreground">Sem períodos livres neste dia.</p>`

**«Próximo compromisso»** — cartão adicional quando `nextEvent` existe: título truncado (`nextEvent.isPrivate ? 'Evento privado' : nextEvent.title`) e intervalo `formatTime(nextEvent.startAt) – formatTime(nextEvent.endAt)`. Campos restantes do tipo `CalendarEvent` (tipo, estado, local, prioridade, participante, margens, etc.) **não são renderizados** nesta tela.

As chaves das listas são o índice do array (`key={index}`).

## Fluxos de dados

Todas as chamadas passam pelo `api-client` (`API_BASE` + `API_PREFIX`), com header `Authorization: Bearer`, timeout de 15 s, retry após refresh de token em 401 e tratamento de 429; respostas no envelope `{ success, data, meta? }`.

| Query | Endpoint | Cache | Consumo |
| --- | --- | --- | --- |
| `useCalendars()` (`features/calendar/queries.ts`) | `GET /calendars` → `CalendarDetail[]` | queryKey `['calendars']`, staleTime 15 s | opções do select «Agenda» (usa só `id` e `name`) |
| `useAvailability({ calendarId, from, to })` (`features/availability/queries.ts`) | `GET /availability?calendarId=…&from=…&to=…` (via `fetchAvailability` + `buildQuery`; vazios omitidos) | queryKey `['availability', params]`, sem staleTime definido | arrays `occupied`/`free` dos cartões |
| `useNextAvailability({ calendarId, from })` (`features/availability/queries.ts`) | `GET /availability/next?calendarId=…&from=…` → `{ event: CalendarEvent \| null }` | queryKey `['availability', 'next', params]`, sem staleTime definido | cartão «Próximo compromisso» |

Notas:
- `from`/`to` são strings ISO completas (`…T00:00:00.000Z` / `…T23:59:59.999Z`) — dia inteiro em UTC.
- Alterar agenda ou data gera novas queryKeys → refetch automático; não há botão de submissão nem invalidações manuais nesta página.
- A propriedade opcional `nextEvent` do corpo de `GET /availability` existe no tipo `AvailabilityResult` mas é ignorada — o cartão usa exclusivamente a resposta de `/availability/next`.

## Componentes interativos

### Select «Agenda» (Radix)
- Trigger: `focus-visible` anel 2px #0a0a0a offset 2px; `disabled` seria `opacity-50 cursor-not-allowed` (nunca usado aqui); hover sem estilo dedicado.
- Dropdown: portal Radix, scroll até 288px, item em foco fundo #f5f0e0, check 16px no item selecionado, fecho com ESC/overlay, navegação por teclado (Radix).
- Seleção: define `calendarId` → dispara/refaz `useAvailability` e `useNextAvailability`; nome escolhido substitui o placeholder (truncado no trigger via `[&>span]:truncate`).

### Input «Data»
- Controlo nativo `type="date"`: picker do browser; alteração faz `setDate(event.target.value)` → novos `from`/`to` → refetch automático.
- Estados: focus ring idêntico aos restantes controlos; `disabled` genérico nunca aplicado; sem formatação/validação custom (confia no formato nativo `yyyy-MM-dd`).

### Badges e cartões de resultado
Estáticos — sem hover/clique/expansão; nenhuma ação sobre slots ou sobre o próximo compromisso.

## Estados da tela

Ordem de avaliação no render:

| # | Condição | Renderização |
| --- | --- | --- |
| 1 | `calendarsQuery.isPending` | `<PageSkeleton />` (default `rows={4}`) — container `flex flex-col gap-4 p-6`, `aria-busy="true"`, `aria-label="A carregar conteúdo"`: skeleton título `h-10 w-64 rounded-xl` (40×256px, r24), dois skeletons `h-10 w-32 rounded-md` (gap 12px), 4 linhas `h-20 w-full rounded-lg`; `animate-pulse bg-surface-card` |
| 2 | `!calendarId` | `<EmptyState title="Selecione uma agenda" description="Escolha uma agenda para consultar a disponibilidade." />` — caixa `rounded-xl bg-surface-soft p-10`, Inbox 40px #9a9a9a, título 16px/600 |
| 3 | `availabilityQuery.isPending` | `<PageSkeleton rows={4} />` (mesma estrutura do estado 1) |
| 4 | `availabilityQuery.isError` | `<ErrorState onRetry={() => availabilityQuery.refetch()} />` — `role="alert"`, caixa `rounded-xl bg-error/5 p-10`, TriangleAlert 40px #ef4444, mensagem «Não foi possível carregar os dados.», botão `outline sm` «Tentar novamente» (h-32px) |
| 5 | `!availability` (resposta indefinida) | `<EmptyState title="Sem dados" description="Selecione uma data para consultar a disponibilidade." />` |
| 6 | Caso normal | Grelha «Períodos ocupados» + «Períodos livres» (+ «Próximo compromisso» se existir) |

Sub-estados internos dos cartões: listas vazias mostram os textos exatos indicados na secção anterior («Nenhum evento ocupado neste período.» / «Sem períodos livres neste dia.»).

Erro isolado de `useNextAvailability`: **não tem tratamento dedicado** — o cartão «Próximo compromisso» simplesmente não renderiza; o `refetch` do `ErrorState` refere apenas `availabilityQuery`.

### Toasts
**Nenhum toast é disparado por esta tela.** Estilo global disponível (sonner, `app/toaster.tsx`, posição top-left, raio 16px, borda #e5e5e5, fundo #fffaf0): ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md).

## Responsividade

Apenas classes efetivamente presentes no código desta página:

| Breakpoint | Comportamento |
| --- | --- |
| <1024px | Cartões de resultado em coluna única (grelha `grid` sem colunas explícitas) |
| ≥1024px (`lg:`) | «Períodos ocupados» e «Períodos livres» lado a lado (`lg:grid-cols-2`), gap 16px |
| Todos | Barra de seletores quebra linha se necessário (`flex-wrap`); selects/input mantêm largura fixa (224px/160px) |
| Shell | <768px: MobileSidebar overlay w-64; ≥768px: sidebar desktop w-60 — ver [LAYOUTS](../LAYOUTS.md) |

## Acessibilidade

| Ponto | Implementação real |
| --- | --- |
| Seletores | `<label>` nativa envolvendo etiqueta + controlo; Radix Select acessível por teclado; input de data nativo com etiqueta implícita |
| Loading | `PageSkeleton` define `aria-busy="true"` + `aria-label="A carregar conteúdo"` |
| Erro global | `ErrorState` com `role="alert"` e botão «Tentar novamente» |
| Ícones decorativos | `aria-hidden` (ChevronDown, Check, Inbox, TriangleAlert) |
| Listas de slots | Sem semântica de lista (`ul/li`) nem `aria-live`; chaves por índice |
| Contraste | Badge «Livre» usa verde #22c55e sobre fundo #fffaf0 (15% de opacidade no fundo da badge) |

## Dependências

| Dependência | Origem | Uso |
| --- | --- | --- |
| `useCalendars()` | `features/calendar` (reexportada de `features/calendar/queries.ts`) | opções do select «Agenda» (`GET /calendars`) |
| `useAvailability()` | `features/availability/queries.ts` | períodos ocupados/livres (`GET /availability`) |
| `useNextAvailability()` | `features/availability/queries.ts` | próximo compromisso (`GET /availability/next`) |
| `fetchAvailability()`, `fetchNextAvailability()` | `features/availability/api.ts` | chamadas HTTP + `buildQuery` |
| `queryKeys.availability/nextAvailability/calendars` | `core/query/query-keys.ts` | chaves de cache |
| `formatTime()` | `shared/utils/date.ts` | `HH:mm` com locale pt (date-fns) |
| `PageHeader`, `Select*`, `Input`, `Card*`, `Badge`, `EmptyState`, `ErrorState`, `PageSkeleton` | `shared/components/*` | estrutura visual |
| `usePageTitle` | `app/page-title.ts` | título do shell e `document.title` («Disponibilidade · TimeFlow») |
| TanStack Query / api-client | `@tanstack/react-query`, `core/http/api-client.ts` | cache/gating (`enabled`), auth Bearer, timeout 15 s, retry 401/429 |

Tipos envolvidos: `CalendarDetail` (opções do select), `AvailabilityResult { occupied: AvailabilityWindow[]; free: AvailabilityWindow[]; nextEvent? }` com `AvailabilityWindow { from; until }`, `CalendarEvent` (próximo compromisso).

## Estrutura visual final

```
┌─ Sidebar w-60 (≥md) ─┬──────────────────────────────────────────────────────────┐
│ TimeFlow             │ Header h-16 · «Disponibilidade»                          │
│ …                    ├──────────────────────────────────────────────────────────┤
│ Dashboard            │ main (scroll, p-4, gap-4)                                │
│ Agenda               │                                                          │
│ Disponibilidade ◄    │ DISPONIBILIDADE (32px/500)                               │
│ Auditoria            │ Consultar horários ocupados e livres numa agenda.        │
│ …                    │ ───────────────────────────── hairline ───────────────── │
│                      │ ┌ seletores (raio 16px, borda #e5e5e5, p 16px) ─────────┐│
│ user@org.pt          │ │ Agenda                  Data                          ││
│                      │ │ [Agenda Executiva   ▼]  [2026-08-22]                  ││
│                      │ └───────────────────────────────────────────────────────┘│
│                      │ ┌ Períodos ocupados ─────┐ ┌ Períodos livres ──────────┐│
│                      │ │ 09:00 – 10:30          │ │ 10:30 – 12:00   [Livre]   ││
│                      │ │ 14:00 – 15:00          │ │ 15:00 – 18:00   [Livre]   ││
│                      │ │ (caixas r12, p 12×8)   │ │ (badge success «Livre»)   ││
│                      │ └────────────────────────┘ └───────────────────────────┘│
│                      │ ┌ Próximo compromisso ──────────────────────────────────┐│
│                      │ │ Reunião de coordenação   09:00 – 10:30                ││
│                      │ └───────────────────────────────────────────────────────┘│
└──────────────────────┴──────────────────────────────────────────────────────────┘

Sem agenda escolhida: substitui a grelha por
[ Inbox ]  Selecione uma agenda
           Escolha uma agenda para consultar a disponibilidade.
```
