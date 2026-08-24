import type { Options } from 'datatables.net'
import { Pencil, Trash2 } from 'lucide-react'
import { DataTableShared } from '@/shared/components/data-table'
import { Badge } from '@/shared/components/badge'
import { Button } from '@/shared/components/button'
import { LOCATION_TYPE_LABELS } from '@/shared/constants/enums'
import type { LocationSummary } from '@/shared/types/api-types'

export interface LocationsTableProps {
  locations: LocationSummary[]
  canUpdate?: boolean
  canDelete?: boolean
  onEdit: (location: LocationSummary) => void
  onDelete: (location: LocationSummary) => void
}

export function LocationsTable({ locations, canUpdate = true, canDelete = true, onEdit, onDelete }: LocationsTableProps) {
  const columns: Options['columns'] = [
    {
      title: 'Nome',
      data: 'name',
      name: 'name',
      width: '220px'
    },
    {
      title: 'Tipo',
      data: 'type',
      name: 'type',
      width: '140px'
    },
    {
      title: 'Morada',
      data: 'address',
      name: 'address',
      width: '220px'
    },
    {
      title: 'Capacidade',
      data: 'capacity',
      name: 'capacity',
      width: '110px'
    },
    {
      title: 'Estado',
      data: 'isActive',
      name: 'isActive',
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
    type: (data) => (
      <span className="text-sm">
        {LOCATION_TYPE_LABELS[data as keyof typeof LOCATION_TYPE_LABELS] ?? (data as string)}
      </span>
    ),
    address: (data) => (
      <span className="text-sm text-muted-foreground">
        {(data as string) || '—'}
      </span>
    ),
    capacity: (data) => (
      <span className="text-sm">
        {data ? `${data} pessoas` : '—'}
      </span>
    ),
    isActive: (data) => (
      <Badge tone={data ? 'success' : 'muted'}>
        {data ? 'Ativo' : 'Inativo'}
      </Badge>
    ),
    actions: (_data, row) => {
      const location = row as LocationSummary
      return (
        <div className="flex items-center gap-0.5">
          {canUpdate && (
            <Button variant="ghost" size="icon" aria-label={`Editar ${location.name}`} onClick={() => onEdit(location)}>
              <Pencil className="size-4" aria-hidden />
            </Button>
          )}
          {canDelete && (
            <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${location.name}`} onClick={() => onDelete(location)}>
              <Trash2 className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      )
    }
  }

  return (
    <DataTableShared
      id="locations-table"
      data={locations}
      columns={columns}
      slots={slots}
      options={{ order: [[0, 'asc']] }}
    />
  )
}
