import type { DeliveryStatus } from '@/orders/ordersApi'
import { deliveryStatusColorClass, deliveryStatusDotClass, deliveryStatusLabel } from '@/orders/deliveryStatus'

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${deliveryStatusColorClass(status)}`}
    >
      <span className={`size-1.5 shrink-0 rounded-full ${deliveryStatusDotClass(status)}`} />
      {deliveryStatusLabel(status)}
    </span>
  )
}
