import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Building2, Home, LogOut, Menu, Package, Settings, Truck, Users, Warehouse, X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { clearAuthToken } from '@/auth/token'
import { useCurrentUser } from '@/auth/useCurrentUser'
import { getCurrentChain } from '@/chains/chainsApi'
import { usePageHeaderValue } from '@/layouts/PageHeaderContext'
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
  { to: '/order-history', label: 'Order history', icon: Truck, roles: ['RestaurantChainAdmin', 'RestaurantManager'] },
  { to: '/chains', label: 'Chains', icon: Building2, roles: ['SuperAdmin'] },
  { to: '/managers', label: 'Managers', icon: Users, roles: ['RestaurantChainAdmin'] },
  { to: '/suppliers', label: 'Suppliers', icon: Warehouse, roles: ['RestaurantChainAdmin'] },
  { to: '/products', label: 'Products', icon: Package, roles: ['RestaurantChainAdmin'] },
  { to: '/chain-settings', label: 'Chain settings', icon: Settings, roles: ['RestaurantChainAdmin'] },
]

interface AppSidebarProps {
  isExpanded: boolean
  onExpandedChange: (isExpanded: boolean) => void
}

export function AppSidebar({ isExpanded, onExpandedChange }: AppSidebarProps) {
  const navigate = useNavigate()
  const meQuery = useCurrentUser()
  const role = meQuery.data?.role
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pageHeader = usePageHeaderValue()

  const chainQuery = useQuery({
    queryKey: ['chains', 'current'],
    queryFn: getCurrentChain,
    enabled: role === 'RestaurantChainAdmin' || role === 'RestaurantManager',
  })

  const visibleItems = navItems.filter((item) => !item.roles || (role && item.roles.includes(role)))
  const initial = (meQuery.data?.fullName || meQuery.data?.email || '?').charAt(0).toUpperCase()

  // Labels only collapse away on desktop (md+); the mobile drawer is always shown at full width,
  // so it must ignore isExpanded entirely - hence every collapsing class here is md:-prefixed.
  const labelClassName = cn(
    'overflow-hidden whitespace-nowrap transition-all duration-200',
    !isExpanded && 'md:max-w-0 md:opacity-0',
  )
  const rowClassName = (extra?: string) =>
    cn('flex items-center gap-3 px-3', !isExpanded && 'md:justify-center md:px-0', extra)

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
        {pageHeader ? (
          <span className="flex-1 truncate font-semibold">{pageHeader.title}</span>
        ) : chainQuery.data?.logoUrl ? (
          <img src={chainQuery.data.logoUrl} alt={chainQuery.data.name} className="h-7 w-auto" />
        ) : (
          <span className="font-semibold">Restoranko</span>
        )}
        {pageHeader?.actions}
      </div>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <aside
        onMouseEnter={() => onExpandedChange(true)}
        onMouseLeave={() => onExpandedChange(false)}
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 ease-in-out',
          'md:translate-x-0 md:transition-[width] md:duration-200',
          isExpanded ? 'md:w-64' : 'md:w-20',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={rowClassName('border-b border-sidebar-border py-4')}>
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sidebar-primary font-semibold text-sidebar-primary-foreground">
            {chainQuery.data?.logoUrl ? (
              <img src={chainQuery.data.logoUrl} alt="" className="size-full object-cover" />
            ) : (
              'R'
            )}
          </div>
          <span className={cn(labelClassName, 'flex-1 font-medium')}>{chainQuery.data?.name ?? 'Restoranko'}</span>
          <button
            type="button"
            onClick={closeMobile}
            className="text-muted-foreground hover:text-foreground md:hidden"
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
                    rowClassName(
                      cn(
                        'rounded-lg py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'text-primary'
                          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      ),
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'flex size-8 shrink-0 items-center justify-center rounded-lg',
                          isActive && 'bg-primary/10',
                        )}
                      >
                        <item.icon className="size-5 shrink-0" />
                      </span>
                      <span className={labelClassName}>{item.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-sidebar-border p-2">
          <Link to="/profile" onClick={closeMobile} className={rowClassName('rounded-lg py-2 text-sm hover:bg-sidebar-accent')}>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
              {initial}
            </div>
            <div className={cn(labelClassName, 'min-w-0 flex-1')}>
              <p className="truncate font-medium">{meQuery.data?.fullName}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">{meQuery.data?.email}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className={rowClassName(
              'mt-1 w-full rounded-lg py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            )}
          >
            <LogOut className="size-5 shrink-0" />
            <span className={labelClassName}>Log out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
