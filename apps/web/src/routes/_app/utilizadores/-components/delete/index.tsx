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
import type { UserRecord } from '@/shared/types/api-types'
import { useDeleteUser } from '../../-queries'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: UserRecord
}

export default function DeleteUser({ onOpenChange, open, selected }: Props) {
  const deleteMutation = useDeleteUser()

  const handleDelete = () => {
    if (selected) void deleteMutation.mutateAsync(selected.id)
    onOpenChange()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar utilizador</AlertDialogTitle>
          <AlertDialogDescription>
            Tem a certeza que pretende eliminar "{selected?.name}"?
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
