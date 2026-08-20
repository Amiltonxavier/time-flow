# Prompt 8 — Configuração do TanStack Router (File-Based Routing)

> Guia genérico e reutilizável de configuração do `@tanstack/react-router` com rotas baseadas em arquivos, aplicado ao front-end da TimeFlow (`apps/web`). Leia também: [06 — Arquitetura](06-arquitetura.md), [07 — Regras do projeto](07-regras-do-projeto.md), [04 — Ferramentas e stack](04-ferramentas-stack.md).

---

# Guia de Configuração — TanStack Router (File-Based Routing)

> Documentação genérica e reutilizável.
> Aplicável em qualquer projeto React + Vite que use `@tanstack/react-router` com rotas baseadas em arquivos (`file-based routing`).
> Os nomes usados nos exemplos (`entity`, `_protected`, `login`) são apenas ilustrativos — substitua pelo domínio do seu projeto.

---

## 1. Visão Geral

O TanStack Router gera a árvore de rotas (`route tree`) **automaticamente** a partir da estrutura de pastas e arquivos definida no diretório de rotas. Não é preciso registrar rotas manualmente: basta criar o arquivo no local correto e o plugin (durante `dev`/`build`) gera o arquivo `routeTree.gen.ts` com todo o grafo de rotas tipado.

Fluxo de trabalho:

1. Crie/edite arquivos dentro do diretório de rotas (ex.: `src/modules`).
2. O plugin Vite detecta a mudança e regenera `src/routeTree.gen.ts`.
3. Importe `routeTree` em `main.tsx` e crie o `createRouter`.
4. Navegue com `Link`, `useNavigate`, `redirect`, etc. — tudo com **tipagem completa** de path, params e search.

---

## 2. Dependências Necessárias

```jsonc
// package.json
{
  "dependencies": {
    "@tanstack/react-router": "^1.x.x",
    "@tanstack/react-router-devtools": "^1.x.x" // opcional, devtools
  },
  "devDependencies": {
    "@tanstack/router-plugin": "^1.x.x" // plugin Vite (gera o routeTree)
  }
}
```

Instalação:

```bash
npm install @tanstack/react-router
npm install -D @tanstack/router-plugin @tanstack/react-router-devtools
```

---

## 3. Configuração no `vite.config.ts`

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: "react",                      // plataforma: "react" | "solid" | "vue"...
      autoCodeSplitting: true,              // code-splitting automático por rota
      generatedRouteTree: "./src/routeTree.gen.ts", // onde o arquivo gerado fica
      routesDirectory: "./src/modules",       // diretório onde as rotas vivem
      routeToken: "layout",                 // nome do arquivo de layout
    }),
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // alias opcional, pode ser ajustado
    },
  },
});
```

### Explicação das opções

| Opção                 | Descrição                                                                                     |
| --------------------- | --------------------------------------------------------------------------------------------- |
| `target`              | Framework alvo (`"react"` para projetos React).                                               |
| `autoCodeSplitting`   | `true` = cada rota é dividida em chunk próprio automaticamente (lazy por padrão).             |
| `generatedRouteTree`  | Caminho do arquivo **gerado**. Nunca edite manualmente — será sobrescrito a cada alteração.   |
| `routesDirectory`     | Pasta raiz onde os arquivos de rota são lidos (ex.: `src/modules`).                             |
| `routeToken`          | Nome do arquivo que representa uma rota de **layout** (padrão: `layout.tsx`).                 |

> **Observação:** `routeToken: "layout"` já é o valor padrão do plugin. Foi explicitado por clareza. Se preferir outro token (ex.: `-layout.tsx`), basta trocar o valor.

---

## 4. Convenções de Pastas e Arquivos (Regras de Nomeação)

Tudo abaixo acontece **dentro do diretório de rotas** (`src/modules`).

### 4.1 `__root.tsx` — Rota raiz (obrigatória)

Único arquivo especial: representa a raiz de toda a aplicação. Fica sempre na raiz do diretório de rotas e usa `createRootRouteWithContext`.

```tsx
// src/modules/__root.tsx
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";

export type RouterContext = {
  queryClient: QueryClient;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  notFoundComponent: () => <NotFound />, // componente de 404 global
});

function RootComponent() {
  return <Outlet />;
}
```

### 4.2 `index.tsx` — Componente da rota

Cada rota é definida por um `index.tsx` dentro de uma pasta. O caminho da URL é derivado do caminho da pasta (ignorando as convenções `_` e `-`).

```tsx
// src/modules/entity/index.tsx → URL: /entity
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/entity/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <h1>Entidade</h1>;
}
```

### 4.3 `layout.tsx` — Rota de layout

Qualquer pasta pode conter um `layout.tsx` (token configurado no Vite). Ele agrupa filhos dentro de um layout compartilhado.

```tsx
// src/modules/_protected/layout.tsx → layout de todas as rotas protegidas
import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected")({
  component: Layout,
});

