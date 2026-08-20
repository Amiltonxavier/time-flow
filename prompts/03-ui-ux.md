# Prompt 3 — UI/UX da TimeFlow

> Este documento define o design de interação, ecrãs e componentes. Leia também: [01 — Funcionamento e regras de negócio](01-funcionamento-regras-negocio.md), [02 — Integração com a API](02-integracao-api.md), [04 — Ferramentas e stack](04-ferramentas-stack.md), [05 — Plano de implementação](05-plano-implementacao.md), [06 — Arquitetura](06-arquitetura.md), [07 — Regras do projeto](07-regras-do-projeto.md).

---

## Tarefa

Desenha e implementa a interface da TimeFlow: plataforma **profissional e sóbria** de gestão de agendas, otimizada para trabalho contínuo em desktop (secretárias/rececionistas), mas com layout responsivo aceitável. **Idioma: português (PT-PT) em 100% da interface.**

## Identidade visual

- **Estilo**: institucional, limpo, densidade média-alta (informação útil sem ruído). Referência: ferramentas de produtividade tipo Google Calendar / Outlook / Notion.
- **Paleta**: base neutra (branco/giz e tons de cinza), uma cor de marca (azul-profissional ou verde-institucional) + semânticas: sucesso (verde), aviso (âmbar), perigo (vermelho). Conflitos destacados em vermelho-âmbar.
- **Tipografia**: sistema (Inter ou similar) com hierarquia clara (título de página, secção, corpo, caption).
- **Dark mode**: opcional (respeitar `prefers-color-scheme`), sem ser requisito inicial.
- **Acessibilidade**: contraste AA, foco visível, navegação por teclado total, `aria-label` em ações icónicas, mensagens de erro anunciadas (`role="alert"`).

## Estrutura da aplicação

```
┌──────────────────────────────────────────────────────────────┐
│  Sidebar            │  Header (título + ações + perfil)      │
│  Navegação          ├────────────────────────────────────────┤
│  (itens por papel)  │                                        │
│                     │  Conteúdo (rotas)                      │
│                     │                                        │
│                     │                                        │
└─────────────────────┴────────────────────────────────────────┘
   Footer/estado: ligação à API, versão
```

- **Sidebar**: Dashboard, Agenda, Pedidos de reunião (badge com pendentes), Pessoas, Locais, Auditoria, Utilizadores, Papéis e permissões. Itens **filtrados por permissão** (ex.: Auditoria só com `audit:read`; Utilizadores só com `user:read`).
- **Header**: título da página, ações contextuais principais (ex.: "+ Novo evento"), avatar + menu do utilizador (perfil, terminar sessão).
- **Navegação rápida de agenda**: data atual, botão "Hoje", seletor de vista (dia/semana/mês/lista), navegação ◀ ▶.

## Ecrãs

### 1. Login

- Email + password, botão "Entrar", link "Recuperar password".
- Erros inline; aviso de sessão expirada (`?reason=session-expired`).
- Sem registo público (apenas admin cria utilizadores) — o ecrã de registo pode ser omitido.

### 2. Dashboard (Hoje)

- Greeting com nome e data.
- **Próximos eventos** (próximas 24h) em cartões compactos: hora, título, tipo (ícone), agenda, local, estado.
- **Pedidos pendentes** (se `meeting-request:approve`): lista com aprovar/recusar rápidos.
- Atalhos: "Agendar reunião", "Ver agenda de hoje".

### 3. Agenda (timeline) — o ecrã central

- **Vistas**: Dia (linha do tempo com horas, granularidade 15min), Semana (colunas por dia), Mês (grade), Lista (tabela paginada com filtros).
- **Pintura de ocupação real**: cada evento ocupa `startAt − preparationMargin` → `endAt + closingMargin` (margens pintadas com tom mais claro; corpo com cor do tipo). `delayMargin` não aparece.
- **Cores por tipo de evento** com legenda; `BLOCK`/`RESERVED_TIME` com padrão "bloqueado" (riscas/tramado).
- **Interação**:
  - Clique num evento → painel lateral (drawer) com detalhes, histórico e ações por estado (confirmar/iniciar/completar/cancelar/postergar/reagendar).
  - Clique num espaço vazio → "novo evento" com horário pré-preenchido (arrastar para definir intervalo em Dia/Semana).
  - Duplo clique / arrastar para mover: **não** implementar (edição de horário é operação com motivo) — apenas formulário.
- **Filtros**: por agenda (multi-select), tipo, estado, local.
- **Eventos privados** visíveis como "Indisponível" (com cadeado) para quem não tem escopo write.

### 4. Formulário de evento (modal ou página)

Campos: Agenda (select), Título, Tipo (select com ícones), Local, Início/Fim (datetime), Duração estimada (opcional), Margens (preparação/fecho/atraso, com default 15/15/10), Prioridade, Privado (switch), Permite sobreposição (switch), Descrição, Participantes (adicionar interno/pessoa/externo/convidado com estado).

