import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CupSoda, ImageIcon, LayoutGrid, Search, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { addItemToCart, searchOffers, type OrderableOffer, type PlacedOrder } from '@/orders/ordersApi'
import { deliveryStatusLabel, deliveryStatusVariant } from '@/orders/deliveryStatus'
import { CartSidebar, cartQueryKey } from '@/orders/CartSidebar'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import type { ProductCategory } from '@/products/productsApi'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

function toDisplayTime(value: string) {
  return value.slice(0, 5)
}

function availabilityLabel(offer: OrderableOffer) {
  if (offer.status === 'NotAcceptingOrdersAtThisTime') {
    return 'Closed for today'
  }
  return offer.isAllDay ? 'All day' : `Until ${toDisplayTime(offer.orderCutoffTime!)}`
}

type CategoryFilter = 'All' | ProductCategory

const categoryTabs: { value: CategoryFilter; label: string; icon: LucideIcon }[] = [
  { value: 'All', label: 'All', icon: LayoutGrid },
  { value: 'Food', label: 'Food', icon: UtensilsCrossed },
  { value: 'Drink', label: 'Drink', icon: CupSoda },
]

export function CreateOrderPage() {
  const queryClient = useQueryClient()
  const { restaurantId } = useParams<{ restaurantId: string }>()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null)

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })
  const restaurant = restaurantsQuery.data?.find((restaurant) => restaurant.id === restaurantId)

  const offersQuery = useQuery({
    queryKey: ['orders', 'offers', restaurantId, search],
    queryFn: () => searchOffers(restaurantId!, search || undefined),
    enabled: !!restaurantId,
  })

  const filteredOffers = useMemo(
    () => offersQuery.data?.filter((offer) => category === 'All' || offer.category === category) ?? [],
    [offersQuery.data, category],
  )

  const addMutation = useMutation({
    mutationFn: (offer: OrderableOffer) => addItemToCart(restaurantId!, offer.supplierId, offer.productId, 1),
    onSuccess: (cart) => {
      queryClient.setQueryData(cartQueryKey(restaurantId!), cart)
    },
  })

  if (placedOrder) {
    return (
      <div className="p-4 flex items-center justify-center">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Order placed</CardTitle>
            <CardDescription>
              {restaurant?.name} · {new Date(placedOrder.placedAt).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {placedOrder.supplierGroups.map((group) => (
              <div key={group.supplierId} className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{group.supplierCompanyName}</span>
                  <Badge variant={deliveryStatusVariant(group.deliveryStatus)}>
                    {deliveryStatusLabel(group.deliveryStatus)}
                  </Badge>
                </div>
                {group.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm text-muted-foreground">
                    <span>
                      {item.quantity} {item.unitOfMeasure} × {item.productName}
                    </span>
                    <span>{item.lineTotal}</span>
                  </div>
                ))}
              </div>
            ))}

            <div className="flex items-baseline justify-between border-t border-border pt-3">
              <span className="text-muted-foreground text-sm">Total</span>
              <span className="text-lg font-medium">{placedOrder.total}</span>
            </div>

            <Button asChild>
              <Link to="/">Back to restaurants</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex flex-col gap-6 lg:flex-1">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold">New order</h1>
          {restaurant && <p className="text-muted-foreground text-sm">{restaurant.name}</p>}
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-11 rounded-full bg-card pl-11 shadow-sm"
          />
        </div>

        <div className="flex items-center justify-center gap-2">
          {categoryTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setCategory(tab.value)}
              className={cn(
                'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                category === tab.value
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {offersQuery.isPending && <p className="text-muted-foreground text-sm">Loading offers…</p>}
        {offersQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            Failed to load offers.
          </p>
        )}

        {offersQuery.data && filteredOffers.length === 0 && (
          <p className="text-muted-foreground text-sm">No offers match your search.</p>
        )}

        {filteredOffers.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredOffers.map((offer) => {
              const isClosed = offer.status === 'NotAcceptingOrdersAtThisTime'

              return (
                <Card
                  key={`${offer.supplierId}-${offer.productId}`}
                  className={cn('overflow-hidden py-0', isClosed && 'opacity-50')}
                >
                  {offer.productPictureUrl ? (
                    <img
                      src={offer.productPictureUrl}
                      alt={offer.productName}
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-muted">
                      <ImageIcon className="size-8 text-muted-foreground/40" />
                    </div>
                  )}
                  <CardContent className="flex flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="leading-tight font-medium">{offer.productName}</span>
                      <span className="shrink-0 font-semibold">${offer.price}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{offer.supplierCompanyName}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">{offer.unitOfMeasure}</Badge>
                      <Badge variant={isClosed ? 'outline' : 'secondary'}>{availabilityLabel(offer)}</Badge>
                    </div>
                    <Button
                      size="sm"
                      disabled={isClosed || addMutation.isPending}
                      onClick={() => addMutation.mutate(offer)}
                    >
                      Add to cart
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <aside className="lg:w-80 lg:shrink-0">
        <CartSidebar restaurantId={restaurantId!} onOrderPlaced={setPlacedOrder} />
      </aside>
    </div>
  )
}
