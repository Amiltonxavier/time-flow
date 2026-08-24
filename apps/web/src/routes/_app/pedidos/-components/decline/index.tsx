import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/shared/components/dialog'
import { Button } from '@/shared/components/button'
import { FormField } from '@/shared/components/form-field'
import { Textarea } from '@/shared/components/textarea'
import { useDeclineMeetingRequest } from '../../-queries/queries'
import { declineFormSchema } from '../../-schema/schemas'
import type { MeetingRequest } from '@/shared/types/api-types'

interface Props {
  open: boolean
  onOpenChange: VoidFunction
  selected: MeetingRequest
}

export default function DeclineMeetingRequest({ onOpenChange, open, selected }: Props) {
  const declineMutation = useDeclineMeetingRequest()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(declineFormSchema), defaultValues: { reason: '' } })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Recusar pedido</DialogTitle>
          <DialogDescription>Indique o motivo da recusa.</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={handleSubmit((values) => {
            void declineMutation.mutateAsync({ id: selected.id, reason: values.reason }).then(() => onOpenChange())
          })}
        >
          <FormField name="reason" label="Motivo" required error={errors.reason?.message}>
            <Textarea placeholder="Motivo da recusa" autoFocus {...register('reason')} />
          </FormField>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onOpenChange}>
              Voltar
            </Button>
            <Button type="submit" variant="destructive" loading={declineMutation.isPending}>
              Recusar pedido
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
