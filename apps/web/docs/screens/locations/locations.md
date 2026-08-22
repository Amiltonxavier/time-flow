# Locais

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Locais |
| **Rota** | `/locais` (ficheiro de rota `src/routes/_app/locais/index.tsx`, renderiza `LocationsPage`) |
| **Tipo** | Página de listagem + gestão (criar/editar/eliminar) via dialogs e ações inline no cartão |
| **Acesso** | Autenticado — rota aninhada em `/_app` com `authGuard`; item da sidebar condicionado à permissão `location:read` |
| **Layout** | [AppLayout](../LAYOUTS.md) — shell flex h-dvh, sidebar desktop w-60 (≥md), header h-16, main flex-1 overflow-y-auto mb-16, MobileSidebar overlay w-64 (<md) |
| **Permissões** | `location:read` — apenas controla a visibilidade do item «Locais» na sidebar (`hasPermission(roles, 'location:read')` em `app/sidebar.tsx`). A página não aplica gating adicional: o botão «Novo local» e as ações por cartão são sempre visíveis para quem acede (a proteção das operações de escrita é responsabilidade do back-end) |
| **Objetivo** | Gerir salas, gabinetes e outros espaços para eventos: criar locais, editar dados, ativar/desativar e eliminar |
| **Ficheiros** | `src/routes/_app/locais/index.tsx`; `src/features/locations/pages/locations-page.tsx`; `src/features/locations/components/location-form.tsx`; `src/features/locations/schemas.ts`; `src/features/locations/queries.ts`; `src/features/locations/api.ts` |
| **Componentes** | `PageHeader`, `Button`, `Badge`, `Dialog*`, `AlertDialog*`, `EmptyState`, `ErrorState`, `PageSkeleton`, `FormField`, `Label`, `Input`, `Select*` (Radix), `Switch`, `LocationForm`; ícones lucide-react (`Plus`, `Pencil`, `Trash2`) |

