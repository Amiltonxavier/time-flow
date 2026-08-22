# Redefinir palavra-passe

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| Nome | Redefinir palavra-passe (título `h1` da página) |
| Rota | `/redefinir-password` (`src/routes/redefinir-password.tsx`) |
| Tipo | Página pública de autenticação (SPA) |
| Acesso | Público. A rota **não define `beforeLoad`** (acessível mesmo autenticado). `validateSearch` aceita `token?: string`, que é passado como prop ao componente (`<ResetPasswordPage token={token} />`) e usado como valor inicial do campo Token |
| Layout | Página autónoma centrada (sem Shell/sidebar) + banner de marca no topo (`top-banner`) — ver [LAYOUTS](../LAYOUTS.md) |
| Permissões necessárias | Nenhuma |
| Objetivo | Definir uma nova palavra-passe usando o token de redefinição recebido por e-mail e devolver o utilizador ao login |
| Ficheiros principais | `src/routes/redefinir-password.tsx`, `src/features/auth/pages/reset-password-page.tsx`, `src/features/auth/schemas.ts` (`resetPasswordSchema`), `src/features/auth/mutations.ts` (`useResetPassword`), `src/features/auth/api.ts` (`POST /auth/reset-password`) |
| Componentes | `FormField`, `Input`, `Button`, `Link`; ícones `lucide-react`: `ArrowLeft`, `CalendarClock` |

## Descrição geral do layout

