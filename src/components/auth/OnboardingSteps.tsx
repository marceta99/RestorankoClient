import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface OnboardingStepsProps {
  steps: string[]
  /** Index of the step currently in progress (0-based). Steps before it are done. */
  activeStep: number
}

export function OnboardingSteps({ steps, activeStep }: OnboardingStepsProps) {
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, index) => {
        const isDone = index < activeStep
        const isActive = index === activeStep

        return (
          <li key={step} className="flex items-center gap-3">
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium',
                isDone && 'bg-white text-primary',
                isActive && 'bg-white/25 text-white ring-2 ring-white/60',
                !isDone && !isActive && 'bg-white/10 text-white/60'
              )}
            >
              {isDone ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <span className={cn('text-sm', isDone || isActive ? 'text-white' : 'text-white/60')}>
              {step}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
