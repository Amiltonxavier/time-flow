import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useUpdateRole } from '../../-queries'
import type { RoleFormValues } from '../../-schemas/schemas'
import { RoleForm } from '../role-form'
import type { RoleRecord } from '@/shared/types/api-types'
import { DEFAULT_ROLE_PERMISSIONS } from '@/core/auth/permissions'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: RoleRecord
}

export default function UpdateRole({ onOpenChange, open, selected }: Props) {
  const updateMutation = useUpdateRole()

  const permissionKeys =
    selected.permissions?.map((permission) => permission.key) ??
    (selected.isSystem ? DEFAULT_ROLE_PERMISSIONS[selected.key] ?? [] : [])

  const onSubmit = async (payload: RoleFormValues) => {
    await updateMutation.mutateAsync({ id: selected.id, payload })
    onOpenChange()
  }

  const initialValues = {
    name: selected.name,
    key: selected.key,
    description: selected.description ?? '',
    permissionKeys
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar perfil</DialogTitle>
          <DialogDescription>Atualize os dados do perfil "{selected.name}".</DialogDescription>
        </DialogHeader>
        <RoleForm
          initialValues={initialValues}
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={updateMutation.isPending}
          editMode
        />
      </DialogContent>
    </Dialog>
  )
}
