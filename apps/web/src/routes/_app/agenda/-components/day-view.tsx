import { useRef, useCallback } from 'react'
import type { CalendarEvent } from '@/shared/types/api-types'
import { isSameDay } from '@/shared/utils/date'
import { cn } from '@/shared/utils/cn'
import { computeDayLayout, hourLines, HOUR_PX, yToMinutes } from '../-utils'
import { EventBlock } from './event-block'

export interface DayViewProps {
  date: Date
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
  onSlotClick?: (date: Date) => void
}

export function DayView({ date, events, onEventClick, onSlotClick }: DayViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const dayEvents = events.filter((e) => isSameDay(new Date(e.startAt), date))
  const layout = computeDayLayout(dayEvents)

  const handleClick = useCallback(
    (clientY: number) => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const minutes = yToMinutes(clientY - rect.top, rect.height)
      const snapped = Math.floor(minutes / 30) * 30
      const target = new Date(date)
      target.setHours(Math.floor(snapped / 60), snapped % 60, 0, 0)
      onSlotClick?.(target)
    },
    [date, onSlotClick]
  )

  return (
    <div className="flex h-full overflow-y-auto border border-border rounded-lg bg-background">
      <div className="w-14 shrink-0 border-r border-border">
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

      <div
        ref={containerRef}
        className="relative min-w-0 flex-1 cursor-pointer"
        onClick={(e) => handleClick(e.clientY)}
      >
        {hourLines().map((h) => (
          <div
            key={h}
            className={cn('absolute inset-x-0 border-t border-border/60', h === 0 && 'border-t-0')}
            style={{ top: h * HOUR_PX }}
            aria-hidden
          />
        ))}

        {/* linha de "agora" */}
        <NowLine date={date} />

        {layout.map((event) => (
          <EventBlock
            key={event.id}
            event={event}
            column={event.column}
            columnCount={event.columnCount}
            onEventClick={onEventClick}
          />
        ))}

        <div
          className="pointer-events-none sticky bottom-0 left-0 right-0 flex justify-center pb-2"
          aria-hidden
        >
          <span className="rounded bg-muted/80 px-2 py-0.5 text-[10px] text-muted-foreground">
            Clique num espaço vazio para criar evento
          </span>
        </div>
      </div>
    </div>
  )
}

function NowLine({ date }: { date: Date }) {
  const now = new Date()
  if (!isSameDay(now, date)) return null
  const minutes = now.getHours() * 60 + now.getMinutes()
  return (
    <div
      className="absolute inset-x-0 z-10 border-t-2 border-destructive"
      style={{ top: minutes * (HOUR_PX / 60) }}
      aria-hidden
    />
  )
}