import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { LogOut, Menu, Moon, Sun } from 'lucide-react'
import { useUserStore } from '@/core/store/user-store'
import { toggleTheme, useUi } from './theme'
import { Avatar } from '@/shared/components/avatar'
import { Button } from '@/shared/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/shared/components/dropdown-menu'
import { MobileSidebar, Sidebar } from './sidebar'
import { useLogout } from '@/routes/_auth/login/-queries/mutations'
import { toast } from 'sonner'

export interface ShellProps {
  title: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function Shell({ title, actions, children }: ShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const user = useUserStore((s) => s.user)
  const theme = useUi((s) => s.theme)
  const navigate = useNavigate()
  const logoutMutation = useLogout()

  const handleLogout = async (allDevices: boolean) => {
    await logoutMutation.mutateAsync({ allDevices })
    toast.success('Sessão terminada.')
    navigate({ to: '/login', search: {} })
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas">
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
        <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="top-banner">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Abrir menu de navegação"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" aria-hidden />
            </Button>
            <h1 className="truncate text-title-md font-semibold text-ink">{title}</h1>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {actions}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Menu do utilizador">
                  <Avatar name={user?.name ?? '?'} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-lg border-hairline bg-canvas">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="text-body-sm font-semibold text-ink">{user?.name}</span>
                    <span className="text-caption text-muted">{user?.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={toggleTheme}>
                  {theme === 'dark' ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
                  {theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
                </DropdownMenuItem>
                <DropdownMenuItem destructive onClick={() => handleLogout(false)}>
                  <LogOut className="size-4" aria-hidden />
                  Terminar sessão
                </DropdownMenuItem>
                <DropdownMenuItem destructive onClick={() => handleLogout(true)}>
                  <LogOut className="size-4" aria-hidden />
                  Terminar em todos os dispositivos
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto bg-canvas mb-16">{children}</main>
      </div>
    </div>
  )
}
