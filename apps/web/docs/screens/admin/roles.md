# Papéis e permissões

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Papeis e permissões |
| **Rota** | `/papeis` (ficheiro de rota `src/routes/_app/papeis/index.tsx`, renderiza `RolesPage`) |
| **Tipo** | Página de leitura de papéis + criação de papel personalizado via dialog |
| **Acesso** | Autenticado — rota aninhada em `/_app` com `authGuard`; item da sidebar condicionado à permissão `role:read` |
| **Layout** | [AppLayout](../LAYOUTS.md) — shell flex h-dvh, sidebar desktop w-60 (≥md), header h-16, main flex-1 overflow-y-auto mb-16, MobileSidebar overlay w-64 (<md) |
| **Permissões** | `role:read` — visibilidade do item na sidebar. O botão «Novo perfil» não tem gate de permissão no frontend (a autorização efetiva é validada no servidor) |
| **Objetivo** | Consultar os papéis de sistema e personalizados com as respetivas permissões e criar novos perfis personalizados |
| **Ficheiros** | `src/routes/_app/papeis/index.tsx`; `src/features/admin/pages/roles-page.tsx`; `src/features/admin/components/role-form.tsx`; `src/features/admin/schemas.ts`; `src/features/admin/queries.ts`; `src/features/admin/api.ts`; `src/core/auth/permissions.ts` |
| **Componentes** | `PageHeader`, `Button`, `Card/CardHeader/CardTitle/CardContent`, `Badge`, `Dialog*`, `EmptyState`, `ErrorState`, `PageSkeleton`, `FormField`, `Label`, `Input`, `Checkbox`, `RoleForm`; ícones lucide-react (`Check` via Checkbox) |

> Nota: ao contrário de `/utilizadores`, esta tela **não** tem tabs nem barra de filtros; a navegação inversa é feita pela tab «Papeis e permissões» existente em `/utilizadores`.

## Descrição geral do layout

Coluna única (`flex flex-col gap-4 p-4`) dentro da área principal do AppLayout:

1. **Cabeçalho da página** (`PageHeader`) — título «Papeis e permissões», descrição «Perfil de acesso de cada papel.» e botão primário «Novo perfil» à direita; borda inferior hairline.
2. **Cartão «Papéis de sistema»** — apresentado apenas se `GET /roles/system` devolver resultados; contém badges muted com os nomes traduzidos dos papéis de sistema.
3. **Grelha de cartões de papéis** — `grid gap-4 md:grid-cols-2 xl:grid-cols-3`: um cartão por papel com nome, badge «Personalizado» (se aplicável), descrição opcional e as permissões como badges; ou `EmptyState`.
4. **Dialog «Novo perfil»** — montado na página, controlado por estado local, com o `RoleForm`.

## Hierarquia visual

```
main (flex-1 overflow-y-auto)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader ── título + descrição │ [Novo perfil]        ← border-b hairline
    ├── Card «Papéis de sistema» (condicional)
    │   └── [Administrador] [Executivo] [Secretária(o)] … (badges muted)
    ├── Grelha de papéis (grid 1 → 2 col ≥md → 3 col ≥xl)
    │   └── Cartão × N
    │       ├── Nome do papel + [Personalizado] (se !isSystem)
    │       ├── Descrição (opcional)
    │       └── Badges de permissões (ou "Sem permissões específicas.")
    └── Dialog «Novo perfil» (portal Radix) → RoleForm
        ├── Nome / Chave / Descrição (inputs)
        └── fieldset Permissões (N) ── checkboxes agrupadas por módulo (scroll próprio)
```

## Estrutura dos componentes

Conversões Tailwind→px reais do projeto (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)): `gap-4`=16px, `p-4`=16px, `p-3`=12px, `px-6 py-4`=24px×16px, `rounded-md`=12px, `rounded-lg`=16px, `rounded-xl`=24px, `max-h-72`=288px, `max-w-lg`=512px.

