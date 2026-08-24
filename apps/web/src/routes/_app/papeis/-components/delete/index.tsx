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
import type { RoleRecord } from '@/shared/types/api-types'
import { useDeleteRole } from '../../-queries'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: RoleRecord
}

export default function DeleteRole({ onOpenChange, open, selected }: Props) {
  const deleteMutation = useDeleteRole()

  const handleDelete = () => {
    if (selected) void deleteMutation.mutateAsync(selected.id)
    onOpenChange()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar perfil</AlertDialogTitle>
          <AlertDialogDescription>
            Tem a certeza que pretende eliminar o perfil "{selected?.name}"? Utilizadores com este perfil perderão as respetivas permissões.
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
