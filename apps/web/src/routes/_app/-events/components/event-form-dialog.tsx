import type { CalendarEvent } from '@/shared/types/api-types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { useLocations } from '@/routes/_app/locais/-queries/queries'
import { EventForm, type EventFormProps } from './event-form'

import { toast } from 'sonner'
import { ApiError } from '@/core/http/api-client'
import { useCreateEvent, useUpdateEvent } from '../queries'
import { useCalendars } from '../../calendarios/-queries/queries'

export interface EventFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'create' | 'edit'
  initialValues?: EventFormProps['initialValues']
  event?: CalendarEvent | null
  defaultStartAt?: string
  defaultEndAt?: string
  onCreated?: (event: CalendarEvent) => void
}

export function EventFormDialog({
  open,
  onOpenChange,
  mode,
  initialValues,
  event,
  defaultStartAt,
  defaultEndAt,
  onCreated
}: EventFormDialogProps) {
  const calendarsQuery = useCalendars()
  const locationsQuery = useLocations()

  const createMutation = useCreateEvent()
  const updateMutation = useUpdateEvent()

  const values: EventFormProps['initialValues'] = event
    ? {
        calendarId: event.calendarId,
        locationId: event.locationId,
        title: event.title,
        description: event.description ?? '',
        type: event.type,
        startAt: event.startAt,
        endAt: event.endAt,
        estimatedDuration: event.estimatedDuration ?? undefined,
        preparationMargin: event.preparationMargin,
        delayMargin: event.delayMargin,
        closingMargin: event.closingMargin,
        priority: event.priority,
        isPrivate: event.isPrivate,
        allowsOverlap: event.allowsOverlap,
        _eventId: event.id
      }
    : {
        ...initialValues,
        startAt: initialValues?.startAt ?? defaultStartAt ?? new Date().toISOString(),
        endAt: initialValues?.endAt ?? defaultEndAt ?? new Date(Date.now() + 3_600_000).toISOString()
      }

  const handleSubmit = async (formValues: EventFormProps['initialValues'] & { _eventId?: string }) => {
    const payload = {
      calendarId: formValues.calendarId!,
      locationId: formValues.locationId ?? null,
      title: formValues.title!,
      description: formValues.description || undefined,
      type: formValues.type!,
      startAt: new Date(formValues.startAt!).toISOString(),
      endAt: new Date(formValues.endAt!).toISOString(),
      estimatedDuration: formValues.estimatedDuration || undefined,
      preparationMargin: formValues.preparationMargin,
      delayMargin: formValues.delayMargin,
      closingMargin: formValues.closingMargin,
      priority: formValues.priority,
      isPrivate: formValues.isPrivate,
      allowsOverlap: formValues.allowsOverlap
    }

    try {
      if (mode === 'edit' && event) {
        await updateMutation.mutateAsync({ id: event.id, payload })
      } else {
        const result = await createMutation.mutateAsync(payload)
        onCreated?.(result.data)
      }
      onOpenChange(false)
    } catch (error) {
      if (error instanceof ApiError && error.code === 'EVENT_CONCURRENT_MODIFICATION') {
        toast.error('O evento foi alterado noutro lugar. Recarregue a página e tente novamente.')
      }
    }
  }

  const calendars = calendarsQuery.data ?? []
  const locations = locationsQuery.data ?? []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="lg:max-w-6xl">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Novo evento' : 'Editar evento'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Preencha os dados do novo evento. Pode verificar conflitos antes de guardar.'
              : 'Alterações ao horário devem ser feitas através de postergar/reagendar.'}
          </DialogDescription>
        </DialogHeader>
        <EventForm
          calendars={calendars}
          locations={locations}
          initialValues={values}
          submitLabel={mode === 'create' ? 'Criar evento' : 'Guardar alterações'}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          busy={createMutation.isPending || updateMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  )
}