import { afterAll, afterEach, beforeAll } from 'vitest'
import { prisma } from '../src/config/database.js'
import { redisService } from '../src/infrastructure/redis/redis-service.js'
import { seedPermissions } from './helpers/test-app.js'

const TRUNCATE_TABLES = [
  'AuditLog',
  'EventHistory',
  'Participant',
  'Event',
  'MeetingRequest',
  'CalendarAccess',
  'WorkingHours',
  'Calendar',
  'Person',
  'EmailVerificationToken',
  'PasswordResetToken',
  'Session',
  'UserRole',
  'RolePermission',
  'Role',
  'User',
  'Organization'
]

beforeAll(async () => {
  await prisma.$queryRaw`SELECT 1`
  await redisService.ping()
  await seedPermissions()
})

afterEach(async () => {
  for (const table of TRUNCATE_TABLES) {
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${table}" RESTART IDENTITY CASCADE`)
  }
  const keys = await redisService.getKeys('*')
  for (const key of keys) {
    await redisService.delete(key)
  }
})

afterAll(async () => {
  await prisma.$disconnect()
  await redisService.quit()
})