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
import { ShieldOff } from 'lucide-react'
import type { UserRecord } from '@/shared/types/api-types'
import { useRevokeUserSessions } from '../../-queries'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: UserRecord
}

export default function RevokeSessions({ onOpenChange, open, selected }: Props) {
  const revokeSessionsMutation = useRevokeUserSessions()

  const handleRevoke = () => {
    if (selected) void revokeSessionsMutation.mutateAsync(selected.id)
    onOpenChange()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revogar sessões</AlertDialogTitle>
          <AlertDialogDescription>
            Terminar todas as sessões ativas de "{selected?.name}"? O utilizador terá de iniciar sessão novamente.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline">Voltar</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              loading={revokeSessionsMutation.isPending}
              onClick={handleRevoke}
            >
              <ShieldOff className="size-4" aria-hidden />
              Revogar sessões
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
