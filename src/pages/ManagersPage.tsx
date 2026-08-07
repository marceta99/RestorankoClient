import { useState } from 'react'
import { Link } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  assignManagerToRestaurant,
  listManagers,
  unassignManagerFromRestaurant,
  type Manager,
} from '@/managers/managersApi'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

function ManagerRow({ manager, restaurants }: { manager: Manager; restaurants: { id: string; name: string }[] }) {
  const queryClient = useQueryClient()
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('')

  const assignMutation = useMutation({
    mutationFn: (restaurantId: string) => assignManagerToRestaurant(manager.id, restaurantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managers'] })
      setSelectedRestaurantId('')
    },
  })

  const unassignMutation = useMutation({
    mutationFn: (restaurantId: string) => unassignManagerFromRestaurant(manager.id, restaurantId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['managers'] }),
  })

  const assignableRestaurants = restaurants.filter(
    (restaurant) => !manager.assignedRestaurants.some((assigned) => assigned.id === restaurant.id),
  )

  return (
    <TableRow>
      <TableCell className="font-medium">{manager.fullName}</TableCell>
      <TableCell>{manager.email}</TableCell>
      <TableCell>{manager.managerType}</TableCell>
      <TableCell>{manager.phoneNumber}</TableCell>
      <TableCell>
        <Badge variant={manager.assignmentStatus === 'Assigned' ? 'default' : 'secondary'}>
          {manager.assignmentStatus}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {manager.assignedRestaurants.map((restaurant) => (
            <Badge key={restaurant.id} variant="outline" className="gap-1">
              {restaurant.name}
              <button
                type="button"
                aria-label={`Unassign from ${restaurant.name}`}
                className="hover:text-destructive"
                disabled={unassignMutation.isPending}
                onClick={() => unassignMutation.mutate(restaurant.id)}
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      </TableCell>
      <TableCell className="text-right">
        {assignableRestaurants.length > 0 && (
          <div className="flex justify-end gap-2">
            <Select value={selectedRestaurantId} onValueChange={setSelectedRestaurantId}>
              <SelectTrigger size="sm">
                <SelectValue placeholder="Assign to…" />
              </SelectTrigger>
              <SelectContent>
                {assignableRestaurants.map((restaurant) => (
                  <SelectItem key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              disabled={!selectedRestaurantId || assignMutation.isPending}
              onClick={() => assignMutation.mutate(selectedRestaurantId)}
            >
              Assign
            </Button>
          </div>
        )}
      </TableCell>
    </TableRow>
  )
}

export function ManagersPage() {
  const managersQuery = useQuery({
    queryKey: ['managers'],
    queryFn: listManagers,
  })

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Managers</h1>
        <Button asChild>
          <Link to="/managers/new">New manager</Link>
        </Button>
      </div>

      {(managersQuery.isPending || restaurantsQuery.isPending) && (
        <p className="text-muted-foreground text-sm">Loading…</p>
      )}
      {(managersQuery.isError || restaurantsQuery.isError) && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load managers.
        </p>
      )}

      {managersQuery.data && managersQuery.data.length === 0 && (
        <p className="text-muted-foreground text-sm">No managers yet.</p>
      )}

      {managersQuery.data && restaurantsQuery.data && managersQuery.data.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned restaurants</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {managersQuery.data.map((manager) => (
              <ManagerRow key={manager.id} manager={manager} restaurants={restaurantsQuery.data} />
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
