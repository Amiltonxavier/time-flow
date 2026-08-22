# Pessoas

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Pessoas |
| **Rota** | `/pessoas` (ficheiro de rota `src/routes/_app/pessoas/index.tsx`, renderiza `PeoplePage`) |
| **Tipo** | Página de listagem + gestão (criar/editar/eliminar) via dialogs; navegação para o detalhe ao clicar num cartão |
| **Acesso** | Autenticado — rota aninhada em `/_app` com `authGuard`; item da sidebar condicionado à permissão `people:read` |
| **Layout** | [AppLayout](../LAYOUTS.md) — shell flex h-dvh, sidebar desktop w-60 (≥md), header h-16, main flex-1 overflow-y-auto mb-16, MobileSidebar overlay w-64 (<md) |
| **Permissões** | `people:read` — apenas controla a visibilidade do item «Pessoas» na sidebar (`hasPermission(roles, 'people:read')` em `app/sidebar.tsx`). A página não aplica gating adicional: os botões «Nova pessoa»/ações são sempre visíveis para quem acede (a proteção das operações de escrita é responsabilidade do back-end) |
| **Objetivo** | Pesquisar e gerir contactos/participantes: criar pessoas, editar dados, eliminar e abrir a ficha de detalhe de cada pessoa |
| **Ficheiros** | `src/routes/_app/pessoas/index.tsx`; `src/features/people/pages/people-page.tsx`; `src/features/people/components/person-form.tsx`; `src/features/people/schemas.ts`; `src/features/people/queries.ts`; `src/features/people/api.ts` |
| **Componentes** | `PageHeader`, `Button`, `Input`, `Badge`, `Avatar`, `Dialog*`, `AlertDialog*`, `EmptyState`, `ErrorState`, `PageSkeleton`, `FormField`, `Label`, `Select*` (Radix), `PersonForm`; ícones lucide-react (`Plus`, `Search`) |

