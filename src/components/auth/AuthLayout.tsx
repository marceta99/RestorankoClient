import type { ReactNode } from 'react'
import { UtensilsCrossed } from 'lucide-react'

function BrandMark() {
  return (
    <div className="flex size-9 items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/25">
      <UtensilsCrossed className="size-5" strokeWidth={2.25} />
    </div>
  )
}

interface AuthLayoutProps {
  /** Large headline shown on the brand panel. */
  headline: ReactNode
  /** Supporting copy under the headline. */
  subtitle?: ReactNode
  /** Extra content rendered under the subtitle on the brand panel (testimonial, stepper, ...). */
  brandExtra?: ReactNode
  /** The form / content shown on the right (desktop) or below the hero (mobile). */
  children: ReactNode
}

export function AuthLayout({ headline, subtitle, brandExtra, children }: AuthLayoutProps) {
  return (
    <div className="min-h-svh bg-background text-foreground lg:grid lg:grid-cols-2">
      <div className="relative flex flex-col justify-between gap-10 overflow-hidden bg-gradient-to-br from-primary to-[oklch(0.62_0.2_35)] px-6 py-8 text-white sm:px-10 sm:py-10 lg:min-h-svh lg:gap-16 lg:px-14 lg:py-12">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="font-heading text-lg font-semibold">Restoranko</span>
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem]">
            {headline}
          </h1>
          {subtitle && <p className="max-w-sm text-sm text-white/80 sm:text-base">{subtitle}</p>}
        </div>

        <div className="mt-auto">{brandExtra}</div>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  )
}
