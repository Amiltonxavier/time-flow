# Documentação das Telas — TimeFlow Web

Especificação técnica e visual de **todas as telas** do front-end (`apps/web`). Cada ficheiro permite reconstruir a tela sem voltar ao código: layout, dimensões, espaçamentos, tipografia, cores (tokens), estados, comportamento e responsividade.

## Como ler

- **[DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md)** — DNA visual: tokens de cor, tipografia, espaçamento, raios, breakpoints e especificação de todos os componentes partilhados. As telas referenciam-no em vez de repetir valores.
- **[LAYOUTS.md](./LAYOUTS.md)** — os 2 layouts globais: AppLayout (Shell + Sidebar + top-banner) e a página pública autónoma centrada.
- **[COMPONENT-MAP.md](./COMPONENT-MAP.md)** — matriz telas × componentes.

Convenções: valores em px derivados das classes Tailwind reais; estimativas marcadas "aprox."; o que não é determinável pelo código está assinalado como "Não identificado na implementação atual".

---

## Públicas (autenticação)

| Tela | Rota | Documento |
|---|---|---|
| Login | `/login` | [auth/login.md](./auth/login.md) |
| Registo | `/registar` | [auth/register.md](./auth/register.md) |
| Recuperar password | `/recuperar-password` | [auth/forgot-password.md](./auth/forgot-password.md) |
| Redefinir password | `/redefinir-password` | [auth/reset-password.md](./auth/reset-password.md) |
| Verificar e-mail | `/verificar-email` | [auth/verify-email.md](./auth/verify-email.md) |

## Privadas

### Dashboard

- [Dashboard](./dashboard/dashboard.md) — `/`

### Agenda e eventos

- [Agenda](./agenda/agenda.md) — `/agenda` (toolbar, vistas dia/semana/mês/lista/tabela, drawer do evento, operações, participantes, formulário)

### Pedidos de reunião

- [Pedidos](./meeting-requests/requests.md) — `/pedidos`

### Pessoas

- [Lista de pessoas](./people/list.md) — `/pessoas`
- [Detalhe da pessoa](./people/detail.md) — `/pessoas/$id`

### Locais

- [Locais](./locations/locations.md) — `/locais`

### Agendas (gestão)

- [Gestão de agendas](./calendars/calendars.md) — `/calendarios` (CRUD, acessos, horário laboral)

### Disponibilidade

- [Disponibilidade](./availability/availability.md) — `/disponibilidade`

### Administração

- [Utilizadores](./admin/users.md) — `/utilizadores`
- [Papéis e permissões](./admin/roles.md) — `/papeis`
- [Auditoria](./admin/audit.md) — `/auditoria`

---

## Cobertura

16 rotas de tela = 16 documentos (5 públicas + 11 privadas, incluindo o detalhe de pessoa). Layouts e componentes partilhados documentados uma única vez em LAYOUTS/DESIGN-SYSTEM.