> Nota: a listagem **não** usa o componente partilhado `data-table`; é uma grelha de cartões clicáveis por pessoa (ver [Listagem de pessoas](#listagem-de-pessoas)).

## Descrição geral do layout

Coluna única (`flex flex-col gap-4 p-4`) dentro da área principal do AppLayout, composta por:

1. **Cabeçalho da página** (`PageHeader`) — título «Pessoas», descrição «Gestão de contactos e participantes.» e, à direita, botão primário «Nova pessoa». Separado por borda inferior hairline.
2. **Campo de pesquisa** — input com ícone de lupa que filtra **no servidor** (envia `search` a cada tecla, sem debounce).
3. **Grelha de cartões** — um cartão por pessoa (clicável → detalhe), ou `EmptyState` quando não há resultados.
4. **Overlays** (portais Radix) montados ao nível da página: Dialog de criar/editar (`PersonForm`) e AlertDialog de eliminação.

## Hierarquia visual

```
main (flex-1 overflow-y-auto)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader  ── título + descrição │ [＋ Nova pessoa]   ← border-b hairline
    ├── Pesquisa
    │   └── 🔍 Input (placeholder "Pesquisar por nome ou email", máx. 384px)
    ├── Grelha de cartões (grid 1/2/3 colunas)
    │   └── Cartão × N  (<button> clicável → /pessoas/$id)
    │       ├── Avatar (iniciais)
    │       ├── Nome + Email
    │       └── [Badge estado] [Badge cargo]
    ├── EmptyState (quando 0 resultados)
    └── Overlays (portais Radix)
        ├── Dialog Nova/Editar pessoa → PersonForm
        └── AlertDialog Eliminar pessoa
```

## Estrutura dos componentes

Conversões Tailwind→px reais do projeto (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)): `p-4`=16px, `gap-3`=12px, `gap-4`=16px, `gap-2`=8px, `gap-1.5`=6px, `mt-2`=8px, `rounded-md`=12px, `rounded-lg`=16px, `rounded-xl`=24px, `size-4`=16px, `size-8`=32px, `h-11`=44px, `pl-9`=36px, `left-3`=12px, `max-w-sm`=384px, `max-w-md`=448px, `max-w-lg`=512px, `max-w-2xl`=672px.

### PageHeader (`shared/components/page-header.tsx`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Raiz | `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` | linha flexível; padding-bottom 24px; borda inferior 1px #e5e5e5 |
| Título | `text-display-sm font-medium tracking-tight text-ink` | Inter 32px/500, line-height 1.15, letter-spacing −0.016em, cor #0a0a0a |
| Descrição | `mt-1 text-body-md text-muted` | margem-top 4px; 16px/400 lh 1.55, cor #6a6a6a |
| Ações | `flex flex-wrap items-center gap-3` | espaçamento 12px |

### Botão «Nova pessoa» (`Button` variant primary size md)
`h-11 px-5 gap-2 rounded-md text-button font-semibold bg-ink text-on-primary hover:bg-body-strong` → altura 44px, padding-x 20px, raio 12px, texto 14px/600, fundo #0a0a0a, texto branco; hover #1a1a1a. Ícone `Plus` `size-4` (16px, `aria-hidden`). Ao clicar: `setEditing(null)` + `setDialogOpen(true)`.

### Barra de pesquisa
Wrapper: `relative max-w-sm` (largura máxima 384px).

| Elemento | Classes | Resultado real |
| --- | --- | --- |
| Ícone Search | `absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground` | 16px, centrado verticalmente, a 12px da esquerda, #6a6a6a |
| Input | `Input` + `className="pl-9"` | h-11 (44px), w-full, raio 12px, borda 1px #e5e5e5, fundo #fffaf0, padding-x 16px (+padding-left 36px pelo pl-9), texto 16px/400; placeholder «Pesquisar por nome ou email» #9a9a9a; focus ring 2px #0a0a0a offset 2px |

Controlado por `useState('')`; cada alteração atualiza `search` e a query key de `usePeople`, disparando nova busca ao servidor.

### Cartão de pessoa (item da grelha)
Container da grelha: `grid gap-3 sm:grid-cols-2 lg:grid-cols-3` (espaçamento 12px; 1 coluna <640px, 2 ≥640px, 3 ≥1024px).

| Parte | Classes | Resultado real |
| --- | --- | --- |
| Cartão | `<button type="button">` com `group flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-4 text-left transition-colors hover:bg-accent` | raio 16px, borda 1px #e5e5e5, fundo #fffaf0, padding 16px; hover fundo #f5f0e0; **cartão inteiro clicável** → `navigate({ to: '/pessoas/$id', params: { id } })` |
| Avatar | componente `Avatar`: `size-8 rounded-full bg-brand-teal text-xs font-semibold text-on-dark` | 32×32px círculo #1a3a3a, iniciais (até 2 letras) 12px/600 branco, `aria-hidden` |
| Nome | `truncate font-medium group-hover:underline` | peso médio, truncado; sublinhado no hover do cartão |
| Email | `truncate text-sm text-muted-foreground` | 14px, #6a6a6a, truncado |
| Bloco badges | `mt-2 flex flex-wrap items-center gap-1.5` | margem-top 8px; espaçamento 6px |

Badges do cartão (estilo comum `rounded-pill px-2.5 py-0.5 text-caption whitespace-nowrap` — raio total, padding-x 10px, padding-y 2px, texto 13px/500):

| Condição | Badge | Tone | Estilo real |
| --- | --- | --- | --- |
| `status === 'ACTIVE'` | «Ativo» | `success` | fundo verde #22c55e a 15%, texto #22c55e |
| caso contrário | «Inativo» | `muted` | fundo #f5f0e0, texto #6a6a6a |
| `person.title` preenchido | `{person.title}` | `info` | fundo azul #3b82f6 a 15%, texto #3b82f6 |

## Medidas/espaçamentos

| Medida | Valor |
| --- | --- |
| Padding geral do conteúdo | 16px (`p-4`) |
| Espaçamento vertical entre blocos | 16px (`gap-4`) |
| Espaçamento entre cartões da grelha | 12px (`gap-3`) |
| Espaçamento interno dos cartões | 16px (`p-4`) |
| Altura inputs/botões principais | 44px (`h-11`) |
| Largura máxima campo pesquisa | 384px (`max-w-sm`) |
| Largura máxima dialog criar/editar | 672px (`max-w-2xl`) |
| Largura máxima alert-dialog eliminar | 448px (`max-w-md`) |
| Avatar dos cartões | 32×32px |

## Tipografia

| Elemento | Token Tailwind | Real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium` | 32px/500, lh 1.15, ls −0.016em |
| Descrição da página | `text-body-md` | 16px/400, lh 1.55 |
| Título no header/tab do browser | `usePageTitle('Pessoas')` | document.title = «Pessoas · TimeFlow»; título no header do shell: `text-title-md` 18px/600 (AppLayout) |
| Nome da pessoa | `font-medium` | 16px/500 (tamanho herdado base) |
| Email | `text-sm` | 14px/400 |
| Badges | `text-caption` | 13px/500, lh 1.4 |
| Texto de input | `text-body-md` | 16px/400, lh 1.55 |
| Botões | `text-button font-semibold` | 14px/600, lh 1.0 |
| Título de dialog/alert | `text-title-md font-semibold` | 18px/600, lh 1.4 |
| Descrição de dialog/alert | `text-body-sm` | 14px/400, lh 1.55 |
| Erro de formulário | `text-caption` | 13px/500 |
| Label de formulário | `text-caption font-medium` (Label) | 13px/500 |
| Toasts (Toaster global) | título `!text-body-sm !font-semibold`, descrição `!text-body-sm` | 14px |

Fonte da família: Inter (token `font-sans`).

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/cartões/inputs/dialogs | `bg-canvas` / `bg-background` | #fffaf0 |
| Superfície soft (hover ghost/outline, footer dialogs) | `bg-surface-soft` | #faf5e8 |
| Hover do cartão de pessoa | `hover:bg-accent` | #f5f0e0 |
| Borda de cartões/inputs/dialogs | `border-hairline` / `border-border` | #e5e5e5 |
| Texto principal | `text-ink` | #0a0a0a |
| Texto secundário/muted (email, ícone pesquisa) | `text-muted` / `text-muted-foreground` | #6a6a6a |
| Placeholder | `placeholder:text-muted-soft` | #9a9a9a |
| Botão primário | `bg-ink` / hover `bg-body-strong` / texto `text-on-primary` | #0a0a0a / #1a1a1a / #ffffff |
| Botão outline (Cancelar/Voltar) | `border-hairline` hover `bg-surface-soft` | borda #e5e5e5, hover #faf5e8 |
| Botão destructive (Eliminar) | `bg-error text-white` / hover `bg-red-600` | #ef4444 / #dc2626 / #ffffff |
| Overlay dos dialogs/alerts | `bg-black/40` | preto 40% |
| Avatar | `bg-brand-teal` / `text-on-dark` | #1a3a3a / #ffffff |
| Badge estado Ativo | tone `success` → `bg-success/15 text-success` | fundo #22c55e a 15%, texto #22c55e |
| Badge estado Inativo | tone `muted` | fundo #f5f0e0, texto #6a6a6a |
| Badge cargo | tone `info` → `bg-info/15 text-info` | fundo #3b82f6 a 15%, texto #3b82f6 |
| Skeleton | `bg-surface-card` | #f5f0e0 |
| EmptyState | `bg-surface-soft` + ícone `text-muted-soft` | #faf5e8 / #9a9a9a |
| ErrorState | `bg-error/5` + ícone/texto erro | fundo #ef4444 a 5% |

## Listagem de pessoas

A listagem é uma **grelha de cartões** (não usa `DataTable`). Cada cartão apresenta estes «campos por linha»:

| Coluna lógica | Conteúdo | Renderização |
| --- | --- | --- |
| Avatar | Iniciais do nome (2 primeiras palavras) | `Avatar` 32×32px círculo teal |
| Nome | `person.name` | texto truncado peso médio; sublinhado no hover |
| Email | `person.email` | 14px muted, truncado |
| Estado | `person.status` | Badge «Ativo» (`success`) ou «Inativo» (`muted`) |
| Cargo | `person.title` (opcional) | Badge tone `info` com o valor literal |
| Ações | — | **Sem ações no cartão**: o cartão inteiro é um `<button>` que navega para o detalhe; editar/eliminar fazem-se no dialog/alert da própria lista ou na página de detalhe |

Interação do cartão: `onClick={() => navigate({ to: '/pessoas/$id', params: { id: person.id } })}`; estados hover (`bg-accent` + sublinhado do nome) e focus visível herdado do elemento button nativo (sem classe `focus-visible` dedicada no código). Ver [Button/Input genéricos](../DESIGN-SYSTEM.md#buttons).

Pesquisa: envia `search` ao servidor em cada tecla (`GET /people?limit=100&search=…`); sem debounce, sem botão de limpar, sem indicador de loading próprio (a troca de estado `isPending` entre pesquisas só mostra skeleton na primeira carga). Limite fixo de 100 resultados; **não existe paginação nem contagem nesta tela** (o `meta` da resposta é ignorado pela UI).

## Formulários

### PersonForm (criar e editar) — `features/people/components/person-form.tsx`

React Hook Form + `zodResolver(personFormSchema)`. `noValidate` no form. Layout: `form flex flex-col gap-4` → grid `grid gap-4 sm:grid-cols-2`. Gap entre campos 16px. Campos com `sm:col-span-2` ocupam a linha completa ≥640px; Cargo e Telefone ficam lado a lado.

Valores iniciais (criação): `{ name:'', title:'', email:'', phone:'', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, status:'ACTIVE' }`. Em edição (lista): `{ name, title ?? undefined, email ?? undefined, phone ?? undefined, timezone: person.timezone ?? 'UTC', status }`.

#### Schema Zod exato (`features/people/schemas.ts`)

```ts
name: z.string().trim().min(1, 'Nome obrigatório').max(200),
title: z.string().trim().max(120).optional(),
email: z.string().email('Email inválido').trim().max(320).optional().or(z.literal('')),
phone: z.string().trim().min(5).max(30).optional().or(z.literal('')),
timezone: z.string().trim().min(1).max(64),
status: z.enum(PERSON_STATUSES)
```

Mensagens personalizadas PT: «Nome obrigatório» (name vazio) e «Email inválido» (formato de email). As restantes regras (`max(200)`, `max(120)`, `min(5)/max(30)` do telefone quando preenchido, `max(320)`, `min(1)/max(64)` do fuso, enum do estado) não têm mensagem própria — usam as mensagens padrão do Zod (em inglês). Notas: `email` aceita string vazia (`or(z.literal(''))`); `phone` idem, e se preenchido exige 5–30 caracteres; `timezone` é obrigatório mas o form pré-preenche sempre (fuso do browser ou `'UTC'`).

#### Campos

| Campo | Tipo de controlo | Placeholder exato | Obrigatório | Notas |
| --- | --- | --- | --- | --- |
| Nome | `Input` texto | «Nome completo» | Sim (label com `*` vermelho `aria-hidden`) | `autoFocus`; ocupa 2 colunas (`sm:col-span-2`); erro ligado por `aria-describedby` |
| Cargo | `Input` texto | «Cargo / função» | Não | opcional no schema; sem marca de obrigatório |
| Telefone | `Input` texto | «+351 900 000 000» | Não | opcional; se preenchido 5–30 caracteres |
| Email | `Input type="email"` | «email@exemplo.pt» | Não | opcional; aceita vazio; valida formato |
| Fuso horário | `Input` texto | «Europe/Lisbon» | Sim (schema) | default = fuso do browser (`Intl.DateTimeFormat().resolvedOptions().timeZone`) ou `'UTC'` em edição sem timezone |
| Estado | `Select` Radix (`SelectTrigger`/`SelectContent`/`SelectItem`) controlado por `Controller` | — | Sim | opções = `PERSON_STATUSES`: `ACTIVE` → «Ativo», `INACTIVE` → «Inativo» (via `PERSON_STATUS_LABELS`); default `ACTIVE`; trigger igual ao Input: h-11 (44px), raio 12px, borda #e5e5e5, chevron-down 16px; content: portal, max-h-72 (288px), min-w-32 (128px), raio 16px, itens `py-2 pl-8 pr-3 text-body-sm` com check 16px |

Todos os inputs usam o `Input` partilhado: h-11 (44px), raio 12px, borda 1px #e5e5e5, fundo #fffaf0, padding 12px vertical/16px horizontal, placeholder #9a9a9a, focus ring 2px #0a0a0a offset 2px (detalhes: ver [Inputs](../DESIGN-SYSTEM.md#inputs)).

#### Rodapé do formulário (dentro do dialog, não é `DialogFooter`)

`div flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` (empilha invertido <640px; alinhado à direita ≥640px; gap 8px):

| Botão | Variante | Comportamento |
| --- | --- | --- |
| «Cancelar» | `outline` (`bg-transparent text-ink border-hairline hover:bg-surface-soft`, h-11 px-5) | fecha dialog e limpa `editing` |
| Submeter | `primary`, label dinâmica: «Criar pessoa» (criação) / «Guardar alterações» (edição) | `loading={createMutation.isPending ou updateMutation.isPending}` — spinner 16px `animate-spin`, botão desativado e `aria-busy` |

Erros de validação: apresentados por `FormField` como `p role="alert" text-caption text-error` (13px #ef4444) sob o campo; mensagens exatas indicadas acima.

## Dialogs

Base comum (`DialogContent`): overlay `fixed inset-0 z-50 bg-black/40`; painel `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-2xl max-h-[calc(100dvh-2rem)] flex flex-col rounded-xl border border-hairline bg-canvas` (largura mín. viewport−32px, máx. 672px neste ecrã, máx. altura viewport−32px, raio 24px). Header fixo `px-6 py-4 border-b` com fecho X 32×32px no canto superior direito (`right-4 top-4`, hover `bg-surface-soft`, `sr-only` «Fechar»); corpo único com scroll `p-6` (24px). Detalhes completos: ver [Dialogs](../DESIGN-SYSTEM.md#dialogs).

### Dialog Criar/Editar pessoa
Aberto pelo botão «Nova pessoa» (`editing=null`) ou implicitamente em edição via `handleSubmit`; `open={dialogOpen}`.
| Propriedade | Valor |
| --- | --- |
| Título | «Nova pessoa» ou «Editar pessoa» (`text-title-md` 18px/600) |
| Descrição | «Preencha os dados da pessoa.» (`text-body-sm` muted) |
| Conteúdo | `PersonForm` (secção anterior) |
| Footer | Rodapé do próprio form (Cancelar + submeter); sem `DialogFooter` dedicado |
| Fechar | X, ESC e clique no overlay (Radix `onOpenChange`); cancelar/submeter com sucesso limpam `editing` e fecham (`setDialogOpen(false)` após o `await` da mutação) |

### AlertDialog Eliminar pessoa
Aberto implicitamente por `setDeleting(person)`; `open={deleting !== null}`.
| Propriedade | Valor |
| --- | --- |
| Largura | `max-w-md` (448px); overlay preto/40, raio 24px, header `px-6 py-4 border-b`, corpo `p-6`, footer fixo `px-6 py-4 border-t bg-surface-soft` |
| Título | «Eliminar pessoa» (18px/600) |
| Descrição | Tem a certeza que pretende eliminar “{nome}”? Os eventos associados não serão apagados. (14px muted) |
| Footer | `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` |
| Botão secundário | «Voltar» — `AlertDialogCancel asChild` + `Button variant="outline"` |
| Botão primário | «Eliminar» — `Button variant="destructive"` (`bg-error text-white hover:bg-red-600`), `loading={deleteMutation.isPending}`; onClick dispara `deleteMutation.mutateAsync(deleting.id)` e fecha imediatamente (`setDeleting(null)`). Como o estado é limpo no mesmo clique, o spinner de loading não chega a ser observável (comportamento do código); o resultado é reportado por toast |

Nota: este alert só é acessível a partir do fluxo desta tela através do estado `deleting`; na implementação atual nenhum botão da lista define `setDeleting` diretamente nos cartões (os cartões navegam para o detalhe) — a eliminação efetiva acontece na página de detalhe ou reutilizando este alert em futuras ações inline.

## Componentes interativos

### Campo de pesquisa
- Input controlado (`value={search}`, `onChange`); cada tecla atualiza o estado e a query key `['people', { search }]`, refazendo a busca server-side.
- Sem debounce, sem botão de limpar, sem spinner local; feedback apenas pelos resultados/atualização da grelha.
- Estados: focus ring 2px #0a0a0a offset 2px; disabled não aplicado.

### Cartão de pessoa (button)
- Hover: fundo #f5f0e0 (`hover:bg-accent`) + sublinhado no nome (`group-hover:underline`).
- Ativo/disabled: não definidos no código.
- Clique: navega para `/pessoas/$id`.

### Select Estado (no formulário)
- Radix Select controlado por `Controller`; abre portal alinhado, itens com check à esquerda; foco/hover do item `focus:bg-surface-card`.
- Disabled herdado do trigger (`disabled:opacity-50`) — não usado nesta tela.

### Button — estados genéricos (ver [Botões](../DESIGN-SYSTEM.md#buttons))
- Hover: por variante (`primary`→#1a1a1a; `outline`→#faf5e8; `ghost`→#faf5e8; `destructive`→#dc2626).
- Disabled: `pointer-events-none opacity-50`.
- Loading: spinner `size-4 animate-spin rounded-full border-2 border-current border-t-transparent` + `aria-busy` + disabled.
- Focus visible: `outline-2 outline-offset-2 outline-ink`.

## Estados da tela

| Estado | Trigger | Renderização |
| --- | --- | --- |
| Loading inicial | `isPending` de `usePeople` | `<PageSkeleton />` substitui toda a página — container `flex flex-col gap-4 p-6` com `aria-busy="true"` e `aria-label="A carregar conteúdo"`: skeleton de título `h-10 w-64 rounded-xl` (40px alto × 256px, raio 24px) + dois skeletons `h-10 w-32 rounded-md` lado a lado + 4 linhas `h-20 w-full rounded-lg` (80px alto), todos `animate-pulse bg-surface-card` |
| Erro de carregamento | `isError` de `usePeople` | `<ErrorState onRetry={() => refetch()} />` substitui a página — `role="alert"`, caixa `rounded-xl bg-error/5 p-10` centrada, ícone TriangleAlert 40px #ef4444, mensagem padrão «Não foi possível carregar os dados.» (16px/600) e botão `outline sm` «Tentar novamente» (h-8 px-3) que refaz a query |
| Vazio | `people.length === 0` | `<EmptyState>` — caixa `rounded-xl bg-surface-soft p-10` centrada, ícone Inbox 40px, título «Sem pessoas» (16px/600) e descrição contextual: «Nenhum resultado para a pesquisa.» (com pesquisa ativa) ou «Crie a primeira pessoa.»; com pesquisa ativa **não há** ação; sem pesquisa mostra botão primário «Criar pessoa» com ícone `Plus` que abre o dialog |
| Mutação em curso | `isPending` das mutations | No dialog criar/editar o botão de submissão fica em loading (spinner + disabled) até a mutação resolver; o dialog só fecha após sucesso (`await mutateAsync`); erros mostram toast e mantêm o dialog aberto |

### Toasts (sonner; estilo global em `app/toaster.tsx`: posição top-left, closeButton, raio 16px, borda #e5e5e5, fundo #fffaf0, título 14px/600, descrição 14px muted)

| Momento | Tipo | Texto exato |
| --- | --- | --- |
| Pessoa criada | success | «Pessoa criada.» |
| Pessoa atualizada | success | «Pessoa atualizada.» |
| Pessoa eliminada | success | «Pessoa eliminada.» |
| Falha ao criar | error | `ApiError.message` ou «Não foi possível criar a pessoa.» |
| Falha ao atualizar | error | `ApiError.message` ou «Não foi possível atualizar a pessoa.» |
| Falha ao eliminar | error | `ApiError.message` ou «Não foi possível eliminar a pessoa.» |

## Responsividade

Apenas classes efetivamente presentes no código:

| Breakpoint | Comportamento |
| --- | --- |
| <640px (default) | Grelha de cartões em 1 coluna; rodapés dos forms/dialogs em coluna invertida (`flex-col-reverse`); grid do form em 1 coluna; dialogs ocupam viewport−32px; MobileSidebar overlay w-64 conforme [LAYOUTS](../LAYOUTS.md) |
| ≥640px (`sm:`) | Grelha de cartões em 2 colunas (`sm:grid-cols-2`); grid do PersonForm ativa 2 colunas (Nome/Email/Fuso/Estado em `sm:col-span-2`); rodapés passam a linha horizontal alinhada à direita (`sm:flex-row sm:justify-end`) |
| ≥768px (`md:`) | Sidebar desktop w-60 substitui o menu móvel |
| ≥1024px (`lg:`) | Grelha de cartões em 3 colunas (`lg:grid-cols-3`) |

## Acessibilidade

| Ponto | Implementação real |
| --- | --- |
| Cartões de pessoa | Elemento `<button type="button">` nativo — navegável por teclado e anunciado como botão |
| Ícones decorativos | `aria-hidden` em todos (Plus, Search, X, spinner, check, chevrons) |
| Avatar | `aria-hidden` (informação duplicada no nome) |
| Campo de pesquisa | Sem label/aria-label dedicados — anunciado apenas pelo placeholder; rótulo acessível específico: Não identificado na implementação atual. |
| Campos de formulário | `FormField` associa `id`/`htmlFor` e `aria-describedby` para hint/erro; erro com `role="alert"`; `*` de obrigatoriedade marcada `aria-hidden` |
| Dialogs/Alerts (Radix) | foco apanhado no modal, ESC/overlay fecham, `DialogTitle`/`Description` associados; botão X inclui `sr-only` «Fechar» |
| Loading | `Button loading` define `aria-busy`; `PageSkeleton` define `aria-busy="true"` + `aria-label="A carregar conteúdo"` |
| Erro global | `ErrorState` com `role="alert"` |
| Validação | `noValidate` no form — validação é feita pelo schema Zod (mensagens PT onde definidas) |

## Dependências

| Dependência | Origem | Uso |
| --- | --- | --- |
| `usePeople({ search })` | `features/people/queries.ts` | listagem — `GET /people?limit=100&search=…`; query key `['people', { search }]`; `staleTime` 30s |
| `useCreatePerson` | `features/people/queries.ts` | `POST /people` com `PersonFormValues`; toast «Pessoa criada.»; invalida `['people']` |
| `useUpdatePerson` | `features/people/queries.ts` | `PATCH /people/:id`; toast «Pessoa atualizada.»; invalida `['people']` |
| `useDeletePerson` | `features/people/queries.ts` | `DELETE /people/:id`; toast «Pessoa eliminada.»; invalida `['people']` |
| `PersonForm` | `features/people/components/person-form.tsx` | formulário do dialog (RHF + zodResolver) |
| `useNavigate` | @tanstack/react-router | navegação do cartão para `/pessoas/$id` |
| `usePageTitle` | `app/page-title` | define título do header do shell e `document.title` |
| `PERSON_STATUSES` | @timeflow/types | valores do enum de estado |
| `PERSON_STATUS_LABELS` | `shared/constants/enums` | traduções PT («Ativo»/«Inativo») |
| `api` / `buildQuery` | `core/http/api-client.ts` | cliente HTTP e construção de query string |

## Estrutura visual final

```
┌─ Sidebar w-60 (≥md) ─┬──────────────────────────────────────────────────────────┐
│ TimeFlow             │ Header h-16 · «Pessoas» (18px/600)                       │
│ …                    ├──────────────────────────────────────────────────────────┤
│ Pessoas ◄            │ main (scroll, p-4, gap-4)                                │
│ Locais               │                                                          │
│                      │ PESSOAS (32px/500)                        [＋ Nova pessoa]│
│ user@org.pt          │ Gestão de contactos e participantes.                     │
│                      │ ─────────────────────────────── hairline ─────────────── │
│                      │                                                          │
│                      │ ┌🔍 Pesquisar por nome ou email─────────────┐ (≤384px)   │
│                      │ └───────────────────────────────────────────┘            │
│                      │ ┌────────────────────┐ ┌────────────────────┐            │
│                      │ │ (AM) Ana Martins   │ │ (BM) Bruno Mendes  │  ← hover   │
│                      │ │ ana@exemplo.pt     │ │ bruno@exemplo.pt   │    bg      │
│                      │ │ [Ativo][Assessora] │ │ [Inativo]          │    accent  │
│                      │ └────────────────────┘ └────────────────────┘            │
│                      │ ┌────────────────────┐ …                                  │
│                      │ │ (CS) Carla Sousa   │        (cartão inteiro clicável → │
│                      │ │ [Ativo]            │         /pessoas/$id)              │
│                      │ └────────────────────┘                                    │
└──────────────────────┴──────────────────────────────────────────────────────────┘

Dialog «Nova/Editar pessoa» (≤672px)           AlertDialog Eliminar (≤448px)
┌──────────────────────────────────────────┐   ┌────────────────────────────────┐
│ Nova pessoa                           ✕  │   │ Eliminar pessoa                │
│ Preencha os dados da pessoa.             │   │ Tem a certeza que pretende     │
├──────────────────────────────────────────┤   │ eliminar “Ana Martins”? Os     │
│ Nome *                                   │   │ eventos associados não serão   │
│ [Nome completo_________________________] │   │ apagados.                      │
│ Cargo              │ Telefone            │   ├──────── bg-surface-soft ───────┤
│ [Cargo / função___]│ [+351 900 000 000_] │   │        [Voltar]  [Eliminar]    │
│ Email                                    │   └────────────────────────────────┘
│ [email@exemplo.pt_______________________]│
│ Fuso horário                             │
│ [Europe/Lisbon__________________________]│
│ Estado                                   │
│ [Ativo ▾________________________________]│
│                                          │
│                 [Cancelar] [Criar pessoa]│
└──────────────────────────────────────────┘
```
