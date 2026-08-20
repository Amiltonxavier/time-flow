import type { FastifyRequest } from 'fastify'

export interface Actor {
  userId: string
  organizationId: string
  email: string
  name: string
}

declare module 'fastify' {
  interface FastifyRequest {
    requestId: string
    actor: Actor | null
  }
}

export type AuthenticatedRequest = FastifyRequest & {
  actor: Actor
}