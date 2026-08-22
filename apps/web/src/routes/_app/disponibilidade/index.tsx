import { createFileRoute } from '@tanstack/react-router'
import { useCalendars } from '../calendarios/-queries/queries'
import { useState } from 'react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { Input } from '@/shared/components/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/card'
import { Badge } from '@/shared/components/badge'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { formatTime } from '@/shared/utils/date'
import { useAvailability, useNextAvailability } from './-queries/queries'

export const Route = createFileRoute('/_app/disponibilidade/')({
  component: RouteComponent
})

function RouteComponent() {
  usePageTitle('Disponibilidade')
  const calendarsQuery = useCalendars()
  const calendars = calendarsQuery.data ?? []

  const [calendarId, setCalendarId] = useState<string>('')
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10))

  const from = `${date}T00:00:00.000Z`
  const to = `${date}T23:59:59.999Z`

  const availabilityQuery = useAvailability({ calendarId: calendarId || undefined, from, to }, Boolean(date))
  const nextQuery = useNextAvailability({ calendarId: calendarId || undefined, from }, Boolean(date))

  const availability = availabilityQuery.data
  const nextEvent = nextQuery.data?.event

  if (calendarsQuery.isPending) return <PageSkeleton />

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="Disponibilidade"
        description="Consultar horários ocupados e livres numa agenda."
      />

      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-background p-4">
        <label className="flex flex-col gap-1.5 text-sm">
          Agenda
          <Select value={calendarId} onValueChange={setCalendarId}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Todas as agendas" />
            </SelectTrigger>
            <SelectContent>
              {calendars.map((calendar) => (
                <SelectItem key={calendar.id} value={calendar.id}>
                  {calendar.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          Data
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="w-40" />
        </label>
      </div>

      {!calendarId ? (
        <EmptyState title="Selecione uma agenda" description="Escolha uma agenda para consultar a disponibilidade." />
      ) : availabilityQuery.isPending ? (
        <PageSkeleton rows={4} />
      ) : availabilityQuery.isError ? (
        <ErrorState onRetry={() => availabilityQuery.refetch()} />
      ) : !availability ? (
        <EmptyState title="Sem dados" description="Selecione uma data para consultar a disponibilidade." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Períodos ocupados</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {availability.occupied.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum evento ocupado neste período.</p>
              ) : (
                availability.occupied.map((slot, index) => (
                  <div key={index} className="rounded-md border border-border px-3 py-2">
                    <p className="text-sm font-medium">
                      {formatTime(slot.from)} – {formatTime(slot.until)}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Períodos livres</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {availability.free.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem períodos livres neste dia.</p>
              ) : (
                availability.free.map((slot, index) => (
                  <div key={index} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                    <span className="text-sm">
                      {formatTime(slot.from)} – {formatTime(slot.until)}
                    </span>
                    <Badge tone="success">Livre</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {nextEvent && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Próximo compromisso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-3">
              <p className="truncate text-sm font-medium">
                {nextEvent.isPrivate ? 'Evento privado' : nextEvent.title}
              </p>
              <span className="text-sm text-muted-foreground">
                {formatTime(nextEvent.startAt)} – {formatTime(nextEvent.endAt)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

