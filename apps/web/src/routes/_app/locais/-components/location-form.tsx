import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { LOCATION_TYPES } from '@timeflow/types'
import { LOCATION_TYPE_LABELS } from '@/shared/constants/enums'
import { locationFormSchema, type LocationFormValues } from '../-schema/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { Switch } from '@/shared/components/switch'
import { Label } from '@/shared/components/label'

export interface LocationFormProps {
  initialValues?: Partial<LocationFormValues>
  onSubmit: (values: LocationFormValues) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
  submitLabel?: string
}

export function LocationForm({ initialValues, onSubmit, onCancel, busy, submitLabel = 'Guardar' }: LocationFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<LocationFormValues>({
    resolver: zodResolver(locationFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      type: initialValues?.type ?? 'ROOM',
      address: initialValues?.address ?? '',
      capacity: initialValues?.capacity,
      isActive: initialValues?.isActive ?? true
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="name" label="Nome" required error={errors.name?.message} className="sm:col-span-2">
          <Input placeholder="Nome do local" autoFocus {...register('name')} />
        </FormField>
        <FormField name="type" label="Tipo" required error={errors.type?.message}>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LOCATION_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {LOCATION_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
        <FormField name="capacity" label="Capacidade" error={errors.capacity?.message}>
          <Input type="number" min={1} placeholder="Ex.: 10" {...register('capacity', { valueAsNumber: true })} />
        </FormField>
        <FormField name="address" label="Morada" error={errors.address?.message} className="sm:col-span-2">
          <Input placeholder="Morada (opcional)" {...register('address')} />
        </FormField>
        <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 sm:col-span-2">
          <Label htmlFor="isActive">Local ativo</Label>
          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <Switch id="isActive" checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={busy}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}