- **Validação em tempo real** (Zod + react-hook-form): título obrigatório, fim > início, margens ≥ 0, motivo ≥ 3 chars nas operações.
- Botão **"Verificar conflito"** (usa `POST /scheduling/check-conflict`) com aviso inline.
- Na resposta `EVENT_CONFLICT`: banner vermelho com os conflitos (`details[]`) e botão "Ver horários livres" (abre disponibilidade).
- Em `EVENT_CONCURRENT_MODIFICATION`: diálogo "Alterado noutro lugar — recarregar?" com preservação do rascunho.

### 5. Drawer de evento

- Resumo (título, tipo, horário com margens visíveis, estado badge, prioridade, local, participantes, privacidade).
- Aba **Histórico**: linha do tempo (ação, ator, data, motivo).
- Ações contextuais por estado (ver máquina de estados no Prompt 1):
  - DRAFT/REQUESTED → "Confirmar"
  - CONFIRMED → "Iniciar", "Completar", "Cancelar", "Postergar", "Reagendar"
  - IN_PROGRESS → "Completar", "Cancelar"
  - Terminais → sem ações (apenas ver).
- Cancelar/Postergar/Reagendar abrem formulário com **motivo obrigatório**.

### 6. Pedidos de reunião

- Lista com filtros por estado (Pendentes com badge, Aprovados, Recusados, Expirados, Cancelados).
- Detalhe: proposta (horário, slots sugeridos, expiração), botões Aprovar/Recusar (com motivo)/Reagendar/Cancelar.
- Aprovar → confirmação e navegação para o evento criado.

### 7. Pessoas

- Tabela (nome, papel, email, status) + pesquisa; detalhe com agendas e **acessos** (conceder/revogar por utilizador com escopo read/write).
- CRUD com formulário (nome, email, telefone, papel, agendas).

### 8. Locais

- Tabela (nome, tipo, capacidade, ativo) + CRUD.

### 9. Auditoria (audit:read)

- Tabela paginada: data/hora, ação (badge), recurso, ator, IP, user-agent (tooltip).
- Filtros: ação, recurso, ator.

### 10. Utilizadores (admin)

- Tabela (nome, email, papéis, status) + criar/editar com atribuição de papéis; ativar/suspender.

### 11. Papéis e permissões (admin)

- Matriz papel × permissão (read-only para papéis de sistema; edição para personalizados).

### 12. Disponibilidade

- Pedido: pessoa/agenda + intervalo + duração + margens → resultado com slots livres clicáveis ("Agendar aqui" pré-preenche o formulário).
- Próximo horário livre: botão que navega para o resultado.

## Estados de UI obrigatórios

- **Loading**: skeletons (tabelas/linhas do tempo) e spinners pequenos em botões de ação; nunca tela branca.
- **Vazio**: ilustração/ícone + texto útil ("Sem eventos neste dia") + ação de criação.
- **Erro**: página/estado com mensagem (código) + "Tentar novamente"; erro de rede distinto.
- **Parcial**: se uma agenda falha a carregar, mostrar o resto com aviso discreto.
- **Sessão**: timeout sem aviso → refresh silencioso; falha → ecrã de login com motivo.

## Interações e micro-detalhes

- Teclas: `N` novo evento (na agenda), `Esc` fecha modais/drawers, `T` hoje, setas ◀ ▶ dias.
- Toast (Sonner)/banner para sucessos ("Evento criado", "Pedido aprovado — evento criado") e erros com ação quando aplicável.
- Confirmações destrutivas (cancelar evento, recusar pedido, apagar pessoa) com diálogo e motivo quando aplicável.
- Badges de estado com cores fixas e texto PT: Rascunho, Solicitado, Confirmado, Em curso, Concluído, Cancelado, Não compareceu; pedidos: Pendente, Aprovado, Recusado, Cancelado, Expirado.
- Datas formatadas com `Intl.DateTimeFormat('pt-PT')` (dd/MM/yyyy, HH:mm, "segunda-feira, 20 de agosto").
- Unidades: minutos para margens; "15 min" em placeholders.

## Design system

- Componentes base do design system (primitivas **Radix UI** + **Base UI** estilizadas com Tailwind — ver [04 — Ferramentas](04-ferramentas-stack.md)): Button, Input, Select, Dialog, Drawer/Sheet, Table (base; tabelas ricas com **DataTables**), Badge, Card, Tabs, Tooltip, Dropdown, Skeleton, Calendar (date picker), Popover; **toasts via Sonner**.
- Tokens de design (Tailwind CSS variables): `--background`, `--foreground`, `--primary`, `--destructive`, `--muted`, `--border`, etc.
- Nomes de entidades em PT na UI mas **sempre** valores-enum em inglês na API (`type: "MEETING"` → rótulo "Reunião").

## Não fazer

- Não usar ícones sem rótulo (sempre tooltip/aria-label).
- Não bloquear a página em loading full-screen para chamadas de fundo.
- Não mostrar `requestId`/erros técnicos crus ao utilizador (logar no console em dev).
- Não criar telas de onboarding/landing page.