import { type ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

export const Root = DialogPrimitive.Root
export const Trigger = DialogPrimitive.Trigger
export const Close = DialogPrimitive.Close

export function Popup({
  children,
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
      <DialogPrimitive.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col',
          'rounded-xl border border-hairline bg-canvas',
          'max-h-[calc(100dvh-2rem)]',
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-soft hover:text-ink transition-colors">
          <X className="size-4" aria-hidden />
          <span className="sr-only">Fechar</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col', className)}>
      {children}
    </div>
  )
}

export function Header({
  title,
  subtitle,
  onClose
}: {
  title: string
  subtitle?: string
  onClose?: () => void
}) {
  return (
    <div className="relative shrink-0 border-b border-hairline px-6 py-4">
      <DialogPrimitive.Title className="text-title-md font-semibold text-ink">
        {title}
      </DialogPrimitive.Title>
      {subtitle && (
        <DialogPrimitive.Description className="mt-1 text-body-sm text-muted">
          {subtitle}
        </DialogPrimitive.Description>
      )}
      {onClose && (
        <DialogPrimitive.Close
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-soft hover:text-ink transition-colors"
          aria-label="Fechar"
        >
          <X className="size-4" aria-hidden />
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

export function Body({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('min-h-0 flex-1 overflow-y-auto p-6', className)}>
      {children}
    </div>
  )
}

export function Footer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('shrink-0 border-t border-hairline bg-surface-soft px-6 py-4', className)}>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {children}
      </div>
    </div>
  )
}
