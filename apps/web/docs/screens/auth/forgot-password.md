# Recuperar palavra-passe

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| Nome | Recuperar palavra-passe (título `h1` da página) |
| Rota | `/recuperar-password` (`src/routes/recuperar-password.tsx`) |
| Tipo | Página pública de autenticação (SPA) |
| Acesso | Público. A rota **não define `beforeLoad`** — permanece acessível mesmo com sessão autenticada e não define query params (`validateSearch` ausente) |
| Layout | Página autónoma centrada (sem Shell/sidebar) + banner de marca no topo (`top-banner`) — ver [LAYOUTS](../LAYOUTS.md) |
| Permissões necessárias | Nenhuma |
| Objetivo | Pedir instruções de redefinição de palavra-passe para o e-mail da conta; em ambiente de desenvolvimento, mostrar o token devolvido pela API |
| Ficheiros principais | `src/routes/recuperar-password.tsx`, `src/features/auth/pages/forgot-password-page.tsx`, `src/features/auth/schemas.ts` (`forgotPasswordSchema`), `src/features/auth/mutations.ts` (`useForgotPassword`), `src/features/auth/api.ts` (`POST /auth/forgot-password`) |
| Componentes | `FormField`, `Input`, `Button`, `Alert`, `Link`; ícones `lucide-react`: `ArrowLeft`, `CalendarClock` |

## Descrição geral do layout

