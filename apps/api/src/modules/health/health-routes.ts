import type { FastifyInstance } from 'fastify'
import { redisService } from '../../infrastructure/redis/redis-service.js'
import { healthService } from './health-service.js'
import { InternalServerError } from '../../shared/errors/app-error.js'

export default async function healthRoutes(app: FastifyInstance) {
  app.get('/', {
    schema: { tags: ['health'], summary: 'Health check básico' }
  }, async () => ({
    success: true,
    data: { status: 'ok', timestamp: new Date().toISOString() }
  }))

  app.get('/live', {
    schema: { tags: ['health'], summary: 'Liveness — processo vivo' }
  }, async () => ({
    success: true,
    data: { status: 'alive', uptimeSeconds: Math.floor(process.uptime()) }
  }))

  app.get('/ready', {
    schema: { tags: ['health'], summary: 'Readiness — PostgreSQL e Redis operacionais' }
  }, async () => {
    const [db, cache] = await Promise.all([healthService.checkDatabase(), redisService.ping()])
    if (!db || !cache) {
      throw new InternalServerError('Serviços de infraestrutura indisponíveis.')
    }
    return {
      success: true,
      data: { status: 'ready', postgres: 'up', redis: 'up' }
    }
  })
}