import type { Options } from 'datatables.net'
import { Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { DataTableShared } from '@/shared/components/data-table'
import { Badge } from '@/shared/components/badge'
import { Button } from '@/shared/components/button'
import type { Person } from '@/shared/types/api-types'

export interface PeopleTableProps {
  people: Person[]
  canUpdate?: boolean
  canDelete?: boolean
  onEdit: (person: Person) => void
  onDelete: (person: Person) => void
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

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo'
}

const STATUS_TONE: Record<string, 'success' | 'muted'> = {
  ACTIVE: 'success',
  INACTIVE: 'muted'
}

export function PeopleTable({ people, canUpdate = true, canDelete = true, onEdit, onDelete }: PeopleTableProps) {
  const navigate = useNavigate()

  const columns: Options['columns'] = [
    {
      title: 'Nome',
      data: 'name',
      name: 'name',
      width: '240px'
    },
    {
      title: 'Cargo',
      data: 'title',
      name: 'title',
      width: '160px'
    },
    {
      title: 'Email',
      data: 'email',
      name: 'email',
      width: '220px'
    },
    {
      title: 'Telefone',
      data: 'phone',
      name: 'phone',
      width: '140px'
    },
    {
      title: 'Estado',
      data: 'status',
      name: 'status',
      width: '100px'
    }
  ]

  if (canUpdate || canDelete) {
    columns.push({
      title: '',
      data: 'id',
      name: 'actions',
      orderable: false,
      searchable: false,
      width: '80px'
    })
  }

  const slots: Record<string, (data: unknown, row: unknown) => React.ReactNode> = {
    name: (data, row) => {
      const person = row as Person
      return (
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 text-left hover:underline"
          onClick={() => navigate({ to: '/pessoas/$id', params: { id: person.id } })}
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white"
            style={{ backgroundColor: avatarColor(person.name) }}
          >
            {initials(person.name)}
          </span>
          <span className="truncate font-medium">{data as string}</span>
        </button>
      )
    },
    title: (data) => (
      <span className="text-sm text-muted-foreground">
        {(data as string) || '—'}
      </span>
    ),
    email: (data) => (
      <span className="text-sm">
        {(data as string) || '—'}
      </span>
    ),
    phone: (data) => (
      <span className="text-sm text-muted-foreground">
        {(data as string) || '—'}
      </span>
    ),
    status: (data) => {
      const key = data as string
      return (
        <Badge tone={STATUS_TONE[key] ?? 'muted'}>
          {STATUS_LABELS[key] ?? key}
        </Badge>
      )
    },
    actions: (_data, row) => {
      const person = row as Person
      return (
        <div className="flex items-center gap-0.5">
          {canUpdate && (
            <Button variant="ghost" size="icon" aria-label={`Editar ${person.name}`} onClick={() => onEdit(person)}>
              <Pencil className="size-4" aria-hidden />
            </Button>
          )}
          {canDelete && (
            <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${person.name}`} onClick={() => onDelete(person)}>
              <Trash2 className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      )
    }
  }

  return (
    <DataTableShared
      id="people-table"
      data={people}
      columns={columns}
      slots={slots}
      options={{ order: [[0, 'asc']] }}
    />
  )
}
