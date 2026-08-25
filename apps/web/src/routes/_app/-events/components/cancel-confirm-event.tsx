import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/shared/components/dialog'
import type { CalendarEvent } from '@/shared/types/api-types'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { useCancelEvent } from '../queries'
import { cancelReasonSchema, type CancelReasonForm } from '../schema/schemas'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

interface Props {
    open: boolean
    onOpenChange: VoidFunction
    event: CalendarEvent
}

export function CancelConfirmEvent({ event, onOpenChange, open }: Props) {
    const cancelMutation = useCancelEvent()

    const { handleSubmit, trigger, register, formState } = useForm<CancelReasonForm>({
        resolver: zodResolver(cancelReasonSchema),
        defaultValues: { reason: '' }
    })


    const submit = async (payload: CancelReasonForm) => {
        const valid = await trigger()
        if (!valid) return
        await cancelMutation.mutateAsync({ id: event.id, reason: payload.reason })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Cancelar evento</DialogTitle>
                    <DialogDescription>
                        Indique o motivo do cancelamento (mínimo 3 caracteres).
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(submit)}>
                    <FormField name="reason" label="Motivo" required error={formState.errors.reason?.message}>
                        <Input placeholder="Motivo do cancelamento" autoFocus {...register('reason')} />
                    </FormField>
                    <DialogFooter>
                        <Button variant="outline" onClick={onOpenChange}>
                            Voltar
                        </Button>
                        <Button variant={'destructive'} type='submit' loading={cancelMutation.isPending}>
                            Confirmar
                        </Button>
                    </DialogFooter>

                </form>
            </DialogContent>
        </Dialog>
    )
}
