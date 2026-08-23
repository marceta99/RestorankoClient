import { useState } from 'react'
import { useParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getOrderHistory,
  updateSupplierOrderDeliveryStatus,
  type CartSupplierGroup,
  type DeliveryStatus,
} from '@/orders/ordersApi'
import { deliveryStatusLabel, deliveryStatusVariant } from '@/orders/deliveryStatus'
import { listSuppliers } from '@/suppliers/suppliersApi'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const statusFilterOptions: { value: DeliveryStatus; label: string }[] = [
  { value: 'OrderMessageSentToSupplier', label: 'Sent' },
  { value: 'OrderMessageSentToSupplierFailed', label: 'Failed to send' },
  { value: 'RestaurantReceivedOrder', label: 'Received' },
  { value: 'RestaurantPartiallyReceivedOrder', label: 'Partially received' },
]

function historyQueryKey(restaurantId: string | undefined) {
  return ['restaurants', restaurantId, 'orders', 'history']
}

function SupplierGroupDeliverySection({
  restaurantId,
  orderId,
  group,
}: {
  restaurantId: string
  orderId: string
  group: CartSupplierGroup
}) {
  const queryClient = useQueryClient()
  const [deliveryNote, setDeliveryNote] = useState('')

  function invalidateHistory() {
    queryClient.invalidateQueries({ queryKey: historyQueryKey(restaurantId) })
  }

  const updateStatusMutation = useMutation({
    mutationFn: (deliveryOutcome: 'Received' | 'PartiallyReceived') =>
      updateSupplierOrderDeliveryStatus(
        restaurantId,
        orderId,
        group.supplierId,
        deliveryOutcome,
        deliveryNote.trim() === '' ? null : deliveryNote,
      ),
    onSuccess: () => {
      setDeliveryNote('')
      invalidateHistory()
    },
  })

  const isPending = updateStatusMutation.isPending
  const hasError = updateStatusMutation.isError

  return (
    <div className="flex flex-col gap-1 border-t border-border pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{group.supplierCompanyName}</span>
        <Badge variant={deliveryStatusVariant(group.deliveryStatus)}>{deliveryStatusLabel(group.deliveryStatus)}</Badge>
      </div>

      {group.items.map((item) => (
        <div key={item.id} className="flex justify-between text-sm text-muted-foreground">
          <span>
            {item.quantity} {item.unitOfMeasure} × {item.productName}
          </span>
          <span>{item.lineTotal}</span>
        </div>
      ))}

      {group.deliveryNote && (
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Delivery note:</span> {group.deliveryNote}
        </p>
      )}

      <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center">
        <Input
          placeholder="Delivery note (required for partial)"
          value={deliveryNote}
          onChange={(event) => setDeliveryNote(event.target.value)}
          className="flex-1"
        />
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={isPending} onClick={() => updateStatusMutation.mutate('Received')}>
            Mark received
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={isPending || deliveryNote.trim() === ''}
            onClick={() => updateStatusMutation.mutate('PartiallyReceived')}
          >
            Mark partially received
          </Button>
        </div>
      </div>
      {hasError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to update delivery status.
        </p>
      )}
    </div>
  )
}

export function OrderHistoryPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>()

  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [supplierId, setSupplierId] = useState('all')
  const [status, setStatus] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })
  const restaurant = restaurantsQuery.data?.find((restaurant) => restaurant.id === restaurantId)

  const suppliersQuery = useQuery({
    queryKey: ['suppliers'],
    queryFn: () => listSuppliers(),
  })

  const filters = {
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    supplierId: supplierId === 'all' ? undefined : supplierId,
    status: status === 'all' ? undefined : (status as DeliveryStatus),
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
  }

  const historyQuery = useQuery({
    queryKey: [...historyQueryKey(restaurantId), filters],
    queryFn: () => getOrderHistory(restaurantId!, filters),
    enabled: !!restaurantId,
  })

  return (
    <div className="p-4 flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Order history</h1>
        {restaurant && <p className="text-muted-foreground text-sm">{restaurant.name}</p>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="fromDate">From date</Label>
            <Input id="fromDate" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="toDate">To date</Label>
            <Input id="toDate" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="supplierId">Supplier</Label>
            <Select value={supplierId} onValueChange={setSupplierId}>
              <SelectTrigger id="supplierId" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All suppliers</SelectItem>
                {(suppliersQuery.data ?? []).map((supplier) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.companyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any status</SelectItem>
                {statusFilterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="minPrice">Min price</Label>
            <Input
              id="minPrice"
              type="number"
              min={0}
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="maxPrice">Max price</Label>
            <Input
              id="maxPrice"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {historyQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {historyQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load order history.
        </p>
      )}

      {historyQuery.data && historyQuery.data.length === 0 && (
        <p className="text-muted-foreground text-sm">No orders match these filters.</p>
      )}

      <div className="flex flex-col gap-4">
        {historyQuery.data?.map((order) => (
          <Card key={order.orderId}>
            <CardHeader>
              <CardTitle className="text-sm">{new Date(order.placedAt).toLocaleString()}</CardTitle>
              <CardDescription>Total {order.total}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {order.supplierGroups.map((group) => (
                <SupplierGroupDeliverySection
                  key={group.supplierId}
                  restaurantId={restaurantId!}
                  orderId={order.orderId}
                  group={group}
                />
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
