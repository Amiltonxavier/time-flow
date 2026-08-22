import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader, DialogTitle
} from '@/shared/components/dialog'
import { useCreateCalendar } from '../../-queries/mutations'
import type { CreateCalendarPayload } from '../../-types'
import { CalendarForm } from './calendar-form'


interface Props {
  open: boolean,
  onOpenChange: VoidFunction
}

export function CreateCalendar({ onOpenChange, open }: Props) {
  const createMutation = useCreateCalendar()

  const onSubmit = async (payload: CreateCalendarPayload) => {
    await createMutation.mutateAsync(payload)
    onOpenChange()
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova agenda</DialogTitle>
          <DialogDescription>As agendas organizam os eventos por pessoa.</DialogDescription>
        </DialogHeader>
        <CalendarForm
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={createMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  )
}
