import { apiFetch } from '@/lib/api-client'
import type { ProductCategory, UnitOfMeasure } from '@/products/productsApi'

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

export interface TokenSupplierProduct {
  productId: string
  productName: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
  currentPrice: number | null
}

export interface SupplierPriceProfile {
  supplierId: string
  supplierCompanyName: string
  products: TokenSupplierProduct[]
}

export function resolveByToken(token: string) {
  return apiFetch<SupplierPriceProfile>(`/api/public/price-updates/${token}`)
}

export function updatePriceByToken(token: string, productId: string, newPrice: number) {
  return apiFetch<PriceChange>(`/api/public/price-updates/${token}/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({ newPrice }),
  })
}
