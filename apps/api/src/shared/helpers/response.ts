import type { ApiMeta } from '@timeflow/types'
import type { FastifyReply } from 'fastify'

export function ok<T>(reply: FastifyReply, data: T) {
  return reply.send({ success: true, data })
}

export function list<T>(reply: FastifyReply, data: T[], meta: ApiMeta) {
  return reply.send({ success: true, data, meta })
}