> Nota: a listagem **não** usa o componente partilhado `data-table` nem campo de pesquisa; é uma grelha de cartões com ações inline (ver [Listagem de locais](#listagem-de-locais)).

## Descrição geral do layout

Coluna única (`flex flex-col gap-4 p-4`) dentro da área principal do AppLayout, composta por:

1. **Cabeçalho da página** (`PageHeader`) — título «Locais», descrição «Salas, gabinetes e outros espaços para eventos.» e, à direita, botão primário «Novo local». Separado por borda inferior hairline.
2. **Grelha de cartões** — um cartão por local com nome, tipo, capacidade, morada, badge de estado e ações inline (editar/eliminar); ou `EmptyState` quando não há locais.
3. **Overlays** (portais Radix) montados ao nível da página: Dialog de criar/editar (`LocationForm`) e AlertDialog de eliminação.

Ao contrário da listagem de pessoas, não existe barra de pesquisa nem navegação para página de detalhe (todos os cartões são estáticos).

## Hierarquia visual

```
main (flex-1 overflow-y-auto)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader  ── título + descrição │ [＋ Novo local]   ← border-b hairline
    ├── Grelha de cartões (grid 1/2/3 colunas)
    │   └── Cartão × N  (div, não clicável)
    │       ├── Nome + tipo traduzido │ [✎ Editar][🗑 Eliminar]
    │       ├── Capacidade · Morada (condicionais)
    │       └── [Badge estado]
    ├── EmptyState (quando 0 resultados, com botão «Criar local»)
    └── Overlays (portais Radix)
        ├── Dialog Novo/Editar local → LocationForm
        └── AlertDialog Eliminar local
```

## Estrutura dos componentes

Conversões Tailwind→px reais do projeto (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)): `p-4`=16px, `gap-3`=12px, `gap-4`=16px, `gap-2`=8px, `gap-1`=4px, `rounded-md`=12px, `rounded-lg`=16px, `rounded-xl`=24px, `size-4`=16px, `size-5`=20px, `h-6`=24px, `w-11`=44px, `h-10 w-10`=40px, `h-11`=44px, `max-w-md`=448px, `max-w-lg`=512px, `translate-x-5`=20px, `py-0.5`=2px, `px-2.5`=10px, `px-3 py-2`=12px×8px, `p-10`=40px.

### PageHeader (`shared/components/page-header.tsx`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Raiz | `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` | linha flexível; padding-bottom 24px; borda inferior 1px #e5e5e5 |
| Título | `text-display-sm font-medium tracking-tight text-ink` | Inter 32px/500, lh 1.15, ls −0.016em, cor #0a0a0a |
| Descrição | `mt-1 text-body-md text-muted` | margem-top 4px; 16px/400 lh 1.55, cor #6a6a6a — texto «Salas, gabinetes e outros espaços para eventos.» |
| Ações | `flex flex-wrap items-center gap-3` | espaçamento 12px |

### Botão «Novo local» (`Button` variant primary size md)
`h-11 px-5 gap-2 rounded-md text-button font-semibold bg-ink text-on-primary hover:bg-body-strong` → altura 44px, padding-x 20px, raio 12px, texto 14px/600, fundo #0a0a0a, texto branco; hover #1a1a1a. Ícone `Plus` `size-4` (16px, `aria-hidden`). Ao clicar: `setEditing(null)` + `setDialogOpen(true)`.

### Cartão de local (item da grelha)
Container da grelha: `grid gap-3 sm:grid-cols-2 lg:grid-cols-3` (espaçamento 12px; 1 coluna <640px, 2 ≥640px, 3 ≥1024px).

| Parte | Classes | Resultado real |
| --- | --- | --- |
| Cartão | `div.flex.flex-col.gap-2.rounded-lg.border.border-border.bg-background.p-4` | raio 16px, borda 1px #e5e5e5, fundo #fffaf0, padding 16px; espaçamento vertical interno 8px; **não é clicável** (sem hover/navegação) |
| Linha superior | `flex items-start justify-between gap-2` | nome/tipo à esquerda, ações à direita |
| Nome | `div.min-w-0 > p.truncate.font-medium` | peso médio, truncado |
| Tipo | `p.text-sm.text-muted-foreground` | 14px #6a6a6a — valor de `LOCATION_TYPE_LABELS[type]`: Sala/Gabinete/Auditório/Externo/Online/Outro |
| Grupo de ações | `div.flex.shrink-0.items-center.gap-1` | dois botões-icona com gap 4px |
| Botão Editar | `Button variant="ghost" size="icon"` (`h-10 w-10 bg-transparent text-ink hover:bg-surface-soft`) + ícone `Pencil size-4 aria-hidden` | 40×40px; `aria-label={`Editar ${location.name}`}` |
| Botão Eliminar | idem + classe extra `text-destructive` (#ef4444), ícone `Trash2 size-4 aria-hidden` | 40×40px; `aria-label={`Eliminar ${location.name}`}` |
| Linha de detalhes | `flex flex-wrap items-center gap-2 text-sm text-muted-foreground` | itens condicionais 14px #6a6a6a com wrap e gap 8px |
| Capacidade | `span` — só se `location.capacity` existir | texto exato «Capacidade: {n}» |
| Morada | `span.truncate` — só se `location.address` existir | valor literal, truncado |
| Badge estado | `isActive ? <Badge tone="success">Ativo</Badge> : <Badge tone="muted">Inativo</Badge>` dentro de `<div>` | estilo comum `rounded-pill px-2.5 py-0.5 text-caption` (13px/500) |

## Medidas/espaçamentos

| Medida | Valor |
| --- | --- |
| Padding geral do conteúdo | 16px (`p-4`) |
| Espaçamento vertical entre blocos | 16px (`gap-4`) |
| Espaçamento entre cartões da grelha | 12px (`gap-3`) |
| Espaçamento interno dos cartões | 16px (`p-4`) |
| Altura inputs/botões principais/form | 44px (`h-11`) |
| Botões-icona de ação | 40×40px (`h-10 w-10`) |
| Switch do formulário | 24×44px (`h-6 w-11`), thumb 20px |
| Caixa «Local ativo» do form | padding 8px vertical/12px horizontal (`px-3 py-2`), raio 12px |
| Largura máxima dialog criar/editar | 512px (`max-w-lg`, base sem override) |
| Largura máxima alert-dialog eliminar | 448px (`max-w-md`) |

## Tipografia

| Elemento | Token Tailwind | Real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium` | 32px/500, lh 1.15, ls −0.016em |
| Descrição da página | `text-body-md` | 16px/400, lh 1.55 |
| Título no header/tab do browser | `usePageTitle('Locais')` | document.title = «Locais · TimeFlow»; título no header do shell: `text-title-md` 18px/600 (AppLayout) |
| Nome do local | `font-medium` | 16px/500 (tamanho herdado base) |
| Tipo/detalhes do local | `text-sm` | 14px/400 |
| Badge estado | `text-caption` | 13px/500, lh 1.4 |
| Texto de input/select | `text-body-md` | 16px/400, lh 1.55 |
| Label do switch | Label partilhada (`text-caption font-medium`) | 13px/500 |
| Botões | `text-button font-semibold` | 14px/600, lh 1.0 |
| Título de dialog/alert | `text-title-md font-semibold` | 18px/600, lh 1.4 |
| Descrição de dialog/alert | `text-body-sm` | 14px/400, lh 1.55 |
| Erro de formulário | `text-caption` | 13px/500 |
| Toasts (Toaster global) | título `!text-body-sm !font-semibold`, descrição `!text-body-sm` | 14px |

Fonte da família: Inter (token `font-sans`).

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/cartões/inputs/dialogs | `bg-canvas` / `bg-background` | #fffaf0 |
| Superfície soft (hover ghost/outline, footer dialogs) | `bg-surface-soft` | #faf5e8 |
| Borda de cartões/inputs/caixa do switch/dialogs | `border-hairline` / `border-border` | #e5e5e5 |
| Texto principal | `text-ink` | #0a0a0a |
| Texto secundário/muted (tipo, detalhes, placeholders) | `text-muted` / `text-muted-foreground` | #6a6a6a |
| Placeholder | `placeholder:text-muted-soft` | #9a9a9a |
| Botão primário | `bg-ink` / hover `bg-body-strong` / texto `text-on-primary` | #0a0a0a / #1a1a1a / #ffffff |
| Ícone eliminar | `text-destructive` | #ef4444 |
| Botão destructive (Eliminar) | `bg-error text-white` / hover `bg-red-600` | #ef4444 / #dc2626 / #ffffff |
| Overlay dos dialogs/alerts | `bg-black/40` | preto 40% |
| Badge Ativo | tone `success` → `bg-success/15 text-success` | fundo #22c55e a 15%, texto #22c55e |
| Badge Inativo | tone `muted` | fundo #f5f0e0, texto #6a6a6a |
| Switch ligado/desligado | `data-[state=checked]:bg-ink` / `data-[state=unchecked]:bg-surface-card` | #0a0a0a / #f5f0e0 (thumb branco #fffaf0) |
| Skeleton | `bg-surface-card` | #f5f0e0 |
| EmptyState | `bg-surface-soft` + ícone `text-muted-soft` | #faf5e8 / #9a9a9a |
| ErrorState | `bg-error/5` + ícone/texto erro | fundo #ef4444 a 5% |

## Listagem de locais

A listagem é uma **grelha de cartões estáticos** (não usa `DataTable`). Cada cartão apresenta estes «campos por linha»:

| Coluna lógica | Conteúdo | Renderização |
| --- | --- | --- |
| Nome | `location.name` | texto truncado peso médio |
| Tipo | `location.type` traduzido por `LOCATION_TYPE_LABELS` («Sala», «Gabinete», «Auditório», «Externo», «Online», «Outro») | 14px muted |
| Capacidade | `location.capacity` — opcional | «Capacidade: {n}» (14px muted) |
| Morada | `location.address` — opcional | 14px muted, truncado |
| Estado | `location.isActive` | Badge «Ativo» (`success`) ou «Inativo» (`muted`) |
| Ações | Ver abaixo | Botões-icona ghost 40×40px no canto superior direito |

### Mapeamento do estado (badge)

Estilo comum: `rounded-pill px-2.5 py-0.5 text-caption whitespace-nowrap`.

| Condição | Label PT | Tone Badge | Estilo real |
| --- | --- | --- | --- |
| `isActive === true` | Ativo | `success` | fundo #22c55e a 15%, texto #22c55e |
| `isActive === false` | Inativo | `muted` | fundo #f5f0e0, texto #6a6a6a |

### Ações por cartão (sempre visíveis)

| Ordem | Ícone | aria-label | Ação |
| --- | --- | --- | --- |
| 1 | `Pencil` | «Editar {nome}» | abre Dialog «Editar local» com `initialValues` do local |
| 2 | `Trash2` (texto destructive) | «Eliminar {nome}» | abre AlertDialog «Eliminar local» |

Sem paginação, pesquisa ou filtros nesta tela: `fetchLocations({ limit: 100 })` devolve no máximo 100 locais e a UI ignora o `meta` de paginação da resposta (os parâmetros `type`/`isActive`/`search` existem na API mas não são usados pela página).

## Formulários

### LocationForm (criar e editar) — `features/locations/components/location-form.tsx`

React Hook Form + `zodResolver(locationFormSchema)`. `noValidate` no form. Layout: `form flex flex-col gap-4` → grid `grid gap-4 sm:grid-cols-2`. Gap entre campos 16px. Nome, Morada e caixa «Local ativo» ocupam a linha completa ≥640px; Tipo e Capacidade ficam lado a lado.

Valores iniciais (criação): `{ name:'', type:'ROOM', address:'', capacity: undefined, isActive: true }`. Em edição: `{ name, type, address ?? undefined, capacity ?? undefined, isActive }`.

#### Schema Zod exato (`features/locations/schemas.ts`)

```ts
name: z.string().trim().min(1, 'Nome obrigatório').max(160),
type: z.enum(LOCATION_TYPES, { message: 'Tipo inválido' }),
address: z.string().max(300).optional(),
capacity: z.number().int().min(1, 'Capacidade deve ser pelo menos 1').optional(),
isActive: z.boolean()
```

Mensagens personalizadas PT: «Nome obrigatório» (nome vazio), «Tipo inválido» (valor fora do enum — improvável via UI) e «Capacidade deve ser pelo menos 1». As restantes regras (`max(160)` do nome, `max(300)` da morada) não têm mensagem própria — usam as mensagens padrão do Zod (em inglês).

Nota sobre o campo Capacidade: o input usa `{ valueAsNumber: true }`; quando vazio chega `NaN` ao schema, que falha em `z.number()` com a mensagem padrão do Zod (em inglês) — não existe mensagem PT específica para este caso.

#### Campos

| Campo | Tipo de controlo | Placeholder exato | Obrigatório | Notas |
| --- | --- | --- | --- | --- |
| Nome | `Input` texto | «Nome do local» | Sim (label com `*` vermelho `aria-hidden`) | `autoFocus`; ocupa 2 colunas (`sm:col-span-2`); erro ligado por `aria-describedby` |
| Tipo | `Select` Radix controlado por `Controller` | — | Sim (label com `*`) | opções = `LOCATION_TYPES` com `LOCATION_TYPE_LABELS`: `ROOM` → «Sala», `OFFICE` → «Gabinete», `AUDITORIUM` → «Auditório», `EXTERNAL` → «Externo», `ONLINE` → «Online», `OTHER` → «Outro»; default `ROOM`; trigger h-11 (44px), raio 12px, borda #e5e5e5, chevron-down 16px; content: portal, max-h-72 (288px), min-w-32 (128px), raio 16px, itens `py-2 pl-8 pr-3 text-body-sm` com check 16px |
| Capacidade | `Input type="number"` com `min={1}` e `valueAsNumber` | «Ex.: 10» | Não | opcional; se preenchido exige inteiro ≥ 1 |
| Morada | `Input` texto | «Morada (opcional)» | Não | ocupa 2 colunas; máx. 300 caracteres |
| Local ativo | `Switch` Radix (`id="isActive"`) dentro de caixa `flex items-center justify-between rounded-md border border-border px-3 py-2 sm:col-span-2` com `Label htmlFor="isActive"` — texto exato «Local ativo» | — | Sempre definido (boolean) | default ligado (`true`); controlado por `Controller`; caixa ocupa 2 colunas; não é `FormField` (não tem bloco de erro próprio) |

Todos os inputs usam o `Input` partilhado: h-11 (44px), raio 12px, borda 1px #e5e5e5, fundo #fffaf0, padding 12px vertical/16px horizontal, placeholder #9a9a9a, focus ring 2px #0a0a0a offset 2px (detalhes: ver [Inputs](../DESIGN-SYSTEM.md#inputs)). O `Switch` mede 24×44px, thumb 20px, transição `translate-x-5` quando ligado.

#### Rodapé do formulário (dentro do dialog, não é `DialogFooter`)

`div flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` (empilha invertido <640px; alinhado à direita ≥640px; gap 8px):

| Botão | Variante | Comportamento |
| --- | --- | --- |
| «Cancelar» | `outline` (`bg-transparent text-ink border-hairline hover:bg-surface-soft`, h-11 px-5) | fecha dialog e limpa `editing` |
| Submeter | `primary`, label dinâmica: «Criar local» (criação) / «Guardar alterações» (edição) | `loading={createMutation.isPending ou updateMutation.isPending}` — spinner 16px `animate-spin`, botão desativado e `aria-busy` |

Erros de validação: apresentados por `FormField` como `p role="alert" text-caption text-error` (13px #ef4444) sob o campo; mensagens exatas indicadas acima.

## Dialogs

Base comum (`DialogContent`): overlay `fixed inset-0 z-50 bg-black/40`; painel `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col rounded-xl border border-hairline bg-canvas`. Nesta tela o dialog **não recebe `className` de largura**, aplicando-se o máximo base `max-w-lg` (512px). Header fixo `px-6 py-4 border-b` com fecho X 32×32px (`right-4 top-4`, hover `bg-surface-soft`, `sr-only` «Fechar»); corpo único com scroll `p-6`. Detalhes completos: ver [Dialogs](../DESIGN-SYSTEM.md#dialogs).

### Dialog Criar/Editar local
Aberto por «Novo local»/«Criar local» (`editing=null`) ou lápis no cartão (`editing=location`); `open={dialogOpen}`.
| Propriedade | Valor |
| --- | --- |
| Título | «Novo local» ou «Editar local» (`text-title-md` 18px/600) |
| Descrição | «Preencha os dados do local.» (`text-body-sm` muted) |
| Conteúdo | `LocationForm` (secção anterior) |
| Footer | Rodapé do próprio form (Cancelar + submeter); sem `DialogFooter` dedicado |
| Fechar | X, ESC e clique no overlay (Radix `onOpenChange`); cancelar/submeter com sucesso limpam `editing` e fecham (`setDialogOpen(false)` após o `await` da mutação) |

### AlertDialog Eliminar local
Aberto pelo botão Trash2 do cartão (`setDeleting(location)`); `open={deleting !== null}`.
| Propriedade | Valor |
| --- | --- |
| Largura | `max-w-md` (448px); overlay preto/40, raio 24px, header `px-6 py-4 border-b`, corpo `p-6`, footer fixo `px-6 py-4 border-t bg-surface-soft` |
| Título | «Eliminar local» (18px/600) |
| Descrição | Tem a certeza que pretende eliminar o local “{nome}”? (14px muted) |
| Footer | `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` |
| Botão secundário | «Voltar» — `AlertDialogCancel asChild` + `Button variant="outline"` |
| Botão primário | «Eliminar» — `Button variant="destructive"` (`bg-error text-white hover:bg-red-600`), `loading={deleteMutation.isPending}`; onClick dispara `deleteMutation.mutateAsync(deleting.id)` e fecha imediatamente (`setDeleting(null)`). Como o estado é limpo no mesmo clique, o spinner de loading não chega a ser observável (comportamento do código); o resultado é reportado por toast |

## Componentes interativos

### Botões-icona Editar/Eliminar (por cartão)
- `variant="ghost" size="icon"`: hover `bg-surface-soft` (#faf5e8); eliminar com cor #ef4444.
- `aria-label` descritivos com o nome do local; durante mutações continuam clicáveis (feedback final por toast).
- Não existem estados disabled/loading dedicados nestes botões.

### Switch «Local ativo» (no formulário)
- Radix Switch controlado por `Controller`; clique alterna `checked`.
- Ligado: trilho #0a0a0a, thumb deslocado 20px; desligado: trilho #f5f0e0.
- Focus visible: `outline-2 outline-ring`; disabled: `opacity-50` (não usado nesta tela).
- Associado à label por `htmlFor="isActive"`/`id="isActive"`.

### Select Tipo (no formulário)
- Radix Select controlado por `Controller`; portal alinhado, itens com check à esquerda, foco/hover do item `focus:bg-surface-card`.
- Trigger desativável (`disabled:opacity-50`) — estado não usado aqui.

### Button — estados genéricos (ver [Botões](../DESIGN-SYSTEM.md#buttons))
- Hover: por variante (`primary`→#1a1a1a; `outline`→#faf5e8; `ghost`→#faf5e8; `destructive`→#dc2626).
- Disabled: `pointer-events-none opacity-50`.
- Loading: spinner `size-4 animate-spin rounded-full border-2 border-current border-t-transparent` + `aria-busy` + disabled.
- Focus visible: `outline-2 outline-offset-2 outline-ink`.

## Estados da tela

| Estado | Trigger | Renderização |
| --- | --- | --- |
| Loading inicial | `isPending` de `useLocations` | `<PageSkeleton />` substitui toda a página — container `flex flex-col gap-4 p-6` com `aria-busy="true"` e `aria-label="A carregar conteúdo"`: skeleton de título `h-10 w-64 rounded-xl` (40px alto × 256px, raio 24px) + dois skeletons `h-10 w-32 rounded-md` lado a lado + 4 linhas `h-20 w-full rounded-lg` (80px alto), todos `animate-pulse bg-surface-card` |
| Erro de carregamento | `isError` de `useLocations` | `<ErrorState onRetry={() => refetch()} />` substitui a página — `role="alert"`, caixa `rounded-xl bg-error/5 p-10` centrada, ícone TriangleAlert 40px #ef4444, mensagem padrão «Não foi possível carregar os dados.» (16px/600) e botão `outline sm` «Tentar novamente» (h-8 px-3) que refaz a query |
| Vazio | `locations.length === 0` | `<EmptyState>` — caixa `rounded-xl bg-surface-soft p-10` centrada, ícone Inbox 40px, título «Sem locais registados» (16px/600), descrição «Crie o primeiro local para associar a eventos.» e botão primário «Criar local» com ícone `Plus` que abre o dialog |
| Mutação em curso | `isPending` das mutations | No dialog criar/editar o botão de submissão fica em loading (spinner + disabled) até a mutação resolver; o dialog só fecha após sucesso (`await mutateAsync`); erros mostram toast e mantêm o dialog aberto |

### Toasts (sonner; estilo global em `app/toaster.tsx`: posição top-left, closeButton, raio 16px, borda #e5e5e5, fundo #fffaf0, título 14px/600, descrição 14px muted)

| Momento | Tipo | Texto exato |
| --- | --- | --- |
| Local criado | success | «Local criado.» |
| Local atualizado | success | «Local atualizado.» |
| Local eliminado | success | «Local eliminado.» |
| Falha ao criar | error | `ApiError.message` ou «Não foi possível criar o local.» |
| Falha ao atualizar | error | `ApiError.message` ou «Não foi possível atualizar o local.» |
| Falha ao eliminar | error | `ApiError.message` ou «Não foi possível eliminar o local.» |

## Responsividade

Apenas classes efetivamente presentes no código:

| Breakpoint | Comportamento |
| --- | --- |
| <640px (default) | Grelha de cartões em 1 coluna; rodapés dos forms/dialogs em coluna invertida (`flex-col-reverse`); grid do form em 1 coluna; dialogs ocupam viewport−32px; MobileSidebar overlay w-64 conforme [LAYOUTS](../LAYOUTS.md) |
| ≥640px (`sm:`) | Grelha de cartões em 2 colunas (`sm:grid-cols-2`); grid do LocationForm ativa 2 colunas (Tipo/Capacidade lado a lado; restantes campos `sm:col-span-2`); rodapés passam a linha horizontal alinhada à direita |
| ≥768px (`md:`) | Sidebar desktop w-60 substitui o menu móvel |
| ≥1024px (`lg:`) | Grelha de cartões em 3 colunas (`lg:grid-cols-3`) |

## Acessibilidade

| Ponto | Implementação real |
| --- | --- |
| Botões-icona | `aria-label` descritivos: «Editar {nome}», «Eliminar {nome}» |
| Ícones decorativos | `aria-hidden` em todos (Plus, Pencil, Trash2, X, spinner, check, chevrons) |
| Switch | `id`/`htmlFor` associados à label «Local ativo»; estado anunciado pelo Radix Switch |
| Campos de formulário | `FormField` associa `id`/`htmlFor` e `aria-describedby` para hint/erro; erro com `role="alert"`; `*` de obrigatoriedade marcada `aria-hidden` |
| Dialogs/Alerts (Radix) | foco apanhado no modal, ESC/overlay fecham, `DialogTitle`/`Description` associados; botão X inclui `sr-only` «Fechar» |
| Loading | `Button loading` define `aria-busy`; `PageSkeleton` define `aria-busy="true"` + `aria-label="A carregar conteúdo"` |
| Erro global | `ErrorState` com `role="alert"` |
| Validação | `noValidate` no form — validação feita pelo schema Zod (mensagens PT onde definidas) |
| Cartões | divs estáticas (não interativas) — apenas os botões-icona são focáveis |

## Dependências

| Dependência | Origem | Uso |
| --- | --- | --- |
| `useLocations()` | `features/locations/queries.ts` | listagem — `GET /locations?limit=100`; query key `['locations', { all: true }]`; `staleTime` 60s |
| `useCreateLocation` | `features/locations/queries.ts` | `POST /locations` com `LocationFormValues`; toast «Local criado.»; invalida `['locations']` |
| `useUpdateLocation` | `features/locations/queries.ts` | `PATCH /locations/:id`; toast «Local atualizado.»; invalida `['locations']` |
| `useDeleteLocation` | `features/locations/queries.ts` | `DELETE /locations/:id`; toast «Local eliminado.»; invalida `['locations']` |
| `LocationForm` | `features/locations/components/location-form.tsx` | formulário do dialog (RHF + zodResolver) |
| `usePageTitle` | `app/page-title` | define título do header do shell e `document.title` |
| `LOCATION_TYPES` | @timeflow/types | valores do enum de tipo |
| `LOCATION_TYPE_LABELS` | `shared/constants/enums` | traduções PT dos tipos (grelha e select) |
| `api` / `buildQuery` | `core/http/api-client.ts` | cliente HTTP e construção de query string |
| `ApiError` | `core/http/api-client.ts` | deteção de erros API nas mutations (mensagens do servidor nos toasts) |

Nota: `features/locations/api.ts` reexporta `paginationParams`, não consumido por esta tela.

## Estrutura visual final

```
┌─ Sidebar w-60 (≥md) ─┬──────────────────────────────────────────────────────────┐
│ TimeFlow             │ Header h-16 · «Locais» (18px/600)                        │
│ …                    ├──────────────────────────────────────────────────────────┤
│ Pessoas              │ main (scroll, p-4, gap-4)                                │
│ Locais ◄             │                                                          │
│                      │ LOCAIS (32px/500)                          [＋ Novo local]│
│ user@org.pt          │ Salas, gabinetes e outros espaços para eventos.          │
│                      │ ─────────────────────────────── hairline ─────────────── │
│                      │                                                          │
│                      │ ┌──────────────────────┐ ┌──────────────────────┐        │
│                      │ │ Sala de Reuniões ✎ 🗑│ │ Gabinete 2       ✎ 🗑│        │
│                      │ │ Sala                 │ │ Gabinete             │        │
│                      │ │ Capacidade: 12       │ │ Rua Augusta, 45      │        │
│                      │ │ [Ativo]              │ │ [Inativo]            │        │
│                      │ └──────────────────────┘ └──────────────────────┘        │
│                      │ ┌──────────────────────┐ …                               │
│                      │ │ Auditório      ✎ 🗑 │   (cartões estáticos; ações     │
│                      │ │ Auditório           │    inline editar/eliminar)      │
│                      │ │ Capacidade: 120      │                                 │
│                      │ │ [Ativo]              │                                 │
│                      │ └──────────────────────┘                                 │
└──────────────────────┴──────────────────────────────────────────────────────────┘

Dialog «Novo/Editar local» (≤512px)            AlertDialog Eliminar (≤448px)
┌────────────────────────────────────┐         ┌────────────────────────────────┐
│ Novo local                      ✕  │         │ Eliminar local                 │
│ Preencha os dados do local.        │         │ Tem a certeza que pretende     │
├────────────────────────────────────┤         │ eliminar o local “Sala de      │
│ Nome *                             │         │ Reuniões”?                     │
│ [Nome do local___________________] │         ├────────────────────────────────┤
│ Tipo *          │ Capacidade       │         │ (conteúdo vazio)               │
│ [Sala ▾________]│ [Ex.: 10________]│         ├──────── bg-surface-soft ───────┤
│ Morada                             │         │                                │
│ [Morada (opcional)_______________] │         │        [Voltar]  [Eliminar]    │
│ ┌ Local ativo ────────────────⬤──┐ │         └────────────────────────────────┘
│ └________________________________┘ │
│                                    │
│            [Cancelar] [Criar local] │
└────────────────────────────────────┘
```
