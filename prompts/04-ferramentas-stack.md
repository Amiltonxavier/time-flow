# Prompt 4 — Ferramentas e stack do front-end

> Este documento define a stack tecnológica a usar. Leia também: [01 — Funcionamento e regras de negócio](01-funcionamento-regras-negocio.md), [02 — Integração com a API](02-integracao-api.md), [03 — UI/UX](03-ui-ux.md), [05 — Plano de implementação](05-plano-implementacao.md), [06 — Arquitetura](06-arquitetura.md), [07 — Regras do projeto](07-regras-do-projeto.md).

---

## Tarefa

Implementa o front-end da TimeFlow usando **exatamente** esta stack. Não adicionar bibliotecas fora desta lista sem justificação e aprovação.

## Stack obrigatória

| Categoria | Escolha | Versão | Justificação |
| --------- | ------- | ------ | ------------ |
| Framework | **React 19** + **Vite 8** (SPA) | ^19 / ^8 | Rápido, tipado, ecossistema maduro. |
| Linguagem | **TypeScript** (strict) | ^5.7 | Segurança de tipos em toda a app. |
| Roteamento | **TanStack Router** (file-based) | ^1 | Rotas tipadas, layouts/pathless, guards — ver [08 — Configuração](08-tanstack-router.md). |
| Estado servidor | **TanStack Query** | ^5 | Cache, invalidação, retry, paginação. |
| Estado cliente | **Zustand** | ^5 | Sessão, preferências de UI (vista/agenda/fuso). |
| Formulários | **react-hook-form** + **Zod** | ^7 / ^4 | Validação em tempo real partilhável com a API. |
| Estilos | **Tailwind CSS** + primitivas **Radix UI** e **Base UI** | ^3 / latest | Design system próprio, consistente e acessível, construído sobre primitivas headless. |
| Datas | **date-fns** + `Intl` | ^3 | UTC→local, formato PT-PT. |
| Cookies | **js-cookie** | ^3 | Gestão de cookies (refresh token, preferências de sessão) com `SameSite`/`Secure`. |
| PDF | **jsPDF** (+ `jspdf-autotable` se tabelas) | ^3 | Exportação de agenda do dia, eventos e relatórios em PDF. |
| HTTP | **fetch** nativo (wrapper) ou **axios** | — | Camada única com interceptores. |
| JWT decode | **jwt-decode** | ^4 | Ler `exp`/papéis do access token. |
| Ícones | **lucide-react** | latest | Linha consistente, leve. |
| Testes | **Vitest** + **Testing Library** + **Playwright** | latest | Unit + componentes + e2e. |
| Lint/format | **ESLint** (flat) + **Prettier** (+ @typescript-eslint, eslint-plugin-react-hooks) | latest | Consistência com o monorepo. |

## Estrutura do monorepo

O front-end vive em **`apps/web`** dentro do mesmo monorepo pnpm/Turborepo do backend (raiz: `/home/amiltonxavier/Desktop/www/time-flow`).

```
apps/web/
  src/
    app/            # setup: providers, router, query client, i18n (pt-PT)
    routes/         # páginas + loaders (TanStack Router)
    features/       # por domínio: auth, calendar, events, meetings,
                    # people, locations, audit, admin
      <feature>/
        api.ts        # chamadas à API (uma por feature)
        queries.ts    # hooks TanStack Query
        mutations.ts  # mutações + invalidação
        components/   # componentes específicos da feature
        schemas.ts    # schemas Zod do feature (refletem a API)
    components/     # UI reutilizável (primitivas estilizadas + componentes de domínio)
    lib/            # api client, session store, utils (date, format)
    styles/
  tests/            # unit + e2e (Playwright)
  .env.example      # VITE_API_URL, VITE_APP_NAME, VITE_SWAGGER_URL
```

Regras de dependência: `features` usam `lib` e `components`; nunca o inverso. `app` orquestra providers e rotas.

## Configuração-base (executar primeiro)

1. `pnpm create vite apps/web --template react-ts` (ou criar manualmente).
2. Adicionar ao `pnpm-workspace.yaml` (já existe) — `apps/web` é automaticamente um workspace.
3. Adicionar ao **turbo.json** do monorepo as tarefas do web (`dev`, `build`, `lint`, `typecheck`, `test`).
4. `eslint.config.mjs` do web reutilizando `@timeflow/config/eslint` (padrão do repo — ver `apps/api/eslint.config.mjs`).
5. Tailwind + primitivas Radix UI/Base UI, configurar tokens de design (Prompt 3) e criar os componentes-base estilizados do design system (Button, Input, Dialog, Table, etc.).
6. `.env.example`: `VITE_API_URL=http://localhost:3000`, `VITE_APP_NAME=TimeFlow`, `VITE_SWAGGER_URL=http://localhost:3000/docs`.
7. Proxy de dev (opcional): `/api` → `http://localhost:3000` no `vite.config.ts` para evitar CORS em dev.

## Primitivas de UI (Radix UI e Base UI)

