# Auditoria

## Informações gerais

| Propriedade | Valor |
| --- | --- |
| **Nome** | Auditoria |
| **Rota** | `/auditoria` (ficheiro de rota `src/routes/_app/auditoria/index.tsx`, renderiza `AuditLogsPage`) |
| **Tipo** | Página de leitura (registo de auditoria) com filtros — sem mutações |
| **Acesso** | Autenticado — rota aninhada em `/_app` com `authGuard`; item da sidebar condicionado à permissão `audit:read` |
| **Layout** | [AppLayout](../LAYOUTS.md) — shell flex h-dvh, sidebar desktop w-60 (≥md), header h-16, main flex-1 overflow-y-auto mb-16, MobileSidebar overlay w-64 (<md) |
| **Permissões** | `audit:read` — visibilidade do item «Auditoria» na sidebar (`app/sidebar.tsx`, ícone `History`). Sem gates adicionais no interior da página (autorização efetiva validada no servidor) |
| **Objetivo** | Consultar o registo de ações efetuadas no sistema, filtrando por entidade e por ação |
| **Ficheiros** | `src/routes/_app/auditoria/index.tsx`; `src/routes/_app/auditoria/-components/table.tsx` (`AuditLogsTable`); `src/features/admin/pages/audit-logs-page.tsx`; `src/features/admin/queries.ts` (`useAuditLogs`); `src/features/admin/api.ts` (`fetchAuditLogs`); `src/shared/constants/enums.ts`; `src/shared/utils/date.ts`; `src/app/page-title.ts` |
| **Componentes** | `PageHeader`, `Select/SelectTrigger/SelectValue/SelectContent/SelectItem`, `DataTableShared` (DataTables.net), `Badge` (dentro das células), `ErrorState`, `PageSkeleton`; ícones lucide-react via componentes partilhados (`ChevronDown`, `Check`, `TriangleAlert`) |

## Descrição geral do layout

Coluna única (`flex flex-col gap-4 p-4`) dentro da área principal do AppLayout:

1. **Cabeçalho da página** (`PageHeader`) — título «Auditoria», descrição «Registo de ações efetuadas no sistema.»; borda inferior hairline; sem ações à direita.
2. **Barra de filtros** — caixa arredondada com dois selects lado a lado: «Entidade» (recurso) e «Ação»; a filtragem é reativa (sem botão de submeter).
3. **Listagem de registos** — **sempre em tabela** (`AuditLogsTable`, DataTables.net): colunas Data e hora, Entidade, Ação, Utilizador, Recurso e Detalhes; ordenação por clique no cabeçalho, pesquisa, exportação CSV/PDF e paginação client-side (20/página).

A tabela é o componente `DataTableShared` (`shared/components/data-table.tsx`) com a configuração padrão de `core/data-table/config.ts` (idioma PT-PT, `pageLength: 20`, botões de exportação) e override `order: [[0, 'desc']]`. Ver também [DESIGN-SYSTEM](../DESIGN-SYSTEM.md#tabelas).

## Hierarquia visual

```
main (flex-1 overflow-y-auto)
└── div.flex.flex-col.gap-4.p-4
    ├── PageHeader ── «Auditoria» + descrição                    ← border-b hairline
    ├── Barra de filtros (rounded-lg, p-4, flex-wrap items-end gap-3)
    │   ├── label Entidade ── Select w-44 («Todas»)              ← AUDIT_RESOURCE_LABELS
    │   └── label Ação ────── Select w-44 («Todas»)              ← AUDIT_ACTION_LABELS
    └── AuditLogsTable (DataTableShared)
        └── .dt-container (raio 16px, borda hairline, fundo canvas)
            ├── Toolbar: [Exportar CSV] [Exportar PDF] ····· [Pesquisar: ___]
            ├── table.dataTable
            │   ├── thead ── Data e hora │ Entidade │ Ação │ Utilizador │ Recurso │ Detalhes
            │   └── tbody ── linha × N (ordenada por data desc)
            └── Footer: [Mostrar 20 ∙ paginador] «A mostrar 1–20 de N registos»
```

## Estrutura dos componentes

Conversões Tailwind→px reais do projeto (ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md)): `p-4`=16px, `gap-4`=16px, `gap-3`=12px, `gap-2`=8px, `gap-1.5`=6px, `p-6`=24px, `px-6 py-4`=24px×16px, `px-3 py-2`=12px×8px, `px-2.5 py-0.5`=10px×2px, `mt-1`=4px, `w-44`=176px, `h-11`=44px, `rounded-md`=12px, `rounded-lg`=16px.

