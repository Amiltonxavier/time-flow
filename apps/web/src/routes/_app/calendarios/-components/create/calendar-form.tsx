import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CALENDAR_TYPES } from '@timeflow/types'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Switch } from '@/shared/components/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { usePeople } from '@/routes/_app/pessoas/-queries/queries'
import { CALENDAR_TYPE_LABELS } from '@/shared/constants/enums'

const calendarFormSchema = z.object({
  personId: z.string().min(1, 'Selecione a pessoa'),
  name: z.string().trim().min(2, 'Nome obrigatório').max(120),
  type: z.string().min(2),
  timezone: z.string().trim().min(1).max(64),
  color: z.string().max(20).optional(),
  isDefault: z.boolean()
})

export type CalendarFormValues = z.infer<typeof calendarFormSchema>

export interface CalendarFormProps {
  initialValues?: Partial<Pick<CalendarFormValues, 'name' | 'type' | 'isDefault'>>
  onSubmit: (values: Pick<CalendarFormValues, 'personId' | 'name' | 'type' | 'timezone' | 'color' | 'isDefault'>) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
  editMode?: boolean
}

const DEFAULT_TIMEZONE = 'Europe/Lisbon'

export function CalendarForm({ initialValues, onSubmit, onCancel, busy, editMode = false }: CalendarFormProps) {
  const { data: people } = usePeople()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<CalendarFormValues>({
    resolver: zodResolver(calendarFormSchema),
    defaultValues: {
      personId: '',
      name: initialValues?.name ?? '',
      type: initialValues?.type ?? 'PROFESSIONAL',
      timezone: DEFAULT_TIMEZONE,
      color: '',
      isDefault: initialValues?.isDefault ?? false
    }
  })

  const submit = handleSubmit(async (values) => {
    await onSubmit({
      ...values,
      personId: values.personId,
      color: values.color || undefined
    })
  })

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      {!editMode && (
        <FormField name="personId" label="Pessoa" required error={errors.personId?.message}>
          <Controller
            control={control}
            name="personId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a pessoa" />
                </SelectTrigger>
                <SelectContent>
                  {(people ?? []).map((person) => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
      )}

      <FormField name="name" label="Nome" required error={errors.name?.message}>
        <Input placeholder="Ex.: Agenda do Gabinete" autoFocus {...register('name')} />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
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
                  {CALENDAR_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {CALENDAR_TYPE_LABELS[type] ?? type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField name="timezone" label="Fuso horário" required error={errors.timezone?.message}>
          <Input {...register('timezone')} />
        </FormField>
      </div>

      <Controller
        control={control}
        name="isDefault"
        render={({ field }) => (
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Agenda padrão" />
            Agenda padrão da pessoa
          </label>
        )}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={busy}>
          {editMode ? 'Guardar alterações' : 'Criar agenda'}
        </Button>
      </div>
    </form>
  )
}
