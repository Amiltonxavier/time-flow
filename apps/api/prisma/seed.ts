import { PrismaClient } from '@prisma/client'
import { hash } from '@node-rs/argon2'
import { PERMISSIONS, type PermissionKey, type RoleKey } from '@timeflow/types'

const prisma = new PrismaClient()

const ARGON2_OPTIONS = {
  algorithm: 2 as const,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1
}

async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS)
}

const ROLE_PERMISSIONS: Record<RoleKey, PermissionKey[]> = {
  SUPER_ADMIN: [...PERMISSIONS],
  ADMIN: [...PERMISSIONS],
  EXECUTIVE: [
    'calendar:read',
    'event:read',
    'event:update',
    'availability:read',
    'meeting-request:create',
    'meeting-request:read',
    'people:read',
    'location:read'
  ],
  SECRETARY: [
    'calendar:read',
    'calendar:update',
    'event:read',
    'event:create',
    'event:update',
    'event:cancel',
    'event:reschedule',
    'event:postpone',
    'event:complete',
    'people:read',
    'people:create',
    'people:update',
    'location:read',
    'availability:read',
    'meeting-request:create',
    'meeting-request:approve',
    'meeting-request:read',
    'meeting:create',
    'meeting:update',
    'meeting:cancel',
    'meeting:reschedule'
  ],
  RECEPTIONIST: [
    'calendar:read',
    'event:read',
    'event:create',
    'event:update',
    'event:cancel',
    'event:reschedule',
    'event:postpone',
    'availability:read',
    'meeting-request:create',
    'meeting-request:read',
    'people:read',
    'location:read'
  ],
  MEMBER: ['calendar:read', 'event:read', 'availability:read', 'people:read']
}

function addMinutes(base: Date, minutes: number): Date {
  return new Date(base.getTime() + minutes * 60_000)
}

