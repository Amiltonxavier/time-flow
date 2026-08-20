# TimeFlow

Plataforma profissional de gestão de agendas e linha temporal. O **evento** é a entidade central; a **reunião** é uma especialização (`Event.type = MEETING`). Backend em Fastify + TypeScript + Prisma + Redis, organizado como monorepo pnpm/Turborepo.

## Documentação de workflows

Explicação detalhada de cada fluxo da aplicação em [`docs/`](docs/):

| Doc                                              | Conteúdo                                            |
| ------------------------------------------------ | --------------------------------------------------- |
| [00 — Visão geral e arquitetura](docs/00-visao-geral.md) | Arquitetura, módulos e conceitos transversais |
| [01 — Fluxo de autenticação](docs/01-fluxo-autenticacao.md) | Registo, login, refresh, logout, password |
| [02 — Ciclo de vida dos eventos](docs/02-fluxo-eventos.md) | Estados, ocupação, margens, conflitos, postergar/reagendar |
| [03 — Agendamento e disponibilidade](docs/03-fluxo-agendamento.md) | Janelas livres, slots, verificação de conflito |
| [04 — Pedidos de reunião](docs/04-fluxo-pedidos-reuniao.md) | Aprovação com lock, recusa, reagendamento, expiração |
| [05 — Multi-tenancy e RBAC](docs/05-multitenancy-rbac.md) | Isolamento por organização, papéis e permissões |
| [06 — Auditoria](docs/06-auditoria.md) | Ações registadas e como consultar |

## Prompts para construir o front-end

Prompts completos (para agentes de IA / equipa) em [`prompts/`](prompts/):

| Prompt | Conteúdo |
| ------ | -------- |
| [01 — Funcionamento e regras de negócio](prompts/01-funcionamento-regras-negocio.md) | Domínio, máquina de estados, ocupação, conflitos, pedidos, papéis |
| [02 — Integração com a API](prompts/02-integracao-api.md) | Contratos, endpoints, autenticação, erros, estado dos dados |
| [03 — UI/UX](prompts/03-ui-ux.md) | Ecrãs, interações, design system, acessibilidade, PT-PT |
| [04 — Ferramentas e stack](prompts/04-ferramentas-stack.md) | React+Vite, TanStack Query, Zustand, Tailwind, Radix UI + Base UI, js-cookie, jsPDF, testes |
| [05 — Plano de implementação](prompts/05-plano-implementacao.md) | Fases, critérios de aceitação, riscos |
| [06 — Arquitetura](prompts/06-arquitetura.md) | Feature-Driven Architecture, camadas, fluxo de dados, decisões |
| [07 — Regras do projeto](prompts/07-regras-do-projeto.md) | 25 regras obrigatórias de arquitetura, código, testes e documentação |
| [08 — Configuração do TanStack Router](prompts/08-tanstack-router.md) | File-based routing: rotas, layouts, pathless (`_`), co-locação (`-`), guards |

## Stack

| Camada      | Tecnologia                                        |
| ----------- | ------------------------------------------------- |
| API         | Fastify v5, TypeScript, Zod v4                    |
| Base dados  | PostgreSQL 16 (Prisma ORM v6)                     |
| Cache/Redis | Redis 7 (ioredis) — sessões de refresh token      |
| Autenticação| JWT access + refresh, argon2id (@node-rs/argon2)  |
| Testes      | Vitest (unit, integração, e2e)                    |
| Infra       | Docker Compose, imagem multi-stage                |

## Estrutura

```
apps/api            # API REST (Fastify)
  prisma/           # Schema, migrações e seed
  src/modules/      # Módulos: auth, users, roles, people, calendars,
                    # events, locations, availability, scheduling,
                    # meeting-requests, audit-logs, health
  tests/            # unit, integração e e2e (Vitest)
packages/config     # Configs partilhadas (ESLint, Prettier, TS)
packages/types      # Tipos e constantes de domínio partilhados
packages/validation # Schemas Zod partilhados
```

## Pré-requisitos

- Node.js >= 22 e pnpm (`corepack enable`)
- Docker + Docker Compose (ou PostgreSQL e Redis locais)

## Instalação

