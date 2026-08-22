import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ImageIcon, Minus, Plus, X } from 'lucide-react'
import {
  getCart,
  placeOrder,
  removeCartItem,
  setSupplierNote,
  updateCartItemQuantity,
  type Cart,
  type PlacedOrder,
} from '@/orders/ordersApi'
import { useDebouncedAction } from '@/lib/use-debounced-action'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function cartQueryKey(restaurantId: string) {
  return ['restaurants', restaurantId, 'cart']
}

export function CartSidebar({
  restaurantId,
  onOrderPlaced,
}: {
  restaurantId: string
  onOrderPlaced: (placedOrder: PlacedOrder) => void
}) {
  const queryClient = useQueryClient()
  const debounce = useDebouncedAction()
  const { showErrorToast } = useToast()

  // Local overrides so the stepper and the note field respond instantly while the debounced
  // request is still pending; cleared once the server's cart comes back.
  const [pendingQuantities, setPendingQuantities] = useState<Record<string, number>>({})
  const [pendingNotes, setPendingNotes] = useState<Record<string, string>>({})

  const cartQuery = useQuery({
    queryKey: cartQueryKey(restaurantId),
    queryFn: () => getCart(restaurantId),
  })

  function applyCart(cart: Cart) {
    queryClient.setQueryData(cartQueryKey(restaurantId), cart)
  }

  const quantityMutation = useMutation({
    mutationFn: ({ cartItemId, quantity }: { cartItemId: string; quantity: number }) =>
      updateCartItemQuantity(restaurantId, cartItemId, quantity),
    onSuccess: (cart, { cartItemId }) => {
      applyCart(cart)
      setPendingQuantities((pending) => {
        const { [cartItemId]: _removed, ...rest } = pending
        return rest
      })
    },
  })

  const removeMutation = useMutation({
    mutationFn: (cartItemId: string) => removeCartItem(restaurantId, cartItemId),
    onSuccess: applyCart,
  })

  const noteMutation = useMutation({
    mutationFn: ({ supplierId, note }: { supplierId: string; note: string }) =>
      setSupplierNote(restaurantId, supplierId, note.trim() === '' ? null : note),
    onSuccess: (cart, { supplierId }) => {
      applyCart(cart)
      setPendingNotes((pending) => {
        const { [supplierId]: _removed, ...rest } = pending
        return rest
      })
    },
  })

  function changeQuantity(cartItemId: string, currentQuantity: number, delta: number) {
    const nextQuantity = currentQuantity + delta
    if (nextQuantity < 1) {
      return
    }

    setPendingQuantities((pending) => ({ ...pending, [cartItemId]: nextQuantity }))
    debounce(cartItemId, () => quantityMutation.mutate({ cartItemId, quantity: nextQuantity }))
  }

  function changeNote(supplierId: string, note: string) {
    setPendingNotes((pending) => ({ ...pending, [supplierId]: note }))
    debounce(`note-${supplierId}`, () => noteMutation.mutate({ supplierId, note }))
  }

  const placeMutation = useMutation({
    mutationFn: () => placeOrder(restaurantId),
    onSuccess: (placedOrder) => {
      queryClient.invalidateQueries({ queryKey: cartQueryKey(restaurantId) })
      onOrderPlaced(placedOrder)
    },
    onError: (error) => showErrorToast(error, 'Failed to place order.'),
  })

  if (cartQuery.isPending) {
    return <p className="text-muted-foreground text-sm">Loading cart…</p>
  }

  if (cartQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-sm">
        Failed to load cart.
      </p>
    )
  }

  const cart = cartQuery.data

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Your cart</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {cart.supplierGroups.length === 0 && (
          <p className="text-muted-foreground text-sm">Nothing added yet.</p>
        )}

        {cart.supplierGroups.map((group) => (
          <div key={group.supplierId} className="flex flex-col gap-3 rounded-lg border border-border p-3">
            <p className="text-sm font-medium">{group.supplierCompanyName}</p>

            <div className="flex flex-col gap-3">
              {group.items.map((item) => {
                const quantity = pendingQuantities[item.id] ?? item.quantity

                return (
                  <div key={item.id} className="flex items-center gap-3">
                    {item.productPictureUrl ? (
                      <img
                        src={item.productPictureUrl}
                        alt={item.productName}
                        className="size-11 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <ImageIcon className="size-4 text-muted-foreground/40" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">{item.unitOfMeasure}</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-full border border-border px-1">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.productName}`}
                        onClick={() => changeQuantity(item.id, quantity, -1)}
                        className="flex size-6 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-4 text-center text-sm">{quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.productName}`}
                        onClick={() => changeQuantity(item.id, quantity, 1)}
                        className="flex size-6 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                    <span className="w-14 shrink-0 text-right text-sm font-medium">{item.lineTotal}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.productName}`}
                      onClick={() => removeMutation.mutate(item.id)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                )
              })}
            </div>

            <textarea
              rows={2}
              placeholder={`Note for ${group.supplierCompanyName}`}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              value={pendingNotes[group.supplierId] ?? group.noteToSupplier ?? ''}
              onChange={(event) => changeNote(group.supplierId, event.target.value)}
            />

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{group.subtotal}</span>
            </div>
          </div>
        ))}

        {cart.supplierGroups.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-border pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-lg font-semibold">{cart.total}</span>
            </div>

            <Button
              size="lg"
              className="rounded-full"
              disabled={placeMutation.isPending}
              onClick={() => placeMutation.mutate()}
            >
              {placeMutation.isPending ? 'Placing order…' : 'Place order'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
