import type { CalendarEvent } from '@/shared/types/api-types'
import { format, isSameDay, isSameMonth } from 'date-fns'
import { cn } from '@/shared/utils/cn'
import { monthGrid, today } from '@/shared/utils/date'
import { EventBlockCompact } from './event-block'

export interface MonthViewProps {
  date: Date
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
  onDayClick: (date: Date) => void
}

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

export function MonthView({ date, events, onEventClick, onDayClick }: MonthViewProps) {
  const grid = monthGrid(date)
  const now = today()
  const MAX_VISIBLE = 3

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background">
      <div className="grid grid-cols-7 border-b border-border">
        {WEEKDAYS.map((day) => (
          <div key={day} className="border-l border-border px-2 py-1.5 text-center text-xs font-medium text-muted-foreground first:border-l-0">
            {day}
          </div>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
        {grid.map((day) => {
          const dayEvents = events
            .filter((e) => isSameDay(new Date(e.startAt), day))
            .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
          const visible = dayEvents.slice(0, MAX_VISIBLE)
          const hiddenCount = dayEvents.length - visible.length
          const inMonth = isSameMonth(day, date)
          const isToday = isSameDay(day, now)

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onDayClick(day)}
              className={cn(
                'flex min-h-0 flex-col gap-0.5 overflow-hidden border-l border-t border-border p-1 text-left first:border-l-0',
                'hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring',
                !inMonth && 'bg-muted/40'
              )}
              aria-label={`${format(day, 'dd/MM/yyyy')} — ${dayEvents.length} eventos`}
            >
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-full text-xs tabular-nums',
                  isToday && 'bg-primary font-semibold text-primary-foreground'
                )}
              >
                {format(day, 'd')}
              </span>
              <div className="flex flex-col gap-0.5 overflow-hidden">
                {visible.map((event) => (
                  <EventBlockCompact key={event.id} event={event} onEventClick={onEventClick} />
                ))}
                {hiddenCount > 0 && (
                  <span className="px-1 text-[10px] text-muted-foreground">
                    +{hiddenCount} mais
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}