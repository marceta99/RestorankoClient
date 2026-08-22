import { apiFetch } from '@/lib/api-client'

export type ProductCategory = 'Food' | 'Drink'
export type UnitOfMeasure = 'Kilogram' | 'Gram' | 'Litre' | 'Millilitre' | 'Piece'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
  pictureUrl: string | null
}

export function listProducts(search?: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ''
  return apiFetch<Product[]>(`/api/products${query}`)
}

export interface CreateProductRequest {
  name: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
  picture: File | null
}

export function createProduct(request: CreateProductRequest) {
  const formData = new FormData()
  formData.set('Name', request.name)
  formData.set('Category', request.category)
  formData.set('UnitOfMeasure', request.unitOfMeasure)
  if (request.picture) {
    formData.set('Picture', request.picture)
  }

  return apiFetch<Product>('/api/products', {
    method: 'POST',
    body: formData,
  })
}

export interface UpdateProductRequest {
  name: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
  picture: File | null
}

export function updateProduct(productId: string, request: UpdateProductRequest) {
  const formData = new FormData()
  formData.set('Name', request.name)
  formData.set('Category', request.category)
  formData.set('UnitOfMeasure', request.unitOfMeasure)
  if (request.picture) {
    formData.set('Picture', request.picture)
  }

  return apiFetch<Product>(`/api/products/${productId}`, {
    method: 'PUT',
    body: formData,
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
