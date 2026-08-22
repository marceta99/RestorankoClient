import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Building2, ClipboardList, ImageIcon, Truck } from 'lucide-react'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import { listSuppliers } from '@/suppliers/suppliersApi'
import { useCurrentUser } from '@/auth/useCurrentUser'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: number }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-2xl font-semibold leading-none">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function HomePage() {
  const meQuery = useCurrentUser()
  const isChainAdmin = meQuery.data?.role === 'RestaurantChainAdmin'

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })

  const suppliersQuery = useQuery({
    queryKey: ['suppliers'],
    queryFn: listSuppliers,
    enabled: isChainAdmin,
  })

  const restaurants = restaurantsQuery.data ?? []
  const openOrdersTotal = restaurants.reduce((total, restaurant) => total + restaurant.openOrdersCount, 0)

  return (
    <div className="p-4 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">
            {greeting()}
            {meQuery.data?.fullName ? `, ${meQuery.data.fullName.split(' ')[0]}` : ''}
          </h1>
          <p className="text-muted-foreground text-sm">Here's what's happening across your restaurants today.</p>
        </div>
        {isChainAdmin && (
          <Button asChild>
            <Link to="/restaurants/new">New restaurant</Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={Building2} label="Restaurants" value={restaurants.length} />
        <StatCard icon={ClipboardList} label="Open orders" value={openOrdersTotal} />
        {isChainAdmin && <StatCard icon={Truck} label="Suppliers" value={suppliersQuery.data?.length ?? 0} />}
      </div>

      {restaurantsQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {restaurantsQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load restaurants.
        </p>
      )}

      {restaurantsQuery.data && restaurants.length === 0 && (
        <p className="text-muted-foreground text-sm">No restaurants yet.</p>
      )}

      {restaurants.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-medium">Your restaurants</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
              <Link key={restaurant.id} to={`/restaurants/${restaurant.id}`} className="block">
                <Card className="overflow-hidden py-0 transition-shadow hover:shadow-md">
                  {restaurant.pictureUrl ? (
                    <img
                      src={restaurant.pictureUrl}
                      alt={restaurant.name}
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-muted">
                      <ImageIcon className="size-8 text-muted-foreground/40" />
                    </div>
                  )}
                  <CardContent className="flex flex-col gap-3 p-4">
                    <div>
                      <p className="font-medium">{restaurant.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {restaurant.address.street}, {restaurant.address.city}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>
                        {restaurant.openOrdersCount} open order{restaurant.openOrdersCount === 1 ? '' : 's'}
                      </span>
                      <span>
                        {restaurant.managersCount} manager{restaurant.managersCount === 1 ? '' : 's'}
                      </span>
                    </div>

                    <div className="flex gap-2" onClick={(event) => event.stopPropagation()}>
                      <Button asChild size="sm" className="flex-1">
                        <Link to={`/restaurants/${restaurant.id}/orders/new`}>New order</Link>
                      </Button>
                      <Button asChild size="sm" variant="outline" className="flex-1">
                        <Link to={`/restaurants/${restaurant.id}/orders/history`}>History</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
