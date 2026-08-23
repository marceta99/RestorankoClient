import { useEffect, useMemo, useRef, useState } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ArrowUpRight, CheckCircle2, Truck, Wallet } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  getChainOrderHistory,
  updateSupplierOrderDeliveryStatus,
  type DeliveryStatus,
  type OrderHistoryItem,
} from '@/orders/ordersApi'
import { DeliveryStatusBadge } from '@/orders/DeliveryStatusBadge'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import { listSuppliers } from '@/suppliers/suppliersApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const statusFilterOptions: { value: DeliveryStatus; label: string }[] = [
  { value: 'OrderMessageSentToSupplier', label: 'Sent' },
  { value: 'OrderMessageSentToSupplierFailed', label: 'Failed to send' },
  { value: 'RestaurantReceivedOrder', label: 'Received' },
  { value: 'RestaurantPartiallyReceivedOrder', label: 'Partially received' },
]

const mobileStatusPills: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'OrderMessageSentToSupplier', label: 'Sent' },
  { value: 'RestaurantReceivedOrder', label: 'Received' },
  { value: 'RestaurantPartiallyReceivedOrder', label: 'Partial' },
  { value: 'OrderMessageSentToSupplierFailed', label: 'Failed' },
]

function noteBannerColorClass(status: DeliveryStatus) {
  switch (status) {
    case 'RestaurantPartiallyReceivedOrder':
      return 'bg-amber-50 text-amber-700'
    case 'OrderMessageSentToSupplierFailed':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-blue-50 text-blue-700'
  }
}

type DatePreset = 'all' | 'today' | 'last7' | 'last30' | 'thisMonth' | 'lastMonth'

const datePresetOptions: { value: DatePreset; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 days' },
  { value: 'last30', label: 'Last 30 days' },
  { value: 'thisMonth', label: 'This month' },
  { value: 'lastMonth', label: 'Last month' },
]

function toDateOnly(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function datePresetToRange(preset: DatePreset): { fromDate?: string; toDate?: string } {
  const today = new Date()

  switch (preset) {
    case 'today':
      return { fromDate: toDateOnly(today), toDate: toDateOnly(today) }
    case 'last7': {
      const from = new Date(today)
      from.setDate(from.getDate() - 6)
      return { fromDate: toDateOnly(from), toDate: toDateOnly(today) }
    }
    case 'last30': {
      const from = new Date(today)
      from.setDate(from.getDate() - 29)
      return { fromDate: toDateOnly(from), toDate: toDateOnly(today) }
    }
    case 'thisMonth': {
      const from = new Date(today.getFullYear(), today.getMonth(), 1)
      return { fromDate: toDateOnly(from), toDate: toDateOnly(today) }
    }
    case 'lastMonth': {
      const from = new Date(today.getFullYear(), today.getMonth() - 1, 1)
      const to = new Date(today.getFullYear(), today.getMonth(), 0)
      return { fromDate: toDateOnly(from), toDate: toDateOnly(to) }
    }
    case 'all':
    default:
      return {}
  }
}

const statColors = {
  orange: 'bg-primary/10 text-primary',
  emerald: 'bg-emerald-500/10 text-emerald-600',
  amber: 'bg-amber-500/10 text-amber-600',
  rose: 'bg-rose-500/10 text-rose-600',
} as const

function formatMoney(value: number) {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  color,
}: {
  icon: typeof Wallet
  label: string
  value: string | number
  subtext?: string
  color: keyof typeof statColors
}) {
  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${statColors[color]}`}>
              <Icon className="size-4" />
            </div>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground">
            <ArrowUpRight className="size-3.5" />
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold leading-none">{value}</p>
          {subtext && <p className="mt-1.5 text-xs text-muted-foreground">{subtext}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

function MobileStatCard({
  icon: Icon,
  value,
  label,
  color,
}: {
  icon: typeof Wallet
  value: string | number
  label: string
  color: keyof typeof statColors
}) {
  return (
    <div className="flex min-w-[108px] shrink-0 flex-col gap-2 rounded-2xl border border-border bg-card p-3">
      <div className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${statColors[color]}`}>
        <Icon className="size-3.5" />
      </div>
      <p className="text-lg font-bold leading-none">{value}</p>
      <p className="text-xs leading-tight text-muted-foreground">{label}</p>
    </div>
  )
}

