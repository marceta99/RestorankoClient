import { apiFetch } from '@/lib/api-client'
import type { ProductCategory, UnitOfMeasure } from '@/products/productsApi'

export type OrderingWindowStatus = 'AcceptingOrders' | 'NotAcceptingOrdersAtThisTime'

export interface OrderableOffer {
  productId: string
  productName: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
  productPictureUrl: string | null
  supplierId: string
  supplierCompanyName: string
  price: number
  status: OrderingWindowStatus
  isAllDay: boolean
  orderCutoffTime: string | null
}

export function searchOffers(restaurantId: string, productName?: string) {
  const query = productName ? `?productName=${encodeURIComponent(productName)}` : ''
  return apiFetch<OrderableOffer[]>(`/api/restaurants/${restaurantId}/orders/offers${query}`)
}

export interface CartItem {
  id: string
  supplierProductId: string
  productName: string
  unitOfMeasure: UnitOfMeasure
  productPictureUrl: string | null
  quantity: number
  unitPrice: number
  lineTotal: number
}

export type DeliveryStatus =
  | 'InsideCart'
  | 'OrderMessageSentToSupplier'
  | 'OrderMessageSentToSupplierFailed'
  | 'RestaurantReceivedOrder'
  | 'RestaurantPartiallyReceivedOrder'
  | 'RestaurantDidNotReceiveOrder'

export interface CartSupplierGroup {
  supplierId: string
  supplierCompanyName: string
  noteToSupplier: string | null
  items: CartItem[]
  subtotal: number
  deliveryStatus: DeliveryStatus
  deliveryNote: string | null
}

export interface Cart {
  orderId: string | null
  restaurantId: string
  supplierGroups: CartSupplierGroup[]
  total: number
}

export function getCart(restaurantId: string) {
  return apiFetch<Cart>(`/api/restaurants/${restaurantId}/orders/cart`)
}

export function addItemToCart(restaurantId: string, supplierId: string, productId: string, quantity: number) {
  return apiFetch<Cart>(`/api/restaurants/${restaurantId}/orders/items`, {
    method: 'POST',
    body: JSON.stringify({ supplierId, productId, quantity }),
  })
}

export function updateCartItemQuantity(restaurantId: string, cartItemId: string, quantity: number) {
  return apiFetch<Cart>(`/api/restaurants/${restaurantId}/orders/items/${cartItemId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  })
}

export function removeCartItem(restaurantId: string, cartItemId: string) {
  return apiFetch<Cart>(`/api/restaurants/${restaurantId}/orders/items/${cartItemId}`, {
    method: 'DELETE',
  })
}

export function setSupplierNote(restaurantId: string, supplierId: string, note: string | null) {
  return apiFetch<Cart>(`/api/restaurants/${restaurantId}/orders/suppliers/${supplierId}/note`, {
    method: 'PUT',
    body: JSON.stringify({ note }),
  })
}

export interface PlacedOrder {
  orderId: string
  restaurantId: string
  placedAt: string
  supplierGroups: CartSupplierGroup[]
  total: number
}

export function placeOrder(restaurantId: string) {
  return apiFetch<PlacedOrder>(`/api/restaurants/${restaurantId}/orders/place`, {
    method: 'POST',
  })
}

export interface OrderHistoryFilters {
  fromDate?: string
  toDate?: string
  supplierId?: string
  status?: DeliveryStatus
  minPrice?: number
  maxPrice?: number
}

export function getOrderHistory(restaurantId: string, filters: OrderHistoryFilters) {
  const params = new URLSearchParams()
  if (filters.fromDate) params.set('fromDate', filters.fromDate)
  if (filters.toDate) params.set('toDate', filters.toDate)
  if (filters.supplierId) params.set('supplierId', filters.supplierId)
  if (filters.status) params.set('status', filters.status)
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice))
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice))

  const query = params.toString()
  return apiFetch<PlacedOrder[]>(`/api/restaurants/${restaurantId}/orders/history${query ? `?${query}` : ''}`)
}

export interface OrderHistoryItem {
  orderId: string
  restaurantId: string
  restaurantName: string
  supplierId: string
  supplierCompanyName: string
  itemsCount: number
  total: number
  placedAt: string
  deliveryStatus: DeliveryStatus
  deliveryNote: string | null
}

export interface ChainOrderHistory {
  items: OrderHistoryItem[]
  totalSpend: number
  deliveredCount: number
  inTransitCount: number
  needsAttentionCount: number
  hasMore: boolean
}

export interface ChainOrderHistoryFilters {
  restaurantId?: string
  supplierId?: string
  fromDate?: string
  toDate?: string
  status?: DeliveryStatus
  page?: number
}

export function getChainOrderHistory(filters: ChainOrderHistoryFilters) {
  const params = new URLSearchParams()
  if (filters.restaurantId) params.set('restaurantId', filters.restaurantId)
  if (filters.supplierId) params.set('supplierId', filters.supplierId)
  if (filters.fromDate) params.set('fromDate', filters.fromDate)
  if (filters.toDate) params.set('toDate', filters.toDate)
  if (filters.status) params.set('status', filters.status)
  params.set('page', String(filters.page ?? 1))

  return apiFetch<ChainOrderHistory>(`/api/orders/history?${params.toString()}`)
}

export type DeliveryOutcome = 'Received' | 'PartiallyReceived' | 'NotDelivered'

export function updateSupplierOrderDeliveryStatus(
  restaurantId: string,
  orderId: string,
  supplierId: string,
  deliveryOutcome: DeliveryOutcome,
  deliveryNote: string | null,
) {
  return apiFetch<PlacedOrder>(
    `/api/restaurants/${restaurantId}/orders/${orderId}/suppliers/${supplierId}/delivery-status`,
    {
      method: 'PUT',
      body: JSON.stringify({ deliveryOutcome, deliveryNote }),
    },
  )
}
