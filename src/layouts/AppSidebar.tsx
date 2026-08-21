import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Building2, Home, LogOut, Menu, Package, Settings, Truck, Users, X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { clearAuthToken } from '@/auth/token'
import { useCurrentUser } from '@/auth/useCurrentUser'
import { getCurrentChain } from '@/chains/chainsApi'
import type { Role } from '@/users/usersApi'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  roles?: Role[]
  end?: boolean
}

const navItems: NavItem[] = [
  { to: '/', label: 'Home', icon: Home, roles: ['RestaurantChainAdmin', 'RestaurantManager'], end: true },
  { to: '/chains', label: 'Chains', icon: Building2, roles: ['SuperAdmin'] },
  { to: '/managers', label: 'Managers', icon: Users, roles: ['RestaurantChainAdmin'] },
  { to: '/suppliers', label: 'Suppliers', icon: Truck, roles: ['RestaurantChainAdmin'] },
  { to: '/products', label: 'Products', icon: Package, roles: ['RestaurantChainAdmin'] },
  { to: '/chain-settings', label: 'Chain settings', icon: Settings, roles: ['RestaurantChainAdmin'] },
]

export function AppSidebar() {
  const navigate = useNavigate()
  const meQuery = useCurrentUser()
  const role = meQuery.data?.role
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const chainQuery = useQuery({
    queryKey: ['chains', 'current'],
    queryFn: getCurrentChain,
    enabled: role === 'RestaurantChainAdmin' || role === 'RestaurantManager',
  })

  const visibleItems = navItems.filter((item) => !item.roles || (role && item.roles.includes(role)))
  const initial = (meQuery.data?.fullName || meQuery.data?.email || '?').charAt(0).toUpperCase()

  function handleLogout() {
    clearAuthToken()
    navigate('/login', { replace: true })
  }

  function closeMobile() {
    setIsMobileOpen(false)
  }

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        {chainQuery.data?.logoUrl ? (
          <img src={chainQuery.data.logoUrl} alt={chainQuery.data.name} className="h-7 w-auto" />
        ) : (
          <span className="font-semibold">Restoranko</span>
        )}
      </div>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'group fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 ease-in-out',
          'md:w-16 md:translate-x-0 md:transition-[width] md:duration-200 md:hover:w-64',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center gap-3 border-b border-sidebar-border px-4 py-4">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sidebar-primary font-semibold text-sidebar-primary-foreground">
            {chainQuery.data?.logoUrl ? (
              <img src={chainQuery.data.logoUrl} alt="" className="size-full object-cover" />
            ) : (
              'R'
            )}
          </div>
          <span className="truncate font-medium">{chainQuery.data?.name ?? 'Restoranko'}</span>
          <button
            type="button"
            onClick={closeMobile}
            className="ml-auto text-muted-foreground hover:text-foreground md:hidden"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3">
          <ul className="flex flex-col gap-1 px-2">
            {visibleItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    )
                  }
                >
                  <item.icon className="size-5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-sidebar-border p-2">
          <Link
            to="/profile"
            onClick={closeMobile}
            className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm whitespace-nowrap hover:bg-sidebar-accent"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{meQuery.data?.fullName}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">{meQuery.data?.email}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-5 shrink-0" />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
