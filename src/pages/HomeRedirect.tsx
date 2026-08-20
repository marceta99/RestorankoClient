import { Navigate } from 'react-router'
import { useCurrentUser } from '@/auth/useCurrentUser'
import { HomePage } from '@/pages/HomePage'

// SuperAdmin has no restaurants/chain of their own, so '/' isn't a meaningful home for them —
// send them straight to the page they actually have access to.
export function HomeRedirect() {
  const meQuery = useCurrentUser()

  if (meQuery.isPending) {
    return <p className="text-muted-foreground text-sm p-4">Loading…</p>
  }

  if (meQuery.data?.role === 'SuperAdmin') {
    return <Navigate to="/chains" replace />
  }

  return <HomePage />
}
