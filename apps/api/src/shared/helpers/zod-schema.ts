import { z } from 'zod'

export function toJsonSchema<T extends z.ZodType>(schema: T): object {
  return z.toJSONSchema(schema, { target: 'draft-07' }) as object
}