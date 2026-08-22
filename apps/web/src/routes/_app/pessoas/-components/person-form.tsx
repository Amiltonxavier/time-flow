import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PERSON_STATUSES } from '@timeflow/types'
import { personFormSchema, type PersonFormValues } from '../-schema/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { PERSON_STATUS_LABELS } from '@/shared/constants/enums'

export interface PersonFormProps {
  initialValues?: Partial<PersonFormValues>
  onSubmit: (values: PersonFormValues) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
  submitLabel?: string
}

export function PersonForm({ initialValues, onSubmit, onCancel, busy, submitLabel = 'Guardar' }: PersonFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<PersonFormValues>({
    resolver: zodResolver(personFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      title: initialValues?.title ?? '',
      email: initialValues?.email ?? '',
      phone: initialValues?.phone ?? '',
      timezone: initialValues?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      status: initialValues?.status ?? 'ACTIVE'
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="name" label="Nome" required error={errors.name?.message} className="sm:col-span-2">
          <Input placeholder="Nome completo" autoFocus {...register('name')} />
        </FormField>
        <FormField name="title" label="Cargo" error={errors.title?.message}>
          <Input placeholder="Cargo / função" {...register('title')} />
        </FormField>
        <FormField name="phone" label="Telefone" error={errors.phone?.message}>
          <Input placeholder="+351 900 000 000" {...register('phone')} />
        </FormField>
        <FormField name="email" label="Email" error={errors.email?.message} className="sm:col-span-2">
          <Input type="email" placeholder="email@exemplo.pt" {...register('email')} />
        </FormField>
        <FormField name="timezone" label="Fuso horário" error={errors.timezone?.message} className="sm:col-span-2">
          <Input placeholder="Europe/Lisbon" {...register('timezone')} />
        </FormField>
        <FormField name="status" label="Estado" error={errors.status?.message} className="sm:col-span-2">
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERSON_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {PERSON_STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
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