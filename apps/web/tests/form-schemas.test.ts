import { describe, it, expect } from 'vitest'
import { registerFormSchema } from '@/routes/_app/-auth/pages/register-page'
import { meetingRequestFormSchema } from '@/routes/_app/pedidos/-schema/schemas'
import { roleFormSchema } from '@/routes/_app/papeis/-schemas/schemas'

describe('registerFormSchema', () => {
  const valid = { name: 'Ana Silva', email: 'ana@exemplo.pt', password: 'abc12345' }

  it('aceita registo sem organização', () => {
    expect(() => registerFormSchema.parse(valid)).not.toThrow()
  })

  it('aceita organização opcional', () => {
    expect(() => registerFormSchema.parse({ ...valid, organizationName: 'CM Lisboa' })).not.toThrow()
  })

  it('rejeita password sem números', () => {
    expect(registerFormSchema.safeParse({ ...valid, password: 'abcdefgh' }).success).toBe(false)
  })

  it('rejeita password curta', () => {
    expect(registerFormSchema.safeParse({ ...valid, password: 'ab1' }).success).toBe(false)
  })

  it('rejeita nome curto', () => {
    expect(registerFormSchema.safeParse({ ...valid, name: 'A' }).success).toBe(false)
  })
})

describe('meetingRequestFormSchema', () => {
  const base = {
    calendarId: '0f0e8a3a-6b1f-4c2a-9d3e-7a1b2c3d4e5f',
    title: 'Reunião',
    requestedStartAt: '2026-08-22T09:00:00.000Z',
    requestedEndAt: '2026-08-22T10:00:00.000Z'
  }

  it('aceita pedido válido', () => {
    expect(meetingRequestFormSchema.safeParse(base).success).toBe(true)
  })

  it('rejeita fim anterior ao início', () => {
    const result = meetingRequestFormSchema.safeParse({
      ...base,
      requestedEndAt: '2026-08-22T08:00:00.000Z'
    })
    expect(result.success).toBe(false)
  })
})

describe('roleFormSchema', () => {
  it('aceita perfil com permissões', () => {
    expect(
      roleFormSchema.safeParse({ name: 'Gestor', key: 'GESTOR', permissionKeys: ['event:create'] }).success
    ).toBe(true)
  })

  it('rejeita key com minúsculas ou espaços', () => {
    expect(roleFormSchema.safeParse({ name: 'Xpto', key: 'gestor', permissionKeys: [] }).success).toBe(false)
    expect(roleFormSchema.safeParse({ name: 'Xpto', key: 'GEST OR', permissionKeys: [] }).success).toBe(false)
  })

  it('permite lista vazia de permissões', () => {
    expect(roleFormSchema.safeParse({ name: 'Vazio', key: 'VAZIO', permissionKeys: [] }).success).toBe(true)
  })
})
