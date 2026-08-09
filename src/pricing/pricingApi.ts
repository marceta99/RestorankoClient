import { apiFetch } from '@/lib/api-client'

export type PriceChangeSource = 'RestaurantManager' | 'Supplier'

export interface PriceChange {
  id: string
  oldPrice: number | null
  newPrice: number
  changedAt: string
  source: PriceChangeSource
}

export function setPrice(supplierId: string, productId: string, newPrice: number) {
  return apiFetch<PriceChange>(`/api/suppliers/${supplierId}/products/${productId}/price`, {
    method: 'PUT',
    body: JSON.stringify({ newPrice }),
  })
}

export function getPriceHistory(supplierId: string, productId: string) {
  return apiFetch<PriceChange[]>(`/api/suppliers/${supplierId}/products/${productId}/price/history`)
}
