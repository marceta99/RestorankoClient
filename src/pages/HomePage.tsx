import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function HomePage() {
  const [dark, setDark] = useState(false)

  return (
    <div
      className={dark ? 'dark' : ''}
      style={{ colorScheme: dark ? 'dark' : 'light' }}
    >
      <div className="min-h-[calc(100svh-49px)] bg-background text-foreground flex flex-col items-center justify-center gap-4 p-4">
        <h1 className="text-2xl font-semibold">Restoranko</h1>
        <p className="text-muted-foreground text-sm">
          Tailwind + shadcn/ui base theme
        </p>
        <Button onClick={() => setDark((d) => !d)}>
          Toggle {dark ? 'light' : 'dark'} mode
        </Button>
      </div>
    </div>
  )
}
