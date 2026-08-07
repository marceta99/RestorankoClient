import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  listRestaurantRepresentatives,
  listSalesRepresentatives,
  setRestaurantRepresentative,
} from '@/suppliers/salesRepsApi'
import { ApiError } from '@/lib/api-client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function RestaurantRepresentativesSection({ supplierId }: { supplierId: string }) {
  const queryClient = useQueryClient()
  const assignmentsQueryKey = ['suppliers', supplierId, 'restaurant-representatives']

  const assignmentsQuery = useQuery({
    queryKey: assignmentsQueryKey,
    queryFn: () => listRestaurantRepresentatives(supplierId),
  })

  const repsQuery = useQuery({
    queryKey: ['suppliers', supplierId, 'sales-representatives'],
    queryFn: () => listSalesRepresentatives(supplierId),
  })

  const setMutation = useMutation({
    mutationFn: ({ restaurantId, salesRepresentativeId }: { restaurantId: string; salesRepresentativeId: string }) =>
      setRestaurantRepresentative(supplierId, restaurantId, salesRepresentativeId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: assignmentsQueryKey }),
  })

  const errorMessage =
    setMutation.error instanceof ApiError
      ? ((setMutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to set representative.')
      : setMutation.error
        ? 'Something went wrong. Please try again.'
        : null

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Per-restaurant representative</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {(assignmentsQuery.isPending || repsQuery.isPending) && (
          <p className="text-muted-foreground text-sm">Loading…</p>
        )}
        {(assignmentsQuery.isError || repsQuery.isError) && (
          <p role="alert" className="text-destructive text-sm">
            Failed to load restaurants.
          </p>
        )}
        {assignmentsQuery.data && assignmentsQuery.data.length === 0 && (
          <p className="text-muted-foreground text-sm">No restaurants yet.</p>
        )}

        {assignmentsQuery.data && repsQuery.data && assignmentsQuery.data.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurant</TableHead>
                <TableHead>Representative</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignmentsQuery.data.map((item) => (
                <TableRow key={item.restaurantId}>
                  <TableCell className="font-medium">{item.restaurantName}</TableCell>
                  <TableCell>
                    <Select
                      value={item.salesRepresentativeId ?? undefined}
                      onValueChange={(value) =>
                        setMutation.mutate({ restaurantId: item.restaurantId, salesRepresentativeId: value })
                      }
                    >
                      <SelectTrigger size="sm" className="w-full">
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        {repsQuery.data.map((rep) => (
                          <SelectItem key={rep.id} value={rep.id}>
                            {rep.fullName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {errorMessage && (
          <p role="alert" className="text-destructive text-sm">
            {errorMessage}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