async function main() {
  // ---------------------------------------------------------------
  // Permissões (catálogo global)
  // ---------------------------------------------------------------
  const permissionDefinitions: Array<{ key: PermissionKey; name: string; module: string; category: string }> = [
    { key: 'calendar:read', name: 'Ler agendas', module: 'calendars', category: 'Agenda' },
    { key: 'calendar:create', name: 'Criar agendas', module: 'calendars', category: 'Agenda' },
    { key: 'calendar:update', name: 'Atualizar agendas', module: 'calendars', category: 'Agenda' },
    { key: 'calendar:delete', name: 'Eliminar agendas', module: 'calendars', category: 'Agenda' },
    { key: 'event:read', name: 'Ler eventos', module: 'events', category: 'Evento' },
    { key: 'event:create', name: 'Criar eventos', module: 'events', category: 'Evento' },
    { key: 'event:update', name: 'Atualizar eventos', module: 'events', category: 'Evento' },
    { key: 'event:cancel', name: 'Cancelar eventos', module: 'events', category: 'Evento' },
    { key: 'event:reschedule', name: 'Reagendar eventos', module: 'events', category: 'Evento' },
    { key: 'event:postpone', name: 'Adiar eventos', module: 'events', category: 'Evento' },
    { key: 'event:complete', name: 'Concluir eventos', module: 'events', category: 'Evento' },
    { key: 'meeting:create', name: 'Criar reuniões', module: 'events', category: 'Reunião' },
    { key: 'meeting:update', name: 'Atualizar reuniões', module: 'events', category: 'Reunião' },
    { key: 'meeting:cancel', name: 'Cancelar reuniões', module: 'events', category: 'Reunião' },
    { key: 'meeting:reschedule', name: 'Reagendar reuniões', module: 'events', category: 'Reunião' },
    { key: 'user:read', name: 'Ler utilizadores', module: 'users', category: 'Utilizador' },
    { key: 'user:create', name: 'Criar utilizadores', module: 'users', category: 'Utilizador' },
    { key: 'user:update', name: 'Atualizar utilizadores', module: 'users', category: 'Utilizador' },
    { key: 'user:delete', name: 'Eliminar utilizadores', module: 'users', category: 'Utilizador' },
    { key: 'people:read', name: 'Ler pessoas', module: 'people', category: 'Pessoa' },
    { key: 'people:create', name: 'Criar pessoas', module: 'people', category: 'Pessoa' },
    { key: 'people:update', name: 'Atualizar pessoas', module: 'people', category: 'Pessoa' },
    { key: 'people:delete', name: 'Eliminar pessoas', module: 'people', category: 'Pessoa' },
    { key: 'location:read', name: 'Ler locais', module: 'locations', category: 'Local' },
    { key: 'location:create', name: 'Criar locais', module: 'locations', category: 'Local' },
    { key: 'location:update', name: 'Atualizar locais', module: 'locations', category: 'Local' },
    { key: 'location:delete', name: 'Eliminar locais', module: 'locations', category: 'Local' },
    { key: 'availability:read', name: 'Consultar disponibilidade', module: 'availability', category: 'Disponibilidade' },
    { key: 'meeting-request:create', name: 'Criar pedidos de reunião', module: 'meeting-requests', category: 'Reunião' },
    { key: 'meeting-request:approve', name: 'Aprovar/recusar pedidos', module: 'meeting-requests', category: 'Reunião' },
    { key: 'meeting-request:read', name: 'Ler pedidos de reunião', module: 'meeting-requests', category: 'Reunião' },
    { key: 'audit:read', name: 'Consultar auditoria', module: 'audit', category: 'Auditoria' },
    { key: 'role:read', name: 'Ler perfis', module: 'roles', category: 'RBAC' },
    { key: 'role:create', name: 'Criar perfis', module: 'roles', category: 'RBAC' },
    { key: 'role:update', name: 'Atualizar perfis', module: 'roles', category: 'RBAC' }
  ]

  for (const permission of permissionDefinitions) {
    await prisma.permission.upsert({
      where: { key: permission.key },
      update: { name: permission.name, module: permission.module, category: permission.category },
      create: permission
    })
  }
  // eslint-disable-next-line no-console
  console.log(`[seed] ${permissionDefinitions.length} permissões sincronizadas`)

  // ---------------------------------------------------------------
  // Organização de demonstração
  // ---------------------------------------------------------------
  const org = await prisma.organization.upsert({
    where: { slug: 'dge-exemplo' },
    update: {},
    create: {
      name: 'Direção-Geral de Exemplo',
      slug: 'dge-exemplo',
      timezone: 'Europe/Lisbon'
    }
  })
  // eslint-disable-next-line no-console
  console.log(`[seed] organização ${org.slug} (${org.id})`)

  // ---------------------------------------------------------------
  // Roles de sistema
  // ---------------------------------------------------------------
  const roles: Record<RoleKey, { id: string }> = {} as never
  for (const roleKey of Object.keys(ROLE_PERMISSIONS) as RoleKey[]) {
    const roleName: Record<RoleKey, string> = {
      SUPER_ADMIN: 'Super Administrador',
      ADMIN: 'Administrador',
      EXECUTIVE: 'Executivo',
      SECRETARY: 'Secretaria',
      RECEPTIONIST: 'Rececionista',
      MEMBER: 'Membro'
    }
    const role = await prisma.role.upsert({
      where: { organizationId_key: { organizationId: org.id, key: roleKey } },
      update: { name: roleName[roleKey] },
      create: {
        organizationId: org.id,
        name: roleName[roleKey],
        key: roleKey,
        description: `Perfil de sistema: ${roleName[roleKey]}`,
        isSystem: true
      }
    })
    roles[roleKey] = role

    const permissionKeys = ROLE_PERMISSIONS[roleKey]
    const permissions = await prisma.permission.findMany({ where: { key: { in: permissionKeys } } })
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } })
    await prisma.rolePermission.createMany({
      data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id }))
    })
  }
  // eslint-disable-next-line no-console
  console.log(`[seed] ${Object.keys(roles).length} perfis de sistema criados`)

  // ---------------------------------------------------------------
  // Utilizadores
  // ---------------------------------------------------------------
  const adminPasswordHash = await hashPassword('admin1234')
  const mariaPasswordHash = await hashPassword('maria1234')

  const admin = await prisma.user.upsert({
    where: { organizationId_email: { organizationId: org.id, email: 'admin@timeflow.dev' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Administrador do Sistema',
      email: 'admin@timeflow.dev',
      passwordHash: adminPasswordHash,
      status: 'ACTIVE',
      emailVerifiedAt: new Date()
    }
  })
  await prisma.userRole.deleteMany({ where: { userId: admin.id } })
  await prisma.userRole.createMany({
    data: [
      { userId: admin.id, roleId: roles.SUPER_ADMIN.id },
      { userId: admin.id, roleId: roles.ADMIN.id }
    ]
  })

  const maria = await prisma.user.upsert({
    where: { organizationId_email: { organizationId: org.id, email: 'maria@timeflow.dev' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Maria Silva',
      email: 'maria@timeflow.dev',
      passwordHash: mariaPasswordHash,
      status: 'ACTIVE',
      emailVerifiedAt: new Date()
    }
  })
  await prisma.userRole.deleteMany({ where: { userId: maria.id } })
  await prisma.userRole.createMany({
    data: [
      { userId: maria.id, roleId: roles.SECRETARY.id },
      { userId: maria.id, roleId: roles.RECEPTIONIST.id }
    ]
  })
  // eslint-disable-next-line no-console
  console.log('[seed] utilizadores: admin@timeflow.dev / admin1234, maria@timeflow.dev / maria1234')

  // ---------------------------------------------------------------
  // Pessoas
  // ---------------------------------------------------------------
  const director = await prisma.person.upsert({
    where: { id: '00000000-0000-4000-8000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      organizationId: org.id,
      name: 'Dr. João Manuel',
      title: 'Director Geral',
      email: 'joao.manuel@exemplo.pt',
      phone: '+351 210 000 000',
      timezone: 'Europe/Lisbon',
      status: 'ACTIVE',
      createdBy: admin.id
    }
  })

  const vice = await prisma.person.upsert({
    where: { id: '00000000-0000-4000-8000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000002',
      organizationId: org.id,
      name: 'Dra. Ana Ferreira',
      title: 'Vice-Directora',
      email: 'ana.ferreira@exemplo.pt',
      timezone: 'Europe/Lisbon',
      status: 'ACTIVE',
      createdBy: admin.id
    }
  })
  // eslint-disable-next-line no-console
  console.log('[seed] pessoas: Dr. João Manuel, Dra. Ana Ferreira')

  // ---------------------------------------------------------------
  // Agendas
  // ---------------------------------------------------------------
  const institutional = await prisma.calendar.upsert({
    where: { id: '00000000-0000-4000-8000-000000000011' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000011',
      organizationId: org.id,
      personId: director.id,
      name: 'Agenda institucional',
      type: 'INSTITUTIONAL',
      timezone: 'Europe/Lisbon',
      color: '#2563eb',
      isDefault: true
    }
  })

  const professional = await prisma.calendar.upsert({
    where: { id: '00000000-0000-4000-8000-000000000012' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000012',
      organizationId: org.id,
      personId: director.id,
      name: 'Agenda profissional',
      type: 'PROFESSIONAL',
      timezone: 'Europe/Lisbon',
      color: '#059669'
    }
  })

  const personal = await prisma.calendar.upsert({
    where: { id: '00000000-0000-4000-8000-000000000013' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000013',
      organizationId: org.id,
      personId: director.id,
      name: 'Agenda pessoal',
      type: 'PERSONAL',
      timezone: 'Europe/Lisbon',
      color: '#d97706'
    }
  })

  const viceCalendar = await prisma.calendar.upsert({
    where: { id: '00000000-0000-4000-8000-000000000014' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000014',
      organizationId: org.id,
      personId: vice.id,
      name: 'Agenda institucional',
      type: 'INSTITUTIONAL',
      timezone: 'Europe/Lisbon',
      color: '#7c3aed',
      isDefault: true
    }
  })

  // Acesso por escopo: Maria (SECRETARY/RECEPTIONIST) pode gerir a agenda
  // institucional do Director, mas NÃO a da Vice-Directora.
  await prisma.calendarAccess.upsert({
    where: { calendarId_userId: { calendarId: institutional.id, userId: maria.id } },
    update: { scope: 'write' },
    create: { calendarId: institutional.id, userId: maria.id, scope: 'write', grantedBy: admin.id }
  })
  await prisma.calendarAccess.upsert({
    where: { calendarId_userId: { calendarId: professional.id, userId: maria.id } },
    update: { scope: 'write' },
    create: { calendarId: professional.id, userId: maria.id, scope: 'write', grantedBy: admin.id }
  })
  // eslint-disable-next-line no-console
  console.log('[seed] agendas criadas + acessos por escopo (Maria → Director)')

  // ---------------------------------------------------------------
  // Horário de trabalho: Seg–Sex 08:00–17:00
  // ---------------------------------------------------------------
  for (const calendarId of [institutional.id, professional.id, personal.id, viceCalendar.id]) {
    for (let day = 1; day <= 5; day++) {
      await prisma.workingHours.upsert({
        where: { calendarId_dayOfWeek: { calendarId, dayOfWeek: day } },
        update: { startMinutes: 8 * 60, endMinutes: 17 * 60, isActive: true },
        create: {
          calendarId,
          organizationId: org.id,
          dayOfWeek: day,
          startMinutes: 8 * 60,
          endMinutes: 17 * 60,
          isActive: true
        }
      })
    }
  }

  // ---------------------------------------------------------------
  // Locais
  // ---------------------------------------------------------------
  const locations = [
    { id: '00000000-0000-4000-8000-000000000021', name: 'Sala de Reuniões A', type: 'ROOM' as const, capacity: 12 },
    { id: '00000000-0000-4000-8000-000000000022', name: 'Gabinete do Director', type: 'OFFICE' as const, capacity: 6 },
    { id: '00000000-0000-4000-8000-000000000023', name: 'Auditório Central', type: 'AUDITORIUM' as const, capacity: 120 },
    { id: '00000000-0000-4000-8000-000000000024', name: 'Online (Zoom)', type: 'ONLINE' as const }
  ]
  for (const location of locations) {
    await prisma.location.upsert({
      where: { id: location.id },
      update: { name: location.name, type: location.type, capacity: location.capacity ?? null },
      create: { ...location, organizationId: org.id }
    })
  }

  // ---------------------------------------------------------------
  // Eventos — linha temporal realista do Director (dias seguintes)
  // ---------------------------------------------------------------
  const today = new Date()
  const tomorrow = addDays(today, 1)
  const dayAfter = addDays(today, 2)

  const seedEvents = [
    {
      id: '00000000-0000-4000-8000-000000000031',
      calendarId: institutional.id,
      locationId: locations[1]!.id,
      title: 'Deslocação para a sede',
      description: 'Deslocação matinal para a sede institucional.',
      type: 'TRAVEL' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(tomorrow, 8 * 60),
      endAt: addMinutes(tomorrow, 8 * 60 + 60),
      preparationMargin: 10,
      delayMargin: 5,
      closingMargin: 5
    },
    {
      id: '00000000-0000-4000-8000-000000000032',
      calendarId: institutional.id,
      locationId: locations[0]!.id,
      title: 'Reunião com o Conselho',
      description: 'Reunião semanal do conselho de administração.',
      type: 'MEETING' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(tomorrow, 9 * 60),
      endAt: addMinutes(tomorrow, 10 * 60 + 30),
      preparationMargin: 15,
      delayMargin: 15,
      closingMargin: 15
    },
    {
      id: '00000000-0000-4000-8000-000000000033',
      calendarId: institutional.id,
      locationId: locations[1]!.id,
      title: 'Audiência com a Câmara Municipal',
      description: 'Audiência institucional sobre protocolos de cooperação.',
      type: 'AUDIENCE' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(tomorrow, 10 * 60 + 30),
      endAt: addMinutes(tomorrow, 11 * 60 + 30),
      preparationMargin: 10,
      delayMargin: 10,
      closingMargin: 10
    },
    {
      id: '00000000-0000-4000-8000-000000000034',
      calendarId: professional.id,
      locationId: locations[0]!.id,
      title: 'Almoço institucional',
      description: 'Almoço com parceiros institucionais.',
      type: 'LUNCH' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(tomorrow, 12 * 60),
      endAt: addMinutes(tomorrow, 13 * 60 + 30),
      preparationMargin: 5,
      delayMargin: 15,
      closingMargin: 5
    },
    {
      id: '00000000-0000-4000-8000-000000000035',
      calendarId: institutional.id,
      locationId: locations[2]!.id,
      title: 'Visita às instalações',
      description: 'Visita guiada às novas instalações.',
      type: 'VISIT' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(tomorrow, 14 * 60),
      endAt: addMinutes(tomorrow, 15 * 60 + 30),
      preparationMargin: 10,
      delayMargin: 10,
      closingMargin: 10
    },
    {
      id: '00000000-0000-4000-8000-000000000036',
      calendarId: institutional.id,
      locationId: locations[3]!.id,
      title: 'Entrevista à imprensa',
      description: 'Entrevista sobre o plano estratégico 2026–2030.',
      type: 'INTERVIEW' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(tomorrow, 16 * 60),
      endAt: addMinutes(tomorrow, 16 * 60 + 45),
      preparationMargin: 15,
      delayMargin: 5,
      closingMargin: 5
    },
    {
      id: '00000000-0000-4000-8000-000000000037',
      calendarId: professional.id,
      title: 'Tempo reservado',
      description: 'Período reservado para análise de dossiers.',
      type: 'RESERVED_TIME' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(tomorrow, 17 * 60),
      endAt: addMinutes(tomorrow, 17 * 60 + 60),
      preparationMargin: 0,
      delayMargin: 0,
      closingMargin: 0
    },
    {
      id: '00000000-0000-4000-8000-000000000038',
      calendarId: personal.id,
      title: 'Compromisso pessoal',
      description: '',
      type: 'PERSONAL' as const,
      status: 'CONFIRMED' as const,
      isPrivate: true,
      startAt: addMinutes(tomorrow, 18 * 60),
      endAt: addMinutes(tomorrow, 19 * 60),
      preparationMargin: 0,
      delayMargin: 15,
      closingMargin: 0
    },
    {
      id: '00000000-0000-4000-8000-000000000039',
      calendarId: institutional.id,
      locationId: locations[2]!.id,
      title: 'Conferência anual de abertura',
      description: 'Cerimónia de abertura da conferência anual.',
      type: 'CEREMONY' as const,
      status: 'DRAFT' as const,
      startAt: addMinutes(dayAfter, 9 * 60),
      endAt: addMinutes(dayAfter, 10 * 60),
      preparationMargin: 30,
      delayMargin: 15,
      closingMargin: 15
    },
    {
      id: '00000000-0000-4000-8000-000000000040',
      calendarId: institutional.id,
      locationId: locations[3]!.id,
      title: 'Conferência com parceiros europeus',
      description: 'Conferência por videoconferência com parceiros europeus.',
      type: 'CONFERENCE' as const,
      status: 'REQUESTED' as const,
      startAt: addMinutes(dayAfter, 11 * 60),
      endAt: addMinutes(dayAfter, 12 * 60),
      preparationMargin: 15,
      delayMargin: 10,
      closingMargin: 10
    },
    {
      id: '00000000-0000-4000-8000-000000000041',
      calendarId: professional.id,
      title: 'Bloqueio administrativo',
      description: 'Período bloqueado para tarefas administrativas internas.',
      type: 'BLOCK' as const,
      status: 'CONFIRMED' as const,
      startAt: addMinutes(dayAfter, 14 * 60),
      endAt: addMinutes(dayAfter, 16 * 60),
      preparationMargin: 0,
      delayMargin: 0,
      closingMargin: 0
    }
  ]

  for (const event of seedEvents) {
    await prisma.event.upsert({
      where: { id: event.id },
      update: {
        title: event.title,
        description: event.description,
        type: event.type,
        status: event.status,
        startAt: event.startAt,
        endAt: event.endAt,
        preparationMargin: event.preparationMargin,
        delayMargin: event.delayMargin,
        closingMargin: event.closingMargin,
        isPrivate: event.isPrivate ?? false
      },
      create: {
        id: event.id,
        organizationId: org.id,
        calendarId: event.calendarId,
        locationId: event.locationId ?? null,
        title: event.title,
        description: event.description,
        type: event.type,
        status: event.status,
        startAt: event.startAt,
        endAt: event.endAt,
        preparationMargin: event.preparationMargin,
        delayMargin: event.delayMargin,
        closingMargin: event.closingMargin,
        isPrivate: event.isPrivate ?? false,
        createdBy: admin.id,
        version: 1
      }
    })
  }
  // eslint-disable-next-line no-console
  console.log(`[seed] ${seedEvents.length} eventos criados`)

  // ---------------------------------------------------------------
  // Participantes
  // ---------------------------------------------------------------
  await prisma.participant.deleteMany({ where: { eventId: '00000000-0000-4000-8000-000000000032' } })
  await prisma.participant.createMany({
    data: [
      {
        organizationId: org.id,
        eventId: '00000000-0000-4000-8000-000000000032',
        personId: vice.id,
        type: 'PERSON',
        role: 'Participante',
        status: 'ACCEPTED'
      },
      {
        organizationId: org.id,
        eventId: '00000000-0000-4000-8000-000000000032',
        name: 'Consultor Externo Sénior',
        email: 'consultor@exemplo.pt',
        type: 'EXTERNAL',
        role: 'Consultor',
        status: 'PENDING'
      }
    ]
  })

  // Histórico mínimo para o evento principal
  await prisma.eventHistory.createMany({
    data: [
      {
        organizationId: org.id,
        eventId: '00000000-0000-4000-8000-000000000032',
        actorId: maria.id,
        action: 'EVENT_CREATED',
        toJson: { title: 'Reunião com o Conselho', startAt: addMinutes(tomorrow, 9 * 60), endAt: addMinutes(tomorrow, 10 * 60 + 30) }
      },
      {
        organizationId: org.id,
        eventId: '00000000-0000-4000-8000-000000000032',
        actorId: maria.id,
        action: 'EVENT_CONFIRMED',
        fromJson: { status: 'DRAFT' },
        toJson: { status: 'CONFIRMED' }
      }
    ],
    skipDuplicates: true
  })

  // ---------------------------------------------------------------
  // Pedido de reunião pendente (exemplo do fluxo)
  // ---------------------------------------------------------------
  await prisma.meetingRequest.upsert({
    where: { id: '00000000-0000-4000-8000-000000000051' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000051',
      organizationId: org.id,
      requesterId: maria.id,
      calendarId: institutional.id,
      title: 'Pedido de reunião: Fundação Horizonte',
      description: 'A Fundação Horizonte solicitou uma reunião institucional.',
      requestedStartAt: addMinutes(dayAfter, 15 * 60),
      requestedEndAt: addMinutes(dayAfter, 16 * 60),
      suggestedSlots: [
        { startAt: addMinutes(dayAfter, 15 * 60), endAt: addMinutes(dayAfter, 16 * 60) },
        { startAt: addMinutes(dayAfter, 16 * 60 + 30), endAt: addMinutes(dayAfter, 17 * 60 + 30) }
      ],
      status: 'PENDING'
    }
  })
  // eslint-disable-next-line no-console
  console.log('[seed] pedido de reunião pendente criado')

  // eslint-disable-next-line no-console
  console.log('[seed] concluído com sucesso.')
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base)
  d.setUTCDate(d.getUTCDate() + days)
  d.setUTCHours(0, 0, 0, 0)
  return d
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('[seed] falhou:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })