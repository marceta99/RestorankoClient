import { Navigate, Outlet, useLocation } from 'react-router'
import { getAuthToken } from '@/auth/token'

export function isAuthenticated() {
  return getAuthToken() !== null
}

export function ProtectedRoute() {
  const location = useLocation()

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
