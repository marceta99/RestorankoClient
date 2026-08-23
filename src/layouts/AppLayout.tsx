import { useState } from 'react'
import { Outlet } from 'react-router'
import { AppSidebar } from '@/layouts/AppSidebar'
import { PageHeaderProvider } from '@/layouts/PageHeaderContext'
import { cn } from '@/lib/utils'

export function AppLayout() {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false)

  return (
    <PageHeaderProvider>
      <div className="min-h-svh bg-background text-foreground">
        <AppSidebar isExpanded={isSidebarExpanded} onExpandedChange={setIsSidebarExpanded} />
        <main
          className={cn(
            'pt-14 transition-[padding-left] duration-200 ease-in-out md:pt-0',
            isSidebarExpanded ? 'md:pl-64' : 'md:pl-20',
          )}
        >
          <Outlet />
        </main>
      </div>
    </PageHeaderProvider>
  )
}
