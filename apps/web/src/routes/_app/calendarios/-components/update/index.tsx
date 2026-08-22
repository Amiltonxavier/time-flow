import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader, DialogTitle
} from '@/shared/components/dialog'
import { useUpdateCalendar } from '../../-queries/mutations'
import type { UpdateCalendarPayload } from '../../-types'
import { CalendarForm } from '../create/calendar-form'
import type { CalendarDetail } from '@/shared/types/api-types'

interface Props {
    open: boolean,
    onOpenChange: VoidFunction,
    selected: CalendarDetail
}

export default function UpdateCalendar({ onOpenChange, open, selected }: Props) {
    const updateMutation = useUpdateCalendar()

    const onSubmit = async (payload: UpdateCalendarPayload) => {
        await updateMutation.mutateAsync({ id: selected.id, payload })
        onOpenChange()
    }

    const initialValues = {
        name: selected.name,
        type: selected.type,
        isDefault: selected.isDefault === true
    }
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Editar agenda</DialogTitle>
                    <DialogDescription>Atualize os dados da agenda.</DialogDescription>
                </DialogHeader>
                <CalendarForm
                    initialValues={initialValues}
                    onSubmit={onSubmit}
                    onCancel={onOpenChange}
                    busy={updateMutation.isPending}
                    editMode
                />
            </DialogContent>
        </Dialog>
    )
}
