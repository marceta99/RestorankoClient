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
    case 'InsideCart':
      return 'Pending'
  }
}

export function deliveryStatusVariant(status: DeliveryStatus) {
  return status === 'OrderMessageSentToSupplierFailed' ? 'destructive' : 'secondary'
}
