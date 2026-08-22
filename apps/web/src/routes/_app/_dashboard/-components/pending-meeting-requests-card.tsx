import { ChevronRight, UserPlus } from 'lucide-react'

import { Badge } from '@/shared/components/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/card'
import { EmptyState } from '@/shared/components/empty-state'
import { Button } from '@/shared/components/button'
import {
  formatDate,
  formatTime,
} from '@/shared/utils/date'
import {
  MEETING_REQUEST_STATUS_LABELS,
} from '@/shared/constants/enums'
import type { MeetingRequest } from '@/shared/types/api-types'

interface PendingMeetingRequestsCardProps {
  requests: MeetingRequest[]
  onViewRequests: () => void
}

export function PendingMeetingRequestsCard({
  requests,
  onViewRequests,
}: PendingMeetingRequestsCardProps) {
  const visibleRequests = requests.slice(0, 5)

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>
          Pedidos de reunião pendentes
        </CardTitle>

        <Button
          variant="ghost"
          size="sm"
          onClick={onViewRequests}
        >
          Ver pedidos
          <ChevronRight
            className="size-4"
            aria-hidden
          />
        </Button>
      </CardHeader>

      <CardContent>
        {requests.length === 0 ? (
          <EmptyState
            title="Sem pedidos pendentes"
            description="Não existem propostas de reunião por decidir."
            action={
              <Button
                size="sm"
                onClick={onViewRequests}
              >
                <UserPlus
                  className="size-4"
                  aria-hidden
                />
                Criar pedido
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {visibleRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface-soft px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-body-md font-semibold text-ink">
                    {request.title}
                  </p>

                  <p className="text-body-sm text-muted">
                    {formatDate(
                      request.requestedStartAt,
                    )}{' '}
                    {formatTime(
                      request.requestedStartAt,
                    )}
                    {' · '}
                    {request.calendar?.name}
                  </p>
                </div>

                <Badge tone="warning">
                  {MEETING_REQUEST_STATUS_LABELS[
                    request.status
                  ] ?? request.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}