```bash
pnpm install
cp .env.example .env        # preencher segredos (mín. 32 chars)
docker compose up -d postgres redis
pnpm --filter @timeflow/api db:migrate:deploy
pnpm --filter @timeflow/api db:seed
```

## Variáveis de ambiente

Copie `.env.example` para `.env`:

| Variável                  | Descrição                                  |
| ------------------------- | ------------------------------------------ |
| `DATABASE_URL`            | URL PostgreSQL (obrigatória)               |
| `REDIS_URL`               | URL Redis (default `redis://localhost:6379`) |
| `JWT_SECRET`              | Segredo access token (mín. 32 chars)       |
| `REFRESH_TOKEN_SECRET`    | Segredo refresh token (mín. 32 chars)      |
| `JWT_EXPIRES_IN`          | Ex.: `15m`                                 |
| `REFRESH_TOKEN_EXPIRES_IN`| Ex.: `7d`                                  |
| `CORS_ORIGIN`             | Origem permitida (default `*`)             |
| `RATE_LIMIT_MAX`          | Limite por janela (default 100)            |
| `RATE_LIMIT_WINDOW`       | Janela do rate limit (default `1 minute`)  |
| `SWAGGER_ENABLED`         | `true`/`false` — ativa `/docs`             |
| `HOST` / `PORT`           | Endereço de escuta (default `0.0.0.0:3000`)|

## Docker (modo recomendado)

```bash
docker compose up -d --build
```

O entrypoint da API aplica as migrações e (com `SEED_ON_START=true`) o seed automaticamente.

Verificação:

```bash
curl http://localhost:3000/health          # liveness
curl http://localhost:3000/health/ready    # readiness (postgres + redis)
curl http://localhost:3000/docs            # Swagger UI
```

Utilizadores do seed:

| Email                  | Password   | Papel        |
| ---------------------- | ---------- | ------------ |
| `admin@timeflow.dev`   | `admin1234`| SUPER_ADMIN  |
| `maria@timeflow.dev`   | `maria1234`| SECRETARY    |

## API

Documentação interativa em `/docs` (Swagger UI). Prefixo: `/api/v1`.

Principais recursos:

- `POST /api/v1/auth/login` — autenticação (JWT + refresh token)
- `POST /api/v1/auth/refresh` — renovar sessão
- `/api/v1/calendars`, `/api/v1/events`, `/api/v1/locations` — CRUD com multi-tenancy estrito
- `POST /api/v1/events` — criação com proteção de conflitos (advisory lock por calendário + re-check em transação + optimistic locking)
- `/api/v1/availability` e `/api/v1/availability/next` — disponibilidade e próximo horário livre
- `/api/v1/meeting-requests` — pedidos de reunião com aprovação
- `/api/v1/audit-logs` — auditoria

## Conceitos-chave

- **Ocupação de um evento**: do `startAt − preparationMargin` até `endAt + closingMargin`. O `delayMargin` é tolerância operacional (não bloqueia slots).
- **Estados de evento**: `CONFIRMED`, `CANCELLED`, `COMPLETED`. `RESCHEDULED`/`POSTPONED` são **operações** (mantêm `CONFIRMED` + histórico/motivo), não estados.
- **Multi-tenancy**: cada organização é estrita; `CalendarAccess` controla o acesso por agenda; todas as queries são filtradas por `organizationId`.
- **Auditoria**: registo de ações sensíveis (login, criação/atualização/cancelamento, mudanças de estado) com `actorId`, IP e motivo.

## Desenvolvimento

```bash
pnpm dev            # API com watch (tsx)
pnpm test           # todos os testes (requer Postgres + Redis)
pnpm typecheck      # typecheck do monorepo
pnpm lint           # ESLint flat config partilhada
pnpm build          # build Turbo (packages + API)
```

Testes: os testes de integração usam a base `timeflow_test` (criada no `global-setup`) e um Redis local; não é preciso Docker para os testes se tiver Postgres/Redis locais.

## Roadmap

- Web app (cliente oficial) com autenticação por refresh token
- Notificações (WebSocket/SSE) e convites
- Regras de aprovação por tipo de evento
- Relatórios de ocupação e carga