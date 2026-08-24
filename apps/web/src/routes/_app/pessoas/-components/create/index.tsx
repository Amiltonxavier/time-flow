import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useCreatePerson } from '../../-queries/queries'
import type { PersonFormValues } from '../../-schema/schemas'
import { PersonForm } from '../person-form'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
}

export function CreatePerson({ onOpenChange, open }: Props) {
  const createMutation = useCreatePerson()

  const onSubmit = async (payload: PersonFormValues) => {
    await createMutation.mutateAsync(payload)
    onOpenChange()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nova pessoa</DialogTitle>
          <DialogDescription>Preencha os dados da pessoa.</DialogDescription>
        </DialogHeader>
        <PersonForm
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={createMutation.isPending}
          submitLabel="Criar pessoa"
        />
      </DialogContent>
    </Dialog>
  )
}
