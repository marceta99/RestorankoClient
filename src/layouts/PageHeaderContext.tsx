import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

interface PageHeader {
  title: string
  actions?: ReactNode
}

interface PageHeaderContextValue {
  pageHeader: PageHeader | null
  setPageHeader: (header: PageHeader | null) => void
}

const PageHeaderContext = createContext<PageHeaderContextValue | null>(null)

export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [pageHeader, setPageHeader] = useState<PageHeader | null>(null)

  return (
    <PageHeaderContext.Provider value={{ pageHeader, setPageHeader }}>
      {children}
    </PageHeaderContext.Provider>
  )
}

function usePageHeaderContext() {
  const context = useContext(PageHeaderContext)
  if (!context) {
    throw new Error('usePageHeaderContext must be used within a PageHeaderProvider')
  }
  return context
}

/**
 * Lets a page replace the mobile top bar's logo with its own title (and optional actions, e.g.
 * a compact Save button) for as long as it's mounted. `actions` should be a stable/memoized node
 * so this doesn't re-set the header - and re-render the bar - on every keystroke.
 */
export function usePageHeader(title: string, actions?: ReactNode) {
  const { setPageHeader } = usePageHeaderContext()

  useEffect(() => {
    setPageHeader({ title, actions })
    return () => setPageHeader(null)
  }, [title, actions, setPageHeader])
}

/** Read-only access for the component that renders the mobile top bar (AppSidebar). */
export function usePageHeaderValue() {
  return usePageHeaderContext().pageHeader
}
