
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/shared/components/alert-dialog'
import { Button } from '@/shared/components/button'
import type { CalendarDetail } from '@/shared/types/api-types'
import { useDeleteCalendar } from '../../-queries/mutations'

interface Props {
    open: boolean,
    onOpenChange: VoidFunction,
    selected: CalendarDetail
}


export default function DeleteCalendar({ onOpenChange, open, selected }: Props) {
    const deleteMutation = useDeleteCalendar()

    const deleteCalendar = () => {
        if (selected) void deleteMutation.mutateAsync(selected.id)
        onOpenChange()
    }
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Eliminar agenda</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tem a certeza que pretende eliminar “{selected?.name}”?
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
                            onClick={deleteCalendar}
                        >
                            Eliminar
                        </Button>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