### PageHeader (`shared/components/page-header.tsx`)
Idêntico ao de [users.md](users.md#pageheader-sharedcomponentspage-headertsx):
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Raiz | `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` | padding-bottom 24px; borda inferior #e5e5e5 |
| Título | `text-display-sm font-medium tracking-tight text-ink` | Inter 32px/500, lh 1.15, ls −0.016em |
| Descrição | `mt-1 text-body-md text-muted` | 4px topo; 16px/400 lh 1.55, #6a6a6a |

### Botão «Novo perfil» (`Button` primary md)
`h-11 px-5 gap-2 rounded-md text-button font-semibold bg-ink text-on-primary hover:bg-body-strong` → altura 44px, padding-x 20px, raio 12px, texto 14px/600; fundo #0a0a0a → hover #1a1a1a; sem ícone.

### Cartão «Papéis de sistema» (`Card`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Card | `rounded-lg border border-hairline bg-canvas` | raio 16px, borda #e5e5e5, fundo #fffaf0 |
| CardHeader | `flex flex-col gap-1 px-6 py-4 border-b border-hairline` | padding 24px×16px, gap 4px, borda inferior |
| CardTitle | `text-base` (override de `text-title-sm font-semibold text-ink`) | 16px/600 (token base), cor #0a0a0a |
| CardContent | `p-6` | padding 24px |
| Lista de badges | `flex flex-wrap gap-1.5` | quebra de linha, gap 6px |
| Badge por papel | tone `muted` (`bg-surface-card text-muted rounded-pill px-2.5 py-0.5 text-caption`) | fundo #f5f0e0, texto #6a6a6a, raio total, 13px/500; label = `ROLE_LABELS[key] ?? key` |

### Grelha/cartão de papel
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Grelha | `grid gap-4 md:grid-cols-2 xl:grid-cols-3` | 1 coluna (<768px); 2 colunas (≥768px); 3 colunas (≥1024px); gap 16px |
| Card | igual ao anterior | raio 16px |
| CardTitle da linha | `flex items-center justify-between text-base` | nome à esquerda, badge à direita |
| Badge «Personalizado» | tone `info` (`bg-info/15 text-info`) — só quando `!role.isSystem` | fundo #3b82f6/15%, texto #3b82f6 |
| Descrição | `text-sm text-muted-foreground` | 14px, #6a6a6a; omitida se `role.description` for null/vazio |
| Badges de permissões | `flex flex-wrap gap-1.5` tone `muted` | label = `PERMISSION_LABELS[key] ?? key` |
| Sem permissões | `text-sm text-muted-foreground` «Sem permissões específicas.» | parágrafo simples |

Fonte das permissões exibidas por cartão:
```ts
const permissionKeys =
  role.permissions?.map((permission) => permission.key) ??
  (role.isSystem ? DEFAULT_ROLE_PERMISSIONS[role.key] ?? [] : [])
```
Ou seja: chaves devolvidas pelo servidor (`role.permissions[]`); para papéis de sistema sem lista, usa o mapa estático `DEFAULT_ROLE_PERMISSIONS` (`core/auth/permissions.ts`).

> Comportamento observável dos labels: as chaves reais usam dois pontos (ex.: `calendar:read`), enquanto `PERMISSION_LABELS` (`shared/constants/enums.ts`) está indexado por chaves com ponto (ex.: `'calendar.read'`). Na prática a pesquisa falha e a UI apresenta a chave crua (fallback `?? key`). Não foi identificada normalização na implementação atual.

## Medidas/espaçamentos

| Medida | Valor |
| --- | --- |
| Padding geral do conteúdo | 16px (`p-4`) |
| Espaçamento vertical entre blocos | 16px (`gap-4`) |
| Padding interno dos cards (header/content) | 24px horizontal × 16px header / 24px content (`px-6 py-4` / `p-6`) |
| Gap entre badges | 6px (`gap-1.5`) |
| Largura máxima dialog «Novo perfil» | 512px (`max-w-lg`) |
| Altura máxima do fieldset de permissões | 288px (`max-h-72`) com scroll vertical |
| Padding interno do fieldset | 12px (`p-3`) |
| Altura inputs/botões | 44px (`h-11`) |

## Tipografia

| Elemento | Token Tailwind | Real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium` | 32px/500, lh 1.15, ls −0.016em |
| Descrição da página | `text-body-md` | 16px/400, lh 1.55 |
| Título no header do shell / tab browser | AppLayout `text-title-md`; `usePageTitle('Papeis e permissões')` → document.title «Papeis e permissões · TimeFlow» | 18px/600 |
| CardTitle | `text-base` (override) | 16px/600 |
| Descrição do papel / «Sem permissões…» | `text-sm` | 14px/400 |
| Badge | `text-caption` | 13px/500, lh 1.4 |
| Label de formulário | `text-caption font-medium` (Label) | 13px/500 |
| Legend do fieldset | `text-sm font-medium` (+ `px-1`) | 14px/500, padding-x 4px |
| Cabeçalho de módulo | `text-xs font-semibold uppercase tracking-wide text-muted-foreground` | 12px/600, maiúsculas, letter-spacing largo (#6a6a6a) |
| Texto das opções (checkbox/input) | `text-sm` | 14px |
| Erro de formulário | `text-caption text-error` | 13px/500 #ef4444 |
| Botões | `text-button font-semibold` | 14px/600, lh 1.0 |
| Título/descrição do dialog | `text-title-md font-semibold` / `text-body-sm` | 18px/600 / 14px/400 lh 1.55 |

Família: Inter (token `font-sans`).

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/cards/dialog | `bg-canvas` / `bg-background` | #fffaf0 |
| Borda cards/inputs/fieldset/dialog | `border-hairline` / `border-border` | #e5e5e5 |
| Texto principal | `text-ink` | #0a0a0a |
| Texto secundário | `text-muted` / `text-muted-foreground` | #6a6a6a |
| Placeholder | `placeholder:text-muted-soft` | #9a9a9a |
| Botão primário | `bg-ink` / hover `bg-body-strong` | #0a0a0a / #1a1a1a (texto `on-primary` #ffffff) |
| Overlay dialog | `bg-black/40` | preto 40% |
| Badge papel de sistema / permissões | tone `muted` | #f5f0e0 / #6a6a6a |
| Badge «Personalizado» | tone `info` | fundo #3b82f6/15%, texto #3b82f6 |
| Checkbox marcado | `data-[state=checked]:bg-ink data-[state=checked]:text-on-primary` | fundo #0a0a0a, check #ffffff |
| Checkbox vazio | `border-hairline bg-canvas rounded-sm` | borda #e5e5e5, raio 6px |
| Erro de formulário / asterisco | `text-error` | #ef4444 |
| Skeleton | `bg-surface-card` | #f5f0e0 |
| EmptyState | `bg-surface-soft`, ícone `text-muted-soft` | #faf5e8 / #9a9a9a |
| ErrorState | `bg-error/5`, ícone `text-error` | #ef4444 a 5% |

## Listagem de papéis

Não existe tabela paginada nem filtros: a listagem é a grelha de cartões descrita acima.

Conteúdo de cada cartão:

| Campo | Origem | Renderização |
| --- | --- | --- |
| Nome | `ROLE_LABELS[role.key] ?? role.name` | título do card (16px/600) |
| Badge «Personalizado» | `!role.isSystem` | Badge tone `info`; papéis de sistema não têm badge |
| Descrição | `role.description` | parágrafo 14px muted (opcional) |
| Permissões | `role.permissions[].key` ou fallback `DEFAULT_ROLE_PERMISSIONS[key]` | uma badge muted por permissão (`PERMISSION_LABELS[key] ?? key`); se nenhuma → texto «Sem permissões específicas.» |

Dados de `RoleRecord` disponíveis e não exibidos nesta tela: `organizationId`, `id`, `createdAt`, `updatedAt`, `_count.users`. Ações sobre papéis existentes (editar/eliminar): **não identificadas na implementação atual** — só existe criação.

### Papéis de sistema (card dedicado)

- Fonte: `useSystemRoles()` → `GET /roles/system` (array de `RoleKey`), cache `staleTime: Infinity` (não refetch automático).
- Exibição: badges tone `muted` com tradução de `ROLE_LABELS`: «Super Administrador», «Administrador», «Executivo», «Secretária(o)», «Rececionista», «Membro».
- Permissões por defeito dos papéis de sistema (mapa estático `DEFAULT_ROLE_PERMISSIONS` usado quando o servidor não envia `permissions`): SUPER_ADMIN e ADMIN têm todas; EXECUTIVE/MEMBER apenas leitura; SECRETARY e RECEPTIONIST conjuntos intermédios (ver `core/auth/permissions.ts`).

## Formulários

### RoleForm (criar perfil) — `features/admin/components/role-form.tsx`

React Hook Form + `zodResolver(roleFormSchema)`. Layout: `form flex flex-col gap-4`; campos de identificação em `grid gap-4 sm:grid-cols-2`.

#### Schema Zod exato (`features/admin/schemas.ts`)

```ts
name: z.string().trim().min(2, 'Nome obrigatório').max(80)
key: z.string().trim()
     .min(2, 'Chave obrigatória')
     .max(40)
     .regex(/^[A-Z0-9_]+$/, 'Use maiúsculas, dígitos e _ (ex.: GESTOR_PROJETOS)')
description: z.string().max(300).optional()
permissionKeys: z.array(z.string().min(1))
```

#### Campos

| Campo | Controlo | Placeholder | Obrigatório | Notas |
| --- | --- | --- | --- | --- |
| Nome | `Input` texto | «Ex.: Gestor de projetos» | Sim (`*`) | `autoFocus`; ocupa 1 coluna ≥sm |
| Chave | `Input` texto | «GESTOR_PROJETOS» | Sim (`*`) | regex `^[A-Z0-9_]+$`; 1 coluna ≥sm |
| Descrição | `Input` texto | «Opcional» | Não | `sm:col-span-2` (linha completa) |
| Permissões | grupo de `Checkbox` (Radix) controlado via `Controller` + `setValue` | — | Não (array pode ser vazio) | ver abaixo |

Input: h-11 (44px), w-full, raio 12px, borda #e5e5e5, fundo #fffaf0, padding-x 16px, texto 16px; focus ring 2px #0a0a0a offset 2px.

#### Catálogo de permissões (fieldset)

- Container: `<fieldset className="flex max-h-72 flex-col gap-3 overflow-y-auto rounded-lg border border-border p-3">` — máx. 288px de altura, scroll próprio, raio 16px, borda #e5e5e5, padding 12px, gap 12px.
- Legend: `Permissões ({selected.length})` — contador em tempo real das checkboxes marcadas.
- Fonte do catálogo:
  1. `usePermissions()` → `GET /permissions` (registos `{ id, key, module, description }`); são usados apenas `key` e `module`;
  2. fallback local se a API não devolver dados: `ALL_PERMISSIONS` (35 chaves de `@timeflow/types`) com `module = key.split(':')[0] ?? 'outros'` (prefixo antes de `:`).
- Agrupamento: um bloco por módulo (`div flex flex-col gap-2`) com cabeçalho `p.text-xs.font-semibold.uppercase.tracking-wide.text-muted-foreground` e as checkboxes por baixo (gap 8px). Os módulos efetivos dependem da resposta de `GET /permissions` (valores não determináveis no código); no fallback local derivam do prefixo da chave: `calendar`, `event`, `meeting`, `user`, `people`, `location`, `availability`, `meeting-request`, `audit`, `role`.
- Item individual: `<label class="flex items-center gap-2 text-sm">` com `Checkbox` (`size-4` 16px, raio 6px; marcado: fundo #0a0a0a + `Check` branco 14px) e `aria-label={permissionLabel(key)}` onde `permissionLabel` = `PERMISSION_LABELS[key] ?? key`.
- Interação: `toggle(key)` adiciona/remove a chave do array `permissionKeys` (`setValue(..., { shouldDirty: true })`); sem opção «marcar tudo».

Lista completa de chaves do fallback local (`PERMISSIONS` de @timeflow/types): `calendar:read`, `calendar:create`, `calendar:update`, `calendar:delete`, `event:read`, `event:create`, `event:update`, `event:cancel`, `event:reschedule`, `event:postpone`, `event:complete`, `meeting:create`, `meeting:update`, `meeting:cancel`, `meeting:reschedule`, `user:read`, `user:create`, `user:update`, `user:delete`, `people:read`, `people:create`, `people:update`, `people:delete`, `location:read`, `location:create`, `location:update`, `location:delete`, `availability:read`, `meeting-request:create`, `meeting-request:approve`, `meeting-request:read`, `audit:read`, `role:read`, `role:create`, `role:update`.

#### Rodapé do formulário (dentro do dialog)

`div flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`:

| Botão | Variante | Comportamento |
| --- | --- | --- |
| «Cancelar» | `outline` | fecha o dialog (`setDialogOpen(false)`) |
| «Criar perfil» | `primary` | `loading={createRoleMutation.isPending}` (spinner 16px + disabled + `aria-busy`); submete o form |

Erros de validação: por campo via `FormField` (`p role="alert" text-caption text-error`), com as mensagens exatas do schema acima.

## Dialogs

### Dialog «Novo perfil»
Estrutura base idêntica ao dialog de utilizadores (overlay preto 40%, painel centrado `w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] rounded-xl border-hairline bg-canvas`, header fixo `px-6 py-4 border-b` com X 32×32px e `sr-only` «Fechar», corpo com scroll `p-6`). Ver [Dialogs](../DESIGN-SYSTEM.md#dialogs).

| Propriedade | Valor |
| --- | --- |
| Abertura | botão «Novo perfil»; estado `dialogOpen` |
| Título | «Novo perfil» (`text-title-md` 18px/600) |
| Descrição | «Crie um perfil personalizado com as permissões necessárias.» (`text-body-sm` muted) |
| Conteúdo | `RoleForm` (secção anterior) |
| Footer | rodapé do próprio form («Cancelar» + «Criar perfil») |
| Fecho | X, ESC, overlay ou Cancelar; sucesso fecha após `mutateAsync` resolver |
| Reset do form | o `DialogContent` desmonta os filhos ao fechar (Radix), pelo que o `RoleForm` é remontado a cada abertura com `defaultValues` vazios |

### AlertDialog de confirmação
**Não existe** nesta tela: a criação de perfil não pede confirmação. Padrões de confirmação usados no projeto: ver [AlertDialog](../DESIGN-SYSTEM.md#dialogs) e exemplo em [users.md](users.md#alertdialog-revogar-sessões).

## Componentes interativos

### Botão «Novo perfil»
- Estados: hover `bg-body-strong`; focus-visible `outline-2 outline-offset-2 outline-ink`; durante a submissão o botão de submit entra em loading (spinner circular 16px `animate-spin`, disabled implícito, `aria-busy`); disabled genérico `pointer-events-none opacity-50`.
- Não tem estado disabled permanente nem gate de permissão no frontend.

### Checkboxes de permissões
- Estados: vazio (borda #e5e5e5), marcado (fundo #0a0a0a, check branco), focus-visible `outline-2 outline-ring`, disabled (`opacity-50 cursor-not-allowed` — nunca usado neste form).
- Cada clique atualiza o contador da legend «Permissões (N)».
- Seleção mantida em memória até submeter ou fechar (sem persistência parcial).

### Select nativo/filtros
**Não existem** nesta tela (sem filtro de estado nem pesquisa). Filtro de estado nativo existe apenas em `/utilizadores` — ver [users.md](users.md#filtro-de-estado-select-nativo).

## Fluxos de dados

### Leitura
| Query | Endpoint | Cache | Consumo |
| --- | --- | --- | --- |
| `useRoles()` | `GET /roles` → `RoleRecord[]` | queryKey `['roles']`, staleTime 5 min | grelha de cartões |
| `useSystemRoles()` | `GET /roles/system` → `RoleKey[]` | queryKey `['roles','system']`, staleTime Infinity | card «Papéis de sistema» |
| `usePermissions()` | `GET /permissions` → `{ id, key, module, description }[]` | queryKey `['permissions']`, staleTime 5 min | catálogo do RoleForm (apenas dentro do dialog aberto) |

`useAuditLogs` existe no mesmo módulo (`queries.ts`) mas **não é consumida por esta tela**.

### Criação — `useCreateRole`
1. Submissão válida → `POST /roles` com payload `{ name, key, description?, permissionKeys }` (payload integral do form; `description` enviada tal como escrita).
2. Sucesso: toast «Perfil criado.» + invalidação de todas as queries com prefixo `['roles']` (grelha e papéis de sistema recarregam).
3. Erro: se `ApiError`, mostra `error.message` (mensagem do servidor); senão «Não foi possível criar o perfil.»
4. O dialog fecha apenas em caso de sucesso (`await mutateAsync` antes de `setDialogOpen(false)`); em erro permanece aberto com o toast.

### Fluxos não suportados
Editar ou eliminar papéis existentes e atribuir papéis a utilizadores a partir desta tela: **não identificadas na implementação atual** (a atribuição de papéis acontece em `/utilizadores` via `PUT /roles/users/:userId/roles` — ver [users.md](users.md#edi%C3%A7%C3%A3o---useupdateuser)).

## Estados da tela

| Estado | Trigger | Renderização |
| --- | --- | --- |
| Loading inicial | `isPending` de `useRoles` | `<PageSkeleton />` — container `flex flex-col gap-4 p-6`, `aria-busy="true"`, `aria-label="A carregar conteúdo"`: skeleton título `h-10 w-64 rounded-xl` (40×256px, raio 24px), dois skeletons `h-10 w-32 rounded-md`, 4 linhas `h-20 w-full rounded-lg`; `animate-pulse bg-surface-card` |
| Erro de carregamento | `isError` de `useRoles` | `<ErrorState onRetry={refetch} />` — `role="alert"`, caixa `rounded-xl bg-error/5 p-10`, TriangleAlert 40px #ef4444, mensagem «Não foi possível carregar os dados.» e botão `outline sm` «Tentar novamente» |
| Vazio | `roles.length === 0` | `<EmptyState>` — caixa `rounded-xl bg-surface-soft p-10`, Inbox 40px, título «Sem papeis» (16px/600), descrição «Não existem papeis definidos.» |
| Card de sistema oculto | `systemRoles` vazio/undefined | o card «Papéis de sistema» simplesmente não renderiza |
| Mutação pendente | `createRoleMutation.isPending` | botão «Criar perfil» em loading; dialog bloqueado contra duplo submit |

### Toasts (estilo global `app/toaster.tsx` — raio 16px, borda #e5e5e5, fundo #fffaf0)

| Momento | Tipo | Texto exato |
| --- | --- | --- |
| Perfil criado | success | «Perfil criado.» |
| Falha de rede/servidor | error | `ApiError.message` ou «Não foi possível criar o perfil.» |

## Responsividade

Apenas classes efetivamente presentes no código:

| Breakpoint | Comportamento |
| --- | --- |
| <640px | Grelha de papéis 1 coluna; rodapé do form em coluna invertida (`flex-col-reverse`); PageHeader quebra linha se necessário (`flex-wrap`); MobileSidebar overlay w-64 conforme [LAYOUTS](../LAYOUTS.md) |
| ≥640px (`sm:`) | Campos Nome e Chave lado a lado no RoleForm (`sm:grid-cols-2`); rodapés passam a linha alinhada à direita (`sm:flex-row sm:justify-end`) |
| ≥768px (`md:`) | Grelha 2 colunas (`md:grid-cols-2`); sidebar desktop w-60 |
| ≥1024px (`xl:`) | Grelha 3 colunas (`xl:grid-cols-3`) |

## Acessibilidade

| Ponto | Implementação real |
| --- | --- |
| Grupo de permissões | `<fieldset>` + `<legend>` «Permissões (N)» — agrupamento semântico nativo |
| Checkboxes | Radix Checkbox com `aria-label={permissionLabel(key)}`; estado transmitido via `data-[state=checked]` |
| Campos de formulário | `FormField` associa `htmlFor`/`id`, `aria-describedby` para erro, `role="alert"` nas mensagens; asterisco `aria-hidden` |
| Dialog (Radix) | foco modal, ESC/overlay fecham, título/descrição associados, botão X com `sr-only` «Fechar» |
| Loading | `Button loading` define `aria-busy`; `PageSkeleton` define `aria-busy` + `aria-label` |
| Erro global | `ErrorState` com `role="alert"` |
| Ícones decorativos | `aria-hidden` (Check do checkbox, chevrons, X) |
| Validação | `noValidate` — mensagens PT vindas do schema Zod |

## Dependências

| Dependência | Origem | Uso |
| --- | --- | --- |
| `useRoles()` | `../queries` | listagem de papéis (`GET /roles`) |
| `useSystemRoles()` | `../queries` | card de papéis de sistema (`GET /roles/system`) |
| `usePermissions()` | `../queries` | catálogo de permissões do RoleForm (`GET /permissions`) |
| `useCreateRole()` | `../queries` | mutação de criação (`POST /roles`) |
| `useAuditLogs()` | `../queries` | definida no módulo; **não consumida por esta tela** |
| `DEFAULT_ROLE_PERMISSIONS` | `core/auth/permissions` | fallback de permissões para papéis de sistema |
| `ROLE_LABELS`, `PERMISSION_LABELS` | `shared/constants/enums` | traduções PT (com fallback `?? key`) |
| `ROLE_KEYS`, `USER_STATUSES`, `PERMISSIONS` | @timeflow/types | enums partilhados (schemas/catálogo) |
| `usePageTitle` | `app/page-title` | define document.title |

## Estrutura visual final

```
┌─ Sidebar w-60 (≥md) ─┬──────────────────────────────────────────────────────────┐
│ TimeFlow             │ Header h-16 · «Papeis e permissões»                      │
│ …                    ├──────────────────────────────────────────────────────────┤
│ Utilizadores         │ main (scroll, p-4, gap-4)                                │
│ Papéis… ◄            │                                                          │
│                      │ PAPEIS E PERMISSÕES (32px/500)              [Novo perfil]│
│ user@org.pt          │ Perfil de acesso de cada papel.                          │
│                      │ ───────────────────────────── hairline ───────────────── │
│                      │ ┌ Papéis de sistema ────────────────────────────────────┐│
│                      │ │ [Super Administrador][Administrador][Executivo]       ││
│                      │ │ [Secretária(o)][Rececionista][Membro]                 ││
│                      │ └───────────────────────────────────────────────────────┘│
│                      │ ┌ Gestor de Projetos          [Personalizado] ──────────┐│
│                      │ │ Perfis de gestão de projetos                          ││
│                      │ │ [event:read][event:create][meeting:create][…]         ││
│                      │ └───────────────────────────────────────────────────────┘│
│                      │ ┌ Administrador ────────────────────────────────────────┐│
│                      │ │ (descrição…)                                          ││
│                      │ │ [todas as permissões como badges]                     ││
│                      │ └───────────────────────────────────────────────────────┘│
└──────────────────────┴──────────────────────────────────────────────────────────┘

Dialog «Novo perfil» (≤512px, corpo com scroll)
┌────────────────────────────────────────────┐
│ Novo perfil                             ✕  │
│ Crie um perfil personalizado com as        │
│ permissões necessárias.                    │
├────────────────────────────────────────────┤
│ Nome *                Chave *              │
│ [Ex.: Gestor de      [GESTOR_PROJETOS____] │
│  projetos_________]                        │
│ Descrição                                  │
│ [Opcional________________________________] │
│ ┌ Permissões (2) ────────────────────────┐ │
│ │ EVENT (12px caps)                      │ │
│ │ ☑ Ler eventos   ☐ Criar e editar…      │ │
│ │ MEETING                                │ │
│ │ ☐ meeting:create  ☑ meeting:update     │ │
│ │ … (scroll máx. 288px)                  │ │
│ └────────────────────────────────────────┘ │
│                                            │
│                 [Cancelar] [Criar perfil]  │
└────────────────────────────────────────────┘
```
