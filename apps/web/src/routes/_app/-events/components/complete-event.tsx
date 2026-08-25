import { CalendarDays, Clock3, MapPin, Users } from 'lucide-react'
import { useCompleteEvent } from '../queries'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/components/dialog'
import { Button } from '@/shared/components/button'
import { Badge } from '@/shared/components/badge'
import { Separator } from '@/shared/components/separator'
import type { CalendarEvent } from '@/shared/types/api-types'

export interface Props {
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
    const duration =
        new Date(endAt).getTime() - new Date(startAt).getTime()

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

export function CompleteEvent({
    open,
    onOpenChange,
    event,
}: Props) {
    const { isPending, mutateAsync } = useCompleteEvent()

    const handleComplete = async () => {
        await mutateAsync(event.id)
        onOpenChange()
    }

    return (
        <Dialog
            open={open}
            onOpenChange={onOpenChange}
        >
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Concluir evento</DialogTitle>

                    <DialogDescription>
                        Confirme os detalhes abaixo antes de concluir
                        este evento.
                    </DialogDescription>
                </DialogHeader>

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
                                <p className="text-muted-foreground">
                                    Data e hora
                                </p>

                                <p className="font-medium">
                                    {formatDate(event.startAt)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                            <div>
                                <p className="text-muted-foreground">
                                    Duração
                                </p>

                                <p className="font-medium">
                                    {formatDuration(
                                        event.startAt,
                                        event.endAt,
                                    )}
                                </p>
                            </div>
                        </div>

                        {event.calendar && (
                            <div className="flex items-start gap-3">
                                <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                                <div>
                                    <p className="text-muted-foreground">
                                        Calendário
                                    </p>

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
                                    <p className="text-muted-foreground">
                                        Localização
                                    </p>

                                    <p className="font-medium">
                                        {event.location.name}
                                    </p>
                                </div>
                            </div>
                        )}

                        {event.participants &&
                            event.participants.length > 0 && (
                                <div className="flex items-start gap-3">
                                    <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                                    <div>
                                        <p className="text-muted-foreground">
                                            Participantes
                                        </p>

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

                <div className="rounded-md bg-primary/10 px-3 py-2.5 text-sm">
                    Ao concluir este evento, o estado será alterado para
                    <strong> concluído</strong> e a ação será registada
                    no sistema.
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onOpenChange}
                        disabled={isPending}
                    >
                        Voltar
                    </Button>

                    <Button
                        type="button"
                        variant="primary"
                        onClick={handleComplete}
                        loading={isPending}
                    >
                        Concluir evento
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}