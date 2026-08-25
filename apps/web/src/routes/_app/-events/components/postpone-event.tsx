import { CalendarDays, Clock3, MapPin, Users } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { usePostponeEvent } from '../queries'
import {
    rescheduleFormSchema,
    type RescheduleForm,
} from '../schema/schemas'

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
import { Textarea } from '@/shared/components/textarea'
import { Input } from '@/shared/components/input'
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

export function PostPoneEvent({
    open,
    onOpenChange,
    event,
}: Props) {
    const { isPending, mutateAsync } = usePostponeEvent()

    const form = useForm<RescheduleForm>({
        resolver: zodResolver(rescheduleFormSchema),
        defaultValues: {
            newStartAt: '',
            newEndAt: '',
            reason: '',
        },
    })

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = form

    useEffect(() => {
        if (!open) return

        reset({
            newStartAt: new Date(event.startAt)
                .toISOString()
                .slice(0, 16),

            newEndAt: new Date(event.endAt)
                .toISOString()
                .slice(0, 16),

            reason: '',
        })
    }, [open, event, reset])

    const handlePostpone = async (payload: RescheduleForm) => {
        await mutateAsync({
            id: event.id,
            payload: {
                newStartAt: new Date(payload.newStartAt).toISOString(),
                newEndAt: new Date(payload.newEndAt).toISOString(),
                reason: payload.reason,
            },
        })

        reset()
        onOpenChange()
    }

    const handleOpenChange = () => {
        if (!isPending) {
            reset()
        }

        onOpenChange()
    }

    return (
        <Dialog
            open={open}
            onOpenChange={handleOpenChange}
        >
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Adiar evento</DialogTitle>
                    <DialogDescription>
                        Defina a nova data e hora do evento e informe o
                        motivo do adiamento.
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
                                    Data atual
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

                <form
                    onSubmit={handleSubmit(handlePostpone)}
                    className="space-y-4"
                >
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <label
                                htmlFor="new-start-at"
                                className="text-sm font-medium"
                            >
                                Nova data/hora de início
                            </label>

                            <Input
                                id="new-start-at"
                                type="datetime-local"
                                disabled={isPending}
                                {...register('newStartAt')}
                            />

                            {errors.newStartAt && (
                                <p className="text-xs text-destructive">
                                    {errors.newStartAt.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="new-end-at"
                                className="text-sm font-medium"
                            >
                                Nova data/hora de término
                            </label>

                            <Input
                                id="new-end-at"
                                type="datetime-local"
                                disabled={isPending}
                                {...register('newEndAt')}
                            />

                            {errors.newEndAt && (
                                <p className="text-xs text-destructive">
                                    {errors.newEndAt.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="postpone-reason"
                            className="text-sm font-medium"
                        >
                            Motivo do adiamento
                        </label>

                        <Textarea
                            id="postpone-reason"
                            rows={3}
                            disabled={isPending}
                            placeholder="Informe o motivo pelo qual o evento será adiado..."
                            {...register('reason')}
                        />

                        {errors.reason ? (
                            <p className="text-xs text-destructive">
                                {errors.reason.message}
                            </p>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                O motivo será registado no histórico do
                                evento.
                            </p>
                        )}
                    </div>

                    <div className="rounded-md bg-amber-500/10 px-3 py-2.5 text-sm text-amber-700 dark:text-amber-400">
                        Ao adiar este evento, a sua data, hora e estado
                        serão atualizados. O motivo ficará registado no
                        sistema.
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleOpenChange}
                            disabled={isPending}
                        >
                            Voltar
                        </Button>

                        <Button
                            type="submit"
                            variant="primary"
                            loading={isPending}
                        >
                            Adiar evento
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}