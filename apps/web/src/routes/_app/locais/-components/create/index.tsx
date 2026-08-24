import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useCreateLocation } from '../../-queries/queries'
import type { LocationFormValues } from '../../-schema/schemas'
import { LocationForm } from '../location-form'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
}

export function CreateLocation({ onOpenChange, open }: Props) {
  const createMutation = useCreateLocation()

  const onSubmit = async (payload: LocationFormValues) => {
    await createMutation.mutateAsync(payload)
    onOpenChange()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo local</DialogTitle>
          <DialogDescription>Preencha os dados do local.</DialogDescription>
        </DialogHeader>
        <LocationForm
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={createMutation.isPending}
          submitLabel="Criar local"
        />
      </DialogContent>
    </Dialog>
  )
}
