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
import type { Person } from '@/shared/types/api-types'
import { useDeletePerson } from '../../-queries/queries'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: Person
}

export default function DeletePerson({ onOpenChange, open, selected }: Props) {
  const deleteMutation = useDeletePerson()

  const handleDelete = () => {
    if (selected) void deleteMutation.mutateAsync(selected.id)
    onOpenChange()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar pessoa</AlertDialogTitle>
          <AlertDialogDescription>
            Tem a certeza que pretende eliminar "{selected?.name}"? Os eventos associados não serão apagados.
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
