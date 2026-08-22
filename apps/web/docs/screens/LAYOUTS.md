# Layouts — TimeFlow Web

Existem exatamente **dois layouts** no sistema. Nenhum é um componente "AuthLayout" formal: as páginas públicas renderizam cada uma o seu próprio container centrado com classes idênticas.

---

## 1. AppLayout (área privada)

Implementação: `src/routes/_app/layout.tsx` → `Shell` (`src/app/shell.tsx`) + `Sidebar`/`MobileSidebar` (`src/app/sidebar.tsx`).
Guard: `beforeLoad` chama `authGuard({ href })` — utilizador não autenticado é redirecionado para `/login?redirect=<href>`.

### Estrutura

```
┌──────────────────────────────────────────────────────────────┐
│ div.flex.h-dvh.overflow-hidden.bg-canvas                     │
│ ┌──────────┐ ┌─────────────────────────────────────────────┐ │
│ │ Sidebar  │ │ div.flex.min-w-0.flex-1.flex-col             │ │
│ │ (desktop)│ │ ┌─────────────────────────────────────────┐ │ │
│ │          │ │ │ header.top-banner  (h-16)               │ │ │
│ │ w-60     │ │ ├─────────────────────────────────────────┤ │ │
│ │ hidden   │ │ │ main.flex-1.overflow-y-auto.mb-16       │ │ │
│ │ md:flex  │ │ │   ← Outlet (conteúdo da rota)           │ │ │
│ │          │ │ └─────────────────────────────────────────┘ │ │
│ └──────────┘ └─────────────────────────────────────────────┘ │
│ MobileSidebar (overlay, <md apenas)                          │
└──────────────────────────────────────────────────────────────┘
```

### Sidebar desktop

- `<aside class="hidden w-60 shrink-0 flex-col bg-canvas border-r border-hairline md:flex">`
- Largura fixa **240px**, altura total do `h-dvh`, coluna própria; **não colapsa** para ícones (sem estado collapsed na implementação).
- **Header da marca**: `flex h-16 items-center gap-2.5 px-6 border-b border-hairline` — ícone `CalendarClock` 20px + wordmark "Time**Flow**" em `text-title-md` (18px/600), sufixo em `brand-teal`.
- **Navegação** (`SidebarContent`): `<nav aria-label="Navegação principal">` com `flex-1 flex-col overflow-y-auto p-4` — **scroll independente** quando os itens excedem a altura; lista `gap-1` (4px).
- Item: `Link` com `flex items-center gap-3 rounded-lg px-3 py-2.5 text-nav-link font-medium transition-colors` (padding-x 12px, y 10px, raio 12px, texto 14px/500, ícone 16px). Estados: ativo → `bg-surface-card text-ink` + `aria-current="page"`; inativo → `text-muted hover:bg-surface-soft hover:text-ink`. Ativo por prefixo de path (`/pessoas` ativa `/pessoas/$id`); Dashboard usa match exato.
- Itens são filtrados por permissão (`useNavItems()` + `hasPermission(roles, permission)`): Dashboard (sem gate), Agenda `calendar:read`, Pedidos `meeting-request:read`, Pessoas `people:read`, Locais `location:read`, Agendas `calendar:update`, Disponibilidade `availability:read`, Auditoria `audit:read`, Utilizadores `user:read`, Papéis `role:read`.
- **Footer**: `border-t border-hairline bg-surface-soft px-4 py-3 text-caption text-muted` — "TIMEFLOW — agendas e linha temporal".

### Header / Topbar (`.top-banner`)

- Classes do componente CSS: `flex h-16 shrink-0 items-center gap-3 px-6` + fundo `canvas` + `border-bottom: 1px solid hairline`. Altura fixa **64px**.
- Esquerda: botão hamburger (`ghost icon`, **apenas `md:hidden`**, `aria-label="Abrir menu de navegação"`) + `<h1>` com título da página via `useCurrentPageTitle()`, `truncate text-title-md font-semibold text-ink` (18px/600).
- Direita (`ml-auto flex items-center gap-3`): slot `actions` opcional + DropdownMenu do utilizador:
  - Trigger: `Button ghost icon` com `Avatar` (iniciais do nome) — `aria-label="Menu do utilizador"`.
  - Content alinhado a `end`, `rounded-lg border-hairline bg-canvas`: label com nome (`body-sm` 600) e e-mail (`caption muted`); itens: alternar tema claro/escuro (Sun/Moon 16px), "Terminar sessão" e "Terminar em todos os dispositivos" (LogOut 16px, variante destructive).

### Main content

- `main class="min-h-0 flex-1 overflow-y-auto bg-canvas mb-16"` — ocupa todo o espaço restante, **scroll independente do sidebar e header** (header e sidebar são `shrink-0`; main é a única zona scrollável).
- Sem padding próprio: cada tela define o seu container/padding interno (padrão comum: wrapper `flex flex-col p-6` ou equivalente — ver telas).
- Margem inferior 64px (`mb-16`) reservada.

### Sidebar mobile (MobileSidebar)

- Overlay `fixed inset-0 z-50 md:hidden`; backdrop `bg-black/40` com fade (opacity transition); painel `absolute left-0 top-0 h-full w-64` (**256px**) `bg-canvas border-r border-hairline` com slide (`translate-x-0 ↔ -translate-x-full`).
- Mesmo header da marca + mesmo `SidebarContent`; navegar fecha o overlay (`onNavigate={onClose}`).
- `aria-hidden` quando fechado; fechado por defeito.

### Responsividade

| Range | Comportamento |
|---|---|
| ≥768px (`md:`) | Sidebar fixa visível; hamburger escondido |
| <768px | Sidebar substituída pelo overlay MobileSidebar; hamburger visível |

---

## 2. Página pública autónoma (auth)

Implementação: cada página em `src/features/auth/pages/*` renderiza diretamente (sem Shell/sidebar):

```
div.flex.min-h-dvh.flex-col.bg-canvas
└── div.flex.flex-1.items-center.justify-center.p-6
    └── div.w-full.max-w-md.rounded-xl.border.border-hairline.bg-canvas.p-8
        ├── header (título title-lg + descrição body-md)
        ├── [Alert condicional]
        ├── form.flex.flex-col.gap-5
        └── footer/link
```

- Fundo global `canvas`; conteúdo centralizado horizontal e verticalmente com padding externo 24px (`p-6`).
- Card: largura máx. **448px** (`max-w-md`), padding interno **32px** (`p-8`), raio **24px**, borda hairline, fundo `canvas` (sem sombra).
- Campos empilhados com gap **20px** (`gap-5`); cabeçalho do card com margem inferior 32px (`mb-8`).
- Responsividade: em mobile o card encolhe para `w-full` (largura = viewport − 48px); sem outras regras responsivas específicas.

Páginas que usam este padrão: Login, Registar, Recuperar password, Redefinir password. A página Verificar email usa a mesma moldura exterior mas conteúdo centrado em coluna (ícone + título + texto + botão).

---

## 3. Root layout

`src/routes/__root.tsx` — envolve tudo em `AppProviders` (`src/app/providers.tsx`: QueryClientProvider, Toaster sonner, etc.). Define ainda:

- `notFoundComponent`: `ErrorState message="Página não encontrada."` dentro de `div.flex.h-dvh.items-center.justify-center.p-4`.
- `errorComponent`: idêntico, com mensagem do erro ou "Ocorreu um erro inesperado.".

> Referência cruzada: dimensões/tokens dos componentes citados → [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md).
