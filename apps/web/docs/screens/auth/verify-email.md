# Verificar e-mail

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| Nome | E-mail verificado / Verificação inválida (títulos `h1` consoante o estado) |
| Rota | `/verificar-email` (`src/routes/verificar-email.tsx`) |
| Tipo | Página pública de autenticação (SPA) |
| Acesso | Público. A rota **não define `beforeLoad`**. `validateSearch` aceita `token?: string`, lido dentro da página via `useSearch({ strict: false })` |
| Layout | Página autónoma centrada (sem Shell/sidebar, sem banner) — ver [LAYOUTS](../LAYOUTS.md) |
| Permissões necessárias | Nenhuma |
| Objetivo | Consumir o token de verificação de e-mail (recebido por link), apresentando o resultado (verificação em curso, sucesso ou erro) |
| Ficheiros principais | `src/routes/verificar-email.tsx`, `src/features/auth/pages/verify-email-page.tsx`, `src/features/auth/mutations.ts` (`useVerifyEmail`), `src/features/auth/api.ts` (`POST /auth/verify-email`) |
| Componentes | `Button`, `Spinner` (`src/shared/components/skeleton.tsx`); ícones `lucide-react`: `CheckCircle2`, `XCircle`. Não usa formulários nem `FormField`/`Input` |

## Descrição geral do layout

Estrutura idêntica às restantes telas de auth, mas com o cartão centrado também no texto:

