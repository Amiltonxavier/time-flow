import type {
  CalendarEvent,
  EventHistoryItem,
} from '@/shared/types/api-types'
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/components/drawer'
import {
  EventTypeBadge,
  EventStatusBadge,
  EventPriorityBadge,
} from './event-badge'
import { Button } from '@/shared/components/button'
import { Separator } from '@/shared/components/separator'
import { DetailItem, EventRange } from './event-meta'
import {
  CalendarDays,
  Clock,
  FileDown,
  History,
  MapPin,
  Pencil,
  Play,
  Check,
  Clock3,
  Ban,
  Trash2,
  Users,
} from 'lucide-react'
import { formatDateTime } from '@/shared/utils/date'
import { HISTORY_ACTION_LABELS } from '@/shared/constants/enums'
import { exportEventPdf } from '../exports/pdf'
import { eventService } from '../services/event.service'
import { allowedOperations } from '../services/services'
import { ParticipantsPanel } from './participants-panel'
import {
  useEventDetail,
  useEventHistory,
} from '../queries'
import { Spinner } from '@/shared/components/skeleton'
import { useUserPermissions } from '@/core/hooks/use-user-permissions'
import { DeleteEvent } from './delete-event'
import { useSelected } from '@/core/hooks/use-selected'
import { ActionEventType } from '../-constant'
import { CancelConfirmEvent } from './cancel-confirm-event'
import { PostPoneEvent } from './postpone-event'
import { ConfirmEvent } from './confirm-event'
import { EventRescheduleForm } from './re-schedule-event'
import { StartEvent } from './start-event'
import { CompleteEvent } from './complete-event'

export interface EventDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  eventId: string | null
  onEdit?: (event: CalendarEvent) => void
}

