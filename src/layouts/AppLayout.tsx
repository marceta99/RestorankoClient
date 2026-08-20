import { Link, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { clearAuthToken } from '@/auth/token'

export function AppLayout() {
  const navigate = useNavigate()

  function handleLogout() {
    clearAuthToken()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-svh bg-background text-foreground flex flex-col">
      <header className="border-b border-border px-4 py-3 flex items-center gap-4">
        <span className="font-semibold">Restoranko</span>
        <nav className="flex gap-3 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            Home
          </Link>
          <Link to="/chains" className="text-muted-foreground hover:text-foreground">
            Chains
          </Link>
          <Link to="/managers" className="text-muted-foreground hover:text-foreground">
            Managers
          </Link>
          <Link to="/suppliers" className="text-muted-foreground hover:text-foreground">
            Suppliers
          </Link>
          <Link to="/products" className="text-muted-foreground hover:text-foreground">
            Products
          </Link>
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
