# Detalhe de Pessoa

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Detalhe de Pessoa (título dinâmico = nome da pessoa) |
| **Rota** | `/pessoas/$id` (ficheiro de rota `src/routes/_app/pessoas/$id.tsx`, renderiza `PersonDetailPage`; `id` obtido via `useParams({ strict: false })`) |
| **Tipo** | Página de detalhe + gestão (editar via dialog, eliminar via alert-dialog) |
| **Acesso** | Autenticado — rota aninhada em `/_app` com `authGuard`; só é alcançável a partir da listagem de Pessoas (item da sidebar condicionado a `people:read`) |
| **Layout** | [AppLayout](../LAYOUTS.md) — shell flex h-dvh, sidebar desktop w-60 (≥md), header h-16, main flex-1 overflow-y-auto mb-16, MobileSidebar overlay w-64 (<md) |
| **Permissões** | Herdadas da secção «Pessoas» (`people:read` na sidebar). A página não aplica gating adicional: os botões «Editar»/«Eliminar» são sempre visíveis para quem acede (proteção das operações de escrita é responsabilidade do back-end) |
| **Objetivo** | Mostrar a ficha completa de uma pessoa (identidade, contactos e agendas associadas) e permitir editar ou eliminar o registo |
| **Ficheiros** | `src/routes/_app/pessoas/$id.tsx`; `src/features/people/pages/person-detail-page.tsx`; `src/features/people/components/person-form.tsx`; `src/features/people/schemas.ts`; `src/features/people/queries.ts`; `src/features/people/api.ts` |
| **Componentes** | `PageHeader`, `Button`, `Badge`, `Avatar`, `Card/CardHeader/CardTitle/CardContent`, `Dialog*`, `AlertDialog*`, `ErrorState`, `PageSkeleton`, `FormField`, `Label`, `Select*` (Radix), `PersonForm`; ícones lucide-react (`ArrowLeft`, `Pencil`, `Trash2`, `Mail`, `Phone`, `CalendarDays`) |

## Descrição geral do layout

Coluna única (`flex flex-col gap-4 p-4`) dentro da área principal do AppLayout, composta por:

1. **Botão «Voltar»** — ghost com seta para a esquerda; navega para `/pessoas`.
2. **Cabeçalho da página** (`PageHeader`) — título = nome da pessoa, descrição = email (quando existe); à direita, ações «Editar» (outline) e «Eliminar» (destructive).
3. **Grelha de conteúdo** (`grid gap-4 lg:grid-cols-3`):
   - Coluna esquerda (1/3 ≥1024px): cartão de identidade centrado com avatar grande, nome, badge de estado e lista de contactos.
   - Coluna direita (2/3 ≥1024px): cartão «Agendas associadas» com a lista de calendários da pessoa.
4. **Overlays** (portais Radix): Dialog de edição (`PersonForm`) e AlertDialog de eliminação.

Não existem tabs nesta tela.

## Hierarquia visual

```
main (flex-1 overflow-y-auto)
└── div.flex.flex-col.gap-4.p-4
    ├── [← Voltar]  (ghost → /pessoas)
    ├── PageHeader ── {nome} + {email} │ [✎ Editar] [🗑 Eliminar]   ← border-b hairline
    ├── grid gap-4 lg:grid-cols-3
    │   ├── Card identidade (col-span-1)
    │   │   ├── Avatar size-16 (iniciais 24px)
    │   │   ├── Nome (18px/600) + Badge estado
    │   │   └── Contactos: cargo │ ✉ email │ ☎ telefone │ 🕐 fuso
    │   └── coluna direita (col-span-2)
    │       └── Card «Agendas associadas»
    │           ├── vazio → "Sem agendas associadas."
    │           └── linha × N: nome + tipo │ [Agenda principal / Agenda]
    └── Overlays (portais Radix)
        ├── Dialog Editar pessoa → PersonForm
        └── AlertDialog Eliminar pessoa
```

## Estrutura dos componentes

