# Utilizadores

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Utilizadores |
| **Rota** | `/utilizadores` (ficheiro de rota `src/routes/_app/utilizadores/index.tsx`, renderiza `UsersPage`) |
| **Tipo** | Página de listagem + gestão (criar/editar/eliminar/estado/sessões) via dialogs e ações inline |
| **Acesso** | Autenticado — rota aninhada em `/_app` com `authGuard`; item da sidebar condicionado à permissão `user:read` |
| **Layout** | [AppLayout](../LAYOUTS.md) — shell flex h-dvh, sidebar desktop w-60 (≥md), header h-16, main flex-1 overflow-y-auto mb-16, MobileSidebar overlay w-64 (<md) |
| **Permissões** | `user:read` — visibilidade do item na sidebar; `user:update` — controla o botão «Novo utilizador» e as ações por linha (`hasPermission(currentRoles, 'user:update')`) |
| **Objetivo** | Pesquisar, filtrar e gerir contas de utilizador: criar contas com papel, editar nome/palavra-passe/papel, ativar/desativar, revogar sessões e eliminar |
| **Ficheiros** | `src/routes/_app/utilizadores/index.tsx`; `src/features/admin/pages/users-page.tsx`; `src/features/admin/components/user-form.tsx`; `src/features/admin/schemas.ts`; `src/features/admin/queries.ts`; `src/features/admin/api.ts` |
| **Componentes** | `PageHeader`, `Button`, `Input`, `Badge`, `Tabs/TabsList/TabsTrigger`, `Dialog*`, `AlertDialog*`, `EmptyState`, `ErrorState`, `PageSkeleton`, `Avatar`, `FormField`, `Label`, `Select*` (Radix), `UserForm`; ícones lucide-react (`Plus`, `Pencil`, `Trash2`, `Search`, `UserCheck`, `UserX`, `KeyRound`, `ShieldOff`) |

