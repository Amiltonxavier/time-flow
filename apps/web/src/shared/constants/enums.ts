import {
  EVENT_TYPES,
  EVENT_STATUSES,
  EVENT_PRIORITIES,
  CALENDAR_TYPES,
  LOCATION_TYPES,
  MEETING_REQUEST_STATUSES,
  PERSON_STATUSES,
  USER_STATUSES,
  ROLE_KEYS
} from '@timeflow/types'

export const EVENT_TYPE_LABELS: Record<(typeof EVENT_TYPES)[number], string> = {
  MEETING: 'Reunião',
  AUDIENCE: 'Audiência',
  VISIT: 'Visita',
  TRAVEL: 'Deslocação',
  LUNCH: 'Almoço',
  CEREMONY: 'Cerimónia',
  CONFERENCE: 'Conferência',
  INTERVIEW: 'Entrevista',
  PRESENTATION: 'Apresentação',
  DISPATCH: 'Despacho',
  CALL: 'Chamada',
  TRAINING: 'Formação',
  APPOINTMENT: 'Compromisso',
  PERSONAL: 'Pessoal',
  INSTITUTIONAL: 'Institucional',
  BLOCK: 'Bloqueio',
  RESERVED_TIME: 'Tempo reservado',
  OTHER: 'Outro'
}

export const EVENT_STATUS_LABELS: Record<(typeof EVENT_STATUSES)[number], string> = {
  DRAFT: 'Rascunho',
  REQUESTED: 'Solicitado',
  CONFIRMED: 'Confirmado',
  IN_PROGRESS: 'Em curso',
  COMPLETED: 'Concluído',
  CANCELLED: 'Cancelado',
  NO_SHOW: 'Não compareceu'
}

export const EVENT_PRIORITY_LABELS: Record<(typeof EVENT_PRIORITIES)[number], string> = {
  LOW: 'Baixa',
  NORMAL: 'Normal',
  HIGH: 'Alta',
  URGENT: 'Urgente'
}

export const CALENDAR_TYPE_LABELS: Record<(typeof CALENDAR_TYPES)[number], string> = {
  INSTITUTIONAL: 'Institucional',
  PROFESSIONAL: 'Profissional',
  PERSONAL: 'Pessoal',
  OTHER: 'Outro'
}

export const LOCATION_TYPE_LABELS: Record<(typeof LOCATION_TYPES)[number], string> = {
  ROOM: 'Sala',
  OFFICE: 'Gabinete',
  AUDITORIUM: 'Auditório',
  EXTERNAL: 'Externo',
  ONLINE: 'Online',
  OTHER: 'Outro'
}

export const MEETING_REQUEST_STATUS_LABELS: Record<
  (typeof MEETING_REQUEST_STATUSES)[number],
  string
> = {
  PENDING: 'Pendente',
  APPROVED: 'Aprovado',
  DECLINED: 'Recusado',
  CANCELLED: 'Cancelado',
  EXPIRED: 'Expirado'
}

export const PERSON_STATUS_LABELS: Record<(typeof PERSON_STATUSES)[number], string> = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo'
}

export const USER_STATUS_LABELS: Record<(typeof USER_STATUSES)[number], string> = {
  PENDING: 'Pendente',
  ACTIVE: 'Ativo',
  SUSPENDED: 'Suspenso',
  INACTIVE: 'Inativo'
}

export const ROLE_LABELS: Record<(typeof ROLE_KEYS)[number], string> = {
  SUPER_ADMIN: 'Super Administrador',
  ADMIN: 'Administrador',
  EXECUTIVE: 'Executivo',
  SECRETARY: 'Secretária(o)',
  RECEPTIONIST: 'Rececionista',
  MEMBER: 'Membro'
}

export const HISTORY_ACTION_LABELS: Record<string, string> = {
  EVENT_CREATED: 'Evento criado',
  EVENT_UPDATED: 'Evento atualizado',
  EVENT_CONFIRMED: 'Evento confirmado',
  EVENT_POSTPONED: 'Evento postergado',
  EVENT_RESCHEDULED: 'Evento reagendado',
  EVENT_CANCELLED: 'Evento cancelado',
  EVENT_COMPLETED: 'Evento concluído',
  EVENT_STARTED: 'Evento iniciado',
  EVENT_RESTORED: 'Evento restaurado',
  PARTICIPANT_ADDED: 'Participante adicionado',
  PARTICIPANT_UPDATED: 'Participante atualizado',
  PARTICIPANT_REMOVED: 'Participante removido',
  MEETING_REQUEST_CREATED: 'Pedido de reunião criado',
  MEETING_REQUEST_APPROVED: 'Pedido de reunião aprovado',
  MEETING_REQUEST_DECLINED: 'Pedido de reunião recusado'
}

export const CALENDAR_ACCESS_LABELS: Record<string, string> = {
  read: 'Leitura',
  write: 'Escrita'
}

