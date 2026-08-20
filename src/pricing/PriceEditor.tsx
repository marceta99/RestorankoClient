import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setPrice } from '@/pricing/pricingApi'
import { PriceHistoryChart } from '@/pricing/PriceHistoryChart'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function PriceEditor({
  supplierId,
  productId,
  currentPrice,
  queryKey,
}: {
  supplierId: string
  productId: string
  currentPrice: number | null
  queryKey: unknown[]
}) {
  const queryClient = useQueryClient()
  const { showErrorToast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [price, setPriceValue] = useState(currentPrice?.toString() ?? '')

  const mutation = useMutation({
    mutationFn: () => setPrice(supplierId, productId, Number(price)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
      setIsEditing(false)
    },
    onError: (error) => showErrorToast(error, 'Failed to update price.'),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  function startEditing() {
    setPriceValue(currentPrice?.toString() ?? '')
    setIsEditing(true)
  }

  return (
    <div className="min-w-48">
      {isEditing ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              step="0.01"
              min="0"
              required
              autoFocus
              value={price}
              onChange={(event) => setPriceValue(event.target.value)}
              className="h-8 w-24"
            />
            <Button type="submit" size="sm" disabled={mutation.isPending}>
              Save
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startEditing}
            className="hover:underline decoration-dotted underline-offset-4 text-left"
          >
            {currentPrice ?? '—'}
          </button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-xs text-muted-foreground h-auto py-0"
            onClick={() => setShowHistory((value) => !value)}
          >
            {showHistory ? 'Hide history' : 'History'}
          </Button>
        </div>
      )}

      {showHistory && <PriceHistoryChart supplierId={supplierId} productId={productId} />}
    </div>
  )
}
