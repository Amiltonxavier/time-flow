import type { Redis } from 'ioredis'
import { redisClient } from './redis-client.js'

/**
 * Abstração sobre o Redis. Todos os dados temporários devem possuir TTL.
 */
export class RedisService {
  constructor(private readonly client: Redis = redisClient) {}

  async get(key: string): Promise<string | null> {
    return this.client.get(key)
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds !== undefined) {
      await this.client.set(key, value, 'EX', ttlSeconds)
    } else {
      await this.client.set(key, value)
    }
  }

  async setEx(key: string, ttlSeconds: number, value: string): Promise<void> {
    await this.client.set(key, value, 'EX', ttlSeconds)
  }

  async delete(key: string): Promise<void> {
    await this.client.del(key)
  }

  async exists(key: string): Promise<boolean> {
    return (await this.client.exists(key)) === 1
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    await this.client.expire(key, ttlSeconds)
  }

  async increment(key: string, ttlSeconds?: number): Promise<number> {
    const value = await this.client.incr(key)
    if (ttlSeconds !== undefined && value === 1) {
      await this.client.expire(key, ttlSeconds)
    }
    return value
  }

  async setNx(key: string, value: string, ttlSeconds?: number): Promise<boolean> {
    const result =
      ttlSeconds === undefined
        ? await this.client.set(key, value, 'NX')
        : await this.client.set(key, value, 'EX', ttlSeconds, 'NX')
    return result === 'OK'
  }

  async getDel(key: string): Promise<string | null> {
    return this.client.getdel(key)
  }

  async getKeys(pattern: string): Promise<string[]> {
    return this.client.keys(pattern)
  }

  async ping(): Promise<boolean> {
    try {
      return (await this.client.ping()) === 'PONG'
    } catch {
      return false
    }
  }

  async quit(): Promise<void> {
    await this.client.quit()
  }
}

export const redisService = new RedisService()