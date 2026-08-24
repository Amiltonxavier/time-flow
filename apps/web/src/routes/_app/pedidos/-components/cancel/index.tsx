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
import type { MeetingRequest } from '@/shared/types/api-types'
import { useCancelMeetingRequest } from '../../-queries/queries'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: MeetingRequest
}

export default function CancelMeetingRequest({ onOpenChange, open, selected }: Props) {
  const cancelMutation = useCancelMeetingRequest()

  const handleCancel = () => {
    if (selected) void cancelMutation.mutateAsync(selected.id)
    onOpenChange()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar pedido</AlertDialogTitle>
          <AlertDialogDescription>
            Tem a certeza que pretende cancelar o pedido "{selected?.title}"?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline">Voltar</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              variant="destructive"
              loading={cancelMutation.isPending}
              onClick={handleCancel}
            >
              Cancelar pedido
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
