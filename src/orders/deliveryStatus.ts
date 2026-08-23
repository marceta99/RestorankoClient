import type { DeliveryStatus } from '@/orders/ordersApi'

export function deliveryStatusLabel(status: DeliveryStatus) {
  switch (status) {
    case 'OrderMessageSentToSupplier':
      return 'Sent'
    case 'OrderMessageSentToSupplierFailed':
      return 'Failed to send'
    case 'RestaurantReceivedOrder':
      return 'Received'
    case 'RestaurantPartiallyReceivedOrder':
      return 'Partially received'
    case 'RestaurantDidNotReceiveOrder':
      return 'Not delivered'
    case 'InsideCart':
      return 'Pending'
  }
}

export function deliveryStatusColorClass(status: DeliveryStatus) {
  switch (status) {
    case 'RestaurantReceivedOrder':
      return 'bg-emerald-100 text-emerald-700'
    case 'OrderMessageSentToSupplier':
      return 'bg-blue-100 text-blue-700'
    case 'RestaurantPartiallyReceivedOrder':
      return 'bg-amber-100 text-amber-700'
    case 'OrderMessageSentToSupplierFailed':
      return 'bg-red-100 text-red-700'
    case 'RestaurantDidNotReceiveOrder':
      return 'bg-red-100 text-red-700'
    case 'InsideCart':
      return 'bg-muted text-muted-foreground'
  }
}

export function deliveryStatusDotClass(status: DeliveryStatus) {
  switch (status) {
    case 'RestaurantReceivedOrder':
      return 'bg-emerald-600'
    case 'OrderMessageSentToSupplier':
      return 'bg-blue-600'
    case 'RestaurantPartiallyReceivedOrder':
      return 'bg-amber-600'
    case 'OrderMessageSentToSupplierFailed':
      return 'bg-red-600'
    case 'RestaurantDidNotReceiveOrder':
      return 'bg-red-600'
    case 'InsideCart':
      return 'bg-muted-foreground'
  }
}