function Layout() {
  return (
    <div>
      <Sidebar />
      <Outlet /> {/* filhos renderizam aqui */}
    </div>
  );
}
```

### 4.4 `$param` — Segmentos dinâmicos

Pastas ou arquivos iniciados com `$` viram **parâmetros de rota**. O valor fica acessível via `Route.useParams()`.

```tsx
// src/modules/entity/$id/index.tsx → URL: /entity/123
export const Route = createFileRoute("/entity/$id/")();

function RouteComponent() {
  const { id } = Route.useParams();
  return <h1>Entidade {id}</h1>;
}
```

---

## 5. A Regra do `_` (Underscore) — Rotas sem Path (Pathless Routes)

### O que é

Pastas **precedidas de `_`** (`_protected`, `_dashboard`, `_signin`, `_list`) são **rotas pathless**: criam um nível de layout/agrupamento **sem adicionar segmento à URL**.

### Por que usar

1. **Agrupar rotas sob um layout sem poluir a URL.**

   ```
   src/modules/
   ├── _protected/layout.tsx   → layout (autenticação, sidebar) — SEM URL
   ├── _protected/entity/index.tsx → URL real: /entity
   ├── _protected/other/index.tsx  → URL real: /other
   ```

   Sem o `_`, `/protected/entity` apareceria na URL — indesejado.

2. **Aninhar layouts sem aninhar URLs.** Em `_protected/entity/_list/layout.tsx` temos um segundo layout (guard de permissão) que vale apenas para a área da entidade, sem custo de URL.

3. **Isolamento de escopo.** Guards (`beforeLoad`), contextos e `errorComponent`/`pendingComponent` podem ser declarados num pathless e valem para todos os filhos.

### Exemplo

```
src/modules/
├── __root.tsx                        → raiz
├── _protected/layout.tsx             → layout protegido (auth)    — path: (nenhum)
├── _protected/_dashboard/index.tsx   → dashboard                   — path: /
├── _protected/entity/_list/          → sub-layout da entidade     — path: /entity
└── auth/_signin/index.tsx            → tela de login              — path: /auth
```

- `_protected` e `_dashboard` **não** aparecem na URL.
- `_list` não vira `/entity/_list` — o path é `/entity` mesmo.

> **Regra:** use `_` sempre que a pasta representar **organização/layout** e não deva gerar segmento de URL.

---

## 6. A Regra do `-` (Dash) — Pastas Não-Rota (Co-locação)

### O que é

Pastas **precedidas de `-`** (`-components`, `-services`, `-types`, `-queries`, `-hooks`, `-utils`, `-exports`, `-helpers`, `-dto`, `-schema`, `-not-found`) são **ignoradas pelo router**. Servem para co-locar arquivos auxiliares **junto da rota** sem que virem rotas.

### Por que usar

1. **Co-locação (colocation).** Tudo que pertence à página fica perto dela: componentes, hooks de query, services, tipos, utilitários. Facilita navegação e manutenção.

2. **Escopo explícito.** O prefixo `-` deixa claro que a pasta não gera rota — elimina ambiguidade e impede que o router crie rotas acidentais a partir de pastas de código.

3. **Organização padronizada dentro de cada módulo:**

   ```
   src/modules/entity/_list/
   ├── index.tsx            → rota
   ├── layout.tsx           → layout da rota (se houver)
   ├── -components/         → componentes exclusivos da página
   ├── -services/           → chamadas de API (axios, react-query)
   ├── -queries/            → hooks de query
   ├── -types/              → tipos/DTOS locais
   ├── -utils/              → helpers locais
   └── -hooks/              → hooks locais
   ```

### Convenção de nomeação interna

Dentro de `-components`, o padrão é **arquivo por componente** com nome em kebab-case (`table.tsx`, `filter.tsx`, `view/index.tsx`). Em `-services`/`-types`/`-queries`, costuma haver um `index.ts` como barrel export.

> **Regra:** pastas com `-` **nunca** geram rota. Use-as para co-locar qualquer arquivo auxiliar da página.

---

## 7. Rota index vs. Lazy (`index.tsx` + `index.lazy.tsx`)

Com `autoCodeSplitting: true`, cada rota é carregada sob demanda automaticamente. Para dividir manualmente a carga (componente grande), use o par:

```tsx
// index.tsx — definição da rota (light)
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/entity/")({
  component: RouteComponent,
  loader: () => loadData(), // dados carregam antes de renderizar
});

function RouteComponent() {
  return <SuspenseFallback />; // versão "leve"
}
```

```tsx
// index.lazy.tsx — implementação pesada (carregada sob demanda)
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/entity/")({
  component: EntityComponent,
});

function EntityComponent() {
  // implementação completa, tabelas, filtros...
}
```

> O path usado em `createLazyFileRoute` deve ser **idêntico** ao de `createFileRoute`.

---

## 8. Criação do Router (`main.tsx`)

```tsx
// src/main.tsx
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen"; // arquivo gerado — não editar