- **Radix UI** (`@radix-ui/react-*`): primitivas headless maduras — Dialog, Popover, Dropdown Menu, Select, Tooltip, Toast, Tabs, Switch, Checkbox, Label, Progress, Slider, Separator, Collapsible, Sheet/Drawer (via Dialog primitives).
- **Base UI** (`@base-ui-components/react`): alternativa moderna e totalmente unstyled (MUI) — usar quando a API do componente for mais limpa (ex.: Select/Listbox, Menu, NumberField, Field para formulários).
- **Regra de uso**: escolher **uma** biblioteca por componente-base e mantê-la (não misturar Radix e Base UI no mesmo componente); a decisão fica documentada no componente.
- **Nada de copy-paste de componentes externos (shadcn/ui ou similar)** — o design system é construído internamente estilizando as primitivas com Tailwind, com tokens de design próprios.
- **Componentes de formulário**: react-hook-form integra com primitivas via `useController`/`ref` — criar wrappers (`lib/forms` ou `components/form`) para Input/Select/Checkbox ligados ao RHF.

## Cookies (js-cookie)

- **Refresh token**: guardar em cookie (`tf_refresh_token`) com `SameSite=Lax` (ou `Strict`), `Secure` em produção e `path=/`; ler via **js-cookie**; apagar no logout/logout-all.
- **Preferências de sessão** (opcional): fuso horário escolhido, vista da agenda preferida.
- O access token **nunca** vai para cookie/localStorage — apenas memória (variável/estado).
- Limpeza de cookies em `/login?reason=session-expired`.

## Geração de PDF (jsPDF)

- **Casos de uso**: exportar agenda do dia/semana, detalhe de evento, lista de eventos por período, pedidos pendentes.
- **Convenções**: helper único em `lib/pdf.ts` (cabeçalho com organização/logo, datas PT-PT, tabelas via `jspdf-autotable`, paginação); cada exportador vive na respetiva feature (`features/calendar/pdf.ts`, etc.).
- **Testes obrigatórios** (ver 07 — Regra 22): validar existência do ficheiro, formato (PDF/A), conteúdo essencial e dados gerados.

## Regras de implementação

1. **TypeScript strict** (`strict: true`) e tipos derivados dos schemas Zod; contratos da API tipados à mão em `features/*/api.ts` (baseados em [02 — Integração](02-integracao-api.md) e no Swagger `/docs`).
2. **Sem `any`** em produção; `unknown` + narrowing para payloads externos.
3. **Nomes PT-PT** na UI; **enums em inglês** no payload (mapeamento central em `lib/enums.ts` com rótulos PT).
4. Estados de formulário com `react-hook-form` + resolver Zod; erros de servidor mapeados para campos.
5. Rotas privadas com guard (redirect para `/login`); guardas de permissão por rota (403 se sem permissão).
6. Query Keys centralizadas (`lib/query-keys.ts`) — padrão `[entity, filters]`.
7. Invariante: **uma única instância** do TanStack QueryClient; query cache limpa no logout.
8. Acessibilidade: foco, `aria-*`, teclado — ver Prompt 3.
9. Nada de `useEffect` para dados — sempre TanStack Query.

## Scripts (apps/web/package.json)

```jsonc
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "start": "vite preview",
    "lint": "eslint src tests",
    "lint:fix": "eslint src tests --fix",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }
}
```

## Testes

- **Unit (Vitest)**: `lib` (formatação de datas, mapeamento enums, session store) e helpers de cálculo de ocupação (replicar `event-occupation` para a pintura da agenda).
- **Componentes (Testing Library)**: formulário de evento (validação), drawer de ações por estado, badges.
- **E2E (Playwright)**: login → criar evento → conflito → postergar; aprovação de pedido de reunião; isolamento entre dois utilizadores de organizações diferentes.
- Rodar contra a API real (`docker compose up -d` + seed) com `VITE_API_URL=http://localhost:3000`.

## Integração CI/local

- `pnpm dev` (raiz via turbo) executa backend e web em paralelo.
- `pnpm typecheck`, `pnpm lint`, `pnpm test` na raiz cobrem os dois apps.
- A API expõe Swagger em `/docs` para consulta de contratos durante o desenvolvimento.

## Não usar

- Redux, MobX (usar Zustand).
- Next.js/Nuxt (é SPA Vite).
- **shadcn/ui e qualquer CLI/copy-paste de componentes** — o design system é interno, sobre Radix UI e Base UI.
- Axios obrigatório? Não — fetch wrapper basta (axios só se preferência do autor).
- Bibliotecas de calendário pesadas (FullCalendar etc.) — implementar timeline própria com componentes do design system; se necessário justificar.
- i18n multi-idioma — apenas PT-PT por agora (estrutura pronta para expandir se desejado).
- Outras bibliotecas de cookies (universal-cookie) — usar **js-cookie**.
- Bibliotecas de PDF alternativas (pdfmake, react-pdf) — usar **jsPDF**. Para formulários/pdf preenchíveis, reavaliar com justificação.