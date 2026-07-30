import { Navigate, Outlet, useLocation } from 'react-router'

const AUTH_TOKEN_KEY = 'authToken'

export function isAuthenticated() {
  return localStorage.getItem(AUTH_TOKEN_KEY) !== null
}

export function ProtectedRoute() {
  const location = useLocation()

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
