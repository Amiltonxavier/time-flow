import { env } from '../config/env.js'
import { buildApp } from './app.js'
import { logger } from '../infrastructure/logger/logger.js'
import { redisService } from '../infrastructure/redis/redis-service.js'
import { prisma } from '../config/database.js'

export async function startServer(): Promise<void> {
  const app = await buildApp()

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'shutting down')
    await app.close()
    await redisService.quit()
    await prisma.$disconnect()
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))

  try {
    await app.listen({ host: env.HOST, port: env.PORT })
    logger.info({ port: env.PORT, env: env.NODE_ENV }, 'TimeFlow API started')
  } catch (err) {
    logger.error({ err }, 'failed to start API')
    process.exit(1)
  }
}