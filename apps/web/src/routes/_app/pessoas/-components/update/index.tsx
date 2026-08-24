import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useUpdatePerson } from '../../-queries/queries'
import type { PersonFormValues } from '../../-schema/schemas'
import { PersonForm } from '../person-form'
import type { Person } from '@/shared/types/api-types'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: Person
}

export default function UpdatePerson({ onOpenChange, open, selected }: Props) {
  const updateMutation = useUpdatePerson()

  const onSubmit = async (payload: PersonFormValues) => {
    await updateMutation.mutateAsync({ id: selected.id, payload })
    onOpenChange()
  }

  const initialValues = {
    name: selected.name,
    title: selected.title ?? undefined,
    email: selected.email ?? undefined,
    phone: selected.phone ?? undefined,
    timezone: selected.timezone ?? 'UTC',
    status: selected.status
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar pessoa</DialogTitle>
          <DialogDescription>Atualize os dados da pessoa.</DialogDescription>
        </DialogHeader>
        <PersonForm
          initialValues={initialValues}
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={updateMutation.isPending}
          submitLabel="Guardar alterações"
        />
      </DialogContent>
    </Dialog>
  )
}
