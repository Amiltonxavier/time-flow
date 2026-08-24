import { useRef } from 'react'
import type { CalendarEvent } from '@/shared/types/api-types'
import { format, isSameDay } from 'date-fns'
import { pt } from 'date-fns/locale'
import { cn } from '@/shared/utils/cn'
import { computeDayLayout, hourLines, HOUR_PX, yToMinutes } from '../-utils'
import { EventBlock } from './event-block'
import { weekDays } from '@/shared/utils/date'

export interface WeekViewProps {
  date: Date
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
  onSlotClick?: (date: Date) => void
}

export function WeekView({ date, events, onEventClick, onSlotClick }: WeekViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const days = weekDays(date)
  const now = new Date()

  const handleClick = (clientY: number, day: Date) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const minutes = yToMinutes(clientY - rect.top, rect.height)
    const snapped = Math.floor(minutes / 30) * 30
    const target = new Date(day)
    target.setHours(Math.floor(snapped / 60), snapped % 60, 0, 0)
    onSlotClick?.(target)
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background">
      <div className="flex border-b border-border">
        <div className="w-14 shrink-0" />
        {days.map((day) => (
          <div key={day.toISOString()} className="min-w-0 flex-1 border-l border-border px-1 py-1.5 text-center">
            <p className={cn('text-xs font-medium capitalize', isSameDay(day, now) && 'text-primary')}>
              {format(day, 'EEE', { locale: pt })}
            </p>
            <p
              className={cn(
                'mx-auto mt-0.5 flex size-6 items-center justify-center rounded-full text-sm tabular-nums',
                isSameDay(day, now) && 'bg-primary font-semibold text-primary-foreground'
              )}
            >
              {format(day, 'd')}
            </p>
          </div>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="w-14 shrink-0">
          {hourLines().map((h) => (
            <div key={h} className="relative" style={{ height: HOUR_PX }}>
              {h < 24 && (
                <span className="absolute -top-2 right-2 text-[10px] tabular-nums text-muted-foreground">
                  {String(h).padStart(2, '0')}:00
                </span>
              )}
            </div>
          ))}
        </div>

        <div ref={containerRef} className="relative flex min-w-0 flex-1">
          {days.map((day) => {
            const dayEvents = events.filter((e) => isSameDay(new Date(e.startAt), day))
            const layout = computeDayLayout(dayEvents)
            return (
              <div
                key={day.toISOString()}
                className="relative min-w-0 flex-1 border-l border-border cursor-pointer"
                onClick={(e) => handleClick(e.clientY, day)}
              >
                {hourLines().map((h) => (
                  <div
                    key={h}
                    className={cn('absolute inset-x-0 border-t border-border/60', h === 0 && 'border-t-0')}
                    style={{ top: h * HOUR_PX }}
                    aria-hidden
                  />
                ))}
                {isSameDay(day, now) && (
                  <div
                    className="absolute inset-x-0 z-10 border-t-2 border-destructive"
                    style={{ top: (now.getHours() * 60 + now.getMinutes()) * (HOUR_PX / 60) }}
                    aria-hidden
                  />
                )}
                {layout.map((event) => (
                  <EventBlock
                    key={event.id}
                    event={event}
                    column={event.column}
                    columnCount={event.columnCount}
                    onEventClick={onEventClick}
                    compact
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}