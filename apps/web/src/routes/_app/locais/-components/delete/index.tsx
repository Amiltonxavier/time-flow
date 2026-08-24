import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/shared/components/alert-dialog'
import { Button } from '@/shared/components/button'
import type { LocationSummary } from '@/shared/types/api-types'
import { useDeleteLocation } from '../../-queries/queries'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: LocationSummary
}

export default function DeleteLocation({ onOpenChange, open, selected }: Props) {
  const deleteMutation = useDeleteLocation()

  const handleDelete = () => {
    if (selected) void deleteMutation.mutateAsync(selected.id)
    onOpenChange()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar local</AlertDialogTitle>
          <AlertDialogDescription>
            Tem a certeza que pretende eliminar o local "{selected?.name}"?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline">Voltar</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              variant="destructive"
              loading={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Eliminar
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
