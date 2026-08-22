import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { CalendarEvent } from '@/shared/types/api-types'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { DateTimePicker } from '@/shared/components/date-time-picker'
import { cancelReasonSchema, rescheduleFormSchema, type CancelReasonForm, type RescheduleForm } from '../schema/schemas'
import { operationLabel, type EventOperation } from '../services/services'

export interface EventOperationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  operation: EventOperation | null
  event: CalendarEvent
  onConfirm: (payload: { reason?: string; newStartAt?: string; newEndAt?: string }) => Promise<void>
  busy?: boolean
}

export function EventOperationDialog({
  open,
  onOpenChange,
  operation,
  event,
  onConfirm,
  busy
}: EventOperationDialogProps) {
  const [start, setStart] = useState(() => new Date(event.startAt))
  const [end, setEnd] = useState(() => new Date(event.endAt))

  const cancelForm = useForm<CancelReasonForm>({
    resolver: zodResolver(cancelReasonSchema),
    defaultValues: { reason: '' }
  })

  const rescheduleForm = useForm<RescheduleForm>({
    resolver: zodResolver(rescheduleFormSchema),
    defaultValues: {
      newStartAt: new Date(event.startAt).toISOString(),
      newEndAt: new Date(event.endAt).toISOString(),
      reason: ''
    }
  })

  const isTimeOp = operation === 'postpone' || operation === 'reschedule'
  const isCancel = operation === 'cancel'

  const submit = async () => {
    if (isCancel) {
      const values = cancelForm.getValues()
      const valid = await cancelForm.trigger()
      if (!valid) return
      await onConfirm({ reason: values.reason })
    } else if (isTimeOp) {
      rescheduleForm.setValue('newStartAt', start.toISOString())
      rescheduleForm.setValue('newEndAt', end.toISOString())
      const valid = await rescheduleForm.trigger()
      if (!valid) return
      const values = rescheduleForm.getValues()
      await onConfirm({ reason: values.reason, newStartAt: values.newStartAt, newEndAt: values.newEndAt })
    } else {
      await onConfirm({})
    }
  }

  if (!operation) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{operationLabel(operation)} evento</DialogTitle>
          <DialogDescription>
            {isTimeOp
              ? 'Indique o novo horário e o motivo da alteração.'
              : isCancel
                ? 'Indique o motivo do cancelamento (mínimo 3 caracteres).'
                : 'Confirme a operação.'}
          </DialogDescription>
        </DialogHeader>

        {isTimeOp && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="newStartAt" label="Novo início" error={rescheduleForm.formState.errors.newStartAt?.message}>
                <DateTimePicker value={start} onChange={setStart} />
              </FormField>
              <FormField name="newEndAt" label="Novo fim" error={rescheduleForm.formState.errors.newEndAt?.message}>
                <DateTimePicker value={end} onChange={setEnd} />
              </FormField>
            </div>
            <FormField name="reason" label="Motivo" required error={rescheduleForm.formState.errors.reason?.message}>
              <Input placeholder="Motivo da alteração" {...rescheduleForm.register('reason')} />
            </FormField>
          </div>
        )}

        {isCancel && (
          <FormField name="reason" label="Motivo" required error={cancelForm.formState.errors.reason?.message}>
            <Input placeholder="Motivo do cancelamento" autoFocus {...cancelForm.register('reason')} />
          </FormField>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Voltar
          </Button>
          <Button variant={isCancel ? 'destructive' : 'primary'} onClick={submit} loading={busy}>
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}