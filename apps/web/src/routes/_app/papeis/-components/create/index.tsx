import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useCreateRole } from '../../-queries'
import type { RoleFormValues } from '../../-schemas/schemas'
import { RoleForm } from '../role-form'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
}

export function CreateRole({ onOpenChange, open }: Props) {
  const createMutation = useCreateRole()

  const onSubmit = async (payload: RoleFormValues) => {
    await createMutation.mutateAsync(payload)
    onOpenChange()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo perfil</DialogTitle>
          <DialogDescription>Crie um perfil personalizado com as permissões necessárias.</DialogDescription>
        </DialogHeader>
        <RoleForm
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={createMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  )
}
