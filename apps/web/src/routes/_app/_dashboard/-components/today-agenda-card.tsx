import { CalendarClock, ChevronRight } from 'lucide-react'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/card'
import { EmptyState } from '@/shared/components/empty-state'
import { Button } from '@/shared/components/button'
import {
  formatTime,
  formatDuration,
} from '@/shared/utils/date'
import { EVENT_TYPE_LABELS } from '@/shared/constants/enums'
import type { CalendarEvent } from '@/shared/types/api-types'

interface TodayAgendaCardProps {
  events: CalendarEvent[]
  onViewAgenda: () => void
}

export function TodayAgendaCard({
  events,
  onViewAgenda,
}: TodayAgendaCardProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Agenda de hoje</CardTitle>

        <Button
          variant="ghost"
          size="sm"
          onClick={onViewAgenda}
        >
          Ver agenda
          <ChevronRight
            className="size-4"
            aria-hidden
          />
        </Button>
      </CardHeader>

      <CardContent>
        {events.length === 0 ? (
          <EmptyState
            title="Sem eventos hoje"
            description="Não há compromissos agendados para hoje."
            action={
              <Button
                size="sm"
                onClick={onViewAgenda}
              >
                <CalendarClock
                  className="size-4"
                  aria-hidden
                />
                Abrir agenda
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {events.map((event) => {
              const start = formatTime(event.startAt)
              const end = formatTime(event.endAt)
              const duration = Math.round(
                (new Date(event.endAt).getTime() - new Date(event.startAt).getTime()) / 60_000
              )

              return (
                <div
                  key={event.id}
                  className="flex items-center gap-3 rounded-lg border border-hairline bg-surface-soft px-4 py-3"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-teal/10 text-xs font-bold text-brand-teal tabular-nums">
                    {start}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-md font-semibold text-ink">
                      {event.isPrivate
                        ? 'Evento privado'
                        : event.title}
                    </p>

                    <p className="text-body-sm text-muted">
                      {start} — {end}
                      {' · '}
                      {formatDuration(duration)}
                      {' · '}
                      {EVENT_TYPE_LABELS[event.type] ?? event.type}
                    </p>
                  </div>

                  {event.calendar?.name && (
                    <span className="hidden shrink-0 text-caption text-muted sm:inline">
                      {event.calendar.name}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
