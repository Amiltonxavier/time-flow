import { useState } from 'react'
import type { CalendarEvent, EventHistoryItem } from '@/shared/types/api-types'
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle
} from '@/shared/components/drawer'
import { EventTypeBadge, EventStatusBadge, EventPriorityBadge } from './event-badge'
import { Button } from '@/shared/components/button'
import { Separator } from '@/shared/components/separator'
import { DetailItem, EventRange } from './event-meta'
import { CalendarDays, Clock, FileDown, History, MapPin, Pencil, Users } from 'lucide-react'
import { formatDateTime } from '@/shared/utils/date'
import { HISTORY_ACTION_LABELS } from '@/shared/constants/enums'
import { exportEventPdf } from '../exports/pdf'
import { eventService } from '../services/event.service'
import { allowedOperations, isTerminal, operationLabel } from '../services/services'
import { EventOperationDialog } from './event-operations'
import { ParticipantsPanel } from './participants-panel'
import { useEventDetail, useEventHistory } from '../queries'
import { useCancelEvent, useCompleteEvent, useConfirmEvent, useDeleteEvent, usePostponeEvent, useRescheduleEvent, useStartEvent } from '../queries/'
import type { EventOperation } from '../services/services'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/components/alert-dialog'
import { Spinner } from '@/shared/components/skeleton'
import { useUserPermissions } from '@/core/hooks/use-user-permissions'

export interface EventDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  eventId: string | null
  onEdit?: (event: CalendarEvent) => void
}

