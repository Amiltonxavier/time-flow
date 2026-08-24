import Fastify, { type FastifyInstance } from 'fastify'
import type { LoggerOptions } from 'pino'
import { loggerOptions } from '../infrastructure/logger/logger.js'
import multipart from '@fastify/multipart'

import requestIdPlugin from './plugins/request-id.js'
import securityPlugin from './plugins/security.js'
import jwtPlugin from './plugins/jwt.js'
import errorHandlerPlugin from './plugins/error-handler.js'
import swaggerPlugin from './plugins/swagger.js'

import healthRoutes from '../modules/health/health-routes.js'
import authRoutes from '../modules/auth/auth-routes.js'
import userRoutes from '../modules/users/user-routes.js'
import roleRoutes from '../modules/roles/role-routes.js'
import permissionRoutes from '../modules/permissions/permission-routes.js'
import personRoutes from '../modules/people/person-routes.js'
import calendarRoutes from '../modules/calendars/calendar-routes.js'
import eventRoutes from '../modules/events/event-routes.js'
import locationRoutes from '../modules/locations/location-routes.js'
import availabilityRoutes from '../modules/availability/availability-routes.js'
import schedulingRoutes from '../modules/scheduling/scheduling-routes.js'
import meetingRequestRoutes from '../modules/meeting-requests/meeting-request-routes.js'
import auditRoutes from '../modules/audit-logs/audit-routes.js'

export interface BuildAppOptions {
  logger?: LoggerOptions | boolean
  exposeDocs?: boolean
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger ?? loggerOptions,
    trustProxy: true,
    bodyLimit: 1_048_576
  })

  await app.register(requestIdPlugin)
  await app.register(securityPlugin)
  await app.register(jwtPlugin)
  await app.register(errorHandlerPlugin)
  await app.register(swaggerPlugin)
  await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024 } })

  await app.register(healthRoutes, { prefix: '/health' })
  await app.register(authRoutes, { prefix: '/api/v1/auth' })
  await app.register(userRoutes, { prefix: '/api/v1/users' })
  await app.register(roleRoutes, { prefix: '/api/v1/roles' })
  await app.register(permissionRoutes, { prefix: '/api/v1/permissions' })
  await app.register(personRoutes, { prefix: '/api/v1/people' })
  await app.register(calendarRoutes, { prefix: '/api/v1/calendars' })
  await app.register(eventRoutes, { prefix: '/api/v1/events' })
  await app.register(locationRoutes, { prefix: '/api/v1/locations' })
  await app.register(availabilityRoutes, { prefix: '/api/v1/availability' })
  await app.register(schedulingRoutes, { prefix: '/api/v1/scheduling' })
  await app.register(meetingRequestRoutes, { prefix: '/api/v1/meeting-requests' })
  await app.register(auditRoutes, { prefix: '/api/v1/audit-logs' })

  app.get('/api/v1', async () => ({
    success: true,
    data: { name: 'TimeFlow API', docs: '/docs' }
  }))

  return app
}