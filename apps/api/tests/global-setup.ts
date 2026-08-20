import { config } from 'dotenv'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const apiDir = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..')

export default async function globalSetup(): Promise<() => Promise<void>> {
  config({ path: path.join(apiDir, '.env.test') })

  if (!process.env.DATABASE_URL) {
    throw new Error('.env.test não encontrado. Copie apps/api/.env.test.example para apps/api/.env.test')
  }

  // Garante schema aplicado na base de teste
  execSync('pnpm exec prisma migrate deploy --schema prisma/schema.prisma', {
    cwd: apiDir,
    stdio: 'inherit'
  })

  return async () => {
    // cleanup opcional
  }
}