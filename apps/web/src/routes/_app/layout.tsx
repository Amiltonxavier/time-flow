import { Outlet, createFileRoute } from '@tanstack/react-router'
import { Shell } from '@/app/shell'
import { useCurrentPageTitle } from '@/app/page-title'
import { authGuard } from '@/core/guards/auth.guard'

export const Route = createFileRoute('/_app')({
 beforeLoad: ({ location }) => {
    authGuard({
        href: location.href,
    });
},
  component: AppLayout
})

function AppLayout() {
  const title = useCurrentPageTitle()
  return (
    <Shell title={title}>
      <Outlet />
    </Shell>
  )
}