function DeliveryActionCell({
  restaurantId,
  orderId,
  supplierId,
  status,
}: {
  restaurantId: string
  orderId: string
  supplierId: string
  status: DeliveryStatus
}) {
  const queryClient = useQueryClient()
  const [note, setNote] = useState('')
  const [isEditingNote, setIsEditingNote] = useState(false)

  const updateStatusMutation = useMutation({
    mutationFn: (deliveryOutcome: 'Received' | 'PartiallyReceived') =>
      updateSupplierOrderDeliveryStatus(restaurantId, orderId, supplierId, deliveryOutcome, note.trim() === '' ? null : note),
    onSuccess: () => {
      setNote('')
      setIsEditingNote(false)
      queryClient.invalidateQueries({ queryKey: ['orders', 'history'] })
    },
  })

  if (status !== 'OrderMessageSentToSupplier' && status !== 'OrderMessageSentToSupplierFailed') {
    return null
  }

  if (isEditingNote) {
    return (
      <div className="flex items-center gap-1.5">
        <Input
          autoFocus
          placeholder="Note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="h-8 w-32"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={updateStatusMutation.isPending || note.trim() === ''}
          onClick={() => updateStatusMutation.mutate('PartiallyReceived')}
        >
          Save
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setIsEditingNote(false)}>
          Cancel
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <Button
        size="sm"
        variant="outline"
        disabled={updateStatusMutation.isPending}
        onClick={() => updateStatusMutation.mutate('Received')}
      >
        Mark received
      </Button>
      <Button size="sm" variant="ghost" disabled={updateStatusMutation.isPending} onClick={() => setIsEditingNote(true)}>
        Partially received
      </Button>
    </div>
  )
}

