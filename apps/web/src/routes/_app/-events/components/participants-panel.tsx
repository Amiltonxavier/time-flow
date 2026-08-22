import { useState } from 'react'
import { UserPlus, X } from 'lucide-react'
import { Button } from '@/shared/components/button'
import { Input } from '@/shared/components/input'
import { Badge } from '@/shared/components/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { useAddParticipant, useParticipants, useRemoveParticipant, useUpdateParticipant } from '../queries/participant-queries'
import type { Participant } from '@/shared/types/api-types'
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_TYPE_LABELS } from '@/shared/constants/enums'
import { PARTICIPANT_STATUSES } from '@timeflow/types'

const STATUS_TONE: Record<Participant['status'], 'success' | 'warning' | 'destructive' | 'muted'> = {
  ACCEPTED: 'success',
  TENTATIVE: 'warning',
  DECLINED: 'destructive',
  PENDING: 'muted'
}

export interface ParticipantsPanelProps {
  eventId: string
  canEdit?: boolean
}

export function ParticipantsPanel({ eventId, canEdit = false }: ParticipantsPanelProps) {
  const { data: participants, isPending } = useParticipants(eventId)
  const addMutation = useAddParticipant(eventId)
  const updateMutation = useUpdateParticipant(eventId)
  const removeMutation = useRemoveParticipant(eventId)

  const [adding, setAdding] = useState(false)
  const [type, setType] = useState<'PERSON' | 'GUEST' | 'EXTERNAL'>('PERSON')
  const [personId, setPersonId] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const handleAdd = async () => {
    if (type === 'PERSON') {
      if (!personId) return
      await addMutation.mutateAsync({ type: 'PERSON', personId })
    } else {
      if (name.trim().length < 2) return
      await addMutation.mutateAsync({ type, name: name.trim(), email: email.trim() || undefined })
    }
    setPersonId('')
    setName('')
    setEmail('')
    setAdding(false)
  }

  return (
    <section aria-label="Participantes do evento" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Participantes</h3>
        {canEdit && !adding && (
          <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
            <UserPlus className="size-4" aria-hidden />
            Adicionar
          </Button>
        )}
      </div>

      {isPending ? (
        <p className="text-sm text-muted-foreground">A carregar participantes…</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {(participants ?? []).map((participant) => (
            <li key={participant.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{participant.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {PARTICIPANT_TYPE_LABELS[participant.participantType] ?? participant.participantType}
                  {participant.email ? ` · ${participant.email}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {canEdit && (
                  <select
                    aria-label={`Estado de ${participant.name}`}
                    className="h-8 rounded-md border border-border bg-background px-2 text-xs"
                    value={participant.status}
                    onChange={(event) =>
                      void updateMutation.mutateAsync({
                        participantId: participant.id,
                        payload: { status: event.target.value as Participant['status'] }
                      })
                    }
                  >
                    {PARTICIPANT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {PARTICIPANT_STATUS_LABELS[status] ?? status}
                      </option>
                    ))}
                  </select>
                )}
                <Badge tone={STATUS_TONE[participant.status]}>
                  {PARTICIPANT_STATUS_LABELS[participant.status] ?? participant.status}
                </Badge>
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 text-destructive"
                    aria-label={`Remover ${participant.name}`}
                    onClick={() => void removeMutation.mutateAsync(participant.id)}
                  >
                    <X className="size-3.5" aria-hidden />
                  </Button>
                )}
              </div>
            </li>
          ))}
          {(participants ?? []).length === 0 && (
            <li className="text-sm text-muted-foreground">Sem participantes registados.</li>
          )}
        </ul>
      )}

      {adding && (
        <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
          <Select value={type} onValueChange={(value) => setType(value as typeof type)}>
            <SelectTrigger aria-label="Tipo de participante">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PERSON">Pessoa da organização</SelectItem>
              <SelectItem value="GUEST">Convidado</SelectItem>
              <SelectItem value="EXTERNAL">Externo</SelectItem>
            </SelectContent>
          </Select>

          {type === 'PERSON' ? (
            <Input
              placeholder="ID da pessoa (uuid)"
              value={personId}
              onChange={(event) => setPersonId(event.target.value)}
              aria-label="ID da pessoa"
            />
          ) : (
            <>
              <Input
                placeholder="Nome do participante"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-label="Nome do participante"
              />
              <Input
                type="email"
                placeholder="E-mail (opcional)"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-label="E-mail do participante"
              />
            </>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setAdding(false)}>
              Cancelar
            </Button>
            <Button size="sm" loading={addMutation.isPending} disabled={type === 'PERSON' ? !personId : name.trim().length < 2} onClick={() => void handleAdd()}>
              Adicionar
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
