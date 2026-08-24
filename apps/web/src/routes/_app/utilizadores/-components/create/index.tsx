import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useCreateUser } from '../../-queries'
import type { UserFormValues } from '../../-schema/schema'
import { UserForm } from '../user-form'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
}

export function CreateUser({ onOpenChange, open }: Props) {
  const createMutation = useCreateUser()

  const onSubmit = async (payload: UserFormValues) => {
    await createMutation.mutateAsync(payload as UserFormValues & { password: string })
    onOpenChange()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo utilizador</DialogTitle>
          <DialogDescription>Preencha os dados da conta.</DialogDescription>
        </DialogHeader>
        <UserForm
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={createMutation.isPending}
          submitLabel="Criar utilizador"
        />
      </DialogContent>
    </Dialog>
  )
}
