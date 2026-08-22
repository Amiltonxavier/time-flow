import { useMemo, useState } from 'react'
import type { CalendarEvent } from '@/shared/types/api-types'
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS } from '@/shared/constants/enums'
import { formatDate, formatTime } from '@/shared/utils/date'
import { cn } from '@/shared/utils/cn'
import { Badge } from '@/shared/components/badge'
import { EmptyState } from '@/shared/components/empty-state'
import { CalendarX2, ChevronUp, ChevronDown } from 'lucide-react'

export interface TableViewProps {
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
}

type SortKey = 'date' | 'title' | 'type' | 'status' | 'calendar' | 'startAt'
type SortDir = 'asc' | 'desc'

const STATUS_TONE: Record<string, 'success' | 'warning' | 'destructive' | 'info' | 'muted'> = {
  CONFIRMED: 'success',
  COMPLETED: 'success',
  CANCELLED: 'destructive',
  NO_SHOW: 'destructive',
  IN_PROGRESS: 'info',
  REQUESTED: 'warning',
  DRAFT: 'muted',
}

function sortValue(event: CalendarEvent, key: SortKey): string | number {
  switch (key) {
    case 'date':
    case 'startAt':
      return new Date(event.startAt).getTime()
    case 'title':
      return (event.title ?? '').toLowerCase()
    case 'type':
      return event.type ?? ''
    case 'status':
      return event.status ?? ''
    case 'calendar':
      return event.calendar?.name ?? ''
    default:
      return 0
  }
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <span className="size-3" />
  return dir === 'asc' ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />
}

export function TableView({ events, onEventClick }: TableViewProps) {
  const [sortKey, setSortKey] = useState<SortKey>('startAt')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const sorted = useMemo(() => {
    return [...events].sort((a, b) => {
      const av = sortValue(a, sortKey)
      const bv = sortValue(b, sortKey)
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [events, sortKey, sortDir])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="Sem eventos neste período"
        description="Não existem eventos agendados para o período selecionado."
      />
    )
  }

  const columns: { key: SortKey; label: string; className?: string }[] = [
    { key: 'date', label: 'Data', className: 'w-28' },
    { key: 'startAt', label: 'Início', className: 'w-20' },
    { key: 'title', label: 'Título' },
    { key: 'type', label: 'Tipo', className: 'w-32' },
    { key: 'status', label: 'Estado', className: 'w-32' },
    { key: 'calendar', label: 'Agenda', className: 'w-36' },
  ]

  return (
    <div className="rounded-lg border border-border bg-background overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-soft">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted',
                    col.className
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className="flex items-center gap-1 hover:text-ink transition-colors"
                  >
                    {col.label}
                    <SortIcon active={sortKey === col.key} dir={sortDir} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((event) => {
              const start = new Date(event.startAt)
              return (
                <tr
                  key={event.id}
                  className="border-b border-border/60 last:border-b-0 hover:bg-surface-soft/50 transition-colors"
                >
                  <td className="px-4 py-2.5 tabular-nums text-body-sm text-muted-foreground">
                    {formatDate(start)}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-body-sm text-muted-foreground">
                    {formatTime(start)}
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => onEventClick(event)}
                      className="text-left text-sm font-medium text-ink hover:underline"
                    >
                      {event.title || '—'}
                    </button>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone="default">
                      {EVENT_TYPE_LABELS[event.type as keyof typeof EVENT_TYPE_LABELS] ?? event.type}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone={STATUS_TONE[event.status] ?? 'muted'}>
                      {EVENT_STATUS_LABELS[event.status as keyof typeof EVENT_STATUS_LABELS] ?? event.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground">
                    {event.calendar?.name ?? '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
