import { useUserStore } from '@/core/store/user-store'
import { hasPermissionKey } from '@/core/auth/permissions'
import type { PermissionKey } from '@timeflow/types'

export function useUserPermissions(): {
  permissions: string[]
  has: (permission: PermissionKey) => boolean
} {
  const permissions = useUserStore((s) => s.user?.permissions ?? EMPTY)
  return {
    permissions,
    has: (p) => hasPermissionKey(permissions, p)
  }
}

const EMPTY: string[] = []
