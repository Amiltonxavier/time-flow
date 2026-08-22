import { Children, cloneElement, forwardRef, isValidElement, type ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

/**
 * Dialog base com layout fixo: header e footer nunca fazem scroll,
 * apenas o conteúdo central rola.
 */
export const DialogContent = forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => {
  const items = Children.toArray(children)
  const header = items.find((child) => isValidElement(child) && child.type === DialogHeader)
  const footer = items.find((child) => isValidElement(child) && child.type === DialogFooter)
  const rest = items.filter((child) => child !== header && child !== footer)

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          'fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col',
          'rounded-xl border border-hairline bg-canvas',
          'max-h-[calc(100dvh-2rem)]',
          className
        )}
        {...props}
      >
        {header && (
          <div className="relative shrink-0 border-b border-hairline px-6 py-4">
            {header}
            <DialogPrimitive.Close className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-soft hover:text-ink transition-colors">
              <X className="size-4" aria-hidden />
              <span className="sr-only">Fechar</span>
            </DialogPrimitive.Close>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto p-6">{rest}</div>
        {footer && (
          <div className="shrink-0 border-t border-hairline bg-surface-soft px-6 py-4">{footer}</div>
        )}
        {!header && (
          <DialogPrimitive.Close className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-soft hover:text-ink transition-colors">
            <X className="size-4" aria-hidden />
            <span className="sr-only">Fechar</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
})
DialogContent.displayName = 'DialogContent'

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col gap-1 pr-8', className)}
      {...props}
    />
  )
}

export function DialogTitle({ className, ...props }: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn('text-title-md font-semibold text-ink', className)}
      {...props}
    />
  )
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn('text-body-sm text-muted', className)}
      {...props}
    />
  )
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  )
}

export interface BaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  className?: string
  children: ReactNode
}

const sizeClasses: Record<NonNullable<BaseDialogProps['size']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl'
}

/**
 * Dialog base reutilizável: título em faixa cream, conteúdo com scroll
 * próprio e rodapé fixo com ações.
 */
export function BaseDialog({ open, onOpenChange, title, description, footer, size = 'md', className, children }: BaseDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(sizeClasses[size], className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

/** Clone simples para manter compatibilidade com call sites que passam props ao content. */
export function withDialogChildren(child: ReactNode, props: Record<string, unknown>): ReactNode {
  return isValidElement(child) ? cloneElement(child as React.ReactElement, props) : child
}
