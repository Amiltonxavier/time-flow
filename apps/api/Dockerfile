# syntax=docker/dockerfile:1

# ------------------------------------------------------------------
# TimeFlow API — imagem multi-stage
# ------------------------------------------------------------------

# ---------- Etapa 1: build ----------
FROM node:22-alpine AS builder
WORKDIR /app

RUN corepack enable

# Ficheiros de workspace e manifesto primeiro para aproveitar cache do Docker
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./
COPY packages/config/package.json ./packages/config/package.json
COPY packages/types/package.json ./packages/types/package.json
COPY packages/validation/package.json ./packages/validation/package.json
COPY apps/api/package.json ./apps/api/package.json

RUN pnpm install --frozen-lockfile

# Código-fonte
COPY packages ./packages
COPY apps/api ./apps/api

# Gera o Prisma Client ANTES do build (o tsc depende dos tipos gerados)
RUN pnpm --filter @timeflow/api exec prisma generate

# Build do monorepo (tipos, validação e API)
RUN pnpm build

# Compila o seed para JS (evita depender de tsx/esbuild no runtime)
RUN pnpm --filter @timeflow/api exec tsc prisma/seed.ts --outDir dist --module nodenext --moduleResolution nodenext --target es2022 --skipLibCheck --esModuleInterop --declaration false --sourceMap false

# ---------- Etapa 2: runtime ----------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Utilitário para executar migrações antes de iniciar a API
RUN apk add --no-cache postgresql-client

COPY --from=builder /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/turbo.json ./
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/api ./apps/api

# Dependências de produção (mantém os symlinks de workspace)
RUN corepack enable && pnpm install --prod --frozen-lockfile --ignore-scripts

# Gera o Prisma Client para o ambiente de produção
RUN pnpm --filter @timeflow/api exec prisma generate

COPY apps/api/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["docker-entrypoint.sh"]