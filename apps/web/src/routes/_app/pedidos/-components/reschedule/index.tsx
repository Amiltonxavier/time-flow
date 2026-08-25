import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { Button } from '@/shared/components/button'
import { FormField } from '@/shared/components/form-field'
import { DateTimePicker } from '@/shared/components/date-time-picker'
import { useRescheduleMeetingRequest } from '../../-queries/queries'
import { rescheduleRequestFormSchema } from '../../-schema/schemas'
import type { MeetingRequest } from '@/shared/types/api-types'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: MeetingRequest
}

export default function RescheduleMeetingRequest({ onOpenChange, open, selected }: Props) {
  const rescheduleMutation = useRescheduleMeetingRequest()

  const {
    handleSubmit,
    control,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(rescheduleRequestFormSchema),
    defaultValues: {
      requestedStartAt: new Date().toISOString(),
      requestedEndAt: new Date(Date.now() + 60 * 60_000).toISOString()
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Propor novo horário</DialogTitle>
          <DialogDescription>Proponha um novo horário para este pedido.</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={handleSubmit((values) => {
            void rescheduleMutation
              .mutateAsync({ id: selected.id, payload: values })
              .then(() => onOpenChange())
          })}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField name="requestedStartAt" label="Início proposto" required error={errors.requestedStartAt?.message}>
              <Controller
                control={control}
                name="requestedStartAt"
                render={({ field }) => (
                  <DateTimePicker
                    value={field.value ? new Date(field.value) : undefined}
                    onChange={(date) => field.onChange(date?.toISOString() ?? '')}
                  />
                )}
              />
            </FormField>
            <br />
            <FormField name="requestedEndAt" label="Fim proposto" required error={errors.requestedEndAt?.message}>
              <Controller
                control={control}
                name="requestedEndAt"
                render={({ field }) => (
                  <DateTimePicker value={field.value ? new Date(field.value) : undefined} onChange={(date) => field.onChange(date?.toISOString() ?? '')} />
                )}
              />
            </FormField>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onOpenChange}>
              Voltar
            </Button>
            <Button type="submit" loading={rescheduleMutation.isPending}>
              Propor novo horário
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
