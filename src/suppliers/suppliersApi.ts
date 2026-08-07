import { apiFetch } from '@/lib/api-client'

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
}

export function createSupplier(request: CreateSupplierRequest) {
  return apiFetch<Supplier>('/api/suppliers', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}
