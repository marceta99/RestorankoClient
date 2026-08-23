import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, Package, Plus, Search, Truck } from 'lucide-react'
import { listSuppliers, type Supplier, type SupplierCategory } from '@/suppliers/suppliersApi'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const categoryLabels: Record<SupplierCategory, string> = {
  Food: 'Food',
  Drink: 'Drink',
  Both: 'Food & Drink',
}

const avatarColors = [
  'bg-emerald-100 text-emerald-700',
  'bg-rose-100 text-rose-700',
  'bg-blue-100 text-blue-700',
  'bg-amber-100 text-amber-700',
  'bg-indigo-100 text-indigo-700',
  'bg-purple-100 text-purple-700',
]

function toDisplayTime(value: string) {
  return value.slice(0, 5)
}

function orderingWindowLabel(supplier: Supplier) {
  return supplier.isAllDay ? 'All day' : `Until ${toDisplayTime(supplier.orderCutoffTime!)}`
}

function StatusBadge({ remindersEnabled }: { remindersEnabled: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium',
        remindersEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700',
      )}
    >
      <span className={cn('size-1.5 rounded-full', remindersEnabled ? 'bg-emerald-600' : 'bg-amber-600')} />
      {remindersEnabled ? 'Active' : 'Paused'}
    </span>
  )
}

type CategoryFilter = 'All' | SupplierCategory
type StatusFilter = 'All' | 'Active' | 'Paused'

const categoryTabs: { value: CategoryFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Food', label: 'Food' },
  { value: 'Drink', label: 'Drink' },
  { value: 'Both', label: 'Food & Drink' },
]

export function SuppliersListPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [status, setStatus] = useState<StatusFilter>('All')

  const suppliersQuery = useQuery({
    queryKey: ['suppliers', search, category, status],
    queryFn: () =>
      listSuppliers({
        search: search || undefined,
        category: category === 'All' ? undefined : category,
        remindersEnabled: status === 'All' ? undefined : status === 'Active',
      }),
  })

  const suppliers = suppliersQuery.data ?? []

  return (
    <div className="p-4 flex flex-col gap-4 pb-20 md:pb-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Suppliers</h1>
          <p className="text-muted-foreground text-sm">{suppliers.length} suppliers across your chain</p>
        </div>
        <Button asChild className="hidden md:inline-flex">
          <Link to="/suppliers/new">Add supplier</Link>
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search suppliers…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-full pl-10"
            />
          </div>
          <Select value={category} onValueChange={(value) => setCategory(value as CategoryFilter)}>
            <SelectTrigger className="hidden w-40 md:flex">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All categories</SelectItem>
              {(Object.keys(categoryLabels) as SupplierCategory[]).map((value) => (
                <SelectItem key={value} value={value}>
                  {categoryLabels[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(value) => setStatus(value as StatusFilter)}>
            <SelectTrigger className="hidden w-36 md:flex">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Paused">Paused</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide md:hidden">
          {categoryTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setCategory(tab.value)}
              className={cn(
                'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                category === tab.value
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {suppliersQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {suppliersQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load suppliers.
        </p>
      )}

      {suppliersQuery.data && suppliers.length === 0 && (
        <p className="text-muted-foreground text-sm">No suppliers match your filters.</p>
      )}

      {suppliers.length > 0 && (
        <>
          {/* Desktop: row list with column header */}
          <div className="hidden md:block">
            <div className="flex items-center gap-4 border-b border-border px-3 pb-2 text-xs font-medium text-muted-foreground">
              <div className="w-10 shrink-0" />
              <div className="min-w-0 flex-1">Supplier</div>
              <div className="w-48 shrink-0">Primary Contact</div>
              <div className="w-24 shrink-0">Products</div>
              <div className="w-32 shrink-0">Ordering window</div>
              <div className="w-24 shrink-0">Status</div>
              <div className="size-4 shrink-0" />
            </div>
            <div className="flex flex-col divide-y divide-border">
              {suppliers.map((supplier, index) => (
                <SupplierRow key={supplier.id} supplier={supplier} colorClassName={avatarColors[index % avatarColors.length]} />
              ))}
            </div>
          </div>

          {/* Mobile: stacked cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {suppliers.map((supplier, index) => (
              <SupplierCard key={supplier.id} supplier={supplier} colorClassName={avatarColors[index % avatarColors.length]} />
            ))}
          </div>
        </>
      )}

      <Link
        to="/suppliers/new"
        className="fixed right-6 bottom-6 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg md:hidden"
        aria-label="Add supplier"
      >
        <Plus className="size-6" />
      </Link>
    </div>
  )
}

function SupplierRow({ supplier, colorClassName }: { supplier: Supplier; colorClassName: string }) {
  const primaryRepresentative = supplier.primaryRepresentative
  const extraRepresentatives = supplier.representativesCount - 1

  return (
    <Link
      to={`/suppliers/${supplier.id}`}
      className="flex items-center gap-4 p-3 text-sm hover:bg-muted/50"
    >
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-lg font-semibold ${colorClassName}`}
      >
        {supplier.companyName.charAt(0).toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{supplier.companyName}</p>
        <p className="text-xs text-muted-foreground">{categoryLabels[supplier.category]}</p>
      </div>

      <div className="w-48 shrink-0">
        {primaryRepresentative ? (
          <>
            <p className="truncate">
              {primaryRepresentative.fullName}
              {extraRepresentatives > 0 && (
                <span className="ml-1 text-xs text-muted-foreground">+{extraRepresentatives} more</span>
              )}
            </p>
            {primaryRepresentative.email && (
              <p className="truncate text-xs text-muted-foreground">{primaryRepresentative.email}</p>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">No representative</p>
        )}
      </div>

      <div className="w-24 shrink-0 text-muted-foreground">{supplier.productsCount} products</div>

      <div className="w-32 shrink-0 text-muted-foreground">{orderingWindowLabel(supplier)}</div>

      <div className="w-24 shrink-0">
        <StatusBadge remindersEnabled={supplier.priceReminderSchedule.remindersEnabled} />
      </div>

      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  )
}

function SupplierCard({ supplier, colorClassName }: { supplier: Supplier; colorClassName: string }) {
  return (
    <Link
      to={`/suppliers/${supplier.id}`}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg font-semibold ${colorClassName}`}
        >
          {supplier.companyName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{supplier.companyName}</p>
          <p className="text-xs text-muted-foreground">{categoryLabels[supplier.category]}</p>
        </div>
        <StatusBadge remindersEnabled={supplier.priceReminderSchedule.remindersEnabled} />
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Package className="size-3.5" />
            {supplier.productsCount} products
          </span>
          <span className="flex items-center gap-1">
            <Truck className="size-3.5" />
            {orderingWindowLabel(supplier)}
          </span>
        </div>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border">
          <ChevronRight className="size-4 text-muted-foreground" />
        </span>
      </div>
    </Link>
  )
}
