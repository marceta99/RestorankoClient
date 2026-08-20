import { Navigate, Outlet, useLocation } from 'react-router'
import { getAuthToken } from '@/auth/token'
import { useCurrentUser } from '@/auth/useCurrentUser'
import { defaultRouteForRole, getAllowedRoles } from '@/auth/permissions'

export function isAuthenticated() {
  return getAuthToken() !== null
}

export function ProtectedRoute() {
  const location = useLocation()
  const authenticated = isAuthenticated()
  const meQuery = useCurrentUser({ enabled: authenticated })

  if (!authenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (meQuery.isPending) {
    return <p className="text-muted-foreground text-sm p-4">Loading…</p>
  }

  if (meQuery.isError) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  const allowedRoles = getAllowedRoles(location.pathname)
  if (allowedRoles && !allowedRoles.includes(meQuery.data.role)) {
    return <Navigate to={defaultRouteForRole(meQuery.data.role)} replace />
  }

  return <Outlet />
}
