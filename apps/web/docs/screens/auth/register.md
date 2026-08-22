# Registar («Criar conta»)

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| Nome | Criar conta (título `h1` da página) |
| Rota | `/registar` (`src/routes/registar.tsx`) |
| Tipo | Página pública de autenticação (SPA) |
| Acesso | Público. `beforeLoad`: se `useSession.getState().status === 'authenticated'` → `redirect({ to: '/' })`. Não define `validateSearch` (sem query params) |
| Layout | Página autónoma centrada (sem Shell/sidebar) — ver [LAYOUTS](../LAYOUTS.md) |
| Permissões necessárias | Nenhuma |
| Objetivo | Criar uma conta de utilizador (opcionalmente associando/criando uma organização), estabelecer automaticamente a sessão e entrar na aplicação |
| Ficheiros principais | `src/routes/registar.tsx`, `src/features/auth/pages/register-page.tsx` (inclui `registerFormSchema`, definido localmente e não em `schemas.ts`), `src/features/auth/mutations.ts` (`useRegister`), `src/features/auth/api.ts` (`POST /auth/register`) |
| Componentes | `FormField`, `Input`, `Button`, `Link` (@tanstack/react-router); sem ícones |

## Descrição geral do layout

Idêntico ao padrão das telas de auth: `div.flex.min-h-dvh.flex-col.bg-canvas` (fundo **#fffaf0**, altura mínima
do viewport dinâmico) → contêiner `div.flex.flex-1.items-center.justify-center.p-6` (centrado, padding
**24px**) → cartão com classes exatas `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8`
(largura máxima **448px**, raio **24px**, borda 1px #e5e5e5, fundo #fffaf0, padding **32px**).

Dentro do cartão:

1. Cabeçalho (`div.mb-8`) — título + descrição.
2. Formulário `flex flex-col gap-5` (**20px** entre campos) com 4 campos.
3. Rodapé de acesso a conta existente: parágrafo centrado `mt-6 text-center text-body-sm text-muted`
   (margem superior **24px**) com link para `/login`.

Sem alertas nem banner superior nesta página.

## Hierarquia visual

```text
div.flex.min-h-dvh.flex-col.bg-canvas
└── div.flex.flex-1.items-center.justify-center.p-6
    └── div.w-full.max-w-md.rounded-xl.border.border-hairline.bg-canvas.p-8
        ├── div.mb-8
        │   ├── h1.text-title-lg.font-semibold.text-ink   "Criar conta"
        │   └── p.mt-1.text-body-md.text-muted            "Registe a sua organização no TimeFlow"
        ├── form.flex.flex-col.gap-5 [noValidate]
        │   ├── FormField "Nome" *          → Input autoFocus placeholder="Nome completo"
        │   ├── FormField "E-mail" *        → Input type=email placeholder="nome@exemplo.pt"
        │   ├── FormField "Palavra-passe" * → Input type=password placeholder="Mínimo 8 caracteres, letras e números"
        │   ├── FormField "Organização (opcional)" → Input placeholder="Ex.: Câmara Municipal de Lisboa"
        │   └── Button primary md loading={registerMutation.isPending}  "Criar conta"
        └── p.mt-6.text-center.text-body-sm.text-muted
            └── "Já tem conta? " + Link → /login   "Inicie sessão"
```

## Estrutura dos componentes

### Cartão de autenticação — ver [Login](./login.md#descrição-geral-do-layout)

Classes exatas: `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8`.

### FormField (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#form-field))

Mesma configuração do login: coluna `gap-2` (**8px**), label 13px/1.4/500 com asterisco `text-error`,
erro `role="alert"` em 13px/1.4/500 `#ef4444`; input recebe `id={name}` + `aria-describedby`.

### Input (ver [Input](../DESIGN-SYSTEM.md#inputs))

`h-11 w-full rounded-md border border-hairline bg-canvas px-4 py-3 text-body-md text-ink`
(**44px**, raio **12px**, padding **16px/12px**, texto 16px/1.55).

### Button (ver [Button](../DESIGN-SYSTEM.md#buttons))

«Criar conta» — variante `primary` (default), tamanho `md` (default): `h-11 px-5` (**44px** de altura,
padding horizontal **20px**), `rounded-md` (**12px**), `text-button` (14px/600), largura natural do cartão
(sem `w-full` explícito; o botão é `inline-flex`, pelo que fica alinhado à esquerda com a largura do conteúdo),
`loading={registerMutation.isPending}`.

## Medidas e espaçamentos

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Padding do contêiner centralizado | `p-6` | 24px |
| Largura máxima do cartão / raio / padding | `max-w-md rounded-xl p-8` | 448px / 24px / 32px |
| Margem do cabeçalho | `mb-8` | 32px |
| Título → descrição | `mt-1` | 4px |
| Espaço entre campos/blocos do formulário | `gap-5` | 20px |
| Label ↔ input | `gap-2` | 8px |
| Altura dos inputs e botão | `h-11` | 44px |
| Formulário → rodapé «Já tem conta?» | `mt-6` | 24px |

## Tipografia

| Elemento | Token/classes | Valor real |
| --- | --- | --- |
| Título «Criar conta» | `text-title-lg font-semibold text-ink` | Inter, **24px/1.3**, peso **600**, tracking **−0.013em**, #0a0a0a |
| Descrição «Registe a sua organização no TimeFlow» | `mt-1 text-body-md text-muted` | **16px/1.55**, #6a6a6a |
| Labels | `text-caption … font-medium` | **13px/1.4**, peso **500**, #0a0a0a |
| Erros de campo | `text-caption text-error` | **13px/1.4**, peso **500**, #ef4444 |
| Rodapé «Já tem conta?» | `text-body-sm text-muted` | **14px/1.55**, #6a6a6a |
| Link «Inicie sessão» | `font-medium text-primary underline-offset-2 hover:underline` | **14px/1.55**, peso **500**, cor `#0a0a0a` (`text-primary`), sublinhado no hover (offset 2px) |
| Texto do botão | `text-button` | **14px/1.0**, peso **600** |

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/cartão | `bg-canvas` | #fffaf0 |
| Borda cartão/inputs | `border-hairline` | #e5e5e5 |
| Título/labels | `text-ink` | #0a0a0a |
| Descrição/rodapé | `text-muted` | #6a6a6a |
| Placeholder | `placeholder:text-muted-soft` | #9a9a9a |
| Botão primário | `bg-ink` / `text-on-primary` | #0a0a0a / #ffffff |
| Botão primário hover | `hover:bg-body-strong` | #1a1a1a |
| Erros/asterisco | `text-error` | #ef4444 |
| Link «Inicie sessão» | `text-primary` | #0a0a0a |

## Formulário

Controlado por `react-hook-form` + `zodResolver(registerFormSchema)`; valores iniciais
`{ name: '', email: '', password: '', organizationName: '' }`. O esquema está definido na própria página
(`registerFormSchema`, exportado de `register-page.tsx`).

| Campo | Label | Tipo | Placeholder (exato) | Obrigatório | autoComplete | Validação zod exata | Mensagem exata |
| --- | --- | --- | --- | --- | --- | --- | --- |
| name | Nome | `text` (input com `autoFocus`) | `Nome completo` | Sim | `name` | `z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120)` | «Nome deve ter pelo menos 2 caracteres»; o `max(120)` não tem mensagem personalizada (usa o texto padrão do zod, em inglês) |
| email | E-mail | `email` | `nome@exemplo.pt` | Sim | `email` | `z.string().email('E-mail inválido').trim()` | «E-mail inválido» |
| password | Palavra-passe | `password` | `Mínimo 8 caracteres, letras e números` | Sim | `new-password` | `z.string().min(8, 'Mínimo de 8 caracteres').max(128).regex(/[A-Za-z]/, 'Deve conter letras').regex(/[0-9]/, 'Deve conter números')` | «Mínimo de 8 caracteres» · «Deve conter letras» · «Deve conter números»; `max(128)` usa mensagem padrão do zod (inglês) |
| organizationName | Organização (opcional) | `text` | `Ex.: Câmara Municipal de Lisboa` | Não (sem asterisco) | — (não definido) | `z.string().trim().min(2, 'Nome da organização demasiado curto').max(160).optional()` | «Nome da organização demasiado curto». Nota factual: só `undefined` passa sem validação; como o valor inicial é `''`, submeter o campo vazio dispara o erro de `min(2)` (o `'' → undefined` é convertido apenas depois da validação, em `onSubmit`, antes da chamada API). `max(160)` sem mensagem personalizada |

Todos os inputs recebem `aria-invalid={!!errors.campo}`.

Payload enviado a `POST /auth/register`: `{ name, email, password, organizationName }` com
`organizationName: values.organizationName || undefined`.

## Estados dos botões

| Botão | Estado | Comportamento |
| --- | --- | --- |
| «Criar conta» | Normal | Fundo #0a0a0a, texto branco; hover #1a1a1a |
| «Criar conta» | Loading (`registerMutation.isPending`) | `disabled` (opacity 50%), spinner de **16px** (`aria-hidden`) antes do texto, `aria-busy="true"` |
| Todos | Foco teclado | `focus-visible:outline-2 outline-offset-2 outline-ink` |

## Links entre páginas

| Origem | Destino | Texto exato | Classes |
| --- | --- | --- | --- |
| Registar | `/login` | «Inicie sessão» | `font-medium text-primary underline-offset-2 hover:underline`, dentro do parágrafo centrado «Já tem conta? » |

Não existe link para `/recuperar-password` nesta página.

## Alertas condicionais

Não existem componentes `Alert` nesta página.

## Estados da tela

| Estado | Quando | Apresentação |
| --- | --- | --- |
| Default | Carga normal | Formulário vazio, foco automático no campo Nome |
| Submissão | `registerMutation.isPending === true` | Botão em loading (spinner + disabled) |
| Erro | Mutação falha (`onError` de `useRegister`) | Toast sonner: `ApiError` → mensagem do servidor; outro erro → **«Não foi possível criar a conta.»** |
| Sucesso | `mutateAsync` resolve | Navegação imediata para `/` (sem toast de sucesso) — ver abaixo |

Toasts globais (sonner): posição `top-left`, `closeButton`, `richColors`, tema `bg-canvas border-hairline`.

## Comportamento pós-sucesso

1. `POST /auth/register` devolve `{ user, tokens }` (mesmo contrato do login — sessão é criada automaticamente,
   sem passo de verificação de e-mail intermédio).
2. `establishSession(tokens.accessToken, tokens.refreshToken, user)` (`src/core/auth/session.ts:38`):
   - `tokenCookie.set(accessToken)`; se houver refreshToken → `refreshTokenCookie.set(refreshToken)`;
   - `useUserStore.setUser(user)`;
   - `useSession.setState({ status: 'authenticated', roles: decodeRoles(accessToken) })`.
3. `clearQueryCache()`.
4. `navigate({ to: '/', replace: true })` — entra no Dashboard substituindo a entrada do histórico.

## Responsividade

Sem comportamento específico (nenhuma classe responsiva). Cartão fluido até **448px** com padding fixo de
**24px** do contêiner. Breakpoints Tailwind default (sm 640 / md 768 / lg 1024) não são utilizados.

## Acessibilidade

- `<form noValidate>` (validação zod/react-hook-form).
- Inputs com `aria-invalid` dinâmico e `aria-describedby="{name}-error"` quando há erro.
- `Label` ligado ao input via `htmlFor`/`id={name}`; asterisco decorativo `aria-hidden`.
- Erro de campo com `role="alert"`.
- Botão com `aria-busy` em loading; spinner `aria-hidden`.
- Anel de foco global `:focus-visible` (outline 2px `--ink`, offset 2px).
- `autoFocus` no campo Nome.

## Dependências

- `@tanstack/react-router` — rota, `redirect`, `Link`, `useNavigate`
- `react-hook-form` + `@hookform/resolvers` (zodResolver)
- `zod` — `registerFormSchema`
- `@tanstack/react-query` — `useMutation` (`useRegister`)
- `zustand` — sessão/utilizador (via `session.ts`)
- Componentes partilhados: `FormField`, `Input`, `Button`
- API: `POST /auth/register` (payload `{ name, email, password, organizationName? }`)

## Estrutura visual final

```text
┌─────────────────────────────────────────────────────────────┐
│  fundo #fffaf0 — conteúdo centrado (padding 24px)           │
│                                                             │
│   ┌───────────────────────────────────────────┐  ≤448px     │
│   │ Criar conta                      24px/600 │             │
│   │ Registe a sua organização no TimeFlow     │  ↕ 32px ↓  │
│   │                                           │             │
│   │ Nome *                                    │             │
│   │ [Nome completa____________________] 44px  │             │
│   │         ↓ 20px                            │             │
│   │ E-mail *                                  │             │
│   │ [nome@exemplo.pt__________________] 44px  │             │
│   │         ↓ 20px                            │             │
│   │ Palavra-passe *                           │             │
│   │ [Mínimo 8 caracteres, letras e números]   │             │
│   │         ↓ 20px                            │             │
│   │ Organização (opcional)                    │             │
│   │ [Ex.: Câmara Municipal de Lisboa__] 44px  │             │
│   │         ↓ 20px                            │             │
│   │ [Criar conta]  ← botão primário           │             │
│   │         ↓ 24px                            │             │
│   │      Já tem conta? Inicie sessão          │ 14px centro │
│   └───────────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────┘
```