- Página: `div.flex.min-h-dvh.flex-col.bg-canvas` (fundo **#fffaf0**, altura mínima do viewport dinâmico).
- Zona central: `div.flex.flex-1.items-center.justify-center.p-6` (centrado total, padding **24px**).
- Cartão: classes exatas `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8 text-center`
  (**448px** máx., raio **24px**, borda #e5e5e5, fundo #fffaf0, padding **32px**, texto centrado).

O conteúdo do cartão é condicionado pela máquina de estados local `status: 'idle' | 'pending' | 'success' | 'error'`.
Todos os blocos usam `flex flex-col items-center gap-4` (**16px** entre ícone, título, descrição e botão).

## Hierarquia visual

```text
div.flex.min-h-dvh.flex-col.bg-canvas
└── div.flex.flex-1.items-center.justify-center.p-6
    └── div.w-full.max-w-md.rounded-xl.border.border-hairline.bg-canvas.p-8.text-center
        ├── [status === 'pending'] div.flex.flex-col.items-center.gap-4 [role="status"]
        │   ├── Spinner.size-8                       (32px, "A carregar")
        │   └── p.text-body-md.text-muted            "A verificar o seu e-mail…"
        ├── [status === 'success'] div.flex.flex-col.items-center.gap-4
        │   ├── CheckCircle2.size-10.text-success   (40px, #22c55e, aria-hidden)
        │   ├── h1.text-title-lg.font-semibold.text-ink    "E-mail verificado"
        │   ├── p.text-body-md.text-muted           "A sua conta está pronta a usar."
        │   └── Button primary                      "Ir para a aplicação" → / (replace)
        └── [status === 'error' || 'idle'] div.flex.flex-col.items-center.gap-4
            ├── XCircle.size-10.text-destructive    (40px, #ef4444, aria-hidden)
            ├── h1.text-title-lg.font-semibold.text-ink    "Verificação inválida"
            ├── p.text-body-md.text-muted           "O link é inválido ou expirou. Solicite um novo
            │                                        e-mail de verificação."
            └── Button outline                      "Voltar ao início de sessão" → /login
```

## Estrutura dos componentes

### Cartão de autenticação — ver [Login](./login.md#descrição-geral-do-layout)

Classes exatas: `w-full max-w-md rounded-xl border border-hairline bg-canvas p-8`, acrescidas de `text-center`.

### Spinner (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#spinner))

Definido em `src/shared/components/skeleton.tsx:7`: `<span role="status" aria-label="A carregar">` com base
`inline-block size-5 animate-spin rounded-full border-2 border-current border-t-transparent`; nesta página
sobrescrito com `className="size-8"` → **32px** (em vez dos 20px padrão). Herda a cor do texto atual.

### Button (ver [Button](../DESIGN-SYSTEM.md#buttons))

- «Ir para a aplicação» — variante `primary` (default), tamanho `md` default: `h-11 px-5` (**44px**, padding
  horizontal **20px**), `rounded-md` (**12px**), `text-button` (14px/600).
- «Voltar ao início de sessão» — variante `outline` (`bg-transparent text-ink border border-hairline
  hover:bg-surface-soft`), mesmo tamanho.

### Ícones de estado

- Sucesso: `CheckCircle2` com `size-10 text-success` (**40px**, **#22c55e**) e `aria-hidden`.
- Erro: `XCircle` com `size-10 text-destructive` (**40px**, **#ef4444**) e `aria-hidden`.

## Medidas e espaçamentos

| Elemento | Classe | Valor real |
| --- | --- | --- |
| Padding do contêiner centralizado | `p-6` | 24px |
| Cartão | `max-w-md rounded-xl p-8` | 448px máx. / raio 24px / padding 32px |
| Espaço ícone ↔ título ↔ descrição ↔ botão | `gap-4` | 16px |
| Spinner (nesta página) | `size-8` | 32px |
| Ícones de estado | `size-10` | 40px |
| Altura dos botões | `h-11` (size `md`) | 44px |

## Tipografia

| Elemento | Token/classes | Valor real |
| --- | --- | --- |
| Título `h1` («E-mail verificado» / «Verificação inválida») | `text-title-lg font-semibold text-ink` | Inter, **24px/1.3**, peso **600**, tracking **−0.013em**, #0a0a0a |
| Descrições («A verificar o seu e-mail…», «A sua conta está pronta a usar.», «O link é inválido ou expirou…») | `text-body-md text-muted` | **16px/1.55**, #6a6a6a |
| Texto dos botões | `text-button` | **14px/1.0**, peso **600** |

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/cartão | `bg-canvas` | #fffaf0 |
| Borda cartão | `border-hairline` | #e5e5e5 |
| Títulos | `text-ink` | #0a0a0a |
| Descrições | `text-muted` | #6a6a6a |
| Ícone de sucesso | `text-success` | #22c55e |
| Ícone de erro | `text-destructive` | #ef4444 |
| Botão primário | `bg-ink` / `text-on-primary` | #0a0a0a / #ffffff |
| Botão primário hover | `hover:bg-body-strong` | #1a1a1a |
| Botão outline hover | `hover:bg-surface-soft` | #faf5e8 |

## Formulário

Não existe formulário nesta página. O parâmetro `?token=` (query string) é o input da tela:
lido uma única vez num `useEffect` com dependências vazias (`[]`):

- sem `token` → `setStatus('error')` diretamente (sem chamada API);
- com `token` → `setStatus('pending')` e `verify.mutateAsync(token)`; resolução define `success`/`error`.

## Estados dos botões

Os botões desta página não usam a prop `loading`.

| Botão | Estado | Comportamento |
| --- | --- | --- |
| «Ir para a aplicação» | Normal | Primário (#0a0a0a/texto branco); clique → `navigate({ to: '/', replace: true })` |
| «Voltar ao início de sessão» | Normal | Outline (transparente + borda #e5e5e5); clique → `navigate({ to: '/login' })` |
| Ambos | Foco teclado | `focus-visible:outline-2 outline-offset-2 outline-ink`; disabled genérico opacity 50% (nunca ativado aqui) |

## Links entre páginas

Não existem componentes `Link`; a navegação é feita programaticamente pelos botões:

| Estado | Destino | Mecanismo |
| --- | --- | --- |
| Sucesso | `/` (Dashboard), com `replace: true` | `navigate({ to: '/', replace: true })` |
| Erro/idle | `/login` | `navigate({ to: '/login' })` |

## Alertas condicionais

Não existem componentes `Alert`. Os estados visuais (ícones `CheckCircle2`/`XCircle`) fazem esse papel.

## Estados da tela

Máquina de estados local (`useState<'idle' | 'pending' | 'success' | 'error'>`):

| Estado | Quando | Apresentação |
| --- | --- | --- |
| idle | Render inicial (instantâneo antes do efeito correr) | Mostra o bloco de erro «Verificação inválida» (mesmo markup do estado error); transita imediatamente |
| pending | Existe `?token=` e a mutação está em curso | `role="status"` + Spinner **32px** + «A verificar o seu e-mail…» |
| success | Mutação resolve | Ícone verde 40px + «E-mail verificado» + «A sua conta está pronta a usar.» + botão primário |
| error | Sem `?token=`, mutação rejeitada, ou resposta inválida | Ícone vermelho 40px + «Verificação inválida» + «O link é inválido ou expirou. Solicite um novo e-mail de verificação.» + botão outline |

Toasts disparados pela mutação (`useVerifyEmail`):

- Sucesso: **«E-mail verificado com sucesso.»**
- Erro: `ApiError` → mensagem do servidor; outro erro → **«Não foi possível verificar o e-mail.»**

Toasts globais (sonner): posição `top-left`, `closeButton`, `richColors`, tema `bg-canvas border-hairline`.

## Comportamento pós-sucesso

1. `POST /auth/verify-email { token }` → `{ verified: boolean }` (resposta não é guardada; apenas define o estado).
2. Toast de sucesso «E-mail verificado com sucesso.».
3. UI passa a `success` com o botão «Ir para a aplicação» → `navigate({ to: '/', replace: true })`.
   **Não** é chamado `establishSession` — esta página não autentica; se o utilizador já tiver sessão,
   o fluxo normal da app aplica-se; caso contrário, as rotas privadas redirecionarão para o login.

## Responsividade

Sem comportamento específico (nenhuma classe responsiva). Cartão fluido até **448px** com padding fixo de
**24px**. Breakpoints Tailwind default (sm 640 / md 768 / lg 1024) não são utilizados.

## Acessibilidade

- Bloco de espera com `role="status"` (contentor) e `Spinner` com `role="status"` + `aria-label="A carregar"`.
- Ícones `CheckCircle2`, `XCircle` decorativos (`aria-hidden`).
- Títulos `h1` únicos por estado.
- Botões nativos com foco visível global (`:focus-visible`, outline 2px `--ink`, offset 2px).

## Dependências

- `@tanstack/react-router` — rota, `validateSearch`, `useSearch`, `useNavigate`
- `@tanstack/react-query` — `useMutation` (`useVerifyEmail`)
- `sonner` — toasts
- `lucide-react` — `CheckCircle2`, `XCircle`
- Componentes partilhados: `Button`, `Spinner` (`skeleton.tsx`)
- API: `POST /auth/verify-email` (payload `{ token }`; resposta `data.verified`)

## Estrutura visual final

```text
┌─────────────────────────────────────────────────────────────┐
│  fundo #fffaf0 — conteúdo centrado (padding 24px)           │
│                                                             │
│   ┌───────────────────────────────────────────┐  ≤448px     │
│   │          (cartão, texto centrado)         │             │
│   │                                           │             │
│   │ ◌ ⟳  A verificar o seu e-mail…  (pending) │ spinner 32px│
│   │                                           │             │
│   │ ✔  (40px #22c55e)             (success)   │             │
│   │ E-mail verificado               24px/600  │             │
│   │ A sua conta está pronta a usar.           │             │
│   │ [ Ir para a aplicação ]         primário  │             │
│   │                                           │             │
│   │ ✘  (40px #ef4444)         (erro / idle)   │             │
│   │ Verificação inválida            24px/600  │             │
│   │ O link é inválido ou expirou. Solicite…   │             │
│   │ [ Voltar ao início de sessão ]  outline   │             │
│   └───────────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────┘
```
