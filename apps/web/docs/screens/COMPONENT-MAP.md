# Mapa de Componentes — Telas × Componentes

Relação entre telas documentadas e os componentes partilhados que cada uma utiliza. Derivado dos imports reais do código (`apps/web/src`).

Legenda: **Auth** = páginas públicas; **Shell** = usado via AppLayout (todas as telas privadas).

## Componentes de app (layout)

| Componente | Ficheiro | Telas |
|---|---|---|
| Shell / top-banner | `app/shell.tsx` | Todas as privadas |
| Sidebar / MobileSidebar | `app/sidebar.tsx` | Todas as privadas |
| DropdownMenu | `shared/components/dropdown-menu.tsx` | Header do Shell (menu utilizador) — todas as privadas; Tooltip também em app |
| Avatar | `shared/components/avatar.tsx` | Header do Shell; Utilizadores; Pessoas |

## Componentes partilhados → telas

| Componente | Telas onde é usado |
|---|---|
| Alert | Login, Recuperar password, Redefinir password, Drawer de evento |
| AlertDialog | Utilizadores, Papéis, Agendas (gestão), Locais, Pedidos, Pessoas, Operações de evento |
| Badge | Dashboard, Agenda, Pedidos, Pessoas, Locais, Agendas, Disponibilidade, Utilizadores, Auditoria |
| Button | Praticamente todas (auth incluída) |
| Card | Dashboard, Pessoas (lista/detalhe), Locais, Agendas (gestão), Utilizadores, Papéis, Disponibilidade, Auditoria |
| Checkbox | Formulário de Papel (catálogo de permissões) |
| DataTable | Vistas da Agenda (tabela) |
| DateTimePicker | EventForm (agenda), Pedidos |
| Dialog | Utilizadores, Papéis, Locais, Pedidos, Pessoas, Agendas (gestão + horário/acessos), EventForm |
| Drawer | Drawer de evento (Agenda) |
| EmptyState | Dashboard, Pedidos, Pessoas, Locais, Agendas, Utilizadores, Papéis, Disponibilidade, vistas da Agenda |
| ErrorState | Pedidos, Pessoas, Locais, Agendas, Utilizadores, Papéis, Disponibilidade, Auditoria, root (404/erro) |
| FormField | Auth (login/registo/passwords), UserForm, RoleForm, PersonForm, LocationForm, CalendarForm, EventForm, MeetingRequestForm |
| Input | Auth, UserForm, PersonForm, LocationForm, CalendarForm, EventForm, MeetingRequestForm, filtros (Utilizadores, Disponibilidade, Pessoas) |
| Label | EventForm, LocationForm |
| MultiSelect | CalendarForm/agenda (filtros de agendas) |
| PageHeader | Dashboard, Pedidos, Pessoas (lista), Locais, Agendas, Utilizadores, Papéis, Disponibilidade, Auditoria |
| Select | UserForm/RoleForm/PersonForm/LocationForm/CalendarForm/EventForm/MeetingRequestForm, filtros de estado e entidade |
| Separator | Drawer de evento |
| Skeleton / Spinner | Todas as privadas (loading) + auth (spinner na verificação) |
| Switch | CalendarForm (isDefault), LocationForm, EventForm |
| Tabs | Pedidos (Pendentes/Todos), Papéis, vistas da Agenda |
| Textarea | MeetingRequestForm, descrições |

## Componentes de domínio → telas

| Componente (feature) | Tela |
|---|---|
| `dashboard/*` | `/` (Dashboard) |
| `calendar/pages/agenda-page`, views Day/Week/Month/List/Table, `agenda-toolbar`, `event-block` | `/agenda` |
| `events/event-drawer`, `event-operations`, `participants-panel`, `event-form(-dialog)`, `event-badge/meta` | `/agenda` (drawer/dialogs do evento) |
| `meeting-requests/meeting-request-form`, `available-slots-picker`, dialogs Recusar/Reagendar | `/pedidos` |
| `people/person-form` | `/pessoas` e `/pessoas/$id` |
| `locations/location-form` | `/locais` |
| `calendar/pages/calendars-page`, `calendar-form`, `access-dialog`, `working-hours-dialog` | `/calendarios` |
| `availability/availability-page` | `/disponibilidade` |
| `admin/users-page`, `user-form` | `/utilizadores` |
| `admin/roles-page`, `role-form` | `/papeis` |
| `admin/audit-logs-page` | `/auditoria` |

Ver também: [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md) para a especificação de cada componente partilhado.
