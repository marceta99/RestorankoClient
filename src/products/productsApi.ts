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
