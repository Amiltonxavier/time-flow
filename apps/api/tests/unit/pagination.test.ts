import { describe, expect, it } from 'vitest'
import { buildMeta, toPagination } from '../../src/shared/utils/pagination.js'

describe('pagination', () => {
  it('calcula meta com totalPages', () => {
    expect(buildMeta(2, 20, 45)).toEqual({ page: 2, limit: 20, total: 45, totalPages: 3 })
    expect(buildMeta(1, 20, 0)).toEqual({ page: 1, limit: 20, total: 0, totalPages: 0 })
    expect(buildMeta(1, 20, 20)).toEqual({ page: 1, limit: 20, total: 20, totalPages: 1 })
  })

  it('converte página/limite em skip/take', () => {
    expect(toPagination({ page: 3, limit: 25 })).toEqual({ skip: 50, take: 25 })
    expect(toPagination({ page: 1, limit: 10 })).toEqual({ skip: 0, take: 10 })
  })
})