export const PARTICIPANT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendente',
  ACCEPTED: 'Aceite',
  DECLINED: 'Recusado',
  TENTATIVE: 'Tentativo'
}

export const PARTICIPANT_TYPE_LABELS: Record<string, string> = {
  INTERNAL: 'Interno',
  PERSON: 'Pessoa',
  EXTERNAL: 'Externo',
  GUEST: 'Convidado'
}

/** Cor base de cada tipo de evento (mantém contraste em fundo claro/escuro). */
export const EVENT_TYPE_COLORS: Record<(typeof EVENT_TYPES)[number], string> = {
  MEETING: '#2563eb',
  AUDIENCE: '#7c3aed',
  VISIT: '#0d9488',
  TRAVEL: '#0891b2',
  LUNCH: '#d97706',
  CEREMONY: '#c026d3',
  CONFERENCE: '#4f46e5',
  INTERVIEW: '#0284c7',
  PRESENTATION: '#ea580c',
  DISPATCH: '#334155',
  CALL: '#059669',
  TRAINING: '#65a30d',
  APPOINTMENT: '#0e7490',
  PERSONAL: '#9333ea',
  INSTITUTIONAL: '#1d4ed8',
  BLOCK: '#475569',
  RESERVED_TIME: '#64748b',
  OTHER: '#6b7280'
}

export const EVENT_STATUS_TONE: Record<(typeof EVENT_STATUSES)[number], 'success' | 'warning' | 'destructive' | 'info' | 'muted'> = {
  DRAFT: 'muted',
  REQUESTED: 'info',
  CONFIRMED: 'success',
  IN_PROGRESS: 'info',
  COMPLETED: 'success',
  CANCELLED: 'destructive',
  NO_SHOW: 'destructive'
}

export const MEETING_REQUEST_STATUS_TONE: Record<
  (typeof MEETING_REQUEST_STATUSES)[number],
  'success' | 'warning' | 'destructive' | 'info' | 'muted'
> = {
  PENDING: 'warning',
  APPROVED: 'success',
  DECLINED: 'destructive',
  CANCELLED: 'muted',
  EXPIRED: 'muted'
}

export const AUDIT_RESOURCE_LABELS: Record<string, string> = {
  EVENT: 'Evento',
  MEETING_REQUEST: 'Pedido de reunião',
  CALENDAR: 'Agenda',
  PERSON: 'Pessoa',
  LOCATION: 'Local',
  USER: 'Utilizador',
  ROLE: 'Papel',
  PARTICIPANT: 'Participante',
  AUTH: 'Autenticação'
}

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  CREATE: 'Criar',
  UPDATE: 'Atualizar',
  DELETE: 'Eliminar',
  LOGIN: 'Iniciar sessão',
  LOGOUT: 'Terminar sessão',
  APPROVE: 'Aprovar',
  DECLINE: 'Recusar',
  CANCEL: 'Cancelar',
  CONFIRM: 'Confirmar',
  START: 'Iniciar',
  COMPLETE: 'Concluir',
  POSTPONE: 'Postergar',
  RESCHEDULE: 'Reagendar'
}

export const PERMISSION_LABELS: Record<string, string> = {
  'calendar:read': 'Ler agendas',
  'calendar:create': 'Criar agendas',
  'calendar:update': 'Editar agendas',
  'calendar:delete': 'Eliminar agendas',
  'event:read': 'Ler eventos',
  'event:create': 'Criar eventos',
  'event:update': 'Editar eventos',
  'event:cancel': 'Cancelar eventos',
  'event:reschedule': 'Reagendar eventos',
  'event:postpone': 'Postergar eventos',
  'event:complete': 'Concluir eventos',
  'meeting:create': 'Criar reuniões',
  'meeting:update': 'Editar reuniões',
  'meeting:cancel': 'Cancelar reuniões',
  'meeting:reschedule': 'Reagendar reuniões',
  'user:read': 'Ler utilizadores',
  'user:create': 'Criar utilizadores',
  'user:update': 'Editar utilizadores',
  'user:delete': 'Eliminar utilizadores',
  'people:read': 'Ler pessoas',
  'people:create': 'Criar pessoas',
  'people:update': 'Editar pessoas',
  'people:delete': 'Eliminar pessoas',
  'location:read': 'Ler locais',
  'location:create': 'Criar locais',
  'location:update': 'Editar locais',
  'location:delete': 'Eliminar locais',
  'availability:read': 'Consultar disponibilidade',
  'meeting-request:create': 'Criar pedidos de reunião',
  'meeting-request:approve': 'Aprovar pedidos de reunião',
  'meeting-request:read': 'Ler pedidos de reunião',
  'audit:read': 'Consultar auditoria',
  'role:read': 'Ler papeis',
  'role:create': 'Criar papeis',
  'role:update': 'Editar papeis'
}