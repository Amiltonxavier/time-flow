import { Toaster as SonnerToaster } from 'sonner'

export function Toaster() {
  return (
    <SonnerToaster
      position="top-left"
      closeButton
      richColors
      toastOptions={{
        classNames: {
          toast: '!rounded-lg !border !border-hairline !bg-canvas !text-ink !font-sans',
          title: '!text-body-sm !font-semibold',
          description: '!text-body-sm !text-muted'
        }
      }}
    />
  )
}