Estrutura em duas zonas verticais dentro de `div.flex.min-h-dvh.flex-col.bg-canvas` (fundo **#fffaf0**):

1. **Banner de marca** — `<header className="top-banner">`, classe global definida em
   `src/styles/globals.css:114`: `flex h-16 shrink-0 items-center gap-3 px-6` (**64px** de altura, gutter
   **12px**, padding horizontal **24px**), fundo `--canvas` (#fffaf0) e borda inferior 1px `--hairline`
   (#e5e5e5). Conteúdo: ícone `CalendarClock` (`size-5` = **20px**, cor `ink`, `aria-hidden`) + logótipo
   textual «Time**Flow**» em `text-title-md font-semibold text-ink` («Time» em #0a0a0a; «Flow» em
   `text-brand-teal` #1a3a3a).
2. **Zona central** — `div.flex.flex-1.items-center.justify-center.p-6` (centrado total, padding **24px**)
   com o cartão padrão das telas de auth: `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8`
   (**448px** máx., raio **24px**, borda #e5e5e5, fundo #fffaf0, padding **32px**).

Dentro do cartão: link «Voltar ao início de sessão» (`mb-6`), cabeçalho (`mb-8`) e, alternadamente
(estado `sent`), o formulário **ou** um alerta de sucesso.

## Hierarquia visual

```text
div.flex.min-h-dvh.flex-col.bg-canvas
├── header.top-banner                          (64px, borda inferior hairline)
│   ├── CalendarClock.size-5.text-ink [aria-hidden]
│   └── span.text-title-md.font-semibold.text-ink
│       └── "Time" + span.text-brand-teal "Flow"
└── div.flex.flex-1.items-center.justify-center.p-6
    └── div.w-full.max-w-md.rounded-xl.border.border-hairline.bg-canvas.p-8
        ├── Link.link-clay.mb-6 → /login       "← Voltar ao início de sessão"
        ├── div.mb-8
        │   ├── h1.text-title-lg.font-semibold.text-ink   "Recuperar palavra-passe"
        │   └── p.mt-1.text-body-md.text-muted            "Indique o e-mail da sua conta e enviaremos
        │                                                   instruções para a redefinir."
        ├── [!sent] form.flex.flex-col.gap-5 [noValidate]
        │   ├── FormField "E-mail" *  → Input type=email autoFocus (sem placeholder)
        │   └── Button primary w-full loading={mutation.isPending}  "Enviar instruções"
        └── [sent]
            ├── Alert success .mb-6
            │   ├── "Pedido enviado. Verifique o seu e-mail."
            │   └── [se resetToken] p.mt-2.text-body-sm
            │       └── "<b>Em desenvolvimento:</b> use o token <code>{resetToken}</code> na página
            │            de redefinição."
            └── [se resetToken] Button outline mt-4 w-full   "Reenviar para outro e-mail"
```

## Estrutura dos componentes

### Banner top-banner (classe global, ver [LAYOUTS](../LAYOUTS.md))

`.top-banner` = `flex h-16 shrink-0 items-center gap-3 px-6` — altura fixa **64px**, itens centrados,
gutter **12px**, padding horizontal **24px**, fundo `#fffaf0`, borda inferior 1px `#e5e5e5`.
Logótipo: `text-title-md font-semibold text-ink` (**18px/1.4**, peso **600**).

### Cartão de autenticação — ver [Login](./login.md#descrição-geral-do-layout)

Classes exatas: `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8`.

### FormField / Input / Button / Alert — ver [Login](./login.md#estrutura-dos-componentes)

Instâncias locais:

- Input do E-mail: `type="email" autoComplete="email" autoFocus` — **sem placeholder**.
- Botão «Enviar instruções»: variante `primary`, tamanho `md` default (`h-11 px-5`, **44px/20px**),
  `className="w-full"`, `loading={mutation.isPending}`.
- Botão «Reenviar para outro e-mail»: variante `outline` (`bg-transparent text-ink border border-hairline
  hover:bg-surface-soft`), tamanho `md`, `className="mt-4 w-full"` (margem superior **16px**).
- Alert sucesso: variante `success` (ícone `CheckCircle2`; `bg-success/10 text-success border-success/20`),
  classe adicional `mb-6` (**24px**). O conteúdo interno fica com `opacity-80`.

### Bloco do token de desenvolvimento (dentro do Alert)

`p.mt-2.text-body-sm` (margem superior **8px**, 14px/1.55) com `<span className="font-semibold">Em
desenvolvimento:</span>` e `<code className="break-all rounded-md bg-surface-card px-1.5 py-0.5">`
(código que quebra linha, raio **12px**, fundo **#f5f0e0**, padding **6px/2px**).

## Medidas e espaçamentos

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Altura do banner | `h-16` (em `.top-banner`) | 64px |
| Gutter do banner / link de volta | `gap-3` / `gap-1.5` | 12px / 6px |
| Padding horizontal do banner | `px-6` | 24px |
| Padding do contêiner centralizado | `p-6` | 24px |
| Cartão | `max-w-md rounded-xl p-8` | 448px máx. / raio 24px / padding 32px |
| Link de volta → cabeçalho | `mb-6` | 24px |
| Cabeçalho → formulário/alerta | `mb-8` | 32px |
| Título → descrição | `mt-1` | 4px |
| Campos do formulário | `gap-5` | 20px |
| Texto do token no alerta | `mt-2` | 8px |
| Alerta → botão outline | `mt-4` | 16px |
| Altura dos inputs/botões | `h-11` | 44px |

## Tipografia

| Elemento | Token/classes | Valor real |
| --- | --- | --- |
| Logótipo «TimeFlow» | `text-title-md font-semibold text-ink` | Inter, **18px/1.4**, peso **600** |
| Título `h1` «Recuperar palavra-passe» | `text-title-lg font-semibold text-ink` | **24px/1.3**, peso **600**, tracking **−0.013em**, #0a0a0a |
| Descrição | `mt-1 text-body-md text-muted` | **16px/1.55**, #6a6a6a |
| Labels / erros | `Label` 13px/1.4/500 · erro `text-caption text-error` 13px/1.4/500 | ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#form-field) |
| Link de volta | `link-clay text-body-sm` | **14px/1.55**, sublinhado (offset 2px); hover #6a6a6a |
| Texto do Alert | `text-body-sm` (base do Alert) | **14px/1.55** |

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundos (banner, página, cartão, inputs) | `bg-canvas` | #fffaf0 |
| Bordas (banner, cartão, inputs) | `border-hairline` | #e5e5e5 |
| Ícone/logótipo/título/labels | `text-ink` | #0a0a0a |
| «Flow» do logótipo | `text-brand-teal` | #1a3a3a |
| Descrição | `text-muted` | #6a6a6a |
| Botão primário | `bg-ink` / `text-on-primary` | #0a0a0a / #ffffff |
| Botão outline hover | `hover:bg-surface-soft` | #faf5e8 |
| Fundo do `<code>` do token | `bg-surface-card` | #f5f0e0 |
| Erros/asterisco | `text-error` | #ef4444 |
| Alerta success (fundo/texto/borda) | `bg-success/10` · `text-success` · `border-success/20` | #22c55e (10%/100%/20%) |

## Formulário

Controlado por `react-hook-form` + `zodResolver(forgotPasswordSchema)`; valor inicial `{ email: '' }`.

| Campo | Label | Tipo | Placeholder | Obrigatório | autoComplete | Validação zod exata (`forgotPasswordSchema`) | Mensagem exata |
| --- | --- | --- | --- | --- | --- | --- | --- |
| email | E-mail | `email` (input com `autoFocus`) | Não identificado na implementação atual. (nenhum placeholder definido) | Sim (asterisco) | `email` | `z.string().email('E-mail inválido')` | «E-mail inválido» (inclui campo vazio) |

Input com `aria-invalid={!!errors.email}`. Payload: `POST /auth/forgot-password { email }`.

## Estados dos botões

| Botão | Estado | Comportamento |
| --- | --- | --- |
| «Enviar instruções» | Normal | Primário #0a0a0a/texto branco, largura total |
| «Enviar instruções» | Loading (`mutation.isPending`) | Disabled (opacity 50%), spinner **16px** `aria-hidden`, `aria-busy="true"` |
| «Reenviar para outro e-mail» | Normal | Outline transparente com borda #e5e5e5; hover fundo #faf5e8. Visível apenas quando `sent && resetToken`; clique executa `setSent(false)` (volta a mostrar o formulário) |
| Todos | Foco teclado | `focus-visible:outline-2 outline-offset-2 outline-ink` |

## Links entre páginas

| Origem | Destino | Texto exato | Classes |
| --- | --- | --- | --- |
| Recuperar palavra-passe | `/login` (com `search={{}}`) | «Voltar ao início de sessão» | `link-clay mb-6 inline-flex items-center gap-1.5 text-body-sm`, precedido pelo ícone `ArrowLeft` (`size-3.5` = **14px**, `aria-hidden`) |

## Alertas condicionais

Condição: estado local `sent === true` (após resposta bem-sucedida da mutação).

```tsx
<Alert variant="success" className="mb-6">
  Pedido enviado. Verifique o seu e-mail.
</Alert>
```

Texto base exato: **«Pedido enviado. Verifique o seu e-mail.»**

Se a API devolver `data.resetToken` (comportamento de desenvolvimento), acrescenta:

> **«Em desenvolvimento:** use o token `{resetToken}` na página de redefinição.»
> (o token aparece num `<code>` com fundo #f5f0e0)

Ao mesmo tempo, o formulário é substituído pelo alerta (`{!sent && <form …>}`) e surge o botão outline
«Reenviar para outro e-mail» quando existe token. Toast de sucesso disparado em paralelo — texto exato:
**«Se o e-mail existir, receberá instruções para redefinir a palavra-passe.»**

## Estados da tela

| Estado | Quando | Apresentação |
| --- | --- | --- |
| Default | Carga normal | Banner + formulário só com o campo E-mail (foco automático) |
| Submissão | `mutation.isPending === true` | Botão «Enviar instruções» em loading |
| Sucesso | Resposta OK | `setResetToken(data.resetToken ?? null)` + `setSent(true)` + toast de sucesso; formulário desaparece, entra o Alert success (+ botão outline se houver token) |
| Erro | Mutação falha (`onError` de `useForgotPassword`) | Toast sonner: `ApiError` → mensagem do servidor; outro erro → **«Não foi possível enviar o pedido.»** O formulário mantém-se visível |

Toasts globais (sonner): posição `top-left`, `closeButton`, `richColors`, tema `bg-canvas border-hairline`.

## Comportamento pós-sucesso

Não estabelece sessão (`establishSession` não é chamado). Efeitos após `POST /auth/forgot-password`:

1. Guarda `data.resetToken ?? null` em estado local (uso apenas para UI de desenvolvimento).
2. Mostra o Alert success descrito acima.
3. Dispara toast: «Se o e-mail existir, receberá instruções para redefinir a palavra-passe.»
4. Continua na mesma rota; o utilizador segue depois para `/redefinir-password?token=…` (fora desta página).

## Responsividade

Sem comportamento específico (nenhuma classe responsiva). Banner e zona central são fluidos; o cartão limita-se
a **448px**. Breakpoints Tailwind default (sm 640 / md 768 / lg 1024) não são utilizados.

## Acessibilidade

- `<form noValidate>`.
- Ícones decorativos com `aria-hidden` (`CalendarClock` no banner, `ArrowLeft` no link, ícone interno do Alert).
- Inputs com `aria-invalid` dinâmico; `aria-describedby="{email}-error"` quando há erro; erro com `role="alert"`.
- Label ligada ao input via `htmlFor`/`id="email"`; asterisco decorativo `aria-hidden`.
- Botões com `aria-busy` durante loading; spinner `aria-hidden`.
- Anel de foco global `:focus-visible` (outline 2px `--ink`, offset 2px).
- `autoFocus` no campo E-mail.

## Dependências

- `@tanstack/react-router` — rota, `Link`
- `react-hook-form` + `@hookform/resolvers` (zodResolver)
- `zod` — `forgotPasswordSchema`
- `@tanstack/react-query` — `useMutation` (`useForgotPassword`)
- `sonner` — toasts
- `lucide-react` — `ArrowLeft`, `CalendarClock`
- Componentes partilhados: `FormField`, `Input`, `Button`, `Alert`
- Classe global `.top-banner` (`src/styles/globals.css`)
- API: `POST /auth/forgot-password` (payload `{ email }`; resposta `data.resetToken?`)

## Estrutura visual final

```text
┌─────────────────────────────────────────────────────────────┐
│ ⏲ TimeFlow                                    ← top-banner  │  64px, borda inferior
├─────────────────────────────────────────────────────────────┤
│             (zona central, padding 24px)                    │
│   ┌───────────────────────────────────────────┐  ≤448px     │
│   │ ← Voltar ao início de sessão              │ 14px link   │
│   │         ↓ 24px                            │             │
│   │ Recuperar palavra-passe         24px/600  │             │
│   │ Indique o e-mail da sua conta e enviare…  │ ↕ 32px ↓    │
│   │                                           │             │
│   │ E-mail *                                  │             │
│   │ [_________________________________] 44px  │             │
│   │         ↓ 20px                            │             │
│   │ [      Enviar instruções           ] 44px │ primário    │
│   │                                           │             │
│   │ ── após envio (sent) ──                   │             │
│   │ [✓ Pedido enviado. Verifique o seu e-mail.]             │
│   │ [Em desenvolvimento:] use o token ab12…   │ (só em dev) │
│   │ [ Reenviar para outro e-mail       ] 44px │ outline     │
│   └───────────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────┘
```
