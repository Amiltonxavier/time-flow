import { useState, useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EVENT_TYPES, EVENT_PRIORITIES } from '@timeflow/types'
import type { CalendarDetail, LocationSummary } from '@/shared/types/api-types'
import { EVENT_TYPE_LABELS, EVENT_PRIORITY_LABELS, LOCATION_TYPE_LABELS } from '@/shared/constants/enums'
import { eventFormSchema, type EventFormValues } from '../schema/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input, Textarea } from '@/shared/components/input'
import { Label } from '@/shared/components/label'
import { Button } from '@/shared/components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { Switch } from '@/shared/components/switch'
import { DateTimePicker } from '@/shared/components/date-time-picker'
import { Alert } from '@/shared/components/alert'
import { CheckCircle2, ShieldAlert } from 'lucide-react'
import { checkConflict } from '../services/event.service'
import { Spinner } from '@/shared/components/skeleton'
import { useEventSuggestions, type EventSuggestionsParams } from '../queries'
import { TimeSlotSuggestions } from './time-slot-suggestions'
import type { EventSuggestion } from '../queries'

export interface EventFormProps {
  calendars: CalendarDetail[]
  locations: LocationSummary[]
  initialValues?: Partial<EventFormValues>
  submitLabel?: string
  onSubmit: (values: EventFormValues) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
}

