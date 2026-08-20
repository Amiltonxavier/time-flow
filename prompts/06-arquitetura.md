# Prompt 6 — Arquitetura do front-end (Feature-Driven)

> Este documento define a arquitetura do front-end da TimeFlow, baseada em **Feature-Driven Architecture**. É de leitura obrigatória antes de qualquer implementação. Leia também: [01 — Funcionamento e regras de negócio](01-funcionamento-regras-negocio.md), [04 — Ferramentas e stack](04-ferramentas-stack.md), [07 — Regras do projeto](07-regras-do-projeto.md).

---

## Princípio fundamental

> **Feature primeiro, tecnologia depois. Domínio primeiro, organização técnica depois.**

O código é organizado por **domínio/feature**, não por tipo técnico global. Uma feature concentra os seus componentes, hooks, serviços, tipos, schemas, páginas e regras de negócio. O que for genuinamente partilhado fica em camadas partilhadas (`shared`, `components`, `lib`, `utils`).

Estas regras estão consolidadas no documento [07 — Regras do projeto](07-regras-do-projeto.md) (25 regras). A arquitetura abaixo **implementa** essas regras.

## Camadas

```
┌────────────────────────────────────────────────────────────────┐
│  app/                orquestração (router, providers, layout)   │
├────────────────────────────────────────────────────────────────┤
│  features/<feature>/    DOMÍNIO — cada feature é autónoma       │
│    api.ts · queries · mutations · schemas · types · services   │
│    components/ · hooks/ · pages/ · helpers/ · pdf/             │
├────────────────────────────────────────────────────────────────┤
│  shared/  (components/, hooks/, services/, utils/, schemas/)   │
│  lib/     (api client, session, query-keys, date, enums, pdf)  │
└────────────────────────────────────────────────────────────────┘
```

**Regra de dependência (Regra 12):** `app → features → shared/lib`. Uma feature **não** depende dos detalhes internos de outra; comunica por interfaces/serviços públicos (`index.ts`). Camadas inferiores nunca importam de superiores.

## Features (domínios do produto)

| Feature | Domínio | Depende de (público) |
| ------- | ------- | -------------------- |
| `auth` | login, sessão, recuperação de password | `lib` (api, session) |
| `dashboard` | hoje, próximos eventos, pendentes | `events`, `meeting-requests` (público) |
| `calendar` | agenda/timeline (dia/semana/mês/lista), pintura de ocupação, export PDF | `events`, `availability` |
| `events` | formulário, drawer, operações de estado, histórico | `calendar` (tipos), `people`, `locations` |
| `meeting-requests` | pedidos + aprovação | `events` (cria evento), `calendar` |
| `availability` | slots livres, próximo horário, check-conflict | `calendar`, `people` |
| `people` | CRUD + CalendarAccess | `calendar` (tipos) |
| `locations` | CRUD de locais | — |
| `admin` | utilizadores, papéis, permissões, auditoria | — |

> A **página/rota** pertence à feature do domínio (Regra 11). Ex.: `/agenda` → `features/calendar/pages`, `/pedidos` → `features/meeting-requests/pages`. As rotas são declaradas com **TanStack Router (file-based)** — convenções `_` (pathless), `-` (co-locação) e guards em [08 — Configuração do TanStack Router](08-tanstack-router.md).

## Estrutura interna de uma feature

```
features/events/
  api.ts            # chamadas HTTP do domínio (só esta camada toca a API da feature)
  queries.ts        # hooks de consulta (TanStack Query)
  mutations.ts      # hooks de mutação + invalidação de cache
  schemas.ts        # schemas Zod do domínio (refletem a API)
  types.ts          # tipos do domínio (API ≠ UI quando responsabilidades diferirem)
  services.ts       # regras de domínio / transformações (ex.: ocupação para UI)
  components/       # componentes específicos da feature
  hooks/            # hooks específicos (sem duplicar chamadas à API)
  pages/            # páginas/rotas do domínio
  helpers/          # helpers específicos do domínio
  pdf/              # exportadores PDF específicos
  index.ts          # API pública da feature (o que as outras features podem importar)
```

- **`index.ts`** é o único ponto de entrada público (Regra 13) — componentes/hooks/serviços internos ficam privados.
- **Schemas específicos ficam na feature** (Regra 9); schemas partilhados vão para `shared/schemas` só com reutilização real.
- **Tipos específicos ficam na feature** (Regra 8); tipos de API não são confundidos com tipos de UI.

## Fluxo de dados

