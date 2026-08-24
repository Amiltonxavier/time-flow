import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useUpdateUser } from '../../-queries'
import type { UserFormValues } from '../../-schema/schema'
import type { UpdateUserPayload } from '../../-types'
import { UserForm } from '../user-form'
import type { UserRecord } from '@/shared/types/api-types'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: UserRecord
}

export default function UpdateUser({ onOpenChange, open, selected }: Props) {
  const updateMutation = useUpdateUser()

  const onSubmit = async (values: UserFormValues) => {
    const payload: UpdateUserPayload = { name: values.name }
    if (values.password) payload.password = values.password
    await updateMutation.mutateAsync({
      id: selected.id,
      payload,
      currentRoleKey: selected.roles?.[0]?.role.key,
      nextRoleKey: values.role
    })
    onOpenChange()
  }

  const initialValues = {
    name: selected.name,
    email: selected.email,
    role: selected.roles?.[0]?.role.key ?? 'MEMBER'
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar utilizador</DialogTitle>
          <DialogDescription>Preencha os dados da conta.</DialogDescription>
        </DialogHeader>
        <UserForm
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
