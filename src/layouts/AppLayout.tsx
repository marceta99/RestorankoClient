import { Link, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { clearAuthToken } from '@/auth/token'
import { useCurrentUser } from '@/auth/useCurrentUser'

export function AppLayout() {
  const navigate = useNavigate()
  const meQuery = useCurrentUser()
  const role = meQuery.data?.role

  function handleLogout() {
    clearAuthToken()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-svh bg-background text-foreground flex flex-col">
      <header className="border-b border-border px-4 py-3 flex items-center gap-4">
        <span className="font-semibold">Restoranko</span>
        <nav className="flex gap-3 text-sm">
          {role !== 'SuperAdmin' && (
            <Link to="/" className="text-muted-foreground hover:text-foreground">
              Home
            </Link>
          )}
          {role === 'SuperAdmin' && (
            <Link to="/chains" className="text-muted-foreground hover:text-foreground">
              Chains
            </Link>
          )}
          {role === 'RestaurantChainAdmin' && (
            <>
              <Link to="/managers" className="text-muted-foreground hover:text-foreground">
                Managers
              </Link>
              <Link to="/suppliers" className="text-muted-foreground hover:text-foreground">
                Suppliers
              </Link>
              <Link to="/products" className="text-muted-foreground hover:text-foreground">
                Products
              </Link>
            </>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Link to="/profile" className="text-muted-foreground hover:text-foreground text-sm">
            Profile
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
