import { matchPath } from 'react-router'
import type { Role } from '@/users/usersApi'

interface RoutePermission {
  pattern: string
  roles: Role[]
}

// Mirrors the [Authorize(Policy = ...)] on the backend endpoint(s) each page depends on.
// Order matters: more specific patterns must come before params that would also match them
// (e.g. '/suppliers/new' before '/suppliers/:id').
const routePermissions: RoutePermission[] = [
  { pattern: '/chains', roles: ['SuperAdmin'] },
  { pattern: '/chains/new', roles: ['SuperAdmin'] },
  { pattern: '/chain-settings', roles: ['RestaurantChainAdmin'] },
  { pattern: '/managers', roles: ['RestaurantChainAdmin'] },
  { pattern: '/managers/new', roles: ['RestaurantChainAdmin'] },
  { pattern: '/suppliers', roles: ['RestaurantChainAdmin'] },
  { pattern: '/suppliers/new', roles: ['RestaurantChainAdmin'] },
  { pattern: '/suppliers/:id', roles: ['RestaurantChainAdmin'] },
  { pattern: '/products', roles: ['RestaurantChainAdmin'] },
  { pattern: '/products/new', roles: ['RestaurantChainAdmin'] },
  { pattern: '/products/:id', roles: ['RestaurantChainAdmin'] },
  { pattern: '/restaurants/new', roles: ['RestaurantChainAdmin'] },
  { pattern: '/restaurants/:id', roles: ['RestaurantChainAdmin'] },
  { pattern: '/restaurants/:restaurantId/orders/new', roles: ['RestaurantChainAdmin', 'RestaurantManager'] },
  { pattern: '/restaurants/:restaurantId/orders/history', roles: ['RestaurantChainAdmin', 'RestaurantManager'] },
  { pattern: '/order-history', roles: ['RestaurantChainAdmin', 'RestaurantManager'] },
]

/** Returns the roles allowed on this path, or null when any authenticated role may access it. */
export function getAllowedRoles(pathname: string): Role[] | null {
  const permission = routePermissions.find((routePermission) => matchPath(routePermission.pattern, pathname))
  return permission?.roles ?? null
}

export function defaultRouteForRole(role: Role): string {
  return role === 'SuperAdmin' ? '/chains' : '/'
}
