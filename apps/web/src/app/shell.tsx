import { useState } from 'react'
import { MobileSidebar, Sidebar } from './sidebar'
import { Navbar } from '@/shared/components/navbar'


export interface ShellProps {
  title: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function Shell({  children }: ShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const openMobile = () => setMobileOpen(true)

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas">
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
        <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
       <Navbar openMobile={openMobile} />
        <main className="min-h-0 flex-1 overflow-y-auto bg-canvas pb-16">{children}</main>
      </div>
    </div>
  )
}
