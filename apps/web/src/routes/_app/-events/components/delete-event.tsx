import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/alert-dialog'
import { Button } from '@/shared/components/button'
import { Badge } from '@/shared/components/badge'
import { Separator } from '@/shared/components/separator'
import { useDeleteEvent } from '../queries'
import type { CalendarEvent } from '@/shared/types/api-types'
import { CalendarDays, Clock3, MapPin, Users } from 'lucide-react'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  event: CalendarEvent
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('pt-PT', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(date))
}

function formatDuration(startAt: string, endAt: string) {
  const duration = new Date(endAt).getTime() - new Date(startAt).getTime()
  const minutes = Math.round(duration / 60000)

  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return remainingMinutes
    ? `${hours}h ${remainingMinutes}min`
    : `${hours}h`
}

export function DeleteEvent({
  onOpenChange,
  open,
  event,
}: Props) {
  const { isPending, mutateAsync } = useDeleteEvent()

  const handleDelete = async () => {
    await mutateAsync(String(event.id))
    onOpenChange()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-2xl overflow-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar evento</AlertDialogTitle>

          <AlertDialogDescription>
            Tem a certeza que pretende eliminar este evento? Esta ação não
            pode ser revertida.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-lg border">
          <div className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">
                  Evento
                </p>

                <h3 className="mt-1 truncate font-semibold">
                  {event.title}
                </h3>
              </div>

              <Badge variant="outline">
                {event.status}
              </Badge>
            </div>

            {event.description && (
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                {event.description}
              </p>
            )}
          </div>

          <Separator />

          <div className="grid gap-3 p-4 text-sm">
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div>
                <p className="text-muted-foreground">Data e hora</p>
                <p className="font-medium">
                  {formatDate(event.startAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div>
                <p className="text-muted-foreground">Duração</p>
                <p className="font-medium">
                  {formatDuration(event.startAt, event.endAt)}
                </p>
              </div>
            </div>

            {event.calendar && (
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                <div>
                  <p className="text-muted-foreground">Calendário</p>
                  <p className="font-medium">
                    {event.calendar.name}
                  </p>
                </div>
              </div>
            )}

            {event.location && (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                <div>
                  <p className="text-muted-foreground">Localização</p>
                  <p className="font-medium">
                    {event.location.name}
                  </p>
                </div>
              </div>
            )}

            {event.participants && event.participants.length > 0 && (
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                <div>
                  <p className="text-muted-foreground">Participantes</p>
                  <p className="font-medium">
                    {event.participants.length}{' '}
                    {event.participants.length === 1
                      ? 'participante'
                      : 'participantes'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-md bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
          Ao eliminar este evento, os dados associados ao evento poderão
          deixar de estar disponíveis.
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline" disabled={isPending}>
              Voltar
            </Button>
          </AlertDialogCancel>

          <AlertDialogAction asChild>
            <Button
              variant="destructive"
              onClick={handleDelete}
              loading={isPending}
            >
              Eliminar evento
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}