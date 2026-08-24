import type { Options } from 'datatables.net'
import { Pencil, Trash2, ShieldOff } from 'lucide-react'
import { DataTableShared } from '@/shared/components/data-table'
import { Badge } from '@/shared/components/badge'
import { Button } from '@/shared/components/button'
import { formatDateTime } from '@/shared/utils/date'
import type { UserRecord } from '@/shared/types/api-types'

export interface UsersTableProps {
  users: UserRecord[]
  onEdit: (user: UserRecord) => void
  onDelete: (user: UserRecord) => void
  onRevokeSessions: (user: UserRecord) => void
  showActions?: boolean
}

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo',
  PENDING: 'Pendente',
  SUSPENDED: 'Suspenso'
}

const STATUS_TONE: Record<string, 'success' | 'warning' | 'destructive' | 'muted'> = {
  ACTIVE: 'success',
  INACTIVE: 'muted',
  PENDING: 'warning',
  SUSPENDED: 'destructive'
}

const ROLE_TONE: Record<string, 'destructive' | 'info' | 'outline'> = {
  SUPER_ADMIN: 'destructive',
  ADMIN: 'destructive',
  SECRETARY: 'info',
  RECEPTIONIST: 'info'
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return `${first}${last}`.toUpperCase()
}

function avatarColor(name: string): string {
  const colors = ['#1a73e8', '#e8710a', '#188038', '#8430ce', '#d01884', '#12a4af']
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length] ?? colors[0]!
}

export function UsersTable({ users, onEdit, onDelete, onRevokeSessions, showActions = true }: UsersTableProps) {
  const columns: Options['columns'] = [
    {
      title: 'Nome',
      data: 'name',
      name: 'name',
      width: '260px'
    },
    {
      title: 'Email',
      data: 'email',
      name: 'email',
      width: '220px'
    },
    {
      title: 'Estado',
      data: 'status',
      name: 'status',
      width: '110px'
    },
    {
      title: 'Papéis',
      data: 'roles',
      name: 'roles',
      orderable: false,
      width: '220px'
    },
    {
      title: 'Último acesso',
      data: 'lastLoginAt',
      name: 'lastLoginAt',
      width: '160px',
      render: (data: string | null) => (data ? formatDateTime(data) : 'Nunca')
    },
    {
      title: 'Criado em',
      data: 'createdAt',
      name: 'createdAt',
      width: '150px',
      render: (data: string) => formatDateTime(data)
    }
  ]

  if (showActions) {
    columns.push({
      title: '',
      data: 'id',
      name: 'actions',
      orderable: false,
      searchable: false,
      width: '100px'
    })
  }

  const slots: Record<string, (data: unknown, row: unknown) => React.ReactNode> = {
    name: (data, row) => {
      const user = row as UserRecord
      return (
        <div className="dt-user-cell">
          <span
            className="dt-avatar"
            style={{ backgroundColor: avatarColor(user.name) }}
          >
            {initials(user.name)}
          </span>
          <span className="dt-user-name">{data as string}</span>
        </div>
      )
    },
    email: (data, row) => {
      const user = row as UserRecord
      return (
        <div className="dt-email-cell">
          <span>{data as string}</span>
          {!user.emailVerifiedAt && (
            <Badge tone="warning">
              Não verificado
            </Badge>
          )}
        </div>
      )
    },
    status: (data) => (
      <Badge tone={STATUS_TONE[data as string] ?? 'muted'}>
        {STATUS_LABELS[data as string] ?? (data as string)}
      </Badge>
    ),
    roles: (data) => {
      const roles = data as UserRecord['roles']
      if (!roles || roles.length === 0) {
        return <span className="dt-cell-muted">—</span>
      }
      return (
        <div className="dt-roles-cell">
          {roles.map(({ role }) => (
            <Badge key={role.id} tone={ROLE_TONE[role.key] ?? 'outline'}>
              {role.name}
            </Badge>
          ))}
        </div>
      )
    },
    actions: (_data, row) => {
      const user = row as UserRecord
      return (
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" aria-label={`Editar ${user.name}`} onClick={() => onEdit(user)}>
            <Pencil className="size-4" aria-hidden />
          </Button>
          <Button variant="ghost" size="icon" aria-label={`Revogar sessões de ${user.name}`} onClick={() => onRevokeSessions(user)}>
            <ShieldOff className="size-4" aria-hidden />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${user.name}`} onClick={() => onDelete(user)}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      )
    }
  }

  return (
    <DataTableShared
      id="users-table"
      data={users}
      columns={columns}
      slots={slots}
      options={{ order: [[0, 'asc']] }}
    />
  )
}
