# 01 — Fluxo de autenticação

Módulo `auth` (`apps/api/src/modules/auth`). Prefixo: `/api/v1/auth`.

## Visão geral

```
┌──────────┐   login    ┌─────────────┐  accessToken (JWT, ~15m) ──▶ chamadas /api/v1/*
│ Cliente  │ ─────────▶ │ auth-service│  refreshToken (aleatório, 7d) ──▶ Redis
└──────────┘            └─────────────┘
```

- **Access token** — JWT assinado (`JWT_SECRET`), curto (`JWT_EXPIRES_IN`, default `15m`), contém `sub`, `organizationId`, `email`, `name` e `roles`.
- **Refresh token** — valor aleatório com hash (SHA-256) armazenado no **Redis** (`refresh:{hash}`) com expiração (`REFRESH_TOKEN_EXPIRES_IN`, default `7d`). Permite rotação: cada refresh revoga o anterior e emite um novo par.
- **Password** — argon2id (`@node-rs/argon2`).

## Endpoints

| Método | Rota                  | Descrição                                  | Auth |
| ------ | --------------------- | ------------------------------------------ | ---- |
| POST   | `/register`           | Registo de utilizador                       | —    |
| POST   | `/login`              | Autenticação, devolve `{ accessToken, refreshToken }` | —    |
| POST   | `/refresh`            | Renova sessão com refresh token (rotação)   | —    |
| POST   | `/logout`             | Revoga o refresh token atual                | ✓    |
| POST   | `/logout-all`         | Revoga todas as sessões do utilizador       | ✓    |
| POST   | `/forgot-password`    | Gera token de reposição                     | —    |
| POST   | `/reset-password`     | Define nova password com token              | —    |
| POST   | `/verify-email`       | Confirma o email com token                  | —    |
| GET    | `/me`                 | Perfil do utilizador autenticado            | ✓    |
| DELETE | `/sessions/:userId`   | Revoga sessões de um utilizador (admin)     | ✓    |

## Fluxos

### Login (`POST /login`)

1. Valida `email` + `password` (Zod).
2. Busca o utilizador por email na organização; falha genérica se não existir (não revela que emails existem).
3. Verifica a password com argon2id.
4. Verifica `status === 'ACTIVE'` (conta inativa ou bloqueada → `ACCOUNT_INACTIVE`).
5. Cria sessão: gera refresh token, guarda hash no Redis com TTL.
6. Emite access token e devolve o par; regista `AUTH_LOGIN` na auditoria (IP + user-agent).

### Refresh (`POST /refresh`)

1. Recebe `refreshToken`.
2. Calcula o hash e procura no Redis.
3. Valida o `userId` e o par de secret (`REFRESH_TOKEN_SECRET`).
4. Rotaciona: apaga a sessão antiga, cria nova; emite novo access token.
5. Se o token já foi usado (revogado), revoga a família — deteção de roubo de sessão.

### Logout (`POST /logout`)

- Apaga o hash do refresh token do Redis; o access token expira naturalmente (curto).

### Logout-all (`POST /logout-all`)

- Apaga todas as chaves `refresh:{userId}:*` do Redis.

### Reposição de password

1. `POST /forgot-password` — gera token de curta duração e devolve-o na resposta (demo; em produção, enviar por email).
2. `POST /reset-password` — valida token + nova password (mín. 8 chars, complexidade), atualiza o hash e revoga sessões existentes.

## Guarda de rotas

Todas as rotas privadas passam pelo plugin `auth-guard`:

1. Extrai o `Bearer` token.
2. Valida assinatura e expiração do JWT.
3. Injeta `request.user` (`{ userId, organizationId, email, name, roles }`).
4. Opcionalmente exige permissão específica (`authorize('event:create')`) — ver [05 — Multi-tenancy e RBAC](05-multitenancy-rbac.md).

## Códigos de erro

| Código                | Situação                                   |
| --------------------- | ------------------------------------------ |
| `AUTH_INVALID_CREDENTIALS` | Email ou password incorretos          |
| `AUTH_ACCOUNT_INACTIVE`    | Conta não está ativa                   |
| `AUTH_TOKEN_INVALID`       | Refresh token inválido/expirado/revogado |
| `AUTH_TOKEN_EXPIRED`       | Access token expirado                  |
| `AUTH_INVALID_REFRESH_TOKEN` | Reutilização de refresh token detectada |