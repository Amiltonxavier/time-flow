import fp from 'fastify-plugin'
import fastifyJwt from '@fastify/jwt'
import type { FastifyInstance } from 'fastify'
import { env } from '../../config/env.js'

export interface JwtAccessPayload {
  sub: string
  organizationId: string
  email: string
  name: string
  type: 'access'
}

export default fp(async (app: FastifyInstance) => {
  await app.register(fastifyJwt, {
    secret: env.JWT_SECRET,
    sign: {
      expiresIn: env.JWT_EXPIRES_IN
    }
  })

  app.decorate('signAccessToken', (payload: JwtAccessPayload) => app.jwt.sign(payload))
})

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtAccessPayload
    user: JwtAccessPayload
  }
}