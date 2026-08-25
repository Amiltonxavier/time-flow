import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { meetingRequestFormSchema, type MeetingRequestFormValues } from '../-schema/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { DateTimePicker } from '@/shared/components/date-time-picker'
import { AvailableSlotsPicker } from './available-slots-picker'
import type { CalendarSummary } from '@/shared/types/api-types'

export interface MeetingRequestFormProps {
  calendars: CalendarSummary[]
  initialValues?: Partial<MeetingRequestFormValues>
  onSubmit: (values: MeetingRequestFormValues) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
}

export function MeetingRequestForm({ calendars, initialValues, onSubmit, onCancel, busy }: MeetingRequestFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors }
  } = useForm<MeetingRequestFormValues>({
    resolver: zodResolver(meetingRequestFormSchema),
    defaultValues: {
      calendarId: initialValues?.calendarId ?? '',
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      requestedStartAt: initialValues?.requestedStartAt ?? new Date().toISOString(),
      requestedEndAt:
        initialValues?.requestedEndAt ?? new Date(Date.now() + 60 * 60_000).toISOString(),
      expiresAt: initialValues?.expiresAt ?? ''
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <FormField name="calendarId" label="Agenda" required error={errors.calendarId?.message}>
        <Controller
          control={control}
          name="calendarId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a agenda" />
              </SelectTrigger>
              <SelectContent>
                {calendars.map((calendar) => (
                  <SelectItem key={calendar.id} value={calendar.id}>
                    {calendar.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </FormField>
      <FormField name="title" label="Assunto" required error={errors.title?.message}>
        <Input placeholder="Assunto da reunião" autoFocus {...register('title')} />
      </FormField>
      <FormField name="description" label="Descrição" error={errors.description?.message}>
        <textarea
          className="min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          placeholder="Descrição (opcional)"
          {...register('description')}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          name="requestedStartAt"
          label="Início proposto"
          required
          error={errors.requestedStartAt?.message}
        >
          <Controller
            control={control}
            name="requestedStartAt"
            render={({ field }) => (
              <DateTimePicker value={field.value ? new Date(field.value) : undefined} onChange={(date) => field.onChange(date?.toISOString() ?? '')} />
            )}
          />
        </FormField>
        <br />
        <FormField name="requestedEndAt"
          label="Fim proposto"
          required
          error={errors.requestedEndAt?.message}
        >
          <Controller
            control={control}
            name="requestedEndAt"
            render={({ field }) => (
              <DateTimePicker
                value={field.value ? new Date(field.value) : undefined}
                onChange={(date) => field.onChange(date?.toISOString() ?? '')}
              />
            )}
          />
        </FormField>
      </div>

      {watch('calendarId') && (
        <AvailableSlotsPicker
          calendarId={watch('calendarId')}
          dayIso={watch('requestedStartAt') || new Date().toISOString()}
          durationMinutes={Math.max(
            5,
            Math.round(
              (new Date(watch('requestedEndAt')).getTime() -
                new Date(watch('requestedStartAt')).getTime()) /
              60_000
            ) || 60
          )}
          onPick={(start, end) => {
            setValue('requestedStartAt', start, { shouldValidate: true })
            setValue('requestedEndAt', end, { shouldValidate: true })
          }}
        />
      )}

      <FormField name="expiresAt" label="Válido até (opcional)" error={errors.expiresAt?.message}>
        <Controller
          control={control}
          name="expiresAt"
          render={({ field }) => (
            <DateTimePicker
              value={field.value ? new Date(field.value) : undefined}
              onChange={(date) => field.onChange(date?.toISOString() ?? '')}
              enableTime={false}
            />
          )}
        />
      </FormField>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={busy}>
          Enviar pedido
        </Button>
      </div>
    </form>
  )
}