function MobileOrderCard({ item }: { item: OrderHistoryItem }) {
  const needsAction =
    item.deliveryStatus === 'OrderMessageSentToSupplier' || item.deliveryStatus === 'OrderMessageSentToSupplierFailed'

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{item.restaurantName}</span>
        <DeliveryStatusBadge status={item.deliveryStatus} />
      </div>

      <div className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Truck className="size-3.5 shrink-0" />
          {item.supplierCompanyName}
        </div>
      </div>

      {item.deliveryNote && (
        <div className={`mt-2 rounded-lg px-3 py-2 text-xs font-medium ${noteBannerColorClass(item.deliveryStatus)}`}>
          {item.deliveryNote}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted-foreground">
          {item.itemsCount} items · {new Date(item.placedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </span>
        <span className="font-bold">{formatMoney(item.total)}</span>
      </div>

      {needsAction && (
        <div className="mt-3 border-t border-border pt-3">
          <DeliveryActionCell
            restaurantId={item.restaurantId}
            orderId={item.orderId}
            supplierId={item.supplierId}
            status={item.deliveryStatus}
          />
        </div>
      )}
    </div>
  )
}

export function ChainOrderHistoryPage() {
  const [restaurantId, setRestaurantId] = useState('all')
  const [supplierId, setSupplierId] = useState('all')
  const [datePreset, setDatePreset] = useState<DatePreset>('all')
  const [status, setStatus] = useState('all')

  const restaurantsQuery = useQuery({ queryKey: ['restaurants'], queryFn: listRestaurants })
  const suppliersQuery = useQuery({ queryKey: ['suppliers'], queryFn: () => listSuppliers() })

  const range = useMemo(() => datePresetToRange(datePreset), [datePreset])

  const filters = {
    restaurantId: restaurantId === 'all' ? undefined : restaurantId,
    supplierId: supplierId === 'all' ? undefined : supplierId,
    fromDate: range.fromDate,
    toDate: range.toDate,
    status: status === 'all' ? undefined : (status as DeliveryStatus),
  }

  const historyQuery = useInfiniteQuery({
    queryKey: ['orders', 'history', filters],
    queryFn: ({ pageParam }) => getChainOrderHistory({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => (lastPage.hasMore ? allPages.length + 1 : undefined),
  })

  const pages = historyQuery.data?.pages ?? []
  const items = pages.flatMap((page) => page.items)
  const latestStats = pages.at(-1)

  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && historyQuery.hasNextPage && !historyQuery.isFetchingNextPage) {
        historyQuery.fetchNextPage()
      }
    })

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [historyQuery])

  return (
    <div className="p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Order history</h1>
        <p className="text-muted-foreground text-sm">Spend and deliveries across all your restaurants.</p>
      </div>

      {/* Desktop stat cards */}
      <div className="hidden grid-cols-1 gap-4 sm:grid-cols-2 md:grid lg:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="Total spend"
          value={formatMoney(latestStats?.totalSpend ?? 0)}
          color="orange"
        />
        <StatCard
          icon={CheckCircle2}
          label="Delivered"
          value={latestStats?.deliveredCount ?? 0}
          subtext="orders received"
          color="emerald"
        />
        <StatCard
          icon={Truck}
          label="In transit"
          value={latestStats?.inTransitCount ?? 0}
          subtext="awaiting delivery"
          color="amber"
        />
        <StatCard
          icon={AlertTriangle}
          label="Needs attention"
          value={latestStats?.needsAttentionCount ?? 0}
          subtext="failed or partial"
          color="rose"
        />
      </div>

      {/* Mobile stat cards */}
      <div className="flex gap-3 overflow-x-auto pb-1 md:hidden">
        <MobileStatCard icon={Wallet} value={formatMoney(latestStats?.totalSpend ?? 0)} label="Total spend" color="orange" />
        <MobileStatCard icon={CheckCircle2} value={latestStats?.deliveredCount ?? 0} label="orders received" color="emerald" />
        <MobileStatCard icon={Truck} value={latestStats?.inTransitCount ?? 0} label="awaiting delivery" color="amber" />
        <MobileStatCard icon={AlertTriangle} value={latestStats?.needsAttentionCount ?? 0} label="failed or partial" color="rose" />
      </div>

      {/* Desktop filters */}
      <div className="hidden grid-cols-2 gap-3 sm:grid-cols-4 md:grid">
        <Select value={restaurantId} onValueChange={setRestaurantId}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Restaurant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All restaurants</SelectItem>
            {(restaurantsQuery.data ?? []).map((restaurant) => (
              <SelectItem key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={supplierId} onValueChange={setSupplierId}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Supplier" />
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

        <Select value={datePreset} onValueChange={(value) => setDatePreset(value as DatePreset)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Date range" />
          </SelectTrigger>
          <SelectContent>
            {datePresetOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Status" />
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

      {/* Mobile filters */}
      <div className="flex flex-col gap-3 md:hidden">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Select value={restaurantId} onValueChange={setRestaurantId}>
            <SelectTrigger className="w-auto shrink-0 rounded-full">
              <SelectValue placeholder="Restaurant" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All restaurants</SelectItem>
              {(restaurantsQuery.data ?? []).map((restaurant) => (
                <SelectItem key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={supplierId} onValueChange={setSupplierId}>
            <SelectTrigger className="w-auto shrink-0 rounded-full">
              <SelectValue placeholder="Supplier" />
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

          <Select value={datePreset} onValueChange={(value) => setDatePreset(value as DatePreset)}>
            <SelectTrigger className="w-auto shrink-0 rounded-full">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              {datePresetOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {mobileStatusPills.map((pill) => (
            <button
              key={pill.value}
              type="button"
              onClick={() => setStatus(pill.value)}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                status === pill.value
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-background text-foreground',
              )}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {historyQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {historyQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load order history.
        </p>
      )}

      {historyQuery.data && items.length === 0 && (
        <p className="text-muted-foreground text-sm">No orders match these filters.</p>
      )}

      {items.length > 0 && (
        <Card className="hidden overflow-hidden py-0 md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurant</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={`${item.orderId}-${item.supplierId}`}>
                  <TableCell>{item.restaurantName}</TableCell>
                  <TableCell>{item.supplierCompanyName}</TableCell>
                  <TableCell>{item.itemsCount}</TableCell>
                  <TableCell className="font-semibold">{formatMoney(item.total)}</TableCell>
                  <TableCell>{new Date(item.placedAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <DeliveryStatusBadge status={item.deliveryStatus} />
                  </TableCell>
                  <TableCell>
                    <DeliveryActionCell
                      restaurantId={item.restaurantId}
                      orderId={item.orderId}
                      supplierId={item.supplierId}
                      status={item.deliveryStatus}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {items.length > 0 && (
        <div className="flex flex-col gap-3 md:hidden">
          {items.map((item) => (
            <MobileOrderCard key={`${item.orderId}-${item.supplierId}`} item={item} />
          ))}
          <p className="pt-1 text-center text-xs text-muted-foreground">
            Showing {items.length} of{' '}
            {(latestStats?.deliveredCount ?? 0) + (latestStats?.inTransitCount ?? 0) + (latestStats?.needsAttentionCount ?? 0)}{' '}
            orders
          </p>
        </div>
      )}

      <div ref={sentinelRef} className="flex justify-center py-2">
        {historyQuery.isFetchingNextPage && <p className="text-muted-foreground text-sm">Loading more…</p>}
      </div>
    </div>
  )
}
