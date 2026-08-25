import { useRef, useEffect } from 'react'
import { isSameDay } from 'date-fns'
import { Maximize2, Minimize2 } from 'lucide-react'
import type { CalendarEvent } from '@/shared/types/api-types'
import { cn } from '@/shared/utils/cn'

import { computeDayLayout } from '../-utils'
import { EventBlock } from './event-block'
import { weekDays } from '@/shared/utils/date'
import { useCurrentTime } from '@/core/hooks/use-current-time'
import { useExpandablePanel } from '@/core/hooks/use-expandable-panel'
import { dateHelper, HOUR_PX } from '@/core/helpers/date-helper'

export interface WeekViewProps {
  date: Date
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
  onSlotClick?: (date: Date) => void
}

const SLOT_MINUTES = 30

export function WeekView({ date, events, onEventClick, onSlotClick }: WeekViewProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const days = weekDays(date)
  const now = useCurrentTime()
  const { isExpanded, toggle: toggleExpanded } = useExpandablePanel()

  // Ao abrir a semana, posiciona o scroll perto da hora atual (com uma margem acima)
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    const target = Math.max(dateHelper.minutesToPx(dateHelper.minutesOfDay(now)) - HOUR_PX * 2, 0)
    scroller.scrollTop = target
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleGridClick(clientY: number, day: Date) {
    const grid = gridRef.current
    if (!grid || !onSlotClick) return

    const rect = grid.getBoundingClientRect()
    const minutes = dateHelper.yToMinutes(clientY - rect.top, rect.height)
    const snappedMinutes = Math.floor(minutes / SLOT_MINUTES) * SLOT_MINUTES

    const target = new Date(day)
    target.setHours(Math.floor(snappedMinutes / 60), snappedMinutes % 60, 0, 0)
    onSlotClick(target)
  }

  return (
    <div
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background',
        isExpanded && 'fixed inset-0 z-50 rounded-none'
      )}
    >
      <ExpandToggleBar isExpanded={isExpanded} onToggle={toggleExpanded} />
      <WeekHeader days={days} now={now} />

      {/* overflow-y-auto aqui: gutter de horas e colunas dos dias ficam no MESMO
          container de scroll, por isso rolam sempre em sincronia */}
      <div ref={scrollRef} className="flex min-h-0 flex-1 overflow-y-auto">
        <TimeGutter />

        <div ref={gridRef} className="relative flex min-w-0 flex-1">
          {days.map((day) => (
            <DayColumn
              key={day.toISOString()}
              day={day}
              now={now}
              events={events.filter((event) => isSameDay(new Date(event.startAt), day))}
              onEventClick={onEventClick}
              onGridClick={(clientY) => handleGridClick(clientY, day)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function ExpandToggleBar({ isExpanded, onToggle }: { isExpanded: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-end border-b border-border px-2 py-1">
      <button
        type="button"
        onClick={onToggle}
        aria-label={isExpanded ? 'Fechar calendário expandido' : 'Expandir calendário'}
        title={isExpanded ? 'Fechar (Esc)' : 'Expandir calendário'}
        className="flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {isExpanded ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
      </button>
    </div>
  )
}

function WeekHeader({ days, now }: { days: Date[]; now: Date }) {
  return (
    <div className="flex border-b border-border">
      <div className="w-14 shrink-0" />
      {days.map((day) => {
        const today = isSameDay(day, now)
        return (
          <div key={day.toISOString()} className="min-w-0 flex-1 border-l border-border px-1 py-1.5 text-center">
            <p className={cn('text-xs font-medium capitalize', today && 'text-primary')}>{dateHelper.formatWeekdayShort(day)}</p>
            <p
              className={cn(
                'mx-auto mt-0.5 flex size-6 items-center justify-center rounded-full text-sm tabular-nums',
                today && 'bg-primary font-semibold text-primary-foreground'
              )}
            >
              {dateHelper.formatDayNumber(day)}
            </p>
          </div>
        )
      })}
    </div>
  )
}

function TimeGutter() {
  return (
    <div className="w-14 shrink-0">
      {dateHelper.hourLines().map((hour) => (
        <div key={hour} className="relative" style={{ height: HOUR_PX }}>
          {hour < 24 && (
            <span className="absolute -top-2 right-2 text-[10px] tabular-nums text-muted-foreground">
              {String(hour).padStart(2, '0')}:00
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

interface DayColumnProps {
  day: Date
  now: Date
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
  onGridClick: (clientY: number) => void
}

function DayColumn({ day, now, events, onEventClick, onGridClick }: DayColumnProps) {
  const layout = computeDayLayout(events)
  const today = isSameDay(day, now)

  return (
    <div
      className="relative min-w-0 flex-1 cursor-pointer border-l border-border"
      style={{ height: HOUR_PX * 24 }}
      onClick={(e) => onGridClick(e.clientY)}
    >
      {dateHelper.hourLines().map((hour) => (
        <div
          key={hour}
          aria-hidden
          className={cn('absolute inset-x-0 border-t border-border/60', hour === 0 && 'border-t-0')}
          style={{ top: hour * HOUR_PX }}
        />
      ))}

      {today && <NowIndicator now={now} />}

      {layout.map((event) => (
        <EventBlock key={event.id} event={event} column={event.column} columnCount={event.columnCount} onEventClick={onEventClick} compact />
      ))}
    </div>
  )
}

function NowIndicator({ now }: { now: Date }) {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 z-10 border-t-2 border-destructive"
      style={{ top: dateHelper.minutesToPx(dateHelper.minutesOfDay(now)) }}
    />
  )
}