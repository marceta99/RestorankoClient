import { apiFetch } from '@/lib/api-client'
import type { ProductCategory, UnitOfMeasure } from '@/products/productsApi'
import type { Channel, CreateSalesRepresentativeRequest, SalesRepresentative } from '@/suppliers/salesRepsApi'

export type SupplierCategory = 'Food' | 'Drink' | 'Both'
export type ReminderFrequency = 'Weekly' | 'Monthly'
export type DayOfWeek =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'

export interface PriceReminderSchedule {
  remindersEnabled: boolean
  frequency: ReminderFrequency
  dayOfWeek: DayOfWeek | null
  dayOfMonth: number | null
  timeOfDay: string
}

export interface Supplier {
  id: string
  companyName: string
  category: SupplierCategory
  isAllDay: boolean
  orderCutoffTime: string | null
  priceReminderSchedule: PriceReminderSchedule
}

export function listSuppliers() {
  return apiFetch<Supplier[]>('/api/suppliers')
}

export interface CreateSupplierRequest {
  companyName: string
  category: SupplierCategory
  isAllDay: boolean
  orderCutoffTime: string | null
  priceReminderSchedule: PriceReminderSchedule
  representatives: CreateSalesRepresentativeRequest[]
}

export interface CreatedSupplier {
  supplier: Supplier
  representatives: SalesRepresentative[]
}

export function createSupplier(request: CreateSupplierRequest) {
  return apiFetch<CreatedSupplier>('/api/suppliers', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export function getSupplier(supplierId: string) {
  return apiFetch<Supplier>(`/api/suppliers/${supplierId}`)
}

export interface UpdateSupplierRequest {
  companyName: string
  category: SupplierCategory
  isAllDay: boolean
  orderCutoffTime: string | null
  priceReminderSchedule: PriceReminderSchedule
}

export function updateSupplier(supplierId: string, request: UpdateSupplierRequest) {
  return apiFetch<Supplier>(`/api/suppliers/${supplierId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  })
}

export interface SupplierProductOffer {
  productId: string
  productName: string
  category: ProductCategory
  unitOfMeasure: UnitOfMeasure
  currentPrice: number | null
}

export function listProductsForSupplier(supplierId: string) {
  return apiFetch<SupplierProductOffer[]>(`/api/suppliers/${supplierId}/products`)
}

export type MessageStatus = 'Queued' | 'Sent' | 'Failed'

export interface PriceReminder {
  id: string
  salesRepresentativeFullName: string
  channel: Channel
  toAddress: string
  status: MessageStatus
  error: string | null
  createdAt: string
  sentAt: string | null
}

export function getPriceReminderHistory(supplierId: string) {
  return apiFetch<PriceReminder[]>(`/api/suppliers/${supplierId}/price-reminders`)
}

export function sendPriceReminderNow(supplierId: string) {
  return apiFetch<void>(`/api/suppliers/${supplierId}/send-price-reminder`, {
    method: 'POST',
  })
}
