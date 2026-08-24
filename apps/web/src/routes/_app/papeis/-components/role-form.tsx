import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { roleFormSchema, type RoleFormValues } from '../-schemas/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Checkbox } from '@/shared/components/checkbox'
import { usePermissions } from '../-queries'
import { ALL_PERMISSIONS } from '@/core/auth/permissions'
import { PERMISSION_LABELS } from '@/shared/constants/enums'

function permissionLabel(key: string): string {
  return PERMISSION_LABELS[key] ?? key
}

export interface RoleFormProps {
  initialValues?: Partial<RoleFormValues>
  onSubmit: (values: RoleFormValues) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
  editMode?: boolean
}

export function RoleForm({ initialValues, onSubmit, onCancel, busy, editMode = false }: RoleFormProps) {
  const { data: apiPermissions } = usePermissions()

  const catalog = (apiPermissions && apiPermissions.length > 0
    ? apiPermissions.map((p) => ({ key: p.key, module: p.module }))
    : ALL_PERMISSIONS.map((key) => ({ key, module: permissionModuleOf(key) }))
  )

  const grouped = new Map<string, string[]>()
  for (const item of catalog) {
    const list = grouped.get(item.module) ?? []
    list.push(item.key)
    grouped.set(item.module, list)
  }

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors }
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      key: initialValues?.key ?? '',
      description: initialValues?.description ?? '',
      permissionKeys: initialValues?.permissionKeys ?? []
    }
  })

  const selected = watch('permissionKeys')

  const toggle = (key: string) => {
    const next = selected.includes(key)
      ? selected.filter((k) => k !== key)
      : [...selected, key]
    setValue('permissionKeys', next, { shouldDirty: true })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="name" label="Nome" required error={errors.name?.message}>
          <Input placeholder="Ex.: Gestor de projetos" autoFocus {...register('name')} />
        </FormField>
        <FormField name="key" label="Chave" required error={errors.key?.message}>
          <Input placeholder="GESTOR_PROJETOS" {...register('key')} />
        </FormField>
        <FormField name="description" label="Descrição" error={errors.description?.message} className="sm:col-span-2">
          <Input placeholder="Opcional" {...register('description')} />
        </FormField>
      </div>

      <fieldset className="flex max-h-72 flex-col gap-3 overflow-y-auto rounded-lg border border-border p-3">
        <legend className="px-1 text-sm font-medium">Permissões ({selected.length})</legend>
        {[...grouped.entries()].map(([module, keys]) => (
          <div key={module} className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{module}</p>
            {keys.map((key) => (
              <Controller
                key={key}
                control={control}
                name="permissionKeys"
                render={() => (
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={selected.includes(key)} onCheckedChange={() => toggle(key)} aria-label={permissionLabel(key)} />
                    {permissionLabel(key)}
                  </label>
                )}
              />
            ))}
          </div>
        ))}
      </fieldset>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={busy}>
          {editMode ? 'Guardar alterações' : 'Criar perfil'}
        </Button>
      </div>
    </form>
  )
}

function permissionModuleOf(key: string): string {
  return key.split(':')[0] ?? 'outros'
}
