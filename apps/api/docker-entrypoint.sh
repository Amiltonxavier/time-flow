#!/bin/sh
set -e

echo "[entrypoint] Aplicando migrações..."
pnpm --filter @timeflow/api db:migrate:deploy

if [ "${SEED_ON_START}" = "true" ]; then
  echo "[entrypoint] Aplicando seed..."
  node apps/api/dist/seed.js
fi

echo "[entrypoint] A iniciar TimeFlow API..."
exec node apps/api/dist/index.js