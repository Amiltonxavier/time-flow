import { Link } from '@tanstack/react-router'
import type { LucideIcon } from 'lucide-react'
import {
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  DoorOpen,
  Gauge,
  Handshake,
  History,
  KeyRound,
  Users
} from 'lucide-react'

import { useUserStore } from '@/core/store/user-store'
import { hasPermissionKey } from '@/core/auth/permissions'
import { cn } from '@/shared/utils/cn'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  permission?: string
  exact?: boolean
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    icon: Gauge,
    exact: true
  },
  {
    to: '/agenda',
    label: 'Agenda',
    icon: CalendarRange,
    permission: 'calendar:read'
  },
  {
    to: '/pedidos',
    label: 'Pedidos de reunião',
    icon: ClipboardCheck,
    permission: 'meeting-request:read'
  },
  {
    to: '/pessoas',
    label: 'Pessoas',
    icon: Users,
    permission: 'people:read'
  },
  {
    to: '/locais',
    label: 'Locais',
    icon: DoorOpen,
    permission: 'location:read'
  },
  {
    to: '/calendarios',
    label: 'Agendas',
    icon: CalendarDays,
    permission: 'calendar:update'
  },
  {
    to: '/disponibilidade',
    label: 'Disponibilidade',
    icon: CalendarClock,
    permission: 'availability:read'
  },
  {
    to: '/auditoria',
    label: 'Auditoria',
    icon: History,
    permission: 'audit:read'
  },
  {
    to: '/utilizadores',
    label: 'Utilizadores',
    icon: Handshake,
    permission: 'user:read'
  },
  {
    to: '/papeis',
    label: 'Papéis e permissões',
    icon: KeyRound,
    permission: 'role:read'
  }
]

const EMPTY_PERMISSIONS: string[] = []

export function useNavItems(): NavItem[] {
  const permissions = useUserStore((state) => state.user?.permissions ?? EMPTY_PERMISSIONS)

  return NAV_ITEMS.filter(
    (item) =>
      !item.permission ||
      hasPermissionKey(permissions, item.permission as never)
  )
}

interface SidebarContentProps {
  onNavigate?: () => void
}

export function SidebarContent({
  onNavigate
}: SidebarContentProps) {
  const items = useNavItems()

  return (
    <nav
      aria-label="Navegação principal"
      className="min-h-0 flex-1 overflow-y-auto px-3 py-4"
    >
      <ul className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon

          return (
            <li key={item.to}>
              <Link
                to={item.to}
                activeOptions={{
                  exact: item.exact ?? false
                }}
                onClick={onNavigate}
                className={cn(
                  'group flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2',
                  'text-nav-link font-medium',
                  'transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/40',
                  'text-muted hover:bg-surface-soft hover:text-ink'
                )}
                activeProps={{
                  'aria-current': 'page',
                  className: cn(
                    'bg-surface-card text-ink',
                    'font-semibold'
                  )
                }}
              >
                <Icon
                  className="size-4 shrink-0 text-current"
                  aria-hidden="true"
                />

                <span className="min-w-0 truncate">
                  {item.label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function SidebarBrand() {
  return (
    <div className="flex h-16 shrink-0 items-center border-b border-hairline px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <CalendarClock
          className="size-5 shrink-0 text-brand-teal"
          aria-hidden="true"
        />

        <span className="truncate text-title-md font-semibold tracking-tight text-ink">
          Time<span className="text-brand-teal">Flow</span>
        </span>
      </div>
    </div>
  )
}

function SidebarFooter() {
  return (
    <div className="shrink-0 border-t border-hairline px-4 py-3">
      <p className="text-caption leading-relaxed text-muted">
        TimeFlow
      </p>

      <p className="text-[11px] leading-relaxed text-muted/70">
        Agendas e linha temporal
      </p>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="hidden h-dvh w-60 shrink-0 flex-col border-r border-hairline bg-canvas md:flex">
      <SidebarBrand />

      <SidebarContent />

      <SidebarFooter />
    </aside>
  )
}

interface MobileSidebarProps {
  open: boolean
  onClose: () => void
}

export function MobileSidebar({
  open,
  onClose
}: MobileSidebarProps) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-50 md:hidden',
        open
          ? 'pointer-events-auto'
          : 'pointer-events-none'
      )}
      aria-hidden={!open}
    >
      {/* Overlay */}
      <button
        type="button"
        aria-label="Fechar menu"
        onClick={onClose}
        className={cn(
          'absolute inset-0 w-full bg-black/40',
          'transition-opacity duration-200',
          open ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Drawer */}
      <aside
        aria-label="Navegação principal"
        className={cn(
          'absolute inset-y-0 left-0 flex w-72 flex-col',
          'border-r border-hairline bg-canvas',
          'transition-transform duration-200 ease-out',
          open
            ? 'translate-x-0'
            : '-translate-x-full'
        )}
      >
        <SidebarBrand />

        <SidebarContent onNavigate={onClose} />

        <SidebarFooter />
      </aside>
    </div>
  )
}