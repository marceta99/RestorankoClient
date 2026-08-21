import { Outlet } from 'react-router'
import { AppSidebar } from '@/layouts/AppSidebar'

export function AppLayout() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <AppSidebar />
      <main className="pt-14 md:pt-0 md:pl-16">
        <Outlet />
      </main>
    </div>
  )
}
