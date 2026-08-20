import fp from 'fastify-plugin'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import type { FastifyInstance } from 'fastify'
import { env } from '../../config/env.js'

const API_VERSION = '0.1.0'

export default fp(async (app: FastifyInstance) => {
  const enabled = env.SWAGGER_ENABLED

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'TimeFlow API',
        description:
          'Plataforma profissional de gestão de agendas e linha temporal. O evento é a entidade central; a reunião é uma especialização (Event type = MEETING).',
        version: API_VERSION
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT'
          }
        }
      }
    }
  })

  if (enabled) {
    await app.register(swaggerUi, {
      routePrefix: '/docs'
    })
  }
})