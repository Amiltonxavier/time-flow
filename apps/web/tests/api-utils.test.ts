import { describe, it, expect } from 'vitest'
import { buildQuery } from '@/core/http/api-client'
import { PERMISSIONS } from '@timeflow/types'
import { PERMISSION_LABELS } from '@/shared/constants/enums'

describe('buildQuery', () => {
  it('retorna string vazia para objeto vazio', () => {
    expect(buildQuery({})).toBe('')
  })

  it('monta query string com um parâmetro', () => {
    expect(buildQuery({ page: 1 })).toBe('?page=1')
  })

  it('monta query string com múltiplos parâmetros', () => {
    const result = buildQuery({ page: 1, limit: 10, search: 'teste' })
    expect(result).toContain('?')
    expect(result).toContain('page=1')
    expect(result).toContain('limit=10')
    expect(result).toContain('search=teste')
  })

  it('ignora valores null e undefined', () => {
    const result = buildQuery({ page: 1, search: null, status: undefined })
    expect(result).toBe('?page=1')
    expect(result).not.toContain('search')
    expect(result).not.toContain('status')
  })

  it('ignora strings vazias', () => {
    const result = buildQuery({ page: 1, search: '' })
    expect(result).toBe('?page=1')
  })

  it('converte número para string', () => {
    const result = buildQuery({ limit: 25 })
    expect(result).toBe('?limit=25')
  })

  it('converte boolean para string', () => {
    const result = buildQuery({ active: true })
    expect(result).toBe('?active=true')
  })
})

describe('PERMISSION_LABELS', () => {
  it('todas as chaves de PERMISSIONS têm label correspondente', () => {
    for (const key of PERMISSIONS) {
      expect(PERMISSION_LABELS[key], `Missing label for permission: ${key}`).toBeDefined()
    }
  })

  it('nenhum label está vazio', () => {
    for (const [key, label] of Object.entries(PERMISSION_LABELS)) {
      expect(label.trim().length, `Empty label for permission: ${key}`).toBeGreaterThan(0)
    }
  })

  it('usa notação com dois-pontos (colon) consistente com PERMISSIONS', () => {
    for (const key of Object.keys(PERMISSION_LABELS)) {
      expect(key).toContain(':')
    }
  })
})
