import { ChevronRight, Store } from 'lucide-react'
import type { AssignedRestaurant } from '@/users/usersApi'

// Cycled by list index so each restaurant gets a distinct, stable icon color.
const ICON_PALETTE = [
  'bg-emerald-100 text-emerald-600',
  'bg-blue-100 text-blue-600',
  'bg-primary/15 text-primary',
  'bg-purple-100 text-purple-600',
]

interface RestaurantRowProps {
  restaurant: AssignedRestaurant
  index: number
}

export function RestaurantRow({ restaurant, index }: RestaurantRowProps) {
  const iconClassName = ICON_PALETTE[index % ICON_PALETTE.length]

  return (
    <li className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/60">
      <div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}>
        <Store className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{restaurant.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {restaurant.street}, {restaurant.city}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </li>
  )
}
