import { useState } from 'react'
import { UserMinus } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { Button } from '@/shared/components/button'
import { Badge } from '@/shared/components/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { useUsers } from '@/routes/_app/utilizadores/-queries'
import { CALENDAR_ACCESS_LABELS } from '@/shared/constants/enums'

export interface AccessDialogProps {
  calendar: {
    id: string
    name: string
    accesses?: Array<{
      id: string
      userId: string
      scope: 'read' | 'write'
      user?: { id: string; name: string; email: string }
    }>
  }
  onClose: () => void
  onGrant: (userId: string, scope: 'read' | 'write') => Promise<unknown>
  onRevoke: (userId: string) => Promise<unknown>
  busy?: boolean
}

export function AccessDialog({ calendar, onClose, onGrant, onRevoke, busy = false }: AccessDialogProps) {
  const { data: users } = useUsers()
  const [userId, setUserId] = useState('')
  const [scope, setScope] = useState<'read' | 'write'>('read')

  const accesses = calendar.accesses ?? []

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Acessos — {calendar.name}</DialogTitle>
          <DialogDescription>Conceda acesso de leitura ou escrita a utilizadores.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          {accesses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum acesso adicional concedido.</p>
          ) : (
            accesses.map((access) => (
              <div key={access.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{access.user?.name ?? access.userId}</p>
                  <p className="truncate text-xs text-muted-foreground">{access.user?.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={access.scope === 'write' ? 'info' : 'muted'}>
                    {CALENDAR_ACCESS_LABELS[access.scope] ?? access.scope}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    aria-label={`Revogar acesso de ${access.user?.name ?? access.userId}`}
                    disabled={busy}
                    onClick={() => void onRevoke(access.userId)}
                  >
                    <UserMinus className="size-4" aria-hidden />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-end gap-2 border-t border-border pt-3">
          <div className="min-w-0 flex-1">
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger aria-label="Utilizador">
                <SelectValue placeholder="Selecione o utilizador" />
              </SelectTrigger>
              <SelectContent>
                {(users ?? []).map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-32">
            <Select value={scope} onValueChange={(value) => setScope(value as 'read' | 'write')}>
              <SelectTrigger aria-label="Âmbito">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="read">Leitura</SelectItem>
                <SelectItem value="write">Escrita</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            disabled={!userId || busy}
            loading={busy}
            onClick={() => {
              void onGrant(userId, scope).then(() => setUserId(''))
            }}
          >
            Conceder
          </Button>
        </div>

        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
