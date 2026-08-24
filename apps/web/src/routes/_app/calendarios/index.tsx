import { createFileRoute } from '@tanstack/react-router'
import { useState, useCallback } from 'react'
import { CalendarPlus, KeyRound, Pencil, Trash2, Clock, Download, Upload } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/card'
import { Badge } from '@/shared/components/badge'
import { Button } from '@/shared/components/button'
import { useUserPermissions } from '@/core/hooks/use-user-permissions'

import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import type { CalendarDetail } from '@/shared/types/api-types'
import { CALENDAR_TYPE_LABELS } from '@/shared/constants/enums'
import { useGrantCalendarAccess, useRevokeCalendarAccess, useSetWorkingHours } from './-queries/mutations'

import { AccessDialog } from '../agenda/-components/access-dialog'
import { WorkingHoursDialog } from '../agenda/-components/working-hours-dialog'
import { useCalendars } from './-queries/queries'
import { useSelected } from '@/core/hooks/use-selected'
import { ACTION_TYPES, type ActionType } from '@/shared/constants/actions'
import UpdateCalendar from './-components/update'
import DeleteCalendar from './-components/delete'
import { CreateCalendar } from './-components/create'
import { ImportIcsDialog } from './-components/import-ics-dialog'
import { calendarService } from './-services/calendar.service'

export const Route = createFileRoute('/_app/calendarios/')({
  component: RouteComponent
})

function RouteComponent() {
  usePageTitle('Agendas')
  const { data: calendars, isPending, isError, refetch } = useCalendars()
  const { clearSelection, isSelected, onSelect, selectedAction, selectedItem } = useSelected<CalendarDetail, ActionType>()


  const { has } = useUserPermissions()
  const canCreate = has('calendar:create')
  const canUpdate = has('calendar:update')
  const canDelete = has('calendar:delete')

  const grantAccessMutation = useGrantCalendarAccess()
  const revokeAccessMutation = useRevokeCalendarAccess()
  const workingHoursMutation = useSetWorkingHours()

  const [creating, setCreating] = useState(false)
  const [managingAccess, setManagingAccess] = useState<CalendarDetail | null>(null)
  const [managingHours, setManagingHours] = useState<CalendarDetail | null>(null)
  const [importingTo, setImportingTo] = useState<CalendarDetail | null>(null)

  const handleDownloadCalendarIcs = useCallback(async (calendarId: string) => {
    const blob = await calendarService.downloadCalendarIcs(calendarId)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `agenda-${calendarId}.ics`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <PageHeader
          title="Agendas"
          description="Gestão de agendas, acessos e horários de trabalho."
          actions={
            canCreate ? (
              <Button onClick={() => setCreating(true)}>
                <CalendarPlus className="size-4" aria-hidden />
                Nova agenda
              </Button>
            ) : undefined
          }
        />

        {calendars && calendars.length === 0 ? (
          <EmptyState title="Sem agendas" description="Crie a primeira agenda da organização." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(calendars ?? []).map((calendar) => (
              <Card key={calendar.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span className="truncate">{calendar.name}</span>
                    <Badge tone="muted">
                      {CALENDAR_TYPE_LABELS[calendar.type as keyof typeof CALENDAR_TYPE_LABELS] ?? calendar.type}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1">
                      {(calendar.accesses ?? []).length > 0 && (
                        <Badge tone="info">{(calendar.accesses ?? []).length} acesso(s)</Badge>
                      )}
                      {calendar.isDefault === true && <Badge tone="success">Padrão</Badge>}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Exportar ICS de ${calendar.name}`} onClick={() => handleDownloadCalendarIcs(calendar.id)}>
                        <Download className="size-4" aria-hidden />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Importar ICS para ${calendar.name}`} onClick={() => setImportingTo(calendar)}>
                        <Upload className="size-4" aria-hidden />
                      </Button>
                      {canUpdate && (
                        <Button variant="ghost" size="icon" aria-label={`Horário de ${calendar.name}`} onClick={() => setManagingHours(calendar)}>
                          <Clock className="size-4" aria-hidden />
                        </Button>
                      )}
                      {canUpdate && (
                        <Button variant="ghost" size="icon" aria-label={`Acessos de ${calendar.name}`} onClick={() => setManagingAccess(calendar)}>
                          <KeyRound className="size-4" aria-hidden />
                        </Button>
                      )}
                      {canUpdate && (
                        <Button variant="ghost" size="icon" aria-label={`Editar ${calendar.name}`} onClick={() => onSelect(calendar, ACTION_TYPES.UPDATE)}>
                          <Pencil className="size-4" aria-hidden />
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${calendar.name}`} onClick={() => onSelect(calendar, ACTION_TYPES.DELETE)}>
                          <Trash2 className="size-4" aria-hidden />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}



        {managingAccess && (
          <AccessDialog
            calendar={managingAccess}
            onClose={() => setManagingAccess(null)}
            onGrant={(userId, scope) =>
              grantAccessMutation.mutateAsync({ id: managingAccess.id, userId, scope })
            }
            onRevoke={(userId) =>
              revokeAccessMutation.mutateAsync({ id: managingAccess.id, userId })
            }
            busy={grantAccessMutation.isPending || revokeAccessMutation.isPending}
          />
        )}

        {managingHours && (
          <WorkingHoursDialog
            calendarId={managingHours.id}
            onClose={() => setManagingHours(null)}
            onSave={async (entries) => {
              await workingHoursMutation.mutateAsync({ id: managingHours.id, entries })
            }}
            busy={workingHoursMutation.isPending}
          />
        )}
      </div>

      {canUpdate && ACTION_TYPES.UPDATE === selectedAction && isSelected && selectedItem &&
        <UpdateCalendar onOpenChange={clearSelection}
          open={isSelected}
          selected={selectedItem} />
      }

      {canDelete && ACTION_TYPES.DELETE === selectedAction && isSelected && selectedItem &&
        <DeleteCalendar onOpenChange={clearSelection}
          open={isSelected}
          selected={selectedItem} />
      }
      {
        creating && <CreateCalendar open={creating} onOpenChange={() => setCreating(false)} />
      }

      {importingTo && (
        <ImportIcsDialog
          calendarId={importingTo.id}
          calendarName={importingTo.name}
          open={!!importingTo}
          onOpenChange={(open) => !open && setImportingTo(null)}
        />
      )}
    </>

  )
}