export function EventForm({
  calendars,
  locations,
  initialValues,
  submitLabel = 'Guardar',
  onSubmit,
  onCancel,
  busy
}: EventFormProps) {
  const [conflict, setConflict] = useState<{ hasConflict: boolean; conflicts: Array<{ title?: string; conflictFrom?: string; conflictUntil?: string }> } | null>(null)
  const [checking, setChecking] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    formState: { errors }
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      calendarId: initialValues?.calendarId ?? '',
      locationId: initialValues?.locationId ?? null,
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      type: initialValues?.type ?? 'MEETING',
      startAt: initialValues?.startAt ?? '',
      endAt: initialValues?.endAt ?? '',
      estimatedDuration: initialValues?.estimatedDuration,
      preparationMargin: initialValues?.preparationMargin ?? 15,
      delayMargin: initialValues?.delayMargin ?? 10,
      closingMargin: initialValues?.closingMargin ?? 15,
      priority: initialValues?.priority ?? 'NORMAL',
      isPrivate: initialValues?.isPrivate ?? false,
      allowsOverlap: initialValues?.allowsOverlap ?? false
    }
  })

  const values = watch()
  const ignoreEventId = (initialValues as { _eventId?: string } | undefined)?._eventId

  const [debouncedParams, setDebouncedParams] = useState<EventSuggestionsParams | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const calendar = calendars.find((c) => c.id === values.calendarId)
      const personId = calendar?.personId
      if (!values.calendarId || !values.type || !values.startAt || !values.endAt) {
        setDebouncedParams(null)
        return
      }
      const startMs = new Date(values.startAt).getTime()
      const endMs = new Date(values.endAt).getTime()
      const durationMinutes = Math.round((endMs - startMs) / 60000)
      if (durationMinutes <= 0 || durationMinutes > 480) {
        setDebouncedParams(null)
        return
      }
      setDebouncedParams({
        calendarId: values.calendarId,
        personId,
        eventType: values.type,
        durationMinutes,
        from: values.startAt,
        to: new Date(endMs + 30 * 24 * 60 * 60 * 1000).toISOString(),
        preparationMargin: values.preparationMargin,
        closingMargin: values.closingMargin
      })
    }, 800)
    return () => clearTimeout(debounceRef.current)
  }, [values.calendarId, values.type, values.startAt, values.endAt, values.preparationMargin, values.closingMargin, calendars])

  const { data: suggestions, isFetching: loadingSuggestions } = useEventSuggestions(debouncedParams, !!debouncedParams)

  const handleSelectSuggestion = (suggestion: EventSuggestion) => {
    const startAt = new Date(`${suggestion.date}T${suggestion.startTime}:00`).toISOString()
    const endAt = new Date(`${suggestion.date}T${suggestion.endTime}:00`).toISOString()
    setValue('startAt', startAt)
    setValue('endAt', endAt)
  }

  const handleCheckConflict = async () => {
    setChecking(true)
    setConflict(null)
    try {
      const { calendarId, startAt, endAt, preparationMargin, delayMargin, closingMargin } = values
      if (!calendarId || !startAt || !endAt) {
        setError('startAt', { message: 'Preencha agenda, início e fim para verificar conflitos.' })
        return
      }
      const { data } = await checkConflict({
        calendarId,
        startAt: new Date(startAt).toISOString(),
        endAt: new Date(endAt).toISOString(),
        preparationMargin,
        delayMargin,
        closingMargin,
        ignoreEventId
      })
      setConflict(data)
    } catch {
      setConflict({ hasConflict: true, conflicts: [] })
    } finally {
      setChecking(false)
    }
  }

  const submit = handleSubmit(async (formValues) => {
    await onSubmit(formValues)
  })

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="title" label="Título" required error={errors.title?.message} className="sm:col-span-2">
          <Input placeholder="Título do evento" autoFocus {...register('title')} aria-invalid={!!errors.title} />
        </FormField>

        <FormField name="calendarId" label="Agenda" required error={errors.calendarId?.message}>
          <Controller
            control={control}
            name="calendarId"
            render={({ field }) => (
              <Select value={field.value || undefined} onValueChange={field.onChange}>
                <SelectTrigger aria-label="Agenda">
                  <SelectValue placeholder="Selecionar agenda" />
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

        <FormField name="type" label="Tipo" required error={errors.type?.message}>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-label="Tipo de evento">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {EVENT_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField name="locationId" label="Local" error={errors.locationId?.message} className="sm:col-span-2">
          <Controller
            control={control}
            name="locationId"
            render={({ field }) => (
              <Select
                value={field.value ?? ''}
                onValueChange={(v) => field.onChange(v || null)}
              >
                <SelectTrigger aria-label="Local">
                  <SelectValue placeholder="Sem local" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Sem local</SelectItem>
                  {locations.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.name} ({LOCATION_TYPE_LABELS[location.type]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <div className='sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          <FormField name="startAt" label="Início" required error={errors.startAt?.message}>
            <Controller
              control={control}
              name="startAt"
              render={({ field }) => (
                <DateTimePicker
                  value={field.value ? new Date(field.value) : new Date()}
                  onChange={(d) => field.onChange(d.toISOString())}
                />
              )}
            />
          </FormField>
          <br />

          <FormField name="endAt" label="Fim" required error={errors.endAt?.message}>
            <Controller
              control={control}
              name="endAt"
              render={({ field }) => (
                <DateTimePicker
                  value={field.value ? new Date(field.value) : new Date(Date.now() + 3_600_000)}
                  onChange={(d) => field.onChange(d.toISOString())}
                />
              )}
            />
          </FormField>
        </div>

        {debouncedParams && suggestions && suggestions.length > 0 && (
          <TimeSlotSuggestions suggestions={suggestions} onSelect={handleSelectSuggestion} />
        )}
        {debouncedParams && loadingSuggestions && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground sm:col-span-2">
            <Spinner className="size-3" /> A analisar horários disponíveis…
          </div>
        )}

        <FormField name="priority" label="Prioridade" error={errors.priority?.message}>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-label="Prioridade">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_PRIORITIES.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {EVENT_PRIORITY_LABELS[priority]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <div className="grid grid-cols-3 gap-2 sm:col-span-2">
          <FormField name="preparationMargin" label="Preparação (min)" error={errors.preparationMargin?.message}>
            <Input type="number" min={0} step={5} {...register('preparationMargin', { valueAsNumber: true })} />
          </FormField>
          <FormField name="delayMargin" label="Atraso (min)" error={errors.delayMargin?.message}>
            <Input type="number" min={0} step={5} {...register('delayMargin', { valueAsNumber: true })} />
          </FormField>
          <FormField name="closingMargin" label="Fecho (min)" error={errors.closingMargin?.message}>
            <Input type="number" min={0} step={5} {...register('closingMargin', { valueAsNumber: true })} />
          </FormField>
        </div>

        <FormField name="description" label="Descrição" error={errors.description?.message} className="sm:col-span-2">
          <Textarea rows={3} placeholder="Descrição do evento (opcional)" {...register('description')} />
        </FormField>

        <div className="flex flex-col gap-3 sm:col-span-2">
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <Label htmlFor="isPrivate">Evento privado</Label>
            <Controller
              control={control}
              name="isPrivate"
              render={({ field }) => (
                <Switch id="isPrivate" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <div>
              <Label htmlFor="allowsOverlap">Permite sobreposição</Label>
              <p className="text-xs text-muted-foreground">
                Pode sobrepor-se a outros eventos (ex.: bloqueios).
              </p>
            </div>
            <Controller
              control={control}
              name="allowsOverlap"
              render={({ field }) => (
                <Switch id="allowsOverlap" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
        </div>
      </div>

      {conflict && conflict.hasConflict && (
        <Alert variant="warning" title="Conflito detetado" className="sm:col-span-2">
          Este horário sobrepõe-se a outro compromisso. Se o evento permite sobreposição pode guardar
          mesmo assim; caso contrário escolha outro horário.
        </Alert>
      )}
      {conflict && !conflict.hasConflict && (
        <Alert variant="success" title="Sem conflitos">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="size-3.5" aria-hidden />
            O horário está livre.
          </span>
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
        <Button type="button" variant="outline" onClick={handleCheckConflict} disabled={checking} className="sm:flex-1">
          {checking ? <Spinner className="size-3.5" /> : <ShieldAlert className="size-4" aria-hidden />}
          Verificar conflito
        </Button>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <Button type="submit" loading={busy}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  )
}