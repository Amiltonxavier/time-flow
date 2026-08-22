import type { CalendarEvent } from '@/shared/types/api-types'
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS } from '@/shared/constants/enums'
import { formatDate, formatTime } from '@/shared/utils/date'
import { DataTableShared } from '@/shared/components/data-table'
import { Badge } from '@/shared/components/badge'
import { EmptyState } from '@/shared/components/empty-state'
import { CalendarX2 } from 'lucide-react'

export interface ListViewProps {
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
  DRAFT: 'muted'
}

export function ListView({ events, onEventClick }: ListViewProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="Sem eventos neste período"
        description="Não existem eventos agendados para o período selecionado."
      />
    )
  }

  const rows = events.map((event) => ({
    ...event,
    _start: new Date(event.startAt),
    _end: new Date(event.endAt)
  }))

  return (
    <div className="rounded-lg border border-border bg-background p-2">
      <DataTableShared
        data={rows}
        columns={[
          { title: 'Data', data: '_start', render: (data: Date) => formatDate(data) },
          { title: 'Início', data: '_start', render: (data: Date) => formatTime(data) },
          { title: 'Fim', data: '_end', render: (data: Date) => formatTime(data) },
          {
            title: 'Título',
            data: 'title',
            render: (data: string, _type: string, row: unknown) => {
              const event = row as CalendarEvent
              return (
                <button
                  type="button"
                  onClick={() => onEventClick(event)}
                  className="text-left text-sm text-primary hover:underline"
                >
                  {(data as string) || '—'}
                </button>
              )
            }
          },
          {
            title: 'Tipo',
            data: 'type',
            render: (data: string) => (
              <Badge tone="default">{EVENT_TYPE_LABELS[data as keyof typeof EVENT_TYPE_LABELS] ?? data}</Badge>
            )
          },
          {
            title: 'Estado',
            data: 'status',
            render: (data: string) => {
              const label = EVENT_STATUS_LABELS[data as keyof typeof EVENT_STATUS_LABELS] ?? data
              return <Badge tone={STATUS_TONE[data] ?? 'muted'}>{label}</Badge>
            }
          },
          {
            title: 'Agenda',
            data: 'calendar',
            render: (data: CalendarEvent['calendar']) => data?.name ?? '—'
          }
        ]}
        options={{
          pageLength: 20,
          order: [[0, 'asc']],
          buttons: [
            { extend: 'csvHtml5', text: 'Exportar CSV' },
            { extend: 'pdfHtml5', text: 'Exportar PDF', orientation: 'landscape' }
          ]
        }}
      />
    </div>
  )
}