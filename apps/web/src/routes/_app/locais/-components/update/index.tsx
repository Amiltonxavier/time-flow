import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useUpdateLocation } from '../../-queries/queries'
import type { LocationFormValues } from '../../-schema/schemas'
import { LocationForm } from '../location-form'
import type { LocationSummary } from '@/shared/types/api-types'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: LocationSummary
}

export default function UpdateLocation({ onOpenChange, open, selected }: Props) {
  const updateMutation = useUpdateLocation()

  const onSubmit = async (payload: LocationFormValues) => {
    await updateMutation.mutateAsync({ id: selected.id, payload })
    onOpenChange()
  }

  const initialValues = {
    name: selected.name,
    type: selected.type,
    address: selected.address ?? undefined,
    capacity: selected.capacity ?? undefined,
    isActive: selected.isActive
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar local</DialogTitle>
          <DialogDescription>Atualize os dados do local.</DialogDescription>
        </DialogHeader>
        <LocationForm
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
