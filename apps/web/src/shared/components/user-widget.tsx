import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/shared/components/dropdown-menu'
import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useUserStore } from '@/core/store/user-store'
import { useState } from 'react'
import { ExitDialog } from './exit-dialog'

export function UserWidget() {
    const user = useUserStore((s) => s.user)
     const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        className="flex items-center gap-3 rounded-lg p-1.5 transition-colors hover:bg-zinc-50"
                    >
                        <span className="hidden flex-col items-end sm:flex">
                            <span className="text-sm font-medium text-zinc-900">
                                {user?.name}
                            </span>
                            <span className="text-xs text-zinc-500">
                                {user?.email}
                            </span>
                        </span>

                        <span className="flex size-9 items-center justify-center rounded-full bg-zinc-400 shadow-sm">
                            <UserRound className="size-5 text-white" aria-hidden="true" />
                        </span>

                        <ChevronDown
                            className="size-4 text-zinc-500 transition-transform duration-150 group-data-[state=open]:rotate-180"
                            aria-hidden="true"
                        />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-lg border-hairline bg-canvas">
                    <DropdownMenuLabel asChild>
                        <div className="flex flex-col">
                            <span className="text-body-sm font-semibold text-ink">{user?.name}</span>
                            <span className="text-caption text-muted">{user?.email}</span>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive onClick={() => setShowLogoutDialog(true)}>
                        <LogOut className="size-4" aria-hidden />
                        Terminar sessão
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {showLogoutDialog && (
                <ExitDialog onClose={() => setShowLogoutDialog(false)} open={showLogoutDialog} />
            )}
        </>

    )
}
