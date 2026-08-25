import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { useCreateMeetingRequest } from '../../-queries/queries'
import type { MeetingRequestFormValues } from '../../-schema/schemas'
import { MeetingRequestForm } from '../meeting-request-form'
import type { CalendarSummary } from '@/shared/types/api-types'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  calendars: CalendarSummary[]
}

export function CreateMeetingRequest({ onOpenChange, open, calendars }: Props) {
  const createMutation = useCreateMeetingRequest()

  const onSubmit = async (payload: MeetingRequestFormValues) => {
    await createMutation.mutateAsync(payload)
    onOpenChange()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Novo pedido de reunião</DialogTitle>
          <DialogDescription>Envie uma proposta de reunião para uma agenda.</DialogDescription>
        </DialogHeader>
        <MeetingRequestForm
          calendars={calendars}
          onSubmit={onSubmit}
          onCancel={onOpenChange}
          busy={createMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  )
}