Mesma estrutura de «Recuperar palavra-passe»: `div.flex.min-h-dvh.flex-col.bg-canvas` (fundo #fffaf0) →

1. `<header className="top-banner">` — 64px, ícone `CalendarClock` (20px) + logótipo «Time**Flow**»
   («Flow» em `text-brand-teal` #1a3a3a).
2. Zona central `flex flex-1 items-center justify-center p-6` (padding **24px**) com o cartão
   `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8` (**448px** máx., raio **24px**,
   borda #e5e5e5, fundo #fffaf0, padding **32px**).

Dentro do cartão: link «Voltar ao início de sessão» (`mb-6`), cabeçalho (`mb-8`) e formulário
`flex flex-col gap-5` (**20px**) com três campos. Sem alertas.

## Hierarquia visual

```text
div.flex.min-h-dvh.flex-col.bg-canvas
├── header.top-banner                          (64px)
│   ├── CalendarClock.size-5.text-ink [aria-hidden]
│   └── "Time" + span.text-brand-teal "Flow"   (text-title-md semibold)
└── div.flex.flex-1.items-center.justify-center.p-6
    └── div.w-full.max-w-md.rounded-xl.border.border-hairline.bg-canvas.p-8
        ├── Link.link-clay.mb-6 → /login       "← Voltar ao início de sessão"
        ├── div.mb-8
        │   ├── h1.text-title-lg.font-semibold.text-ink   "Redefinir palavra-passe"
        │   └── p.mt-1.text-body-md.text-muted            "Escolha uma nova palavra-passe para a sua conta."
        └── form.flex.flex-col.gap-5 [noValidate]
            ├── FormField "Token" * [hint]     → Input autoFocus (texto; pré-preenchido com ?token=)
            ├── FormField "Nova palavra-passe *"      → Input type=password autoComplete=new-password
            ├── FormField "Confirmar palavra-passe *" → Input type=password autoComplete=new-password
            └── Button primary w-full loading={mutation.isPending}   "Redefinir palavra-passe"
```

## Estrutura dos componentes

### Banner top-banner — ver [Recuperar palavra-passe](./forgot-password.md#estrutura-dos-componentes)

`.top-banner` = `flex h-16 shrink-0 items-center gap-3 px-6` (**64px**, gutter **12px**, padding horizontal
**24px**, borda inferior hairline).

### Cartão de autenticação — ver [Login](./login.md#descrição-geral-do-layout)

Classes exatas: `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8`.

### FormField / Input / Button / Link — ver [Login](./login.md#estrutura-dos-componentes)

Notas locais:

- Campo **Token** usa a prop `hint` do `FormField`: «Recebido por e-mail (em dev, devolvido no pedido).»
  apresentada em `p#token-hint text-body-sm text-muted` (**14px**, #6a6a6a). Quando existe erro, o hint é
  substituído pelo erro (`aria-describedby` aponta para `{name}-error`).
- Input do Token: sem `type` definido (input de texto) e com `autoFocus`; valor inicial
  `token ?? ''` (query param `?token=`).
- Botão «Redefinir palavra-passe»: primário, tamanho `md` default (`h-11 px-5`), `className="w-full"`,
  `loading={mutation.isPending}`.

## Medidas e espaçamentos

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Altura do banner | `.top-banner` `h-16` | 64px |
| Padding do contêiner centralizado | `p-6` | 24px |
| Cartão | `max-w-md rounded-xl p-8` | 448px máx. / raio 24px / padding 32px |
| Link de volta → cabeçalho | `mb-6` | 24px |
| Cabeçalho → formulário | `mb-8` | 32px |
| Título → descrição | `mt-1` | 4px |
| Campos do formulário | `gap-5` | 20px |
| Label/hint/erro dentro do campo | `gap-2` | 8px |
| Altura dos inputs e botão | `h-11` | 44px |

## Tipografia

| Elemento | Token/classes | Valor real |
| --- | --- | --- |
| Título «Redefinir palavra-passe» | `text-title-lg font-semibold text-ink` | Inter, **24px/1.3**, peso **600**, tracking **−0.013em**, #0a0a0a |
| Descrição «Escolha uma nova palavra-passe para a sua conta.» | `mt-1 text-body-md text-muted` | **16px/1.55**, #6a6a6a |
| Labels | `Label` — `text-caption … font-medium` | **13px/1.4**, peso **500**, #0a0a0a |
| Hint do token | `text-body-sm text-muted` | **14px/1.55**, #6a6a6a |
| Erros | `text-caption text-error` | **13px/1.4**, peso **500**, #ef4444 |
| Link de volta | `link-clay text-body-sm` | **14px/1.55**, sublinhado; hover #6a6a6a |
| Texto do botão | `text-button` | **14px/1.0**, peso **600** |

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundos (banner/página/cartão/inputs) | `bg-canvas` | #fffaf0 |
| Bordas (banner/cartão/inputs/botões outline) | `border-hairline` | #e5e5e5 |
| Logótipo «Time» / título / labels | `text-ink` | #0a0a0a |
| Logótipo «Flow» | `text-brand-teal` | #1a3a3a |
| Descrição / hint | `text-muted` | #6a6a6a |
| Botão primário | `bg-ink` / `text-on-primary` | #0a0a0a / #ffffff |
| Erros/asterisco | `text-error` | #ef4444 |

## Formulário

Controlado por `react-hook-form` + `zodResolver(resetPasswordSchema)`; valores iniciais
`{ token: token ?? '', newPassword: '', confirmPassword: '' }`.
O esquema inclui um `.refine` de coincidência entre palavras-passe:

```ts
.refine((data) => data.newPassword === data.confirmPassword, {
  message: 'As palavras-passe não coincidem',
  path: ['confirmPassword']
})
```

| Campo | Label | Tipo | Placeholder | Obrigatório | autoComplete | Validação zod exata | Mensagem exata |
| --- | --- | --- | --- | --- | --- | --- | --- |
| token | Token | texto (sem `type`; `autoFocus`) | Não identificado na implementação atual. | Sim (asterisco) | — (não definido) | `z.string().min(1, 'Token obrigatório')` | «Token obrigatório». Pré-preenchido com o query param `?token=`, quando presente |
| newPassword | Nova palavra-passe | `password` | Não identificado na implementação atual. | Sim (asterisco) | `new-password` | `z.string().min(8, 'A palavra-passe deve ter pelo menos 8 caracteres')` | «A palavra-passe deve ter pelo menos 8 caracteres» |
| confirmPassword | Confirmar palavra-passe | `password` | Não identificado na implementação atual. | Sim (asterisco) | `new-password` | `z.string().min(1, 'Confirme a palavra-passe')` + `.refine` acima | «Confirme a palavra-passe»; se não coincidirem: «As palavras-passe não coincidem» (anexado a `confirmPassword`) |

Todos os inputs recebem `aria-invalid={!!errors.campo}`. Payload: `POST /auth/reset-password { token, newPassword }`
(o campo `confirmPassword` não é enviado).

## Estados dos botões

| Botão | Estado | Comportamento |
| --- | --- | --- |
| «Redefinir palavra-passe» | Normal | Primário #0a0a0a/texto branco, largura total |
| «Redefinir palavra-passe» | Loading (`mutation.isPending`) | Disabled (opacity 50%), spinner **16px** `aria-hidden`, `aria-busy="true"` |
| Ambos | Foco teclado | `focus-visible:outline-2 outline-offset-2 outline-ink` |

## Links entre páginas

| Origem | Destino | Texto exato | Classes |
| --- | --- | --- | --- |
| Redefinir palavra-passe | `/login` (com `search={{}}`) | «Voltar ao início de sessão» | `link-clay mb-6 inline-flex items-center gap-1.5 text-body-sm` + `ArrowLeft` (`size-3.5` = **14px**, `aria-hidden`) |
| Pós-sucesso | `/login` | navegação programática (`navigate({ to: '/login', search: {} })`) | — |

## Alertas condicionais

Não existem componentes `Alert` nesta página. O feedback é feito por toasts e erros inline nos campos.

## Estados da tela

| Estado | Quando | Apresentação |
| --- | --- | --- |
| Default | Carga normal | Formulário com Token pré-preenchido se existir `?token=`; foco automático no Token |
| Submissão | `mutation.isPending === true` | Botão em loading (spinner + disabled) |
| Erro | Mutação falha (`onError` de `useResetPassword`) | Toast sonner: `ApiError` → mensagem do servidor; outro erro → **«Não foi possível redefinir a palavra-passe.»** O formulário mantém-se visível |
| Sucesso | `mutateAsync` resolve | Toast de sucesso **«Palavra-passe redefinida com sucesso. Inicie sessão.»** seguido de `navigate({ to: '/login', search: {} })` |

Toasts globais (sonner): posição `top-left`, `closeButton`, `richColors`, tema `bg-canvas border-hairline`.

## Comportamento pós-sucesso

Não estabelece sessão (`establishSession` não é chamado): após redefinir, o utilizador é obrigado a iniciar
sessão novamente. Sequência exata em `onSubmit`:

1. `await mutation.mutateAsync(values)` → `POST /auth/reset-password { token, newPassword }`.
2. `toast.success('Palavra-passe redefinida com sucesso. Inicie sessão.')`.
3. `navigate({ to: '/login', search: {} })` — redireciona para `/login` sem query params (não usa `replace`).

## Responsividade

Sem comportamento específico (nenhuma classe responsiva). Cartão fluido até **448px** com padding fixo de
**24px** do contêiner central. Breakpoints Tailwind default (sm 640 / md 768 / lg 1024) não são utilizados.

## Acessibilidade

- `<form noValidate>`.
- Ícones decorativos com `aria-hidden` (`CalendarClock`, `ArrowLeft`).
- Inputs com `aria-invalid` dinâmico; `aria-describedby="{name}-hint"` quando há hint sem erro ou
  `"{name}-error"` quando há erro; erro com `role="alert"`.
- Labels ligadas via `htmlFor`/`id={name}`; asteriscos decorativos `aria-hidden`.
- Botão com `aria-busy` durante loading; spinner `aria-hidden`.
- Anel de foco global `:focus-visible` (outline 2px `--ink`, offset 2px).
- `autoFocus` no campo Token.

## Dependências

- `@tanstack/react-router` — rota, `validateSearch`, `Link`, `useNavigate`
- `react-hook-form` + `@hookform/resolvers` (zodResolver)
- `zod` — `resetPasswordSchema` (com `.refine`)
- `@tanstack/react-query` — `useMutation` (`useResetPassword`)
- `sonner` — toasts
- `lucide-react` — `ArrowLeft`, `CalendarClock`
- Componentes partilhados: `FormField`, `Input`, `Button`
- Classe global `.top-banner` (`src/styles/globals.css`)
- API: `POST /auth/reset-password` (payload `{ token, newPassword }`)

## Estrutura visual final

```text
┌─────────────────────────────────────────────────────────────┐
│ ⏲ TimeFlow                                    ← top-banner  │  64px
├─────────────────────────────────────────────────────────────┤
│             (zona central, padding 24px)                    │
│   ┌───────────────────────────────────────────┐  ≤448px     │
│   │ ← Voltar ao início de sessão              │ 14px link   │
│   │         ↓ 24px                            │             │
│   │ Redefinir palavra-passe         24px/600  │             │
│   │ Escolha uma nova palavra-passe para a…    │ ↕ 32px ↓    │
│   │                                           │             │
│   │ Token *                                   │             │
│   │ Recebido por e-mail (em dev, devolvido…)  │ hint 14px   │
│   │ [{?token}_________________________] 44px  │             │
│   │         ↓ 20px                            │             │
│   │ Nova palavra-passe *                      │             │
│   │ [••••••••••••_____________________] 44px  │             │
│   │         ↓ 20px                            │             │
│   │ Confirmar palavra-passe *                 │             │
│   │ [••••••••••••_____________________] 44px  │             │
│   │         ↓ 20px                            │             │
│   │ [   Redefinir palavra-passe        ] 44px │ primário    │
│   └───────────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────┘
```
