import { useState } from 'react'
import { useParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addItemToCart, searchOffers, type OrderableOffer } from '@/orders/ordersApi'
import { CartSidebar, cartQueryKey } from '@/orders/CartSidebar'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

function toDisplayTime(value: string) {
  return value.slice(0, 5)
}

function availabilityLabel(offer: OrderableOffer) {
  if (offer.status === 'NotAcceptingOrdersAtThisTime') {
    return 'Closed for today'
  }
  return offer.isAllDay ? 'All day' : `Until ${toDisplayTime(offer.orderCutoffTime!)}`
}

export function CreateOrderPage() {
  const queryClient = useQueryClient()
  const { restaurantId } = useParams<{ restaurantId: string }>()
  const [search, setSearch] = useState('')

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })
  const restaurant = restaurantsQuery.data?.find((restaurant) => restaurant.id === restaurantId)

  const offersQuery = useQuery({
    queryKey: ['orders', 'offers', search],
    queryFn: () => searchOffers(search || undefined),
  })

  const addMutation = useMutation({
    mutationFn: (offer: OrderableOffer) => addItemToCart(restaurantId!, offer.supplierId, offer.productId, 1),
    onSuccess: (cart) => {
      queryClient.setQueryData(cartQueryKey(restaurantId!), cart)
    },
  })

  return (
    <div className="p-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex flex-col gap-4 lg:flex-1">
        <div>
          <h1 className="text-xl font-semibold">New order</h1>
          {restaurant && <p className="text-muted-foreground text-sm">{restaurant.name}</p>}
        </div>

        <Input
          placeholder="Search products…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="max-w-sm"
        />

        {offersQuery.isPending && <p className="text-muted-foreground text-sm">Loading offers…</p>}
        {offersQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            Failed to load offers.
          </p>
        )}

        {offersQuery.data && offersQuery.data.length === 0 && (
          <p className="text-muted-foreground text-sm">No offers match your search.</p>
        )}

        {offersQuery.data && offersQuery.data.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Ordering window</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {offersQuery.data.map((offer) => {
                const isClosed = offer.status === 'NotAcceptingOrdersAtThisTime'

                return (
                  <TableRow
                    key={`${offer.supplierId}-${offer.productId}`}
                    className={isClosed ? 'opacity-50' : undefined}
                  >
                    <TableCell className="font-medium">{offer.productName}</TableCell>
                    <TableCell>{offer.unitOfMeasure}</TableCell>
                    <TableCell>{offer.supplierCompanyName}</TableCell>
                    <TableCell>
                      <Badge variant={isClosed ? 'outline' : 'secondary'}>{availabilityLabel(offer)}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{offer.price}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isClosed || addMutation.isPending}
                        onClick={() => addMutation.mutate(offer)}
                      >
                        Add
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <aside className="lg:w-80 lg:shrink-0">
        <CartSidebar restaurantId={restaurantId!} />
      </aside>
    </div>
  )
}
