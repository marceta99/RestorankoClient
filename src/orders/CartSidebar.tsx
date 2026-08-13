import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
import { ApiError } from '@/lib/api-client'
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
  })

  const placeErrorMessage =
    placeMutation.error instanceof ApiError
      ? ((placeMutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to place order.')
      : placeMutation.error
        ? 'Something went wrong. Please try again.'
        : null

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
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-medium">Your cart</h2>

      {cart.supplierGroups.length === 0 && (
        <p className="text-muted-foreground text-sm">Nothing added yet.</p>
      )}

      {cart.supplierGroups.map((group) => (
        <Card key={group.supplierId}>
          <CardHeader>
            <CardTitle className="text-sm">{group.supplierCompanyName}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {group.items.map((item) => {
              const quantity = pendingQuantities[item.id] ?? item.quantity

              return (
                <div key={item.id} className="flex items-center gap-2 text-sm">
                  <span className="flex-1">{item.productName}</span>
                  <span className="text-muted-foreground text-xs">{item.unitOfMeasure}</span>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Decrease ${item.productName}`}
                      onClick={() => changeQuantity(item.id, quantity, -1)}
                    >
                      −
                    </Button>
                    <span className="w-6 text-center">{quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Increase ${item.productName}`}
                      onClick={() => changeQuantity(item.id, quantity, 1)}
                    >
                      +
                    </Button>
                  </div>
                  <span className="w-16 text-right">{item.lineTotal}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove ${item.productName}`}
                    onClick={() => removeMutation.mutate(item.id)}
                  >
                    ×
                  </Button>
                </div>
              )
            })}

            <textarea
              rows={2}
              placeholder={`Note for ${group.supplierCompanyName}`}
              className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm focus-visible:ring-[3px] focus-visible:outline-none"
              value={pendingNotes[group.supplierId] ?? group.noteToSupplier ?? ''}
              onChange={(event) => changeNote(group.supplierId, event.target.value)}
            />

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{group.subtotal}</span>
            </div>
          </CardContent>
        </Card>
      ))}

      {cart.supplierGroups.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-border pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-muted-foreground text-sm">Total</span>
            <span className="text-lg font-medium">{cart.total}</span>
          </div>

          <Button disabled={placeMutation.isPending} onClick={() => placeMutation.mutate()}>
            {placeMutation.isPending ? 'Placing order…' : 'Place order'}
          </Button>

          {placeErrorMessage && (
            <p role="alert" className="text-destructive text-sm">
              {placeErrorMessage}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
