import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, CircleX, RotateCw, type LucideIcon } from 'lucide-react'
import { updateSupplierOrderDeliveryStatus, type DeliveryOutcome } from '@/orders/ordersApi'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Dialog as DialogPrimitive } from 'radix-ui'

interface OutcomeOption {
  value: DeliveryOutcome
  label: string
  icon: LucideIcon
  border: string
  bg: string
  text: string
  iconChip: string
  radioBorder: string
  radioDot: string
  noteLabel?: string
  notePlaceholder?: string
  hint?: string
}

const outcomeOptions: OutcomeOption[] = [
  {
    value: 'Received',
    label: 'Received',
    icon: CheckCircle2,
    border: 'border-emerald-500',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    iconChip: 'bg-emerald-100 text-emerald-600',
    radioBorder: 'border-emerald-500',
    radioDot: 'bg-emerald-500',
  },
  {
    value: 'PartiallyReceived',
    label: 'Partially received',
    icon: AlertTriangle,
    border: 'border-amber-500',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    iconChip: 'bg-amber-100 text-amber-600',
    radioBorder: 'border-amber-500',
    radioDot: 'bg-amber-500',
    noteLabel: 'What was partially received?',
    notePlaceholder: 'e.g. 2 cases of tomatoes were missing from the delivery',
    hint: 'Let the supplier know what was missing or damaged.',
  },
  {
    value: 'NotDelivered',
    label: 'Not delivered',
    icon: CircleX,
    border: 'border-red-500',
    bg: 'bg-red-50',
    text: 'text-red-700',
    iconChip: 'bg-red-100 text-red-600',
    radioBorder: 'border-red-500',
    radioDot: 'bg-red-500',
    noteLabel: "Why wasn't it delivered?",
    notePlaceholder: 'e.g. Supplier truck broke down, rescheduled for tomorrow',
    hint: 'Let your team know this order never arrived.',
  },
]

export function DeliveryStatusDialog({
  restaurantId,
  orderId,
  supplierId,
  subtitle,
  onUpdated,
  triggerClassName,
}: {
  restaurantId: string
  orderId: string
  supplierId: string
  subtitle: string
  onUpdated: () => void
  triggerClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const [outcome, setOutcome] = useState<DeliveryOutcome>('Received')
  const [note, setNote] = useState('')

  const selected = outcomeOptions.find((option) => option.value === outcome)!
  const requiresNote = outcome !== 'Received'

  const updateStatusMutation = useMutation({
    mutationFn: () =>
      updateSupplierOrderDeliveryStatus(restaurantId, orderId, supplierId, outcome, note.trim() === '' ? null : note),
    onSuccess: () => {
      setOpen(false)
      setOutcome('Received')
      setNote('')
      onUpdated()
    },
  })

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setOutcome('Received')
      setNote('')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className={cn('gap-2 rounded-xl', triggerClassName)}>
          <RotateCw className="size-3.5" />
          Update status
        </Button>
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 grid max-h-[85vh] gap-4 overflow-y-auto rounded-t-2xl border-t border-border bg-background p-6 shadow-lg duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            'sm:inset-x-auto sm:top-1/2 sm:left-1/2 sm:bottom-auto sm:max-h-none sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl sm:border data-[state=closed]:sm:zoom-out-95 data-[state=open]:sm:zoom-in-95 data-[state=closed]:sm:slide-out-to-bottom-0 data-[state=open]:sm:slide-in-from-bottom-0',
          )}
        >
          <div className="mx-auto -mt-2 mb-1 h-1.5 w-10 shrink-0 rounded-full bg-muted sm:hidden" />

          <div>
            <DialogTitle>Update delivery status</DialogTitle>
            <DialogDescription>{subtitle}</DialogDescription>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Delivery status</p>
            {outcomeOptions.map((option) => {
              const isSelected = option.value === outcome
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setOutcome(option.value)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors',
                    isSelected ? `${option.border} ${option.bg}` : 'border-border hover:bg-muted/50',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-4.5 shrink-0 items-center justify-center rounded-full border-2',
                      isSelected ? option.radioBorder : 'border-muted-foreground/40',
                    )}
                  >
                    {isSelected && <span className={cn('size-2 rounded-full', option.radioDot)} />}
                  </span>
                  <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-lg', option.iconChip)}>
                    <option.icon className="size-4" />
                  </span>
                  <span className={cn('text-sm font-medium', isSelected && option.text)}>{option.label}</span>
                </button>
              )
            })}
          </div>

          {requiresNote && (
            <div className="flex flex-col gap-2">
              {selected.hint && (
                <div className={cn('rounded-lg px-3 py-2 text-xs font-medium', selected.bg, selected.text)}>
                  {selected.hint}
                </div>
              )}
              <label className="text-sm font-medium" htmlFor="delivery-status-note">
                {selected.noteLabel}
              </label>
              <textarea
                id="delivery-status-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={selected.notePlaceholder}
                rows={3}
                className="w-full resize-none rounded-lg border border-input bg-transparent p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <p className="text-xs text-muted-foreground">This note is saved with the order record.</p>
            </div>
          )}

          {updateStatusMutation.isError && (
            <p role="alert" className="text-sm text-destructive">
              Failed to update delivery status.
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              disabled={updateStatusMutation.isPending || (requiresNote && note.trim() === '')}
              onClick={() => updateStatusMutation.mutate()}
              className="gap-2"
            >
              <CheckCircle2 className="size-4" />
              Save status
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  )
}
