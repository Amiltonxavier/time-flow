import type { Options } from 'datatables.net'
import type { CalendarEvent } from '@/shared/types/api-types'
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS } from '@/shared/constants/enums'
import { formatDate, formatTime } from '@/shared/utils/date'
import { Badge } from '@/shared/components/badge'
import { EmptyState } from '@/shared/components/empty-state'
import { DataTableShared } from '@/shared/components/data-table'
import { CalendarX2 } from 'lucide-react'

export interface TableViewProps {
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
}

const STATUS_TONE: Record<string, 'success' | 'warning' | 'destructive' | 'info' | 'muted'> = {
  CONFIRMED: 'success',
  COMPLETED: 'success',
  CANCELLED: 'destructive',
  NO_SHOW: 'destructive',
  IN_PROGRESS: 'info',
  REQUESTED: 'warning',
  DRAFT: 'muted',
}

export function TableView({ events, onEventClick }: TableViewProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="Sem eventos neste período"
        description="Não existem eventos agendados para o período selecionado."
      />
    )
  }

  const columns: Options['columns'] = [
    {
      title: 'Data',
      data: 'startAt',
      name: 'date',
      width: '120px'
    },
    {
      title: 'Início',
      data: 'startAt',
      name: 'startAt',
      width: '90px'
    },
    {
      title: 'Título',
      data: 'title',
      name: 'title'
    },
    {
      title: 'Tipo',
      data: 'type',
      name: 'type',
      width: '130px'
    },
    {
      title: 'Estado',
      data: 'status',
      name: 'status',
      width: '130px'
    },
    {
      title: 'Agenda',
      data: 'calendar',
      name: 'calendar',
      width: '160px'
    }
  ]

  const slots: Record<string, (data: unknown, row: unknown) => React.ReactNode> = {
    date: (data) => (
      <span className="text-sm tabular-nums text-muted-foreground">
        {formatDate(new Date(data as string))}
      </span>
    ),
    startAt: (data) => (
      <span className="text-sm tabular-nums text-muted-foreground">
        {formatTime(new Date(data as string))}
      </span>
    ),
    title: (data, row) => {
      const event = row as CalendarEvent
      return (
        <button
          type="button"
          onClick={() => onEventClick(event)}
          className="text-left text-sm font-medium text-ink hover:underline"
        >
          {(data as string) || '—'}
        </button>
      )
    },
    type: (data) => (
      <Badge tone="default">
        {EVENT_TYPE_LABELS[data as keyof typeof EVENT_TYPE_LABELS] ?? (data as string)}
      </Badge>
    ),
    status: (data) => (
      <Badge tone={STATUS_TONE[data as string] ?? 'muted'}>
        {EVENT_STATUS_LABELS[data as keyof typeof EVENT_STATUS_LABELS] ?? (data as string)}
      </Badge>
    ),
    calendar: (data) => (
      <span className="text-sm text-muted-foreground">
        {((data as CalendarEvent['calendar'])?.name) ?? '—'}
      </span>
    )
  }

  return (
    <DataTableShared
      id="agenda-table"
      data={events}
      columns={columns}
      slots={slots}
      options={{ order: [[0, 'asc']] }}
    />
  )
}