Conversões Tailwind→px reais do projeto (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)): `p-4`=16px, `gap-4`=16px, `gap-3`=12px, `gap-2`=8px, `gap-1.5`=6px, `rounded-md`=12px, `rounded-lg`=16px, `rounded-xl`=24px, `size-4`=16px, `size-16`=64px, `h-11`=44px, `max-w-md`=448px, `max-w-2xl`=672px, `px-3`=12px, `py-2`=8px, `px-6`=24px, `py-4`=16px, `p-6`=24px.

### Botão «Voltar» (`Button` variant ghost)
`h-11 px-5 gap-2 rounded-md text-button font-semibold bg-transparent text-ink hover:bg-surface-soft` + classe extra `w-fit` (largura conforme conteúdo). Ícone `ArrowLeft` `size-4` (16px, `aria-hidden`). `onClick={() => navigate({ to: '/pessoas' })}`.

### PageHeader
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Raiz | `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` | padding-bottom 24px; borda inferior 1px #e5e5e5 |
| Título | `text-display-sm font-medium tracking-tight text-ink` | Inter 32px/500, lh 1.15, ls −0.016em — conteúdo dinâmico: `person.name` |
| Descrição | `mt-1 text-body-md text-muted` | 16px/400 lh 1.55 #6a6a6a — conteúdo: `person.email` (omitido se nulo) |
| Ações | `div.flex.gap-2` (8px) com dois botões h-11 px-5 raio 12px texto 14px/600 | «Editar»: variant `outline` (borda #e5e5e5, hover #faf5e8) + ícone `Pencil` 16px; «Eliminar»: variant `destructive` (#ef4444, hover #dc2626, texto branco) + ícone `Trash2` 16px; ambos os ícones `aria-hidden` |

### Cartão de identidade (coluna esquerda)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Card | componente `Card`: `rounded-lg border border-hairline bg-canvas` + `lg:col-span-1` | raio 16px, borda 1px #e5e5e5, fundo #fffaf0 |
| Conteúdo | `CardContent` + `flex flex-col items-center gap-3 pt-6 text-center` | padding 24px (top reforçado), espaçamento vertical 12px, tudo centrado |
| Avatar | `Avatar` + `className="size-16 text-2xl"` | 64×64px círculo #1a3a3a; iniciais (até 2 letras) 24px/600 branco; `aria-hidden` |
| Nome | `p.text-lg.font-semibold` | 18px/600 |
| Badge estado | tone por status: `ACTIVE` → `success` «Ativo»; caso contrário `muted` «Inativo» | `rounded-pill px-2.5 py-0.5 text-caption` (13px/500) |
| Lista de contactos | `flex flex-col gap-1.5 text-sm text-muted-foreground` | linhas 14px #6a6a6a com espaçamento 6px; cada linha com ícone usa `inline-flex items-center gap-2` (ícone 16px `aria-hidden`) |

Linhas de contacto — todas condicionais (só renderizam se o campo existir):

| Linha | Condição | Ícone | Conteúdo |
| --- | --- | --- | --- |
| Cargo | `person.title` | — (sem ícone) | `person.title` |
| Email | `person.email` | `Mail` | `person.email` |
| Telefone | `person.phone` | `Phone` | `person.phone` |
| Fuso horário | `person.timezone` | `CalendarDays` | `person.timezone` |

### Cartão «Agendas associadas» (coluna direita)
Coluna: `div.flex.flex-col.gap-4.lg:col-span-2`.

| Parte | Classes | Resultado real |
| --- | --- | --- |
| Card | `Card` (`rounded-lg border bg-canvas`) | idem cartão esquerdo |
| Header | `CardHeader`: `px-6 py-4 border-b border-hairline` + `CardTitle className="text-base font-semibold text-ink"` | título «Agendas associadas», 16px/600, lh aprox. 24px |
| Conteúdo | `CardContent`: `p-6` + `flex flex-col gap-2` | padding 24px, espaçamento entre linhas 8px |
| Vazio | `p.text-sm.text-muted-foreground` | texto exato «Sem agendas associadas.» (14px #6a6a6a) |
| Linha de agenda | `flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2` | raio 12px, borda 1px #e5e5e5, padding 12px×8px |
| Nome da agenda | `span.truncate.text-sm.font-medium` | 14px/500 truncado |
| Tipo | `span.text-xs.text-muted-foreground` | 12px #6a6a6a — valor de `CALENDAR_TYPE_LABELS[type]` («Institucional», «Profissional», «Pessoal», «Outro») com fallback para a chave crua |
| Badge à direita | `isDefault ? 'info' : 'muted'` | «Agenda principal» (fundo azul 15%, texto #3b82f6) ou «Agenda» (#f5f0e0/#6a6a6a) |

Fonte dos dados: `person.calendars ?? []` — array `{ id, name, type, status, isDefault? }` incluído na resposta de `GET /people/:id`. As linhas não são clicáveis (sem navegação para as agendas).

## Medidas/espaçamentos

| Medida | Valor |
| --- | --- |
| Padding geral do conteúdo | 16px (`p-4`) |
| Espaçamento vertical entre blocos | 16px (`gap-4`) |
| Espaçamento interno dos cartões | 24px (`p-6`) |
| Espaçamento entre linhas de agenda/contactos | 8px (`gap-2`) / 6px (`gap-1.5`) |
| Avatar do cartão de identidade | 64×64px (`size-16`) |
| Altura botões (Voltar/Editar/Eliminar/form) | 44px (`h-11`) |
| Padding das linhas de agenda | 12px vertical 8px (`px-3 py-2`) |
| Largura máxima dialog editar | 672px (`max-w-2xl`) |
| Largura máxima alert-dialog eliminar | 448px (`max-w-md`) |

## Tipografia

| Elemento | Token Tailwind | Real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium` | 32px/500, lh 1.15, ls −0.016em (= nome da pessoa) |
| Título no header/tab do browser | `usePageTitle(person?.name ?? '')` | document.title = «{nome} · TimeFlow»; durante o carregamento fica « · TimeFlow» (título vazio); header do shell segue o mesmo valor via store |
| Descrição da página (email) | `text-body-md` | 16px/400, lh 1.55 |
| Nome no cartão | `text-lg font-semibold` | 18px/600 |
| Badges | `text-caption` | 13px/500, lh 1.4 |
| Contactos | `text-sm` | 14px/400 |
| Tipo de agenda | `text-xs` | 12px/400 |
| Título do card | `text-base font-semibold` (override do `text-title-sm` base) | 16px/600 |
| Texto vazio de agendas | `text-sm text-muted-foreground` | 14px/400 #6a6a6a |
| Botões | `text-button font-semibold` | 14px/600, lh 1.0 |
| Título de dialog/alert | `text-title-md font-semibold` | 18px/600, lh 1.4 |
| Erro de formulário | `text-caption` | 13px/500 |

Fonte da família: Inter (token `font-sans`).

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/cartões/inputs/dialogs | `bg-canvas` / `bg-background` | #fffaf0 |
| Superfície soft (hover botões, footer dialogs) | `bg-surface-soft` | #faf5e8 |
| Bordas (cartões, linhas, inputs, dialogs) | `border-hairline` / `border-border` | #e5e5e5 |
| Texto principal | `text-ink` | #0a0a0a |
| Texto secundário (contactos, tipo, email do header) | `text-muted` / `text-muted-foreground` | #6a6a6a |
| Botão outline (Editar/Voltar/Cancelar) | `border-hairline` hover `bg-surface-soft` | borda #e5e5e5, hover #faf5e8 |
| Botão destructive (Eliminar) | `bg-error text-white` / hover `bg-red-600` | #ef4444 / #dc2626 / #ffffff |
| Overlay dialogs/alerts | `bg-black/40` | preto 40% |
| Avatar | `bg-brand-teal` / `text-on-dark` | #1a3a3a / #ffffff |
| Badge Ativo / Agenda principal | tones `success` / `info` | fundo #22c55e/#3b82f6 a 15%, texto #22c55e/#3b82f6 |
| Badge Inativo / Agenda | tone `muted` | fundo #f5f0e0, texto #6a6a6a |
| Skeleton | `bg-surface-card` | #f5f0e0 |
| ErrorState | `bg-error/5` + ícone/texto erro | fundo #ef4444 a 5%, ícone #ef4444 |

## Estrutura da página de detalhe

Resumo dos blocos e respetivos dados (todos vindos de `GET /people/:id`):

| Bloco | Dados mostrados | Interação |
| --- | --- | --- |
| «Voltar» | — | navega para `/pessoas` |
| PageHeader | nome (título), email (descrição, opcional) | ações «Editar» (abre dialog) e «Eliminar» (abre alert) |
| Cartão identidade | avatar com iniciais, nome, estado («Ativo»/«Inativo»), cargo, email, telefone, fuso horário | nenhuma (apenas leitura) |
| Cartão «Agendas associadas» | uma linha por calendário: nome, tipo traduzido, badge «Agenda principal»/«Agenda»; vazio → «Sem agendas associadas.» | nenhuma (linhas estáticas) |
| Dialog Editar pessoa | `PersonForm` pré-preenchido com `{ name, title ?? undefined, email ?? undefined, phone ?? undefined, timezone: person.timezone ?? 'UTC', status }` | guardar → `PATCH /people/:id` |
| AlertDialog Eliminar | nome da pessoa na mensagem | confirmar → `DELETE /people/:id` → navega para `/pessoas` |

Não existem tabs, eventos associados nem secções adicionais nesta tela.

## Formulários

### PersonForm em edição — `features/people/components/person-form.tsx`

Idêntico ao formulário da listagem (mesmo schema Zod, mesmos campos, mesmos placeholders). Diferenças nesta tela:

| Aspeto | Valor |
| --- | --- |
| Título/descrição do dialog | «Editar pessoa» / «Atualize os dados da pessoa.» |
| Label do botão de submissão | fixa «Guardar alterações» (`submitLabel="Guardar alterações"`) |
| `loading` do botão | `updateMutation.isPending` |
| Valores iniciais | ver bloco anterior; timezone faz fallback para `'UTC'` quando a pessoa não tem |
| Sucesso | fecha dialog (`setEditOpen(false)` após `await mutateAsync`); toast «Pessoa atualizada.» |
| Cancelar/X/ESC/overlay | fecham o dialog sem alterações |

Schema Zod exato e mensagens (PT onde definidas): ver [Formulários da listagem](list.md#formulários).

## Dialogs

Base comum (`DialogContent`): overlay `fixed inset-0 z-50 bg-black/40`; painel centrado `w-[calc(100%-2rem)] max-w-2xl max-h-[calc(100dvh-2rem)] rounded-xl border border-hairline bg-canvas`; header fixo `px-6 py-4 border-b` com X 32×32px (`sr-only` «Fechar»); corpo com scroll `p-6`. Detalhes completos: ver [Dialogs](../DESIGN-SYSTEM.md#dialogs).

### Dialog Editar pessoa
Aberto pelo botão «Editar» do PageHeader; `open={editOpen}`.
| Propriedade | Valor |
| --- | --- |
| Largura | `max-w-2xl` (672px) |
| Título / Descrição | «Editar pessoa» / «Atualize os dados da pessoa.» |
| Conteúdo | `PersonForm` (secção anterior) |
| Footer | Rodapé do próprio form (Cancelar + «Guardar alterações») |

### AlertDialog Eliminar pessoa
Aberto pelo botão «Eliminar» do PageHeader; `open={deleteOpen}`.
| Propriedade | Valor |
| --- | --- |
| Largura | `max-w-md` (448px); footer fixo `px-6 py-4 border-t bg-surface-soft` |
| Título | «Eliminar pessoa» (18px/600) |
| Descrição | Tem a certeza que pretende eliminar “{nome}”? Esta ação não pode ser revertida. (14px muted) |
| Footer | `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` |
| Botão secundário | «Voltar» — `AlertDialogCancel asChild` + `Button variant="outline"` |
| Botão primário | «Eliminar» — `Button variant="destructive"`, `loading={deleteMutation.isPending}`; onClick dispara `deleteMutation.mutateAsync(person.id).then(() => navigate({ to: '/pessoas' }))`. Aqui o dialog **não** fecha no clique: permanece aberto com spinner durante a mutação e, em caso de sucesso, a navegação para `/pessoas` desmonta a tela. Se falhar, o dialog mantém-se aberto e o erro surge como toast |

## Componentes interativos

### Botões do header
- «Editar» (outline): abre o dialog de edição.
- «Eliminar» (destructive): abre o AlertDialog de eliminação.
- Ambos h-11 px-5, ícone 16px `aria-hidden`; estados hover/focus/disabled genéricos (ver [Botões](../DESIGN-SYSTEM.md#buttons)).

### Select Estado e inputs (no dialog)
- Comportamentos idênticos aos descritos na [listagem de pessoas](list.md#componentes-interativos): Radix Select controlado por `Controller`, inputs com focus ring 2px #0a0a0a.

### Button — estados genéricos
- Hover/disabled/loading/focus: ver [Botões](../DESIGN-SYSTEM.md#buttons).

## Estados da tela

| Estado | Trigger | Renderização |
| --- | --- | --- |
| Loading inicial | `isPending` de `usePersonDetail` | `<PageSkeleton />` substitui toda a página (estrutura igual à da listagem: título + 2 skeletons + 4 linhas, `aria-busy="true"`, `aria-label="A carregar conteúdo"`) |
| Erro ou pessoa inexistente | `isError` ou `!person` após carregamento | `<ErrorState onRetry={() => refetch()} />` substitui a página — mensagem padrão «Não foi possível carregar os dados.», botão «Tentar novamente» (não existe empty-state dedicado para id inválido) |
| Mutação de edição em curso | `updateMutation.isPending` | botão «Guardar alterações» em loading (spinner + disabled) até resolver |
| Mutação de eliminação em curso | `deleteMutation.isPending` | botão «Eliminar» do alert em loading; dialog mantém-se aberto até a mutação resolver (sucesso → navega para `/pessoas`) |
| Sem agendas | `calendars.length === 0` | texto dentro do card: «Sem agendas associadas.» (14px muted) |

### Toasts (sonner; posição top-left, closeButton, raio 16px, fundo #fffaf0)

| Momento | Tipo | Texto exato |
| --- | --- | --- |
| Pessoa atualizada | success | «Pessoa atualizada.» |
| Pessoa eliminada | success | «Pessoa eliminada.» |
| Falha ao atualizar | error | `ApiError.message` ou «Não foi possível atualizar a pessoa.» |
| Falha ao eliminar | error | `ApiError.message` ou «Não foi possível eliminar a pessoa.» |

## Responsividade

Apenas classes efetivamente presentes no código:

| Breakpoint | Comportamento |
| --- | --- |
| <640px (default) | Grelha de conteúdo em 1 coluna (cartão de identidade acima, agendas abaixo); rodapés dos forms/dialogs em coluna invertida (`flex-col-reverse`); grid do form em 1 coluna; dialogs ocupam viewport−32px; MobileSidebar overlay w-64 conforme [LAYOUTS](../LAYOUTS.md) |
| ≥640px (`sm:`) | Grid do PersonForm ativa 2 colunas; rodapés passam a linha horizontal alinhada à direita |
| ≥768px (`md:`) | Sidebar desktop w-60 substitui o menu móvel |
| ≥1024px (`lg:`) | Grelha de conteúdo ativa 3 colunas: cartão de identidade `lg:col-span-1`, coluna de agendas `lg:col-span-2` |

## Acessibilidade

| Ponto | Implementação real |
| --- | --- |
| Ícones decorativos | `aria-hidden` em todos (ArrowLeft, Pencil, Trash2, Mail, Phone, CalendarDays, X, spinner, check, chevrons) |
| Avatar | `aria-hidden` (informação duplicada no nome) |
| Botão «Voltar» | texto visível «Voltar» + ícone decorativo |
| Campos de formulário | `FormField` associa `id`/`htmlFor` e `aria-describedby` para hint/erro; erro com `role="alert"`; `*` de obrigatoriedade marcada `aria-hidden` |
| Dialogs/Alerts (Radix) | foco apanhado no modal, ESC/overlay fecham, `DialogTitle`/`Description` associados; botão X inclui `sr-only` «Fechar» |
| Loading | `Button loading` define `aria-busy`; `PageSkeleton` define `aria-busy="true"` + `aria-label="A carregar conteúdo"` |
| Erro global | `ErrorState` com `role="alert"` |
| Validação | `noValidate` no form — validação feita pelo schema Zod |
| Linhas de agenda | divs estáticas sem role/aria — anunciadas como texto simples |

## Dependências

| Dependência | Origem | Uso |
| --- | --- | --- |
| `usePersonDetail(id)` | `features/people/queries.ts` | `GET /people/:id`; query key `['people', 'detail', id]`; `enabled: Boolean(id)`; sem `staleTime` definido (padrão React Query — sempre obsoleto, refetch ao remount/foco) |
| `useUpdatePerson` | `features/people/queries.ts` | `PATCH /people/:id`; toast «Pessoa atualizada.»; invalida `['people']` |
| `useDeletePerson` | `features/people/queries.ts` | `DELETE /people/:id`; toast «Pessoa eliminada.»; invalida `['people']` |
| `PersonForm` | `features/people/components/person-form.tsx` | formulário do dialog (RHF + zodResolver) |
| `useParams` / `useNavigate` | @tanstack/react-router | leitura do `id` da rota; «Voltar» e pós-eliminação para `/pessoas` |
| `usePageTitle` | `app/page-title` | título dinâmico = nome da pessoa |
| `CALENDAR_TYPE_LABELS` | `shared/constants/enums` | tradução PT do tipo de agenda |
| `PERSON_STATUS_LABELS` | `shared/constants/enums` | traduções PT do estado (no form) |
| `api` | `core/http/api-client.ts` | cliente HTTP |
| `ApiError` | `core/http/api-client.ts` | deteção de erros API nas mutations (mensagens do servidor nos toasts) |

## Estrutura visual final

```
┌─ Sidebar w-60 (≥md) ─┬──────────────────────────────────────────────────────────┐
│ TimeFlow             │ Header h-16 · «{Nome}» (18px/600)                        │
│ …                    ├──────────────────────────────────────────────────────────┤
│ Pessoas ◄            │ main (scroll, p-4, gap-4)                                │
│                      │ [← Voltar]                                               │
│ user@org.pt          │ ANA MARTINS (32px/500)        [✎ Editar] [🗑 Eliminar]    │
│                      │ ana@exemplo.pt                                           │
│                      │ ─────────────────────────────── hairline ─────────────── │
│                      │ ┌─────────────┐  ┌────────────────────────────────────┐  │
│                      │ │   (AM)      │  │ Agendas associadas                 │  │
│                      │ │             │  ├────────────────────────────────────┤  │
│                      │ │ Ana Martins │  │ Calendário Institucional     [Agenda│  │
│                      │ │  [Ativo]    │  │ Institucional                princi-│  │
│                      │ │ Assessoria  │  │                              pal]  │  │
│                      │ │ ✉ ana@…     │  │ Agenda Profissional          [Agenda]│ │
│                      │ │ ☎ +351 …    │  │ Profissional                       │  │
│                      │ │ 🕐 Europe/  │  │                                    │  │
│                      │ │    Lisbon   │  └────────────────────────────────────┘  │
│                      │ └─────────────┘                                          │
│                      │        (≥lg: 1/3 │ 2/3 · <lg: empilhado)                 │
└──────────────────────┴──────────────────────────────────────────────────────────┘

Dialog Editar pessoa (≤672px)                  AlertDialog Eliminar (≤448px)
┌──────────────────────────────────────────┐   ┌────────────────────────────────┐
│ Editar pessoa                         ✕  │   │ Eliminar pessoa                │
│ Atualize os dados da pessoa.             │   │ Tem a certeza que pretende     │
├──────────────────────────────────────────┤   │ eliminar “Ana Martins”? Esta   │
│ Nome *                                   │   │ ação não pode ser revertida.   │
│ [Ana Martins___________________________] │   ├────────────────────────────────┤
│ Cargo              │ Telefone            │   │ (conteúdo vazio)               │
│ [Assessoria_______]│ [+351 900 000 000_] │   ├──────── bg-surface-soft ───────┤
│ Email                                    │   │                                │
│ [ana@exemplo.pt_________________________]│   │        [Voltar]  [Eliminar]    │
│ Fuso horário       │ Estado              │   └────────────────────────────────┘
│ [Europe/Lisbon____]│ [Ativo ▾__________] │         (loading visível durante
│                                          │          a mutação; sucesso →
│            [Cancelar] [Guardar alterações│           navega para /pessoas)
└──────────────────────────────────────────┘
```
