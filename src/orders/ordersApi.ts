import { apiFetch } from '@/lib/api-client'
import type { ProductCategory, UnitOfMeasure } from '@/products/productsApi'

export type OrderingWindowStatus = 'AcceptingOrders' | 'NotAcceptingOrdersAtThisTime'

export interface OrderableOffer {
  productId: string
  productName: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
  supplierId: string
  supplierCompanyName: string
  price: number
  status: OrderingWindowStatus
  isAllDay: boolean
  orderCutoffTime: string | null
}

export function searchOffers(productName?: string) {
  const query = productName ? `?productName=${encodeURIComponent(productName)}` : ''
  return apiFetch<OrderableOffer[]>(`/api/orders/offers${query}`)
}
