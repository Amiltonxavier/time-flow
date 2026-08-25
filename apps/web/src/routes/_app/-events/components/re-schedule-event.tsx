import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { CalendarEvent } from '@/shared/types/api-types'
import {
    Dialog, DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/shared/components/dialog'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { DateTimePicker } from '@/shared/components/date-time-picker'
import { rescheduleFormSchema, type RescheduleForm } from '../schema/schemas'
import { useRescheduleEvent } from '../queries'

export interface Props {
    open: boolean
    onOpenChange: VoidFunction
    event: CalendarEvent
}

export function EventRescheduleForm({
    open,
    onOpenChange,
    event,
}: Props) {
    const { mutateAsync, isPending } = useRescheduleEvent()
    const [start, setStart] = useState(() => new Date(event.startAt))
    const [end, setEnd] = useState(() => new Date(event.endAt))

    const rescheduleForm = useForm<RescheduleForm>({
        resolver: zodResolver(rescheduleFormSchema),
        defaultValues: {
            newStartAt: new Date(event.startAt).toISOString(),
            newEndAt: new Date(event.endAt).toISOString(),
            reason: ''
        }
    })


    const submit = async () => {
        rescheduleForm.setValue('newStartAt', start.toISOString())
        rescheduleForm.setValue('newEndAt', end.toISOString())
        const valid = await rescheduleForm.trigger()
        if (!valid) return
        const values = rescheduleForm.getValues()
        await mutateAsync({ id: event.id, payload: { reason: values.reason, newStartAt: values.newStartAt, newEndAt: values.newEndAt } })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reagendar evento</DialogTitle>
                    <DialogDescription>
                        Indique o novo horário e o motivo da alteração.
                    </DialogDescription>
                </DialogHeader>


                <div className="flex flex-col gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField name="newStartAt"
                            label="Novo início"
                            error={rescheduleForm.formState.errors.newStartAt?.message}
                        >
                            <DateTimePicker value={start} onChange={setStart} />
                        </FormField>
                        <FormField
                            name="newEndAt"
                            label="Novo fim"
                            error={rescheduleForm.formState.errors.newEndAt?.message}
                        >
                            <DateTimePicker value={end} onChange={setEnd} />
                        </FormField>
                    </div>
                    <FormField
                        name="reason"
                        label="Motivo"
                        required
                        error={rescheduleForm.formState.errors.reason?.message}
                    >
                        <Input placeholder="Motivo da alteração"
                            {...rescheduleForm.register('reason')}
                        />
                    </FormField>
                </div>


                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange()}>
                        Voltar
                    </Button>
                    <Button variant={'primary'} onClick={submit} loading={isPending}>
                        Confirmar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}