export function EventDrawer({ open, onOpenChange, eventId, onEdit }: EventDrawerProps) {
  const [operation, setOperation] = useState<EventOperation | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const { has } = useUserPermissions()
  const canUpdate = has('event:update')
  const canModify = typeof onEdit === 'function' && canUpdate
  const { data: event, isPending } = useEventDetail(eventId, open)
  const { data: history } = useEventHistory(eventId, open)

  const confirmMutation = useConfirmEvent()
  const startMutation = useStartEvent()
  const completeMutation = useCompleteEvent()
  const cancelMutation = useCancelEvent()
  const postponeMutation = usePostponeEvent()
  const rescheduleMutation = useRescheduleEvent()
  const deleteMutation = useDeleteEvent()

  const busy =
    confirmMutation.isPending ||
    startMutation.isPending ||
    completeMutation.isPending ||
    cancelMutation.isPending ||
    postponeMutation.isPending ||
    rescheduleMutation.isPending ||
    deleteMutation.isPending

  const handleOperation = async (op: EventOperation, payload?: { reason?: string; newStartAt?: string; newEndAt?: string }) => {
    if (!event) return
    switch (op) {
      case 'confirm':
        await confirmMutation.mutateAsync({ id: event.id })
        break
      case 'start':
        await startMutation.mutateAsync(event.id)
        break
      case 'complete':
        await completeMutation.mutateAsync(event.id)
        break
      case 'cancel':
        if (payload?.reason) await cancelMutation.mutateAsync({ id: event.id, reason: payload.reason })
        break
      case 'postpone':
        if (payload?.newStartAt && payload.newEndAt && payload.reason) {
          await postponeMutation.mutateAsync({
            id: event.id,
            payload: { newStartAt: payload.newStartAt, newEndAt: payload.newEndAt, reason: payload.reason }
          })
        }
        break
      case 'reschedule':
        if (payload?.newStartAt && payload.newEndAt && payload.reason) {
          await rescheduleMutation.mutateAsync({
            id: event.id,
            payload: { newStartAt: payload.newStartAt, newEndAt: payload.newEndAt, reason: payload.reason }
          })
        }
        break
      default:
        return
    }
    setOperation(null)
  }

  const handleDelete = async () => {
    if (!event) return
    await deleteMutation.mutateAsync(event.id)
    setConfirmDelete(false)
    onOpenChange(false)
  }

  const handleDownloadIcs = async () => {
    if (!event) return
    const blob = await eventService.downloadEventIcs(event.id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `evento-${event.title.replace(/\s+/g, '-').toLowerCase()}.ics`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className='lg:max-w-6xl w-full'>
          <DrawerHeader>
            <div className="min-w-0 pr-2">
              {isPending || !event ? (
                <div className="flex items-center gap-2 py-1">
                  <Spinner className="size-4" />
                  <span className="text-sm text-muted-foreground">A carregar evento…</span>
                </div>
              ) : (
                <>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <EventTypeBadge type={event.type} />
                    <EventStatusBadge status={event.status} />
                    <EventPriorityBadge priority={event.priority} />
                  </div>
                  <DrawerTitle className="break-words">{event.title}</DrawerTitle>
                  <DrawerDescription className="mt-1 flex flex-col gap-1">
                    <EventRange startAt={event.startAt} endAt={event.endAt} />
                    {event.calendar && (
                      <span className="inline-flex items-center gap-1 text-xs">
                        <CalendarDays className="size-3.5" aria-hidden />
                        {event.calendar.name}
                        {event.calendar.color && (
                          <span className="size-2 rounded-full" style={{ backgroundColor: event.calendar.color }} aria-hidden />
                        )}
                      </span>
                    )}
                  </DrawerDescription>
                </>
              )}
            </div>
            <DrawerCloseButton />
          </DrawerHeader>

          {event && (
            <>
              <DrawerBody>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <DetailItem icon={Clock} label="Início" value={formatDateTime(event.startAt)} />
                    <DetailItem icon={Clock} label="Fim" value={formatDateTime(event.endAt)} />
                    <DetailItem icon={MapPin} label="Local" value={event.location?.name ?? '—'} />
                    <DetailItem icon={Users} label="Participantes" value={String(event.participants?.length ?? 0)} />
                  </div>

                  {event.isPrivate && (
                    <p className="rounded-md border border-warning/40 bg-warning/15 px-3 py-2 text-sm">
                      Evento privado — apenas utilizadores com acesso de escrita veem o conteúdo.
                    </p>
                  )}

                  {event.description && (
                    <div>
                      <p className="mb-1 text-xs text-muted-foreground">Descrição</p>
                      <p className="whitespace-pre-wrap text-sm">{event.description}</p>
                    </div>
                  )}

                  {event.cancellationReason && (
                    <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
                      <span className="font-medium">Motivo do cancelamento:</span> {event.cancellationReason}
                    </p>
                  )}
                  {event.postponeReason && (
                    <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
                      <span className="font-medium">Motivo da postergação:</span> {event.postponeReason}
                    </p>
                  )}
                  {event.rescheduleReason && (
                    <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
                      <span className="font-medium">Motivo do reagendamento:</span> {event.rescheduleReason}
                    </p>
                  )}

                  <Separator />

                  <ParticipantsPanel eventId={event.id} canEdit={canModify} />

                  <Separator />

                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                      <History className="size-4" aria-hidden />
                      Histórico
                    </p>
                    {history && history.length > 0 ? (
                      <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
                        {history.map((item: EventHistoryItem) => (
                          <li key={item.id} className="flex flex-col gap-0.5 px-3 py-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium">
                                {HISTORY_ACTION_LABELS[item.action] ?? item.action}
                              </span>
                              <span className="shrink-0 text-xs text-muted-foreground">
                                {formatDateTime(item.createdAt)}
                              </span>
                            </div>
                            {item.reason && <p className="text-xs text-muted-foreground">Motivo: {item.reason}</p>}
                            {item.actor && <p className="text-xs text-muted-foreground">Por {item.actor.name}</p>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">Sem registos de histórico.</p>
                    )}
                  </div>
                </div>
              </DrawerBody>

              <DrawerFooter>
                <Button variant="outline" onClick={() => exportEventPdf(event)}>
                  <FileDown className="size-4" aria-hidden />
                  PDF
                </Button>
                <Button variant="outline" onClick={handleDownloadIcs}>
                  <CalendarDays className="size-4" aria-hidden />
                  ICS
                </Button>
                {!isTerminal(event.status) && canUpdate && (
                  <Button variant="outline" onClick={() => onEdit?.(event)}>
                    <Pencil className="size-4" aria-hidden />
                    Editar
                  </Button>
                )}
                {allowedOperations(event).map((op) => (
                  <Button
                    key={op}
                    variant={op === 'cancel' || op === 'delete' ? 'destructive' : 'secondary'}
                    onClick={() => (op === 'delete' ? setConfirmDelete(true) : setOperation(op))}
                    disabled={busy}
                  >
                    {operationLabel(op)}
                  </Button>
                ))}
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>

      {event && (
        <EventOperationDialog
          open={operation !== null}
          onOpenChange={(open) => !open && setOperation(null)}
          operation={operation}
          event={event}
          onConfirm={(payload) => handleOperation(operation!, payload)}
          busy={busy}
        />
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Eliminar evento</AlertDialogTitle>
              <AlertDialogDescription>
                Tem a certeza que pretende eliminar este evento? Esta ação não pode ser revertida.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel asChild>
                <Button variant="outline">Voltar</Button>
              </AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button variant="destructive" onClick={handleDelete} loading={deleteMutation.isPending}>
                  Eliminar
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </>
  )
}