```
Página (feature) ──▶ hooks (queries/mutations) ──▶ api.ts ──▶ lib/api-client (fetch + auth + erros)
      │                                                  ▲
      │            service (transform/regra de domínio) ──┘
      ▼
 componentes (apresentação pura) ◀── estado (TanStack Query / Zustand / local)
```

1. **Consultas** — TanStack Query com Query Keys centralizadas em `lib/query-keys.ts`.
2. **Mutações** — `mutations.ts` chama `api.ts` e invalida as chaves afetadas (ex.: criar evento → invalidar `['events']` e `['availability']`).
3. **Transformações** — lógica de domínio (ex.: calcular ocupação para pintar a timeline) vive em `services.ts`/`helpers` da feature, nunca no componente (Regra 15).
4. **Estado** — o mais próximo do uso (Regra 14): estado local (useState/useReducer) para UI efémera; Zustand só para sessão/preferências; o resto é cache de servidor.
5. **Nunca** chamar HTTP a partir de um componente diretamente (Regra 7) — sempre pela camada `api.ts` da feature.

## Camadas partilhadas (só com reutilização real)

| Caminho | Contém | Exemplo |
| ------- | ------ | ------- |
| `lib/api-client.ts` | cliente HTTP único + interceptores (auth, erro, 401/refresh, 429) | — |
| `lib/session.ts` | store Zustand de sessão + cookies (js-cookie) | — |
| `lib/query-keys.ts` | chaves de cache centralizadas | — |
| `lib/date.ts` | formatação UTC→local PT-PT (date-fns + Intl) | — |
| `lib/enums.ts` | rótulos PT-PT para enums da API | `type "MEETING" → "Reunião"` |
| `lib/pdf.ts` | base de exportação PDF (jsPDF) + cabeçalho/paginação | — |
| `shared/components/` | componentes usados por ≥2 features | `EventBadge`, `DateTimePicker`, `DataTable` |
| `shared/hooks/` | hooks usados por ≥2 features | `useDebounce`, `useMediaQuery` |
| `shared/services/` | serviços transversais reais | logging, relógio (agora) |
| `shared/utils/` | funções genéricas puras | `cn()`, `clamp`, `formatDuration` |
| `shared/schemas/` | schemas partilhados (ex.: paginação) | — |

**Regra 2/23:** um componente/hook/serviço específico **nunca** entra numa pasta global. Antes de criar código partilhado, confirmar reutilização real — não abstração prematura (Regra 16).

## Convenções de código (resumo das Regras 3–5)

- **Ficheiros e pastas**: `kebab-case` (`event-form.tsx`, `meeting-request-list.tsx`), sem camelCase/PascalCase em nomes de ficheiros, sem acentos/espaços.
- **Componentes**: um por ficheiro, responsabilidade única, composição > duplicação, sem regras de negócio na apresentação.
- **Hooks**: `use<Algo>` em kebab-case (`use-event-form.ts`), consultas separadas de mutações quando melhora a clareza.
- **Serviços**: encapsulam API/integrações; componentes não fazem HTTP direto.
- **Páginas**: composição + integração; a lógica de negócio fica nos serviços/hooks da feature.

## Regras de qualidade (resumo das Regras 20–22)

- Cobertura mínima **> 80%**; testes de comportamento, não de implementação.
- Toda funcionalidade que gera ficheiros (PDF) tem testes de saída: existência, formato, conteúdo essencial, dados.
- Toda regra de negócio relevante tem teste.

## Decisões arquiteturais registadas

| Decisão | Escolha | Justificação |
| ------- | ------- | ------------ |
| Organização | Feature-Driven | Domínio é o critério principal; escala com o produto. |
| Primitivas UI | Radix UI + Base UI (uma por componente-base) | Headless, acessíveis; design system interno em Tailwind (sem shadcn). |
| Estado servidor | TanStack Query | Cache, invalidação e retry sem código manual. |
| Estado cliente | Zustand (só sessão/preferências) | Leve; resto é cache de servidor. |
| Sessão | access em memória + refresh em cookie (js-cookie) | Segurança: access token nunca persiste no browser. |
| PDF | jsPDF + jspdf-autotable | Leve, client-side, testável. |
| Datas | date-fns + Intl (PT-PT) | Precisão UTC→local. |

## Não fazer (violações desta arquitetura)

- Criar pastas globais de componentes/hooks/serviços de todas as features (Regra 23).
- Importar `features/a/componentes-internos` a partir da feature B (Regra 12) — usar `index.ts` público.
- Chamadas HTTP diretas em componentes.
- Duplicar schemas de validação entre feature e API sem fonte única.
- Colocar lógica de transformação da API em páginas.
- Adicionar bibliotecas sem justificação (Regra 18).