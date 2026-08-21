import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function HomePage() {
  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Restaurants</h1>
        <Button asChild>
          <Link to="/restaurants/new">New restaurant</Link>
        </Button>
      </div>

      {restaurantsQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {restaurantsQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load restaurants.
        </p>
      )}

      {restaurantsQuery.data && restaurantsQuery.data.length === 0 && (
        <p className="text-muted-foreground text-sm">No restaurants yet.</p>
      )}

      {restaurantsQuery.data && restaurantsQuery.data.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead />
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Delivery address</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {restaurantsQuery.data.map((restaurant) => (
              <TableRow key={restaurant.id}>
                <TableCell>
                  {restaurant.pictureUrl ? (
                    <img
                      src={restaurant.pictureUrl}
                      alt={restaurant.name}
                      className="h-10 w-10 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded bg-muted" />
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  <Link to={`/restaurants/${restaurant.id}`} className="hover:underline">
                    {restaurant.name}
                  </Link>
                </TableCell>
                <TableCell>
                  {restaurant.address.street}, {restaurant.address.city}
                </TableCell>
                <TableCell>
                  {restaurant.deliveryAddress.street}, {restaurant.deliveryAddress.city}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/restaurants/${restaurant.id}/orders/history`}>Order history</Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/restaurants/${restaurant.id}/orders/new`}>New order</Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