### PageHeader (`shared/components/page-header.tsx`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Raiz | `flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline` | padding-bottom 24px; borda inferior #e5e5e5 |
| Título | `text-display-sm font-medium tracking-tight text-ink` | Inter 32px/500, lh 1.15, ls −0.016em |
| Descrição | `mt-1 text-body-md text-muted` | 4px topo; 16px/400 lh 1.55, #6a6a6a |

### Barra de filtros
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Container | `flex flex-wrap items-end gap-3 rounded-lg border border-border bg-background p-4` | raio 16px, borda #e5e5e5, fundo #fffaf0, padding 16px, quebra de linha se necessário, controlos alinhados pela base |
| Label | `flex flex-col gap-1.5 text-sm` | etiqueta 14px acima do controlo, gap 6px; `<label>` envolve o Select (associação implícita) |

### Select de filtro (`SelectTrigger` + override `w-44`)
| Parte | Classes | Resultado real |
| --- | --- | --- |
| Trigger | `flex h-11 w-full … rounded-md border border-hairline bg-canvas px-4 py-3 text-body-md text-ink` + `w-44` | altura 44px, largura 176px, raio 12px, padding-x 16px, texto 16px/400; chevron `ChevronDown` 16px #6a6a6a `aria-hidden` |
| Placeholder | `SelectValue placeholder="Todas"` | «Todas» quando sem valor (`placeholder:text-muted-soft` → #9a9a9a) |
| Conteúdo | `max-h-72 min-w-32 overflow-y-auto rounded-lg border border-hairline bg-canvas` (portal Radix, posição popper, viewport `p-1`) | máx. 288px com scroll, largura mín. 128px, raio 16px |
| Item | `rounded-md py-2 pl-8 pr-3 text-body-sm focus:bg-surface-card focus:text-ink` | padding 12px vertical, 32px esquerda (indicador), 14px/400; foco fundo #f5f0e0; check 16px quando selecionado |

Opções do filtro «Entidade» (`AUDIT_RESOURCE_LABELS`, na ordem do objeto): Evento (`EVENT`), Pedido de reunião (`MEETING_REQUEST`), Agenda (`CALENDAR`), Pessoa (`PERSON`), Local (`LOCATION`), Utilizador (`USER`), Papel (`ROLE`), Participante (`PARTICIPANT`), Autenticação (`AUTH`).

Opções do filtro «Ação» (`AUDIT_ACTION_LABELS`, na ordem do objeto): Criar (`CREATE`), Atualizar (`UPDATE`), Eliminar (`DELETE`), Iniciar sessão (`LOGIN`), Terminar sessão (`LOGOUT`), Aprovar (`APPROVE`), Recusar (`DECLINE`), Cancelar (`CANCEL`), Confirmar (`CONFIRM`), Iniciar (`START`), Concluir (`COMPLETE`), Postergar (`POSTPONE`), Reagendar (`RESCHEDULE`).

> Comportamento observável: nenhum dos selects tem opção vazia para repor «Todas» — depois de escolher um valor, o placeholder só volta a aparecer ao recarregar a página (o estado inicial é `''` em `useState`). A alteração dispara imediatamente nova query (nova `queryKey`), sem botão de aplicar/limpar.

### Tabela de registos (`AuditLogsTable` — `routes/_app/auditoria/-components/table.tsx`)

Envolve `DataTableShared` (DataTables.net) dentro do wrapper `.dt-container` (estilização em `styles/globals.css`):

| Parte | Estilo real |
| --- | --- |
| Container `.dt-container` | raio 16px, borda 1px #e5e5e5, fundo #fffaf0, `overflow: hidden`; toolbar/footer em `flex flex-wrap items-center justify-between gap-8px` com margem inferior 8px; tabela em `overflow-x-auto` |
| thead th | fundo #faf5e8, 12px/600 UPPERCASE ls +0.094em cor #6a6a6a, padding 12×16px, border-bottom hairline; clicável para ordenar |
| tbody td | 14px/400 cor #0a0a0a, padding 12×16px, border-bottom hairline |
| Paginador `.dt-paging-button` | raio 8px, borda #e5e5e5, 13px/500, padding 6×12px; página atual invertida (#0a0a0a fundo, texto branco) |
| Botões de exportação (`.btn-outline`) | raio 8px, borda #e5e5e5, 13px/600, padding 6×12px |

Colunas (ordem e larguras declaradas no componente):

| Coluna | `data` | Largura | Renderização |
| --- | --- | --- | --- |
| Data e hora | `createdAt` | 170px | `formatDateTime` → `dd/MM/yyyy HH:mm`, sem quebra de linha |
| Entidade | `resource` | 160px | `Badge tone="outline"` + tradução `AUDIT_RESOURCE_LABELS[...] ?? resource` |
| Ação | `action` | 150px | `Badge` com tom por ação (ver mapa abaixo) + tradução `AUDIT_ACTION_LABELS[...] ?? action` |
| Utilizador | `actor.name` | auto | `«nome (email)»` quando existe ator; fallback «Sistema» |
| Recurso | `resourceId` | auto | ID truncado a 20 caracteres com reticências; «—» se null |
| Detalhes | `metadata` | auto (não ordenável) | `JSON.stringify(metadata)` truncado a 120 caracteres; «—» se null |

Tons da coluna «Ação»: sucesso (`success`) CREATE/APPROVE/CONFIRM/COMPLETE; informação (`info`) UPDATE/LOGIN/START e ações desconhecidas; destrutivo (`destructive`) DELETE/DECLINE/CANCEL; aviso (`warning`) POSTPONE; neutro (`muted`) LOGOUT.

Ordenação inicial: `order: [[0, 'desc']]` — mais recentes primeiro.

## Medidas/espaçamentos

| Medida | Valor |
| --- | --- |
| Padding geral do conteúdo | 16px (`p-4`) |
| Espaçamento vertical entre blocos | 16px (`gap-4`) |
| Padding da barra de filtros | 16px (`p-4`) |
| Gap entre filtros | 12px (`gap-3`) |
| Altura dos triggers de select | 44px (`h-11`) |
| Largura dos selects | 176px (`w-44`) |
| Altura máx. do dropdown | 288px (`max-h-72`) com scroll |
| Padding das células da tabela (thead/td) | 16px horizontal × 12px vertical |
| Raio/borda do container da tabela | 16px / 1px #e5e5e5 |
| Gap entre botões de exportação | 8px (`gap-2` na toolbar) |

## Tipografia

| Elemento | Token Tailwind | Real |
| --- | --- | --- |
| Título da página | `text-display-sm font-medium` | 32px/500, lh 1.15, ls −0.016em |
| Descrição da página | `text-body-md` | 16px/400, lh 1.55 |
| Título no header do shell / tab browser | AppLayout `text-title-md`; `usePageTitle('Auditoria')` → document.title «Auditoria · TimeFlow» | 18px/600 |
| Etiquetas dos filtros | `text-sm` | 14px |
| Texto do select | `text-body-md` (trigger) / `text-body-sm` (itens) | 16px / 14px |
| Cabeçalho da tabela | thead `.dt-container` | 12px/600, uppercase, ls +0.094em |
| Células da tabela | tbody `.dt-container` | 14px/400, lh 1.55 |
| Badges | `text-caption` | 13px/500, lh 1.4 |
| Paginador/botões de exportação | `.dt-paging-button` / `.btn-outline` | 13px/500 e 13px/600 |
| Erro (ErrorState título) | `text-title-sm font-semibold` | 16px/600 |

Família: Inter (token `font-sans`).

## Cores

| Elemento | Token | Valor |
| --- | --- | --- |
| Fundo página/barra de filtros/cards/dropdown | `bg-background` / `bg-canvas` | #fffaf0 |
| Borda barra de filtros/linhas/cards/dropdown/triggers | `border-border` / `border-hairline` | #e5e5e5 |
| Texto principal | `text-ink` | #0a0a0a |
| Texto secundário (data, detalhe, labels) | `text-muted` / `text-muted-foreground` | #6a6a6a |
| Placeholder «Todas» | `placeholder:text-muted-soft` | #9a9a9a |
| Badge entidade | tone `outline` | fundo transparente, texto #0a0a0a, borda #e5e5e5 |
| Badge ação — sucesso (CREATE, APPROVE, CONFIRM, COMPLETE) | tone `success` | fundo #22c55e/15%, texto #22c55e |
| Badge ação — informação (UPDATE, LOGIN, START, desconhecidas) | tone `info` | fundo #3b82f6/15%, texto #3b82f6 |
| Badge ação — destrutiva (DELETE, DECLINE, CANCEL) | tone `destructive` | fundo #ef4444/15%, texto #ef4444 |
| Badge ação — aviso (POSTPONE) | tone `warning` | fundo #f59e0b/15%, texto #f59e0b |
| Badge ação — neutra (LOGOUT) | tone `muted` | fundo #f5f0e0, texto #6a6a6a |
| thead da tabela | `.dt-container thead th` | fundo #faf5e8 |
| Foco trigger/input | `ring-ink` | anel 2px #0a0a0a offset 2px |
| Item de dropdown em foco | `focus:bg-surface-card` | #f5f0e0 |
| Skeleton | `bg-surface-card` | #f5f0e0 |
| EmptyState | `bg-surface-soft`, ícone `text-muted-soft` | #faf5e8 / #9a9a9a |
| ErrorState | `bg-error/5`, ícone `text-error` | #ef4444 a 5% / #ef4444 |

## Tabela/listagem de registos

A listagem é **sempre uma tabela DataTables** (`AuditLogsTable`), mesmo sem resultados. Campos apresentados por coluna:

| Coluna | Origem (`AuditLog`) | Renderização |
| --- | --- | --- |
| Data e hora | `createdAt` | `formatDateTime` → `dd/MM/yyyy HH:mm` (locale pt), ordenável (desc por defeito) |
| Entidade | `resource` | Badge tone `outline` com tradução `AUDIT_RESOURCE_LABELS[...] ?? resource`; ordenável |
| Ação | `action` | Badge com tom por ação; tradução `AUDIT_ACTION_LABELS[...] ?? action`; ordenável |
| Utilizador | `actor.name` / `actor.email` | «nome (email)» quando existe ator; fallback literal «Sistema»; ordenável pelo nome |
| Recurso | `resourceId` | truncado a 20 caracteres; «—» se null; ordenável |
| Detalhes | `metadata` | `JSON.stringify` truncado a 120 caracteres; «—» se null; **não ordenável** |

Campos presentes no tipo `AuditLog` mas **não renderizados** nesta tela: `id`, `organizationId`, `actorId`, `ip`, `userAgent`, `actor.id`.

### Filtros

| Filtro | Controlo | Parâmetro enviado | Comportamento |
| --- | --- | --- | --- |
| Entidade | `Select` Radix (w-44) | `resource` | estado local `resource`; `''` → omitido da query (`resource || undefined`); mudança refaz a query de imediato |
| Ação | `Select` Radix (w-44) | `action` | estado local `action`; `''` → omitido da query (`action || undefined`); mudança refaz a query de imediato |

Sem pesquisa por texto, sem intervalo de datas, sem filtro por ator.

### Paginação

**Client-side via DataTables**: `pageLength: 20` com seletor «Mostrar _MENU_ por página» e paginador numerado (estilos `.dt-paging-button`); contador «A mostrar _START_–_END_ de _TOTAL_ registos». Nota: a query carrega no máximo 100 registos (`useAuditLogs` fixa `limit: 100`; `meta` da resposta é ignorado), pelo que acima de 100 resultados a paginação client-side só navega dentro dessa janela.

## Formulários

**Não existem formulários nem schema Zod nesta tela** — apenas os dois selects de filtro descritos acima (estado controlado com `useState`, sem validação).

## Fluxos de dados

### Leitura

| Query | Endpoint | Cache | Consumo |
| --- | --- | --- | --- |
| `useAuditLogs({ resource?, action? })` | `GET /audit-logs?resource=…&action=…&limit=100` (via `fetchAuditLogs`; parâmetros vazios omitidos por `buildQuery`) | queryKey `['audit-logs', { resource, action }]`, staleTime 30 s, envelope `{ success, data: AuditLog[], meta? }` | tabela `AuditLogsTable` |

Notas:
- O pedido passa pelo `api-client` (`API_BASE` + `API_PREFIX`), com `Authorization: Bearer`, timeout de 15 s, retry automático após refresh de token em 401 e tratamento de 429.
- Alterar qualquer filtro gera nova `queryKey` → nova busca automática (TanStack Query); não há botão «Aplicar».
- Não existem mutações nesta página (nem invalidações disparadas a partir dela).

## Componentes interativos

### Selects «Entidade» e «Ação» (Radix)
- Trigger: estados `focus-visible` (anel 2px #0a0a0a offset 2px) e `disabled` (`opacity-50 cursor-not-allowed` — nunca usado aqui); hover sem estilo dedicado.
- Dropdown: portal Radix, abre abaixo (posição popper), scroll próprio até 288px; item em foco fica com fundo #f5f0e0; item selecionado mostra `Check` 16px; navegação por teclado e fecho com ESC/overlay garantidos pelo Radix.
- Seleção: atualiza o estado → refetch imediato; valor escolhido substitui o placeholder no trigger (texto truncado `[&>span]:truncate`).

### Tabela (DataTables)
- **Ordenação**: clique no cabeçalho alterna asc/desc por coluna (exceto «Detalhes»); indicador de ordenação nativo do DataTables.
- **Pesquisa**: campo «Pesquisar:» na toolbar filtra todas as colunas em tempo real (client-side).
- **Exportação**: botões «Exportar CSV» e «Exportar PDF» exportam os registos carregados.
- **Paginador**: botões anterior/próximo/números; página atual invertida (fundo #0a0a0a).
- Células estáticas — sem hover dedicado, clique ou navegação para detalhe.

## Estados da tela

| Estado | Trigger | Renderização |
| --- | --- | --- |
| Loading inicial | `isPending` de `useAuditLogs` | `<PageSkeleton />` — container `flex flex-col gap-4 p-6`, `aria-busy="true"`, `aria-label="A carregar conteúdo"`: skeleton título `h-10 w-64 rounded-xl` (40×256px, raio 24px), dois skeletons `h-10 w-32 rounded-md` (40×128px, gap 12px), 4 linhas `h-20 w-full rounded-lg` (80px, raio 16px); todos `animate-pulse bg-surface-card` |
| Erro de carregamento | `isError` de `useAuditLogs` | `<ErrorState onRetry={() => refetch()} />` — `role="alert"`, caixa `rounded-xl bg-error/5 p-10`, TriangleAlert 40px #ef4444, mensagem «Não foi possível carregar os dados.» e botão `outline sm` «Tentar novamente» (h-32px, px-12px) |
| Vazio (com dados carregados) | `logs.length === 0` | A tabela continua renderizada; DataTables mostra a mensagem PT «Sem registos disponíveis» (ou «Não foram encontrados registos correspondentes» quando ativa pela pesquisa) dentro do `.dt-container` |
| Lista preenchida | `logs.length > 0` | Tabela com as colunas descritas, ordenada por data desc, paginada a 20 registos/página |

Nota: durante um refetch despoletado por filtro, a resposta anterior permanece visível (comportamento padrão do TanStack Query — `isPending` só na primeira carga de cada chave).

### Toasts
**Nenhum toast é disparado por esta tela.** Estilo global disponível (sonner, `app/toaster.tsx`, posição top-left, raio 16px, borda #e5e5e5, fundo #fffaf0): ver [DESIGN-SYSTEM](../DESIGN-SYSTEM.md).

## Responsividade

Apenas classes efetivamente presentes no código desta página:

| Breakpoint | Comportamento |
| --- | --- |
| <768px | Barra de filtros quebra para várias linhas (`flex-wrap`); tabela envolvida em `overflow-x-auto` com scroll horizontal; MobileSidebar overlay w-72 conforme [LAYOUTS](../LAYOUTS.md) |
| ≥768px (`md:`) | Sidebar desktop w-60 (comportamento do shell, não da página) |

Sem breakpoints `sm:`/`lg:`/`xl:` próprios — os selects mantêm sempre 176px e a tabela usa scroll horizontal em ecrãs estreitos.

## Acessibilidade

| Ponto | Implementação real |
| --- | --- |
| Filtros | `<label>` nativa envolvendo etiqueta + Select (Radix Select é acessível por teclado, com anúncio de valor/opções) |
| Loading | `PageSkeleton` define `aria-busy="true"` + `aria-label="A carregar conteúdo"` |
| Erro global | `ErrorState` com `role="alert"` e botão de repetição |
| Ícones decorativos | `aria-hidden` (ChevronDown, Check, TriangleAlert) |
| Conteúdo dinâmico | Sem `aria-live` dedicado na tabela (DataTables anuncia resultados via texto info); sem âncoras/links internos |

## Dependências

| Dependência | Origem | Uso |
| --- | --- | --- |
| `useAuditLogs()` | `features/admin/queries.ts` | listagem filtrada (`GET /audit-logs`, limit fixo 100) |
| `fetchAuditLogs()` | `features/admin/api.ts` | chamada HTTP + `buildQuery` |
| `AuditLogsTable` | `routes/_app/auditoria/-components/table.tsx` | componente de tabela da tela (colunas, tons por ação, truncagens) |
| `DataTableShared` | `shared/components/data-table.tsx` | wrapper DataTables.net (slots React, botões CSV/PDF) |
| `dataTableDefaults` / `mergeDataTableOptions` | `core/data-table/config.ts` | configuração padrão reutilizável (idioma PT-PT, pageLength 20, dom, botões) |
| `AUDIT_RESOURCE_LABELS`, `AUDIT_ACTION_LABELS` | `shared/constants/enums.ts` | opções dos filtros e traduções das badges (fallback `?? key`) |
| `formatDateTime()` | `shared/utils/date.ts` | `dd/MM/yyyy HH:mm` com locale pt |
| `PageHeader`, `Select*`, `Badge`, `DataTableShared`, `ErrorState`, `PageSkeleton` | `shared/components/*` | estrutura visual |
| `usePageTitle` | `app/page-title.ts` | define título do header do shell e `document.title` («Auditoria · TimeFlow») |
| TanStack Query / api-client | `@tanstack/react-query`, `core/http/api-client.ts` | cache, refetch por queryKey, auth Bearer, timeout 15 s, retry 401/429 |

## Estrutura visual final

```
┌─ Sidebar w-60 (≥md) ─┬──────────────────────────────────────────────────────────┐
│ TimeFlow             │ Header h-16 · «Auditoria»                                │
│ …                    ├──────────────────────────────────────────────────────────┤
│ Disponibilidade      │ main (scroll, p-4, gap-4)                                │
│ Auditoria ◄          │                                                          │
│                      │ AUDITORIA (32px/500)                                     │
│ user@org.pt          │ Registo de ações efetuadas no sistema.                   │
│                      │ ───────────────────────────── hairline ───────────────── │
│                      │ ┌ filtros (raio 16px, borda #e5e5e5, p 16px) ───────────┐│
│                      │ │ Entidade                Ação                          ││
│                      │ │ [Todas            ▼]   [Todas                  ▼]     ││
│                      │ └───────────────────────────────────────────────────────┘│
│                      │ ┌ .dt-container (raio 16px, tabela DataTables) ─────────┐│
│                      │ │ [Exportar CSV] [Exportar PDF]      Pesquisar: [____]  ││
│                      │ │ DATA E HORA   ENTIDADE    AÇÃO       UTILIZADOR  ⋯    ││
│                      │ │ 12/05 14:32   Evento     Atualizar   Maria Silva      ││
│                      │ │ 12/05 11:07   Utilizador Eliminar    Sistema          ││
│                      │ │ … ordenado por data desc · «A mostrar 1–20 de N» ◄ 1 ►││
│                      │ └───────────────────────────────────────────────────────┘│
└──────────────────────┴──────────────────────────────────────────────────────────┘
```
