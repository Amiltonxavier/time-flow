import { Redis } from 'ioredis'
import { env } from '../../config/env.js'

export const redisClient = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  lazyConnect: false,
  enableReadyCheck: true
})

redisClient.on('error', (err: Error) => {
  // eslint-disable-next-line no-console
  console.error('[redis] connection error:', err.message)
})