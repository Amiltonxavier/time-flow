import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROLE_KEYS } from '@timeflow/types'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { ROLE_LABELS } from '@/shared/constants/enums'
import { userFormSchema, type UserFormValues } from '../-schema/schema'

export interface UserFormProps {
  initialValues?: Partial<UserFormValues>
  onSubmit: (values: UserFormValues) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
  submitLabel?: string
}

export function UserForm({ initialValues, onSubmit, onCancel, busy, submitLabel = 'Guardar' }: UserFormProps) {
  const isEdit = Boolean(initialValues?.email)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      email: initialValues?.email ?? '',
      password: '',
      role: initialValues?.role ?? 'MEMBER'
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="name" label="Nome" required error={errors.name?.message} className="sm:col-span-2">
          <Input placeholder="Nome completo" autoFocus {...register('name')} />
        </FormField>
        <FormField name="email" label="Email" required error={errors.email?.message} className="sm:col-span-2">
          <Input type="email" placeholder="email@exemplo.pt" disabled={isEdit} {...register('email')} />
        </FormField>
        {!isEdit && (
          <FormField name="password" label="Palavra-passe" required error={errors.password?.message} className="sm:col-span-2">
            <Input type="password" placeholder="Mínimo 8 caracteres, letras e números" {...register('password')} />
          </FormField>
        )}
        <FormField name="role" label="Papel" required error={errors.role?.message} className="sm:col-span-2">
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_KEYS.map((role) => (
                    <SelectItem key={role} value={role}>
                      {ROLE_LABELS[role]}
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