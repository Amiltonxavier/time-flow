import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { agendaCalendars, agendaSearchSchema, agendaView, parseAgendaDate, toAgendaDateParam, type AgendaSearch } from '@/routes/_app/agenda/-schema/schemas'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CalendarEvent } from '@/shared/types/api-types'
import { toIso } from '@/shared/utils/date'
import { usePageTitle } from '@/app/page-title'
import { useLocations } from '@/routes/_app/locais/-queries/queries'
import { AgendaToolbar, agendaDateLabel } from './-components/agenda-toolbar'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { addDays, addMonths, addWeeks, today } from '@/shared/utils/date'
import { DayView } from './-components/day-view'
import { WeekView } from './-components/week-view'
import { MonthView } from './-components/month-view'
import { ListView } from './-components/list-view'
import { TableView } from './-components/table-view'
import { useEvents } from '../-events/queries'
import { useCalendars } from '../calendarios/-queries/queries'
import { rangeFor } from './-utils'
import { exportDayPdf, exportEventsPdf } from '../-events/exports/pdf'
import { EventFormDialog } from '../-events/components/event-form-dialog'
import { EventDrawer } from '../-events/components/event-drawer'
import { useUserPermissions } from '@/core/hooks/use-user-permissions'

export const Route = createFileRoute('/_app/agenda/')({
  validateSearch: agendaSearchSchema,
  component: RouteComponent
})

function RouteComponent() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const onChange = (patch: Partial<AgendaSearch>) => {
    void navigate({
      to: '/agenda',
      search: (prev) => ({ ...prev, ...patch }),
      replace: true
    })
  }
   usePageTitle('Agenda')
  
    const view = agendaView(search)
    const anchor = parseAgendaDate(search.date)
    const selectedCalendars = agendaCalendars(search)
  
    const calendarsQuery = useCalendars()
    const locationsQuery = useLocations()
    const calendars = calendarsQuery.data ?? []
    const locations = locationsQuery.data ?? []
  
    const { from, to } = useMemo(() => rangeFor(view, anchor), [view, anchor])
  
    const eventsQuery = useEvents({
      from: toIso(from),
      to: toIso(to),
      calendarId: selectedCalendars.length === 1 ? selectedCalendars[0] : undefined,
      type: search.type,
      status: search.status,
      locationId: search.locationId
    })
  
    const events = useMemo(() => {
      const list = eventsQuery.data ?? []
      if (selectedCalendars.length > 1) {
        return list.filter((event) => selectedCalendars.includes(event.calendarId))
      }
      return list
    }, [eventsQuery.data, selectedCalendars])
  
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
    const [drawerOpen, setDrawerOpen] = useState(false)
    const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
    const [formOpen, setFormOpen] = useState(false)
    const [formPrefill, setFormPrefill] = useState<{ startAt?: string; endAt?: string }>({})
    const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)
  const { has } = useUserPermissions()
  const canCreateEvent = has('event:create')
  
    const openCreate = useCallback(
      (date?: Date) => {
        const start = date ?? new Date()
        const startAt = new Date(start)
        startAt.setSeconds(0, 0)
        const endAt = new Date(startAt.getTime() + 60 * 60_000)
        setFormMode('create')
        setEditingEvent(null)
        setFormPrefill({ startAt: startAt.toISOString(), endAt: endAt.toISOString() })
        setFormOpen(true)
      },
      []
    )
  
    const openEdit = useCallback((event: CalendarEvent) => {
      setFormMode('edit')
      setEditingEvent(event)
      setFormOpen(true)
    }, [])
  
    const handleEventClick = useCallback((event: CalendarEvent) => {
      setSelectedEventId(event.id)
      setDrawerOpen(true)
    }, [])
  
    const handleNavigate = useCallback(
      (direction: -1 | 1) => {
        let next: Date
        if (view === 'day') next = addDays(anchor, direction)
        else if (view === 'week') next = addWeeks(anchor, direction)
        else if (view === 'month') next = addMonths(anchor, direction)
        else next = addWeeks(anchor, direction)
        onChange({ date: toAgendaDateParam(next) })
      },
      [view, anchor, onChange]
    )
  
    const handleToday = useCallback(() => {
      onChange({ date: toAgendaDateParam(today()) })
    }, [onChange])
  
    // Atalhos de teclado: N novo, T hoje, ←/→ período
    useEffect(() => {
      const handler = (event: KeyboardEvent) => {
        const target = event.target as HTMLElement | null
        if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
        if (event.key === 'n' || event.key === 'N') {
          event.preventDefault()
          if (canCreateEvent) openCreate(anchor)
        } else if (event.key === 't' || event.key === 'T') {
          event.preventDefault()
          handleToday()
        } else if (event.key === 'ArrowLeft') {
          handleNavigate(-1)
        } else if (event.key === 'ArrowRight') {
          handleNavigate(1)
        }
      }
      window.addEventListener('keydown', handler)
      return () => window.removeEventListener('keydown', handler)
    }, [openCreate, handleToday, handleNavigate, anchor, canCreateEvent])
  
    const handleExportPdf = () => {
      const sorted = [...events].sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
      if (view === 'day') {
        exportDayPdf(anchor, sorted)
      } else {
        exportEventsPdf(`Agenda ${agendaDateLabel(view, anchor)}`, sorted)
      }
    }
  
    const dateLabel = agendaDateLabel(view, anchor)
  
    if (calendarsQuery.isPending || locationsQuery.isPending) return <PageSkeleton />

  return (
     <div className="flex h-full min-h-0 flex-col gap-3 p-4">
          <AgendaToolbar
            search={search}
            onChange={onChange}
            onNavigate={handleNavigate}
            onToday={handleToday}
            onCreateEvent={() => openCreate(anchor)}
            onExportPdf={handleExportPdf}
            dateLabel={dateLabel}
            calendars={calendars}
            locations={locations}
            canCreateEvent={canCreateEvent}
          />
    
          <div className="min-h-0 flex-1">
            {eventsQuery.isPending ? (
              <PageSkeleton rows={6} />
            ) : eventsQuery.isError ? (
              <ErrorState onRetry={() => eventsQuery.refetch()} />
            ) : (
              <div className="h-full min-h-[480px]">
                {view === 'day' && (
                  <DayView date={anchor} events={events} onEventClick={handleEventClick} onSlotClick={canCreateEvent ? openCreate : undefined} />
                )}
                {view === 'week' && (
                  <WeekView date={anchor} events={events} onEventClick={handleEventClick} onSlotClick={canCreateEvent ? openCreate : undefined} />
                )}
                {view === 'month' && (
                  <MonthView
                    date={anchor}
                    events={events}
                    onEventClick={handleEventClick}
                    onDayClick={(day) => {
                      onChange({ view: 'day', date: toAgendaDateParam(day) })
                    }}
                  />
                )}
                {view === 'list' && <ListView events={events} onEventClick={handleEventClick} />}
                {view === 'table' && <TableView events={events} onEventClick={handleEventClick} />}
              </div>
            )}
          </div>
    
          <EventDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            eventId={selectedEventId}
            onEdit={(event) => {
              setDrawerOpen(false)
              openEdit(event)
            }}
          />
    
          <EventFormDialog
            open={formOpen}
            onOpenChange={setFormOpen}
            mode={formMode}
            event={editingEvent}
            initialValues={formPrefill}
            onCreated={() => {
              eventsQuery.refetch()
            }}
          />
        </div>
  )
}