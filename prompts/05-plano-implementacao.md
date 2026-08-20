# Prompt 5 — Arquitetura e plano de implementação do front-end

> Este documento define a ordem de trabalho e os critérios de aceitação. Leia também: [01 — Funcionamento e regras de negócio](01-funcionamento-regras-negocio.md), [02 — Integração com a API](02-integracao-api.md), [03 — UI/UX](03-ui-ux.md), [04 — Ferramentas e stack](04-ferramentas-stack.md), [06 — Arquitetura](06-arquitetura.md), [07 — Regras do projeto](07-regras-do-projeto.md).

---

## Tarefa

Implementa o front-end da TimeFlow em **fases incrementais** (cada fase termina com a app a compilar, testar e correr). O backend está funcional via `docker compose up -d` (Postgres + Redis + API na porta 3000, com seed).

## Fase 0 — Fundação (1–2 dias)

**Objetivo**: apps/web a correr, ligado ao backend.

- [ ] Scaffold React + Vite + TS strict em `apps/web` (ver Prompt 4).
- [ ] Tailwind + primitivas Radix UI/Base UI configurados com tokens de design (design system interno).
- [ ] Router com rotas vazias por ecrã; layout shell (Sidebar + Header) com navegação por papel.
- [ ] TanStack Query client + Zustand (session store) + api client com interceptores (auth, erro, 401/refresh, 429).
- [ ] `.env.example` + proxy dev.
- [ ] ESLint/Prettier/turbo tasks integrados no monorepo.
- [ ] Vitest + Playwright instalados com smoke test.

**Aceite quando**: `pnpm dev` abre a app, `/health/ready` do backend é consultável a partir da app, lint/typecheck/test passam.

## Fase 1 — Autenticação e sessão

- [ ] Ecrã de login (email/password) + recuperação de password (token em dev).
- [ ] Fluxo completo: login → guarda refresh no localStorage + access em memória → `/auth/me` para perfil.
- [ ] Refresh silencioso com fila única; logout (e logout-all); expiração de sessão → `/login?reason=session-expired`.
- [ ] Guard de rota privada; redireção para a rota pretendida após login (`redirect` param).

**Aceite quando**: login com `admin@timeflow.dev`/`admin1234` e `maria@timeflow.dev`/`maria1234` funciona; refresh não perde a sessão a meio do trabalho; e2e de login passa.

## Fase 2 — Agenda (timeline) — o coração da app

- [ ] Vista **Dia** (linha do tempo 15min) com pintura de ocupação real (margens).
- [ ] Vista **Semana** (colunas) e **Mês** (grade) e **Lista** (tabela paginada).
- [ ] Navegação ◀ ▶ / Hoje / escolha de data; filtros por agenda/tipo/estado/local.
- [ ] Drawer de evento com resumo, histórico e ações por estado.
- [ ] Eventos privados mascarados ("Indisponível") para leitores.
- [ ] Clicar em espaço vazio → formulário de novo evento com horário pré-preenchido.

**Aceite quando**: os 11 eventos do seed aparecem com ocupação correta (margens visíveis); navegar entre dias/semanas não re-faz fetch desnecessário (cache); uma agenda com acesso `read` mostra eventos privados mascarados.

## Fase 3 — Formulário de eventos + operações de estado

- [ ] Formulário completo (Prompt 3) com validação react-hook-form + Zod e verificação de conflito.
- [ ] Criar evento (DRAFT); confirmar/start/complete/cancel/postpone/reschedule com motivo obrigatório.
- [ ] Tratamento de `EVENT_CONFLICT` (banner + detalhes + "Ver horários livres") e `EVENT_CONCURRENT_MODIFICATION` (diálogo).
- [ ] Histórico no drawer; badges de estado PT-PT.

**Aceite quando**: criar evento em horário livre funciona; criar em slot ocupado devolve banner de conflito; postergar mantém estado e regista motivo; eventos terminais não mostram ações.

## Fase 4 — Pessoas, Locais e Utilizadores

- [ ] CRUD de pessoas + detalhe com agendas e **CalendarAccess** (conceder/revogar read/write).
- [ ] CRUD de locais.
- [ ] CRUD de utilizadores (admin) com atribuição de papéis e ativação/suspensão.
- [ ] Mapa de papéis e permissões (read-only sistema; edição personalizados).

**Aceite quando**: secretária consegue criar pessoa e conceder acesso `write` a uma agenda a um rececionista; admin cria utilizador e atribui papel; permissões refletem-se nos itens de menu (esconder/mostrar).

## Fase 5 — Pedidos de reunião

- [ ] Lista com filtros e badge de pendentes; detalhe com proposta e slots sugeridos.
- [ ] Aprovar → cria evento e navega; recusar (motivo); reagendar proposta; cancelar (só solicitante).
- [ ] Expirados visíveis como "Expirado"; refetch periódico (60s).

**Aceite quando**: e2e de aprovação cria o evento e ele aparece na agenda; recusa regista motivo; pedido expirado não é decidível.

## Fase 6 — Dashboard, Disponibilidade e Auditoria

- [ ] Dashboard: próximos eventos + pendentes de aprovação + atalhos.
- [ ] Disponibilidade: buscar slots livres e próximo horário livre; "Agendar aqui" pré-preenche formulário.
- [ ] Auditoria (audit:read): tabela paginada com filtros.

**Aceite quando**: dashboards por papel mostram apenas o permitido; fluxo "pedir disponibilidade → agendar" funciona; auditoria lista ações do fluxo de teste.

## Fase 7 — Polimento e entrega

- [ ] Acessibilidade (teclado, contraste, aria) e responsivo básico.
- [ ] Skeletons/estados vazio/erro em todas as páginas.
- [ ] Dark mode opcional.
- [ ] Testes e2e completos (login, criar/conflito/postergar, aprovação, isolamento de tenant).
- [ ] Exportação PDF (jsPDF): agenda do dia/semana, detalhe de evento, listas — com testes de ficheiro/forma (Regra 22).
- [ ] Dockerfile/estático de produção (`vite build` → servido estático; documentar como servir junto da API ou separado).
- [ ] README do front-end e atualização do README raiz (rota de dev `pnpm dev`).

**Aceite quando**: `pnpm typecheck && pnpm lint && pnpm test && pnpm test:e2e` verdes na raiz do monorepo; `pnpm build` gera build de produção; documentação de execução atualizada.

## Critérios de aceitação globais

1. **Nada de funcionalidades fora da API** — qualquer novo endpoint = nova fase de backend.
2. **PT-PT na UI**, enums inglês no payload.
3. **Sem `any`**, TS strict, lint limpo.
4. **Multi-tenancy** respeitado em toda a UI (só dados da organização do token).
5. **Segurança no servidor** — a UI apenas esconde/omite.
6. Testes cobrem os fluxos críticos (auth, agenda, conflito, pedidos, isolamento).
7. Desempenho: consultas com cache e invalidação corretas; sem cascatas de loading.

## Riscos e decisões a validar

- **Timeline própria vs biblioteca de calendário** — começar com timeline própria (design system interno sobre Radix/Base UI); se a complexidade (arrastar, sobreposição visual) explodir, avaliar `react-big-calendar` — decisão a rever na Fase 2.
- **Rotas partilhadas com o backend** — o front dev usa proxy para `:3000`; em produção servir estático atrás de um gateway/reverso que encaminha `/api` e `/docs`.
- **Desfasamento de contratos** — consultar sempre `/docs` da API; ao detetar divergência, corrigir o front (o backend é a fonte da verdade nesta fase).