export const router = createRouter({
  routeTree,
  context: {
    auth: undefined!,       // contexto injetado em beforeLoad/loaders
    queryClient,            // exemplo: react-query
  },
  defaultPreload: "intent", // pré-carrega rota ao hover/focus de Link
});

// Registro tipado do router (obrigatório para tipagem completa)
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
```

O `context` declarado aqui deve **bater** com o tipo definido em `__root.tsx` (`createRootRouteWithContext<RouterContext>()`).

---

## 9. Padrões Comuns de Rota

### 9.1 Guard de autenticação (`beforeLoad`)

```tsx
export const Route = createFileRoute("/_protected")({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({
        to: "/auth",
        search: { redirect: location.href },
      });
    }
  },
});
```

### 9.2 Guard por permissão (layout filho)

```tsx
export const Route = createFileRoute("/_protected/entity/_list")({
  beforeLoad: ({ context }) => {
    if (context.auth.user && !hasPermission(context.auth.user, "entity.view")) {
      throw redirect({ to: "/unauthorized" });
    }
  },
});
```

### 9.3 Validação de search params (Zod)

```tsx
import { z } from "zod";

export const Route = createFileRoute("/entity/_list/")({
  validateSearch: z.object({
    page: z.number().optional(),
    query: z.string().optional(),
  }),
});
```

### 9.4 Estados de loading e erro por rota

```tsx
export const Route = createFileRoute("/_protected")({
  component: Layout,
  pendingComponent: () => <LoadingComponent />,       // durante carregamento
  errorComponent: () => <ErrorScreen retry home />,   // em caso de erro
});
```

---

## 10. Arquivo Gerado — `routeTree.gen.ts`

- Localização: `src/routeTree.gen.ts` (definida em `generatedRouteTree`).
- É **gerado automaticamente** pelo plugin a cada `dev`/`build` — nunca editar.
- Contém o grafo completo de rotas com tipagem exata (paths, params, search).
- Seu `main.tsx` importa `routeTree` dele; o `declare module "@tanstack/react-router"` garante que `Link`, `useNavigate` e `redirect` validem os paths em tempo de compilação.
- **Versionamento:** por padrão o arquivo é versionado no git (não está no `.gitignore`) para que o CI não dependa do plugin para rodar `tsc`. Se preferir não versionar, adicione `src/routeTree.gen.ts` ao `.gitignore` e gere antes do build (o plugin já faz isso).

---

## 11. Resumo Rápido das Regras

| Padrão          | Significado                              | Gera URL? | Uso típico                              |
| --------------- | ---------------------------------------- | --------- | --------------------------------------- |
| `__root.tsx`    | Rota raiz da aplicação                   | `/`       | providers, 404 global, contexto global  |
| `index.tsx`     | Componente da rota                       | Sim       | conteúdo da página                      |
| `index.lazy.tsx`| Componente lazy da rota (split manual)   | Sim       | páginas pesadas                          |
| `layout.tsx`    | Layout compartilhado dos filhos          | Sim*      | shell da página (header, sidebar, tabs) |
| `_pasta/`       | Rota pathless (layout sem URL)           | Não       | agrupamento/escopo de rotas             |
| `-pasta/`       | Pasta não-rota (co-locação)              | Não       | components, services, types, queries... |
| `$param`        | Segmento dinâmico (params)               | Sim       | `/entity/$id`                           |

\* `layout.tsx` só "gera URL" quando a pasta que o contém é uma rota normal (ex.: `auth/layout.tsx` → `/auth`). Dentro de uma pasta `_`, ele não gera URL.

### Checklist ao criar uma nova página

1. Crie a pasta em `src/modules` com nome igual ao segmento de URL desejado (ex.: `entity`, `settings`, `history`).
2. Adicione `index.tsx` com `createFileRoute("/caminho/")` exportando `Route`.
3. Se precisar de layout, adicione `layout.tsx` na pasta (ou use `_pasta` para layout sem URL).
4. Use `$param` para segmentos dinâmicos.
5. Co-loque arquivos auxiliares em pastas `-components`, `-services`, `-types`, `-queries`, `-utils`, `-hooks`.
6. Se a página for pesada, mova o componente para `index.lazy.tsx`.
7. Rode `npm run dev` — o `routeTree.gen.ts` é regenerado automaticamente.

---

## 12. Referência de Imports

```ts
import { createRouter } from "@tanstack/react-router";            // main.tsx
import { createFileRoute } from "@tanstack/react-router";         // definição de rota
import { createLazyFileRoute } from "@tanstack/react-router";     // rota lazy
import { createRootRouteWithContext } from "@tanstack/react-router"; // raiz
import { Link, useNavigate, redirect } from "@tanstack/react-router"; // navegação
```

Docs oficiais: <https://tanstack.com/router>