> Nota: a listagem **não** usa o componente partilhado `data-table`; é uma lista vertical de cartões por utilizador (ver [Listagem de utilizadores](#listagem-de-utilizadores)).

## Descrição geral do layout

Coluna única (`flex flex-col gap-4 p-4`) dentro da área principal do AppLayout, composta por:

1. **Cabeçalho da página** (`PageHeader`) — título «Utilizadores», descrição «Gestão de contas e acessos.» e, à direita, botão primário «Novo utilizador» (apenas se `isAdmin`). Separado por borda inferior hairline.
2. **Navegação por tabs** (`Tabs` com valor fixo `"users"`) — «Utilizadores» (ativa) e «Papeis e permissões» que navega para `/papeis`.
3. **Barra de filtros** — campo de pesquisa com ícone (nome ou email) + `<select>` nativo de filtro por estado.
4. **Lista de utilizadores** — um cartão por utilizador com avatar, identidade, badges de papel/estado e ações; ou `EmptyState`.

Os dialogs (criar/editar) e alert-dialogs (revogar sessões, eliminar) são montados ao nível da página e abertos por estado local.

## Hierarquia visual

```
main (flex-1 overflow-y-auto)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader  ── título + descrição │ [＋ Novo utilizador]   ← border-b hairline
    ├── Tabs ─ [ Utilizadores ][ Papeis e permissões ]
    ├── Filtros
    │   ├── 🔍 Input pesquisa (placeholder "Pesquisar por nome ou email")
    │   └── select nativo estado ("Todos os estados" / Ativos / Inativos / Suspensos / Pendentes)
    ├── Lista de utilizadores (flex-col gap-3)
    │   └── Cartão × N
    │       ├── Avatar (iniciais) + Nome "(você)" + Email
    │       └── Badges papéis │ Badge estado │ [UserX/UserCheck][KeyRound][Pencil][Trash2]
    └── Overlays (portais Radix)
        ├── Dialog Criar/Editar utilizador → UserForm
        ├── AlertDialog Revogar sessões
        └── AlertDialog Eliminar utilizador
```

## Estrutura dos componentes

Conversões Tailwind→px reais do projeto (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)): `p-4`=16px, `gap-3`=12px, `gap-4`=16px, `rounded-md`=12px, `rounded-lg`=16px, `rounded-xl`=24px, `size-4`=16px, `h-9`=36px, `h-10`=40px, `w-10`=40px, `h-11`=44px, `pl-9`=36px, `left-3`=12px, `max-w-sm`=384px, `max-w-lg`=512px, `max-w-md`=448px.

### PageHeader (`shared/components/page-header.tsx`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Raiz | `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` | linha flexível; padding-bottom 24px; borda inferior 1px #e5e5e5 |
| Título | `text-display-sm font-medium tracking-tight text-ink` | Inter 32px/500, line-height 1.15, letter-spacing −0.016em, cor #0a0a0a |
| Descrição | `mt-1 text-body-md text-muted` | margem-top 4px; 16px/400 lh 1.55, cor #6a6a6a |
| Ações | `flex flex-wrap items-center gap-3` | espaçamento 12px |

### Botão «Novo utilizador» (`Button` variant primary size md)
`h-11 px-5 gap-2 rounded-md text-button font-semibold bg-ink text-on-primary hover:bg-body-strong` → altura 44px, padding-x 20px, raio 12px, texto 14px/600, fundo #0a0a0a, texto branco; hover #1a1a1a. Ícone `Plus` `size-4` (16px, `aria-hidden`).

### Tabs (`shared/components/tabs.tsx`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| TabsList | `inline-flex items-center gap-1 rounded-lg bg-surface-soft p-1` | container fundo #faf5e8, raio 16px, padding 4px, gap 4px |
| TabsTrigger | `inline-flex items-center justify-center rounded-md px-4 py-2 text-nav-link font-medium …` | padding 16px×8px, raio 12px, texto 14px/500; inativo `text-muted` (#6a6a6a), hover `text-ink`; ativo `bg-canvas text-ink shadow-sm` (fundo #fffaf0, raio 12px); focus `outline-2 outline-ring` |

Comportamento: valor controlado fixo `"users"`; ao selecionar `"roles"` navega para `/papeis` (`useNavigate`).

### Barra de filtros
Raiz: `flex flex-wrap items-center gap-3` (quebra de linha; espaçamento 12px).

| Elemento | Classes | Resultado real |
| --- | --- | --- |
| Wrapper pesquisa | `relative max-w-sm flex-1` | máx. 384px, cresce no espaço disponível |
| Ícone Search | `absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground` | 16px, centrado verticalmente a 12px da esquerda |
| Input pesquisa | `Input` + `className="pl-9"` | h-11 (44px), w-full, raio 12px, borda 1px #e5e5e5, fundo #fffaf0, padding-x 16px (+padding-left 36px pelo pl-9), texto 16px/400; placeholder #9a9a9a; focus ring 2px #0a0a0a offset 2px |
| Select estado (nativo) | `h-9 rounded-md border border-border bg-background px-3 text-sm` | altura 36px, raio 12px, borda 1px #e5e5e5, fundo #fffaf0, padding-x 12px, texto 14px; `aria-label="Filtrar por estado"` |

Opções do select: `""` → «Todos os estados», `ACTIVE` → «Ativos», `INACTIVE` → «Inativos», `SUSPENDED` → «Suspensos», `PENDING` → «Pendentes». Controlado por `useState<StatusFilter>('')`.

### Cartão de utilizador (linha da lista)
Container da lista: `flex flex-col gap-3` (12px).

| Parte | Classes | Resultado real |
| --- | --- | --- |
| Cartão | `flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background p-4` | raio 16px, borda 1px #e5e5e5, fundo #fffaf0, padding 16px |
| Avatar | componente `Avatar`: `size-8 rounded-full bg-brand-teal text-xs font-semibold text-on-dark` | 32×32px círculo #1a3a3a, iniciais (até 2 letras) 12px/600 branco, `aria-hidden` |
| Nome | `truncate font-medium` + `(você)` quando `user.id === currentUser?.id` com `ml-2 text-xs text-muted-foreground` | peso médio, truncado; sufixo 12px #6a6a6a, margem-esquerda 8px |
| Email | `truncate text-sm text-muted-foreground` | 14px, #6a6a6a, truncado |
| Bloco badges papéis | `flex flex-wrap gap-1` | gap 4px; badge ADMIN = tone `info`, restantes tone `muted` |
| Badge estado | tone mapeado por status (ver tabela abaixo) | |
| Grupo de ações | `flex gap-1` (visível só se `isAdmin && user.id !== currentUser?.id`) | gap 4px |
| Botões de ação | `Button variant="ghost" size="icon"` = `h-10 w-10 ghost` (`bg-transparent text-ink hover:bg-surface-soft`) | 40×40px, ícone 16px; eliminar adiciona `text-destructive` (#ef4444) |

## Medidas/espaçamentos

| Medida | Valor |
| --- | --- |
| Padding geral do conteúdo | 16px (`p-4`) |
| Espaçamento vertical entre blocos | 16px (`gap-4`) |
| Espaçamento entre cartões da lista | 12px (`gap-3`) |
| Espaçamento interno dos cartões | 16px (`p-4`) |
| Altura inputs/botões principais | 44px (`h-11`) |
| Altura select nativo de filtro | 36px (`h-9`) |
| Altura/largura botões de ação icon | 40×40px |
| Largura máxima dialog criar/editar | 512px (`max-w-lg`) |
| Largura máxima alert-dialogs | 448px (`max-w-md`) |
| Largura máxima campo pesquisa | 384px (`max-w-sm`) |

## Tipografia

| Elemento | Token Tailwind | Real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium` | 32px/500, lh 1.15, ls −0.016em |
| Descrição da página | `text-body-md` | 16px/400, lh 1.55 |
| Título do header/tab do browser | `usePageTitle('Utilizadores')` | document.title = «Utilizadores · TimeFlow»; título no header do shell: `text-title-md` 18px/600 (AppLayout) |
| Tab | `text-nav-link font-medium` | 14px/500, lh 1.4 |
| Nome do utilizador | `font-medium` | 16px/500 (tamanho herdado base) |
| Sufixo «(você)» | `text-xs` | 12px |
| Email | `text-sm` | 14px/400 |
| Texto de input/select | `text-body-md` / `text-sm` | 16px / 14px |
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
| Superfície soft (tabs container, hover ghost, footer dialogs) | `bg-surface-soft` | #faf5e8 |
| Borda de cartões/inputs/dialogs | `border-hairline` / `border-border` | #e5e5e5 |
| Texto principal | `text-ink` | #0a0a0a |
| Texto secundário/muted | `text-muted` / `text-muted-foreground` | #6a6a6a |
| Placeholder | `placeholder:text-muted-soft` | #9a9a9a |
| Botão primário | `bg-ink` / hover `bg-body-strong` / texto `text-on-primary` | #0a0a0a / #1a1a1a / #ffffff |
| Botão destructive | `bg-error text-white` / hover `bg-red-600` | #ef4444 / #dc2626 / #ffffff |
| Ícone eliminar | `text-destructive` | #ef4444 |
| Overlay dos dialogs | `bg-black/40` | preto 40% |
| Avatar | `bg-brand-teal` / `text-on-dark` | #1a3a3a / #ffffff |
| Badge estado Ativo | tone `success` → `bg-success/15 text-success` | fundo verde 15%, texto #22c55e |
| Badge estado Pendente | tone `warning` → `bg-warning/15 text-warning` | fundo âmbar 15%, texto #f59e0b |
| Badge estado Suspenso | tone `destructive` → `bg-error/15 text-error` | fundo vermelho 15%, texto #ef4444 |
| Badge estado Inativo | tone `muted` → `bg-surface-card text-muted` | #f5f0e0 / #6a6a6a |
| Badge papel ADMIN | tone `info` → `bg-info/15 text-info` | fundo azul 15%, texto #3b82f6 |
| Badge outros papéis | tone `muted` | #f5f0e0 / #6a6a6a |
| Skeleton | `bg-surface-card` | #f5f0e0 |
| EmptyState | `bg-surface-soft` + ícone `text-muted-soft` | #faf5e8 / #9a9a9a |
| ErrorState | `bg-error/5` + ícone/texto erro | fundo #ef4444 a 5% |

## Listagem de utilizadores

A listagem é uma **lista de cartões** (não usa `DataTable`). Cada cartão apresenta estes «campos por linha»:

| Coluna lógica | Conteúdo | Renderização |
| --- | --- | --- |
| Avatar | Iniciais do nome (2 primeiras palavras) | `Avatar` 32×32px círculo teal |
| Nome | `user.name` + `(você)` se for o próprio utilizador autenticado | texto truncado peso médio |
| Email | `user.email` | 14px muted, truncado |
| Papéis | `user.roles[].role.key` traduzido por `ROLE_LABELS` (ex.: ADMIN → «Administrador») | Badge `info` para ADMIN, senão `muted`; uma badge por papel; sem papéis → bloco vazio |
| Estado | `user.status` traduzido por `USER_STATUS_LABELS` | Badge com tone por estado (abaixo) |
| Ações | Ver abaixo | Botões icon ghost 40×40px |

### Mapeamento de estados (badge)

| Status | Label PT | Tone Badge | Estilo real |
| --- | --- | --- | --- |
| `ACTIVE` | Ativo | `success` | fundo #22c55e/15%, texto #22c55e |
| `PENDING` | Pendente | `warning` | fundo #f59e0b/15%, texto #f59e0b |
| `SUSPENDED` | Suspenso | `destructive` | fundo #ef4444/15%, texto #ef4444 |
| `INACTIVE` | Inativo | `muted` | fundo #f5f0e0, texto #6a6a6a |

Estilo comum das badges: `rounded-pill px-2.5 py-0.5 text-caption whitespace-nowrap` (raio total, padding-x 10px, padding-y 2px, texto 13px/500). Formato: `span inline-flex`.

### Ações por linha (condicionadas a `isAdmin && user.id !== currentUser.id`)

| Ordem | Ícone | aria-label | Condição de exibição | Ação |
| --- | --- | --- | --- | --- |
| 1 | `UserX` | «Desativar {nome}» | status `ACTIVE` ou `PENDING` | `statusMutation.mutate({ id, status: 'INACTIVE' })` |
| 1 (alternativa) | `UserCheck` | «Ativar {nome}» | qualquer outro status (`INACTIVE`/`SUSPENDED`) | `statusMutation.mutate({ id, status: 'ACTIVE' })` |
| 2 | `KeyRound` | «Revogar sessões de {nome}» | sempre | abre AlertDialog «Revogar sessões» |
| 3 | `Pencil` | «Editar {nome}» | sempre | abre Dialog «Editar utilizador» |
| 4 | `Trash2` (texto destructive) | «Eliminar {nome}» | sempre | abre AlertDialog «Eliminar utilizador» |

Todos: `variant="ghost" size="icon"` (40×40px), ícone `size-4` com `aria-hidden`.

## Formulários

### UserForm (criar e editar) — `features/admin/components/user-form.tsx`

React Hook Form + `zodResolver(userFormSchema)`. `noValidate` no form. Layout: `form flex flex-col gap-4` → grid `grid gap-4 sm:grid-cols-2`, mas todos os campos usam `sm:col-span-2` (ocupa a linha completa mesmo ≥640px). Gap entre campos 16px.

#### Schema Zod exato (`features/admin/schemas.ts`)

```ts
name: z.string().trim().min(1, 'Nome obrigatório').max(200)
email: z.string().email('Email inválido').trim().max(320)
password: z.string().min(8, 'Mínimo de 8 caracteres').max(128)
          .regex(/[A-Za-z]/, 'Deve conter letras')
          .regex(/[0-9]/, 'Deve conter números')
          .optional()
role: z.string().min(2, 'Papel obrigatório')
```

#### Campos

| Campo | Tipo de controlo | Atributos/placeholders | Obrigatório | Notas |
| --- | --- | --- | --- | --- |
| Nome | `Input` texto | placeholder «Nome completo», `autoFocus` | Sim (label com `*` vermelho) | id/name `name`; erro ligado por `aria-describedby` |
| Email | `Input type="email"` | placeholder «email@exemplo.pt» | Sim | `disabled` em edição (`isEdit = Boolean(initialValues?.email)`) |
| Palavra-passe | `Input type="password"` | placeholder «Mínimo 8 caracteres, letras e números» | Sim na criação | **Não renderizado em edição** (campo omitido) |
| Papel | `Select` Radix (`SelectTrigger`/`SelectContent`/`SelectItem`) controlado por `Controller` | opções = `ROLE_KEYS` com `ROLE_LABELS` («Super Administrador», «Administrador», «Executivo», «Secretária(o)», «Rececionista», «Membro») | Sim | default `MEMBER`; trigger igual ao Input: h-11 (44px), raio 12px, borda #e5e5e5, chevron-down 16px; content: portal, max-h-72 (288px), min-w-32 (128px), raio 16px, itens `py-2 pl-8 pr-3 text-body-sm` com check 16px |

#### Rodapé do formulário (dentro do dialog, não é `DialogFooter`)

`div flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` (empilha invertido <640px; alinhado à direita ≥640px; gap 8px):

| Botão | Variante | Comportamento |
| --- | --- | --- |
| «Cancelar» | `outline` (`bg-transparent text-ink border-hairline hover:bg-surface-soft`, h-11 px-5) | fecha dialog e limpa `editing` |
| Submeter | `primary`, label dinâmica: «Criar utilizador» (criação) / «Guardar alterações» (edição) | `loading={createMutation.isPending || updateMutation.isPending}` — spinner 16px `animate-spin`, botão desativado e `aria-busy` |

Erros de validação: apresentados por `FormField` como `p role="alert" text-caption text-error` (13px #ef4444) sob o campo; mensagens exatas nas tabelas acima (schema Zod).

## Dialogs

Base comum (`DialogContent`): overlay `fixed inset-0 z-50 bg-black/40`; painel `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] flex flex-col rounded-xl border border-hairline bg-canvas` (largura mín. viewport−32px, máx. 512px, máx. altura viewport−32px, raio 24px). Header fixo `px-6 py-4 border-b` com fecho X 32×32px no canto superior direito (`right-4 top-4`, hover `bg-surface-soft`, `sr-only` «Fechar»); corpo único com scroll `p-6` (24px). Detalhes completos: ver [Dialogs](../DESIGN-SYSTEM.md#dialogs).

### Dialog Criar/Editar utilizador
| Propriedade | Valor |
| --- | --- |
| Abertura | «Novo utilizador» (`editing=null`) ou lápis na linha (`editing=user`) |
| Título | «Novo utilizador» ou «Editar utilizador» (`text-title-md` 18px/600) |
| Descrição | «Preencha os dados da conta.» (`text-body-sm` muted) |
| Conteúdo | `UserForm` (secção anterior) com `initialValues` em edição: `{ name, email, role: primeiro papel ou 'MEMBER' }` |
| Footer | Rodapé do próprio form (Cancelar + submeter); sem `DialogFooter` dedicado |
| Fechar | X, ESC e clique no overlay (Radix `onOpenChange`); cancelar limpa `editing` |

### AlertDialog Revogar sessões
Aberto por `setRevoking(user)`; `open={revoking !== null}`.
| Propriedade | Valor |
| --- | --- |
| Largura | `max-w-md` (448px); resto igual ao dialog (overlay preto/40, raio 24px, header `px-6 py-4 border-b`, corpo `p-6`, footer fixo `px-6 py-4 border-t bg-surface-soft`) |
| Título | «Revogar sessões» (18px/600) |
| Descrição | «Terminar todas as sessões ativas de “{nome}”? O utilizador terá de iniciar sessão novamente.» (14px muted) |
| Footer | `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` |
| Botão secundário | «Voltar» — `AlertDialogCancel asChild` + `Button variant="outline"` |
| Botão primário | «Revogar sessões» com ícone `ShieldOff size-4` — `AlertDialogAction asChild` + `Button loading={revokeSessionsMutation.isPending}`; onClick dispara `revokeSessionsMutation.mutateAsync(revoking.id)` e fecha imediatamente (`setRevoking(null)`). Como o estado de abertura é limpo no mesmo clique, o dialog fecha antes de a mutação concluir — a prop `loading` existe mas o spinner não chega a ser observável (comportamento do código) |

### AlertDialog Eliminar utilizador
Aberto por `setDeleting(user)`; `open={deleting !== null}`.
| Propriedade | Valor |
| --- | --- |
| Estrutura | Idêntica ao anterior (`max-w-md`, footer `bg-surface-soft`) |
| Título | «Eliminar utilizador» |
| Descrição | «Tem a certeza que pretende eliminar “{nome}”?» |
| Botão secundário | «Voltar» (`outline`) |
| Botão primário | «Eliminar» — `Button variant="destructive"` (`bg-error text-white hover:bg-red-600`), `loading={deleteMutation.isPending}`; onClick dispara `deleteMutation.mutateAsync(deleting.id)` e fecha o alert (`setDeleting(null)`) no mesmo handler — tal como no anterior, o fecho é imediato e o estado `loading` não é observável |

## Componentes interativos

### Filtro de estado (select nativo)
- Elemento `<select>` HTML nativo (não Radix): `h-9 rounded-md border border-border bg-background px-3 text-sm`, `aria-label="Filtrar por estado"`.
- Estados: controlado (`value`/`onChange`); cada alteração atualiza `statusFilter` e a query key de `useUsers`, disparando nova busca ao servidor.
- Sem estados hover/loading próprios (comportamento nativo do browser).

### Toggle de estado UserX/UserCheck
- Um só slot com ícone condicional: `ACTIVE`/`PENDING` → `UserX` («Desativar {nome}», envia `INACTIVE`); caso contrário → `UserCheck` («Ativar {nome}», envia `ACTIVE`).
- Estados: hover `bg-surface-soft` (ghost); durante a mutação o botão continua clicável (sem `disabled` dedicado — a mutação é otimizada pela invalidação de `['users']`); feedback final por toast.
- Não afeta o próprio utilizador autenticado (ações ocultas para `currentUser`).

### Botão KeyRound (revogar sessões)
- `variant="ghost" size="icon"` com `KeyRound size-4`, `aria-label={`Revogar sessões de ${user.name}`}`; abre o AlertDialog correspondente.
- No confirm, o handler chama `revokeSessionsMutation.mutateAsync(revoking.id)` e limpa `revoking` no mesmo clique: o alert fecha de imediato (o `loading` ligado a `revokeSessionsMutation.isPending` não chega a renderizar); o resultado é reportado por toast e a lista é invalidada.

### Button — estados genéricos (ver [Botões](../DESIGN-SYSTEM.md#buttons))
- Hover: por variante (`primary`→#1a1a1a; `outline`→#faf5e8; `ghost`→#faf5e8; `destructive`→#dc2626).
- Disabled: `pointer-events-none opacity-50`.
- Loading: spinner `size-4 animate-spin rounded-full border-2 border-current border-t-transparent` + `aria-busy` + disabled.
- Focus visible: `outline-2 outline-offset-2 outline-ink`.

## Fluxos de dados

Queries/mutations de `features/admin/queries.ts` sobre `features/admin/api.ts` (cliente HTTP em `core/http/api-client.ts`).

### Listagem — `useUsers`
- `GET /users?page=&limit=100&search=&status=` (`buildQuery` omite vazios; limit fixado a 100).
- Query key: `['users', { search, status }]`; `staleTime` 30s.
- A pesquisa envia a cada tecla (sem debounce implementado); o filtro de estado idem ao mudar de opção.

### Criação — `useCreateUser`
1. O form devolve `{ name, email, password, role }` onde `role` é a **chave** do papel.
2. A mutation faz `GET /roles` e resolve `roleId = roles.find(r => r.key === role)?.id`; se não existir lança erro local `'Papel selecionado não disponível.'` (mostrado como toast de erro).
3. `POST /users` com payload `{ name, email, password, roleIds: [roleId] }` (o back-end espera `roleIds[]`, não aceita a chave).
4. Sucesso: toast «Utilizador criado.» + invalidação de `['users']` e `['audit-logs']`.

### Edição — `useUpdateUser`
1. `PATCH /users/:id` com `{ name, password? }` (password só se preenchida; email nunca é enviado — campo desativado).
2. Se o papel selecionado difere do atual (`nextRoleKey !== currentRoleKey`, sendo `currentRoleKey = editing.roles[0]?.role.key`):
   - `GET /roles` → resolve o `roleId` da nova chave;
   - `PUT /roles/users/:userId/roles` com body `{ roleIds: [roleId] }` (única via suportada pelo back-end para atribuir perfis).
3. Se a resolução do roleId falhar: erro local `'Papel selecionado não disponível.'`.
4. Sucesso (ambos os passos concluídos): toast «Utilizador atualizado.» + invalidação `['users']` e `['audit-logs']`. Nota: se o PATCH tiver sucesso e o PUT falhar, o toast é de erro embora o nome/password já tenham sido alterados.

### Alteração de estado — `useUpdateUserStatus`
- `PATCH /users/:id` com `{ status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' }` (a UI só envia `ACTIVE`/`INACTIVE`).
- Sucesso: toast «Estado do utilizador atualizado.»; invalida `['users']` e `['audit-logs']`.

### Revogação de sessões — `useRevokeUserSessions`
- `DELETE /auth/sessions/:userId` → resposta esperada `{ revoked: boolean }`.
- Sucesso: toast «Sessões do utilizador revogadas.»; invalida `['users']` e `['audit-logs']`. O diálogo fecha antes da conclusão da mutação (ver secção Dialogs); o estado `loading` mantém o botão bloqueado.

### Eliminação — `useDeleteUser`
- `DELETE /users/:id`.
- Sucesso: toast «Utilizador eliminado.»; invalida `['users']` e `['audit-logs']`.

### Tratamento de erros transversal
`onError` de todas as mutations: se `error instanceof ApiError` mostra `error.message` (mensagem do servidor); senão o fallback específico:
| Mutation | Mensagem de fallback |
| --- | --- |
| Criar | «Não foi possível criar o utilizador.» |
| Editar | «Não foi possível atualizar o utilizador.» |
| Estado | «Não foi possível alterar o estado.» |
| Revogar sessões | «Não foi possível revogar as sessões.» |
| Eliminar | «Não foi possível eliminar o utilizador.» |

## Estados da tela

| Estado | Trigger | Renderização |
| --- | --- | --- |
| Loading inicial | `isPending` de `useUsers` | `<PageSkeleton />` — container `flex flex-col gap-4 p-6` com `aria-busy="true"` e `aria-label="A carregar conteúdo"`: skeleton de título `h-10 w-64 rounded-xl` (40px alto × 256px, raio 24px) + dois skeletons `h-10 w-32 rounded-md` lado a lado + 4 linhas `h-20 w-full rounded-lg` (80px alto), todos `animate-pulse bg-surface-card` |
| Erro de carregamento | `isError` de `useUsers` | `<ErrorState onRetry={refetch} />` — `role="alert"`, caixa `rounded-xl bg-error/5 p-10` centrada, ícone TriangleAlert 40px #ef4444, mensagem padrão «Não foi possível carregar os dados.» (16px/600) e botão `outline sm` «Tentar novamente» (h-8 px-3) que refaz a query |
| Vazio | `users.length === 0` | `<EmptyState>` — caixa `rounded-xl bg-surface-soft p-10` centrada, ícone Inbox 40px, título «Sem utilizadores» (16px/600) e descrição contextual: «Nenhum resultado para os filtros aplicados.» (quando há pesquisa/filtro ativos) ou «Crie o primeiro utilizador.» |
| Sem permissão de gestão | `hasPermission(...,'user:update')` falso | Página normal sem botão «Novo utilizador» e sem ações por linha (incluindo para o próprio utilizador, mesmo sendo admin) |
| Mutação em curso | `isPending` das mutations | No dialog criar/editar o botão de submissão fica em loading (spinner + disabled) até a mutação resolver; nos alerts de revogar/eliminar o diálogo fecha imediatamente ao confirmar (sem spinner observável); o resultado final é sempre reportado por toast |

### Toasts (sonner; estilo global em `app/toaster.tsx`: raio 16px (`rounded-lg`), borda #e5e5e5, fundo #fffaf0, título 14px/600, descrição 14px muted)

| Momento | Tipo | Texto exato |
| --- | --- | --- |
| Utilizador criado | success | «Utilizador criado.» |
| Utilizador atualizado | success | «Utilizador atualizado.» |
| Estado alterado | success | «Estado do utilizador atualizado.» |
| Sessões revogadas | success | «Sessões do utilizador revogadas.» |
| Utilizador eliminado | success | «Utilizador eliminado.» |
| Papel indisponível (criar/editar) | error | «Papel selecionado não disponível.» |
| Falha de rede/servidor (por operação) | error | `ApiError.message` ou fallbacks da secção anterior |

## Responsividade

Apenas classes efetivamente presentes no código:

| Breakpoint | Comportamento |
| --- | --- |
| <640px (default) | Filtros podem quebrar linha (`flex-wrap`); cartões empilham blocos (`flex-wrap justify-between`); rodapés dos forms/dialogs em coluna invertida (`flex-col-reverse`); grid do form em 1 coluna; MobileSidebar overlay w-64 (<md) conforme [LAYOUTS](../LAYOUTS.md) |
| ≥640px (`sm:`) | Rodapés dos formulários passam a linha horizontal alinhada à direita (`sm:flex-row sm:justify-end`); grid do UserForm/RoleForm ativa 2 colunas (campos continuam `sm:col-span-2`) |
| ≥768px (`md:`) | Sidebar desktop w-60 substitui o menu móvel |
| ≥1024px (`lg:`) | Sem classes `lg:` nesta tela |

## Acessibilidade

| Ponto | Implementação real |
| --- | --- |
| Filtro de estado | `aria-label="Filtrar por estado"` no `<select>` |
| Botões-icona | `aria-label` descritivos: «Desativar/Ativar {nome}», «Revogar sessões de {nome}», «Editar {nome}», «Eliminar {nome}» |
| Ícones decorativos | `aria-hidden` em todos (Plus, Search, UserX, UserCheck, KeyRound, Pencil, Trash2, ShieldOff, chevrons, check) |
| Avatar | `aria-hidden` (informação duplicada no nome) |
| Campos de formulário | `FormField` associa `id`/`htmlFor` e `aria-describedby` para hint/erro; erro com `role="alert"`; `*` de obrigatoriedade marcada `aria-hidden` |
| Dialogs/Alerts (Radix) | foco apanhado no modal, ESC/overlay fecham, `DialogTitle`/`Description` associados; botão X inclui `sr-only` «Fechar» |
| Loading | `Button loading` define `aria-busy`; `PageSkeleton` define `aria-busy="true"` + `aria-label="A carregar conteúdo"` |
| Erro global | `ErrorState` com `role="alert"` |
| Validação | `noValidate` no form — validação é feita pelo schema Zod (mensagens PT) |

## Dependências

| Dependência | Origem | Uso |
| --- | --- | --- |
| `useUsers(filters)` | `../queries` | listagem com `{ search, status }` |
| `useCreateUser` | `../queries` | POST /users com roleIds resolvido |
| `useUpdateUser` | `../queries` | PATCH /users/:id + PUT /roles/users/:id/roles |
| `useUpdateUserStatus` | `../queries` | PATCH de estado |
| `useRevokeUserSessions` | `../queries` | DELETE /auth/sessions/:userId |
| `useDeleteUser` | `../queries` | DELETE /users/:id |
| `useAuditLogs` | `../queries` | definida no mesmo módulo (usada noutras telas de admin); **não é consumida por esta tela**, apenas invalidada indiretamente pelas mutations (`['audit-logs']`) |
| `useUserStore` | `core/store/user-store` | `currentUser` para marcar «(você)» e ocultar ações próprias |
| `useSession` | `core/auth/session` | papéis atuais para calcular `isAdmin` |
| `hasPermission` | `core/auth/permissions` | `isAdmin = hasPermission(currentRoles, 'user:update')` |
| `useNavigate` | @tanstack/react-router | tab «Papeis e permissões» → `/papeis` |
| `USER_STATUS_LABELS`, `ROLE_LABELS` | `shared/constants/enums` | traduções PT das badges |
| `USER_STATUSES`, `ROLE_KEYS` | @timeflow/types | enums partilhados |

## Estrutura visual final

```
┌─ Sidebar w-60 (≥md) ─┬──────────────────────────────────────────────────────────┐
│ TimeFlow             │ Header h-16 · «Utilizadores» (18px/600)                  │
│ …                    ├──────────────────────────────────────────────────────────┤
│ Utilizadores ◄       │ main (scroll, p-4, gap-4)                                │
│ Papéis…              │                                                          │
│                      │ UTILIZADORES (32px/500)                    [＋ Novo       │
│ user@org.pt          │ Gestão de contas e acessos.                utilizador]   │
│                      │ ─────────────────────────────── hairline ─────────────── │
│                      │ [Utilizadores]* [Papeis e permissões]                    │
│                      │                                                          │
│                      │ ┌🔍 Pesquisar por nome ou email──┐ [Todos os estados ▾]   │
│                      │ └────────────────────────────────┘                       │
│                      │ ┌──────────────────────────────────────────────────────┐ │
│                      │ │ (AM) Ana Martins (você)   [Administrador][Ativo]     │ │
│                      │ │ ana@exemplo.pt                                       │ │
│                      │ └──────────────────────────────────────────────────────┘ │
│                      │ ┌──────────────────────────────────────────────────────┐ │
│                      │ │ (BM) Bruno Mendes         [Membro][Suspenso] ⚿ ✎ 🗑   │ │
│                      │ │ bruno@exemplo.pt              (UserX/✓)(KeyRound)    │ │
│                      │ └──────────────────────────────────────────────────────┘ │
│                      │ …                                                        │
└──────────────────────┴──────────────────────────────────────────────────────────┘

Dialog «Novo/Editar utilizador» (≤512px)          AlertDialog (≤448px)
┌────────────────────────────────────┐            ┌──────────────────────────────┐
│ Novo utilizador                 ✕  │            │ Eliminar utilizador          │
│ Preencha os dados da conta.        │            │ Tem a certeza que pretende   │
├────────────────────────────────────┤            │ eliminar “Bruno Mendes”?     │
│ Nome *                             │            ├──────────────────────────────┤
│ [Nome completo___________________] │            │ (conteúdo vazio)             │
│ Email *                            │            ├──────── bg-surface-soft ─────┤
│ [email@exemplo.pt________________] │            │          [Voltar] [Eliminar] │
│ Palavra-passe * (só criação)       │            └──────────────────────────────┘
│ [••••••••________________________] │
│ Papel *                            │
│ [Membro ▾________________________] │
│                                    │
│            [Cancelar] [Criar]      │
└────────────────────────────────────┘
```
