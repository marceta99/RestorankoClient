import { apiFetch } from '@/lib/api-client'

export type ProductCategory = 'Food' | 'Drink'
export type UnitOfMeasure = 'Kilogram' | 'Gram' | 'Litre' | 'Millilitre' | 'Piece'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
}

export function listProducts(search?: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ''
  return apiFetch<Product[]>(`/api/products${query}`)
}

export interface CreateProductRequest {
  name: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
}

export function createProduct(request: CreateProductRequest) {
  return apiFetch<Product>('/api/products', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export interface SupplierOffer {
  supplierId: string
  supplierCompanyName: string
  currentPrice: number | null
}

export function listOffersForProduct(productId: string) {
  return apiFetch<SupplierOffer[]>(`/api/products/${productId}/suppliers-offers`)
}

export function linkSupplierProduct(productId: string, supplierId: string) {
  return apiFetch<void>(`/api/products/${productId}/suppliers/${supplierId}`, {
    method: 'POST',
  })
}
