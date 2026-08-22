# Login

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| Nome | Inicie sessão (título `h1` da página) |
| Rota | `/login` (`src/routes/login.tsx`) |
| Tipo | Página pública de autenticação (SPA) |
| Acesso | Público. `beforeLoad`: se `useSession.getState().status === 'authenticated'` → `redirect({ to: '/' })` (utilizador autenticado nunca vê a página). Sincronização entre separadores (`registerCrossTabSessionSync`, `src/core/auth/session.ts:197`) redireciona para `/login?reason=session-expired` quando a sessão é limpa noutra aba |
| Layout | Página autónoma centrada (sem Shell/sidebar) — ver [LAYOUTS](../LAYOUTS.md) |
| Permissões necessárias | Nenhuma |
| Objetivo | Autenticar o utilizador com e-mail e palavra-passe, estabelecer a sessão (tokens + utilizador) e reencaminhar para a aplicação ou para o destino original (`?redirect=`) |
| Ficheiros principais | `src/routes/login.tsx`, `src/features/auth/pages/login-page.tsx`, `src/features/auth/schemas.ts` (`loginSchema`), `src/features/auth/mutations.ts` (`useLogin`), `src/features/auth/api.ts` (`POST /auth/login`) |
| Componentes | `FormField`, `Input`, `Button`, `Alert`, `Link` (@tanstack/react-router); sem ícones |

Query params aceites (`validateSearch`): `redirect?: string`, `reason?: string`. Ambos só são considerados se forem `string`.

## Descrição geral do layout

Página autónoma em ecrã cheio: `div.flex.min-h-dvh.flex-col.bg-canvas` — coluna flexível com altura mínima
igual ao viewport dinâmico (`min-h-dvh`) e fundo `#fffaf0`. Dentro dela, um contêiner
`div.flex.flex-1.items-center.justify-center.p-6` ocupa todo o espaço restante e centra vertical e
horizontalmente (padding de **24px** em todos os lados).

O conteúdo é um cartão com as classes exatas `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8`:

- largura fluida (`w-full`) limitada a **448px** (`max-w-md` = 28rem);
- raio `rounded-xl` = **24px**;
- borda 1px `#e5e5e5` (`border-hairline`);
- fundo `bg-canvas` = **#fffaf0** (igual à página; a delimitação visual é feita apenas pela borda);
- padding interno `p-8` = **32px**.

Dentro do cartão: cabeçalho (`mb-8`) com título + descrição, opcionalmente um alerta de sessão expirada
(`mb-6`) e o formulário `flex flex-col gap-5` (**20px** entre blocos).

## Hierarquia visual

```text
div.flex.min-h-dvh.flex-col.bg-canvas                  (página inteira, fundo #fffaf0)
└── div.flex.flex-1.items-center.justify-center.p-6    (centrado total, padding 24px)
    └── div.w-full.max-w-md.rounded-xl.border.border-hairline.bg-canvas.p-8   (cartão ≤448px, padding 32px)
        ├── div.mb-8                                   (cabeçalho, margem inferior 32px)
        │   ├── h1.text-title-lg.font-semibold.text-ink     "Inicie sessão"
        │   └── p.mt-1.text-body-md.text-muted             "Entre na sua conta TimeFlow"
        ├── [reason === 'session-expired'] Alert warning .mb-6
        │   └── "A sua sessão expirou. Inicie sessão novamente."
        └── form.flex.flex-col.gap-5 [noValidate]
            ├── FormField "E-mail" *
            │   └── Input type="email" placeholder="nome@exemplo.pt" autoFocus
            ├── FormField "Palavra-passe" *
            │   └── Input type="password" placeholder="••••••••"
            ├── div.flex.justify-end
            │   └── Link.link-clay.text-body-sm → /recuperar-password   "Esqueceu a palavra-passe?"
            └── Button primary lg w-full loading={login.isPending}      "Iniciar sessão"
```

## Estrutura dos componentes

### Cartão de autenticação (estrutura partilhada pelas 5 telas de auth)