export function EventDrawer({
  open,
  onOpenChange,
  eventId,
  onEdit,
}: EventDrawerProps) {
  const {
    clearSelection,
    isSelected,
    onSelect,
    selectedAction,
    selectedItem,
  } = useSelected<CalendarEvent, ActionEventType>()

  const { has } = useUserPermissions()

  const canUpdate = has('event:update')
  const canModify = typeof onEdit === 'function' && canUpdate

  const { data: event, isPending } = useEventDetail(
    eventId,
    open,
  )

  const { data: history } = useEventHistory(
    eventId,
    open,
  )

  const ops = event ? allowedOperations(event) : []

  const handleDownloadIcs = async () => {
    if (!event) return

    const blob = await eventService.downloadEventIcs(event.id)

    const url = URL.createObjectURL(blob)

    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = `evento-${event.title
      .replace(/\s+/g, '-')
      .toLowerCase()}.ics`

    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)

    URL.revokeObjectURL(url)
  }

  const handleAction = (action: ActionEventType) => {
    if (!event) return

    onSelect(event, action)
  }

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={onOpenChange}
      >
        <DrawerContent className="lg:max-w-6xl w-full">
          <DrawerHeader>
            <div className="min-w-0 pr-2">
              {isPending || !event ? (
                <div className="flex items-center gap-2 py-1">
                  <Spinner className="size-4" />

                  <span className="text-sm text-muted-foreground">
                    A carregar evento…
                  </span>
                </div>
              ) : (
                <>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <EventTypeBadge type={event.type} />
                    <EventStatusBadge status={event.status} />
                    <EventPriorityBadge priority={event.priority} />
                  </div>

                  <DrawerTitle className="break-words">
                    {event.title}
                  </DrawerTitle>

                  <DrawerDescription className="mt-1 flex flex-col gap-1">
                    <EventRange
                      startAt={event.startAt}
                      endAt={event.endAt}
                    />

                    {event.calendar && (
                      <span className="inline-flex items-center gap-1 text-xs">
                        <CalendarDays
                          className="size-3.5"
                          aria-hidden
                        />

                        {event.calendar.name}

                        {event.calendar.color && (
                          <span
                            className="size-2 rounded-full"
                            style={{
                              backgroundColor:
                                event.calendar.color,
                            }}
                            aria-hidden
                          />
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
                    <DetailItem
                      icon={Clock}
                      label="Início"
                      value={formatDateTime(event.startAt)}
                    />

                    <DetailItem
                      icon={Clock}
                      label="Fim"
                      value={formatDateTime(event.endAt)}
                    />

                    <DetailItem
                      icon={MapPin}
                      label="Local"
                      value={event.location?.name ?? '—'}
                    />

                    <DetailItem
                      icon={Users}
                      label="Participantes"
                      value={String(
                        event.participants?.length ?? 0,
                      )}
                    />
                  </div>

                  {event.isPrivate && (
                    <p className="rounded-md border border-warning/40 bg-warning/15 px-3 py-2 text-sm">
                      Evento privado — apenas utilizadores com
                      acesso de escrita veem o conteúdo.
                    </p>
                  )}

                  {event.description && (
                    <div>
                      <p className="mb-1 text-xs text-muted-foreground">
                        Descrição
                      </p>

                      <p className="whitespace-pre-wrap text-sm">
                        {event.description}
                      </p>
                    </div>
                  )}

                  {event.cancellationReason && (
                    <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
                      <span className="font-medium">
                        Motivo do cancelamento:
                      </span>{' '}
                      {event.cancellationReason}
                    </p>
                  )}

                  {event.postponeReason && (
                    <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
                      <span className="font-medium">
                        Motivo do adiamento:
                      </span>{' '}
                      {event.postponeReason}
                    </p>
                  )}

                  {event.rescheduleReason && (
                    <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
                      <span className="font-medium">
                        Motivo do reagendamento:
                      </span>{' '}
                      {event.rescheduleReason}
                    </p>
                  )}

                  <Separator />

                  <ParticipantsPanel
                    eventId={event.id}
                    canEdit={canModify}
                  />

                  <Separator />

                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                      <History className="size-4" aria-hidden />
                      Histórico
                    </p>

                    {history && history.length > 0 ? (
                      <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
                        {history.map(
                          (item: EventHistoryItem) => (
                            <li
                              key={item.id}
                              className="flex flex-col gap-0.5 px-3 py-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium">
                                  {HISTORY_ACTION_LABELS[
                                    item.action
                                  ] ?? item.action}
                                </span>

                                <span className="shrink-0 text-xs text-muted-foreground">
                                  {formatDateTime(
                                    item.createdAt,
                                  )}
                                </span>
                              </div>

                              {item.reason && (
                                <p className="text-xs text-muted-foreground">
                                  Motivo: {item.reason}
                                </p>
                              )}

                              {item.actor && (
                                <p className="text-xs text-muted-foreground">
                                  Por {item.actor.name}
                                </p>
                              )}
                            </li>
                          ),
                        )}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Sem registos de histórico.
                      </p>
                    )}
                  </div>
                </div>
              </DrawerBody>

              <DrawerFooter className="flex-wrap">
                {/* Exportações */}
                <Button
                  variant="outline"
                  onClick={() => exportEventPdf(event)}
                >
                  <FileDown
                    className="size-4"
                    aria-hidden
                  />
                  PDF
                </Button>

                <Button
                  variant="outline"
                  onClick={handleDownloadIcs}
                >
                  <CalendarDays
                    className="size-4"
                    aria-hidden
                  />
                  ICS
                </Button>

                {/* Edição */}
                {ops.includes('edit') && canModify && (
                  <Button
                    variant="outline"
                    onClick={() => onEdit?.(event)}
                  >
                    <Pencil
                      className="size-4"
                      aria-hidden
                    />
                    Editar
                  </Button>
                )}

                {/* Iniciar */}
                {ops.includes('start') && canUpdate && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      handleAction(ActionEventType.START)
                    }
                  >
                    <Play
                      className="size-4"
                      aria-hidden
                    />
                    Iniciar
                  </Button>
                )}

                {/* Confirmar */}
                {ops.includes('confirm') && canUpdate && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      handleAction(ActionEventType.CONFIRM)
                    }
                  >
                    <Check
                      className="size-4"
                      aria-hidden
                    />
                    Confirmar
                  </Button>
                )}
                {/* Concluir */}
                {ops.includes('complete') && canUpdate && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      handleAction(ActionEventType.COMPLETE)
                    }
                  >
                    <Check
                      className="size-4"
                      aria-hidden
                    />
                    Concluir
                  </Button>
                )}




                {/* Adiar */}
                {ops.includes('postpone') && canUpdate && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      handleAction(ActionEventType.POSTPONE)
                    }
                  >
                    <Clock3
                      className="size-4"
                      aria-hidden
                    />
                    Adiar
                  </Button>
                )}

                {/* Reagendar */}
                {ops.includes('reschedule') && canUpdate && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      handleAction(ActionEventType.RESCHEDULE)
                    }
                  >
                    <CalendarDays
                      className="size-4"
                      aria-hidden
                    />
                    Reagendar
                  </Button>
                )}


                {/* Cancelar */}
                {ops.includes('cancel') && canUpdate && (
                  <Button
                    variant="destructive"
                    onClick={() =>
                      handleAction(ActionEventType.CANCEL)
                    }
                  >
                    <Ban
                      className="size-4"
                      aria-hidden
                    />
                    Cancelar
                  </Button>
                )}

                {/* Eliminar */}
                {ops.includes('delete') && canUpdate && (
                  <Button
                    variant="destructive"
                    onClick={() =>
                      handleAction(ActionEventType.DELETE)
                    }
                  >
                    <Trash2
                      className="size-4"
                      aria-hidden
                    />
                    Eliminar
                  </Button>
                )}
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>

      {/* Confirmar */}
      {isSelected &&
        selectedItem &&
        selectedAction === ActionEventType.CONFIRM && (
          <ConfirmEvent
            event={selectedItem}
            onOpenChange={clearSelection}
            open={isSelected}
          />
        )}

      {/* Concluir */}
      {isSelected &&
        selectedItem &&
        selectedAction === ActionEventType.COMPLETE && (
          <CompleteEvent
            event={selectedItem}
            onOpenChange={clearSelection}
            open={isSelected}
          />
        )}

      {/* Eliminar */}
      {isSelected &&
        selectedItem &&
        selectedAction === ActionEventType.DELETE && (
          <DeleteEvent
            event={selectedItem}
            onOpenChange={clearSelection}
            open={isSelected}
          />
        )}

      {/* Cancelar */}
      {isSelected &&
        selectedItem &&
        selectedAction === ActionEventType.CANCEL && (
          <CancelConfirmEvent
            event={selectedItem}
            onOpenChange={clearSelection}
            open={isSelected}
          />
        )}

      {/* Adiar */}
      {isSelected &&
        selectedItem &&
        selectedAction === ActionEventType.POSTPONE && (
          <PostPoneEvent
            event={selectedItem}
            onOpenChange={clearSelection}
            open={isSelected}
          />
        )}

      {/* Reagendar */}
      {isSelected &&
        selectedItem &&
        selectedAction === ActionEventType.RESCHEDULE && (
          <EventRescheduleForm
            event={selectedItem}
            onOpenChange={clearSelection}
            open={isSelected}
          />
        )}

      {/* Iniciar */}
      {isSelected &&
        selectedItem &&
        selectedAction === ActionEventType.START && (
          <StartEvent
            event={selectedItem}
            onOpenChange={clearSelection}
            open={isSelected}
          />
        )}
    </>
  )
}