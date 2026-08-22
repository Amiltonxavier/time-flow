import { CalendarPlus, ChevronRight } from 'lucide-react'

import { Badge } from '@/shared/components/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/card'
import { EmptyState } from '@/shared/components/empty-state'
import { Button } from '@/shared/components/button'
import {
  formatDate,
  formatTime,
} from '@/shared/utils/date'
import { EVENT_TYPE_LABELS } from '@/shared/constants/enums'
import type { CalendarEvent } from '@/shared/types/api-types'


interface UpcomingEventsCardProps {
  events: CalendarEvent[]
  onViewAgenda: () => void
}

export function UpcomingEventsCard({
  events,
  onViewAgenda,
}: UpcomingEventsCardProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Próximos compromissos</CardTitle>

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
            title="Sem compromissos"
            description="Não existem eventos confirmados para os próximos 7 dias."
            action={
              <Button
                size="sm"
                onClick={onViewAgenda}
              >
                <CalendarPlus
                  className="size-4"
                  aria-hidden
                />
                Criar evento
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface-soft px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-body-md font-semibold text-ink">
                    {event.isPrivate
                      ? 'Evento privado'
                      : event.title}
                  </p>

                  <p className="text-body-sm text-muted">
                    {formatDate(event.startAt)}{' '}
                    {formatTime(event.startAt)}
                    {' · '}
                    {EVENT_TYPE_LABELS[event.type] ??
                      event.type}
                    {' · '}
                    {event.calendar?.name}
                  </p>
                </div>

                <Badge
                  tone={
                    event.status === 'CONFIRMED'
                      ? 'success'
                      : 'info'
                  }
                >
                  {event.status === 'CONFIRMED'
                    ? 'Confirmado'
                    : 'Solicitado'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}