`div.w-full max-w-md rounded-xl border border-hairline bg-canvas p-8` — ver medidas na secção anterior.

### FormField (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#form-field))

Uso concreto nesta página: `flex flex-col gap-2` (**8px**) com `Label` (`text-caption text-ink font-medium`,
13px/1.4/500), asterisco obrigatório em `text-error ml-0.5` (`aria-hidden`) e mensagem de erro
`text-caption text-error` com `role="alert"` (13px/1.4/500, `#ef4444`). O input filho recebe `id={name}`
e `aria-describedby="{name}-error"` quando existe erro.

### Input (ver [Input](../DESIGN-SYSTEM.md#inputs))

Instâncias: `h-11` (**44px**), `w-full`, `rounded-md` (**12px**), borda `border-hairline` (#e5e5e5),
fundo `bg-canvas`, `px-4 py-3` (**16px/12px**), `text-body-md` (16px/1.55) cor `ink`;
placeholder `text-muted-soft` (#9a9a9a); foco com anel `ring-2 ring-ink ring-offset-2`.

### Button (ver [Button](../DESIGN-SYSTEM.md#buttons))

«Iniciar sessão» — variante `primary` (`bg-ink text-on-primary hover:bg-body-strong`),
tamanho `lg`: `h-11 px-6` (**44px** de altura, padding horizontal **24px**), `rounded-md` (**12px**),
`text-button` (**14px/600**), `w-full`, `loading={login.isPending}`.

### Alert (ver [Alert](../DESIGN-SYSTEM.md#alerts))

Variante `warning` (ícone `TriangleAlert`; `bg-warning/10 text-warning border-warning/20`),
base `flex gap-3 rounded-lg border p-4 text-body-sm` (raio **16px**, padding **16px**, gutter **12px**,
texto 14px/1.55), aqui com classe adicional `mb-6` (**24px**).

## Medidas e espaçamentos

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Padding do contêiner centralizado | `p-6` | 24px em todos os lados |
| Largura máxima do cartão | `max-w-md` | 448px |
| Raio do cartão | `rounded-xl` | 24px |
| Padding do cartão | `p-8` | 32px |
| Margem do cabeçalho | `mb-8` | 32px |
| Título → descrição | `mt-1` | 4px |
| Alerta → formulário | `mb-6` (no Alert) | 24px |
| Espaço entre campos/blocos do formulário | `gap-5` | 20px |
| Label ↔ input (dentro do FormField) | `gap-2` | 8px |
| Altura dos inputs e do botão | `h-11` | 44px |
| Padding horizontal do botão (`lg`) | `px-6` | 24px |

## Tipografia

| Elemento | Token/classes | Valor real |
| --- | --- | --- |
| Título `h1` «Inicie sessão» | `text-title-lg font-semibold text-ink` | Inter, **24px/1.3**, peso **600**, tracking **−0.013em**, cor **#0a0a0a** |
| Descrição «Entre na sua conta TimeFlow» | `mt-1 text-body-md text-muted` | **16px/1.55**, peso 400, cor **#6a6a6a** |
| Labels («E-mail», «Palavra-passe») | `text-caption … font-medium` (via `Label`) | **13px/1.4**, peso **500**, cor **#0a0a0a** |
| Link «Esqueceu a palavra-passe?» | `link-clay text-body-sm` | **14px/1.55**, sublinhado (offset 2px), cor `#0a0a0a`; hover `#6a6a6a` |
| Erros de campo | `text-caption text-error` | **13px/1.4**, peso **500**, cor **#ef4444** |
| Texto do botão | `text-button` | **14px/1.0**, peso **600** |

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo da página e do cartão | `bg-canvas` | #fffaf0 |
| Borda do cartão e dos inputs | `border-hairline` | #e5e5e5 |
| Título / texto principal | `text-ink` | #0a0a0a |
| Descrição | `text-muted` | #6a6a6a |
| Placeholder | `placeholder:text-muted-soft` | #9a9a9a |
| Botão primário (fundo / texto) | `bg-ink` / `text-on-primary` | #0a0a0a / #ffffff |
| Botão primário (hover) | `hover:bg-body-strong` | #1a1a1a |
| Erros e asterisco | `text-error` | #ef4444 |
| Alerta warning (fundo/texto/borda) | `bg-warning/10` · `text-warning` · `border-warning/20` | #f59e0b com opacidade 10% / 100% / 20% |

## Formulário

Formulário controlado por `react-hook-form` + `zodResolver(loginSchema)`; valores iniciais `{ email: '', password: '' }`.
Submissão via `handleSubmit(onSubmit)`; validação client-side apenas (form tem `noValidate`).

| Campo | Label | Tipo | Placeholder (exato) | Obrigatório | autoComplete | Validação zod (`loginSchema`) | Mensagem exata |
| --- | --- | --- | --- | --- | --- | --- | --- |
| email | E-mail | `email` (input com `autoFocus`) | `nome@exemplo.pt` | Sim (asterisco) | `email` | `z.string().email('E-mail inválido')` | «E-mail inválido» (inclui campo vazio) |
| password | Palavra-passe | `password` | `••••••••` | Sim (asterisco) | `current-password` | `z.string().min(1, 'Palavra-passe obrigatória')` | «Palavra-passe obrigatória» |

Ambos os inputs recebem `aria-invalid={!!errors.campo}`.

## Estados dos botões

| Botão | Estado | Comportamento |
| --- | --- | --- |
| «Iniciar sessão» | Normal | Fundo #0a0a0a, texto branco; hover #1a1a1a |
| «Iniciar sessão» | Loading (`login.isPending`) | Fica `disabled` (opacity 50%, `pointer-events-none`), mostra spinner de **16px** (`size-4 animate-spin border-2 border-current border-t-transparent`, `aria-hidden`) antes do texto e `aria-busy="true"` |
| Todos | Foco teclado | `focus-visible:outline-2 outline-offset-2 outline-ink` |

## Links entre páginas

| Origem | Destino | Texto exato | Classes |
| --- | --- | --- | --- |
| Login | `/recuperar-password` | «Esqueceu a palavra-passe?» | `link-clay text-body-sm`, alinhado à direita (`div.flex.justify-end`) |

Não existe link de volta para `/registar` nesta página.

## Alertas condicionais

Condição: query param `?reason=session-expired` (definido pelo redirect de sincronização entre separadores em
`src/core/auth/session.ts:197`).

```tsx
<Alert variant="warning" className="mb-6">
  A sua sessão expirou. Inicie sessão novamente.
</Alert>
```

Texto exato: **«A sua sessão expirou. Inicie sessão novamente.»** — posicionado entre o cabeçalho e o formulário.

## Estados da tela

| Estado | Quando | Apresentação |
| --- | --- | --- |
| Default | Carga normal | Formulário vazio, foco automático no campo E-mail |
| Submissão | `login.isPending === true` | Botão em loading (spinner + disabled); campos permanecem preenchidos |
| Erro | Mutação falha (`onError` de `useLogin`) | Sem alteração inline além dos erros zod; feedback exclusivamente por toast (sonner): `AUTH_INVALID_CREDENTIALS` → **«E-mail ou palavra-passe incorretos.»**; `AUTH_ACCOUNT_INACTIVE` → **«Conta inativa — contacte o administrador.»**; outro `ApiError` → mensagem do servidor; erro não-API → **«Não foi possível iniciar sessão.»** |
| Sucesso | `mutateAsync` resolve | Navegação imediata (sem toast de sucesso) — ver abaixo |

Os toasts usam o `<Toaster>` global (sonner): posição `top-left`, `closeButton`, `richColors`, cartões
`rounded-lg border-hairline bg-canvas text-ink` com título `text-body-sm font-semibold`.

## Comportamento pós-sucesso

1. `POST /auth/login` devolve `{ user, tokens }`.
2. `establishSession(tokens.accessToken, tokens.refreshToken, user)` (`src/core/auth/session.ts:38`):
   - `tokenCookie.set(accessToken)` — access token persistido em cookie;
   - se existir `refreshToken`, `refreshTokenCookie.set(refreshToken)`;
   - `useUserStore.setUser(user)`;
   - `useSession.setState({ status: 'authenticated', roles: decodeRoles(accessToken) })`.
3. `clearQueryCache()` — limpa a cache do react-query antes de entrar na app.
4. `navigate({ to: redirect && redirect.startsWith('/') ? redirect : '/', replace: true })` — usa `?redirect=`
   apenas se for um caminho relativo iniciado por `/`; caso contrário vai para `/` (Dashboard). A entrada é feita
   com `replace: true` (não cria entrada no histórico).

## Responsividade

Sem comportamento específico (nenhuma classe `sm:`/`md:`/`lg:` na página). Comportamento fluido natural:
o cartão ocupa a largura disponível até **448px**; abaixo disso acompanha a viewport menos o padding fixo de
**24px** de cada lado. Breakpoints Tailwind default (sm 640 / md 768 / lg 1024) não são utilizados.

## Acessibilidade

- `<form noValidate>` — desliga a validação nativa do browser (validação é zod + react-hook-form).
- Inputs com `aria-invalid` dinâmico e `aria-describedby="{name}-error"` quando há erro (injetado pelo `FormField`).
- `Label` associado ao input via `htmlFor`/`id={name}` (clonado pelo `FormField`).
- Mensagem de erro com `role="alert"`.
- Asterisco de obrigatório decorativo (`aria-hidden`).
- Botão com `aria-busy` durante loading; spinner `aria-hidden`.
- Ícone do Alert `aria-hidden`; `role="alert"` apenas na variante `destructive` (não é o caso desta página).
- Anel de foco visível global: `:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px }`.
- `autoFocus` no campo E-mail.

## Dependências

- `@tanstack/react-router` — rota, `redirect`, `beforeLoad`, `validateSearch`, `Link`, `useNavigate`
- `react-hook-form` + `@hookform/resolvers` (zodResolver)
- `zod` — `loginSchema`
- `@tanstack/react-query` — `useMutation` (`useLogin`)
- `zustand` — store de sessão/utilizador (via `src/core/auth/session.ts`)
- Componentes partilhados: `FormField`, `Input`, `Button`, `Alert`
- API: `POST /auth/login` (payload `{ email, password }`)

## Estrutura visual final

```text
┌─────────────────────────────────────────────────────────────┐
│  fundo #fffaf0 — conteúdo centrado (padding 24px)           │
│                                                             │
│   ┌───────────────────────────────────────────┐  ≤448px     │
│   │  (cartão: borda #e5e5e5, raio 24px, p 32px)│            │
│   │                                            │            │
│   │  Inicie sessão                    24px/600 │            │
│   │  Entre na sua conta TimeFlow      16px     │  ↕ 32px ↓ │
│   │                                            │            │
│   │  [! A sua sessão expirou. Inicie sessão    │ (só com    │
│   │       novamente.]                 warning  │  ?reason=… )│
│   │                                            │            │
│   │  E-mail *                                  │            │
│   │  ┌──────────────────────────────────────┐  │            │
│   │  │ nome@exemplo.pt                      │  │ 44px       │
│   │  └──────────────────────────────────────┘  │            │
│   │         ↓ 20px                             │            │
│   │  Palavra-passe *                           │            │
│   │  ┌──────────────────────────────────────┐  │            │
│   │  │ ••••••••                             │  │ 44px       │
│   │  └──────────────────────────────────────┘  │            │
│   │         ↓ 20px                             │            │
│   │              Esqueceu a palavra-passe? →   │ 14px link  │
│   │         ↓ 20px                             │            │
│   │  ┌──────────────────────────────────────┐  │            │
│   │  │        Iniciar sessão (branco)       │  │ 44px       │
│   │  └──────────────────────────────────────┘  │            │
│   └───────────────────────────────────────────┘            │
└─────────────────────────────────────────────────────────────┘
```
