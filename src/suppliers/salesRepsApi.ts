import { apiFetch } from '@/lib/api-client'

export type Channel = 'Sms' | 'Email'

export interface SalesRepresentative {
  id: string
  supplierId: string
  fullName: string
  phoneNumber: string
  email: string | null
  preferredChannel: Channel
}

export function listSalesRepresentatives(supplierId: string) {
  return apiFetch<SalesRepresentative[]>(`/api/suppliers/${supplierId}/sales-representatives`)
}

export interface CreateSalesRepresentativeRequest {
  fullName: string
  phoneNumber: string
  email: string | null
  preferredChannel: Channel
}

export function createSalesRepresentative(supplierId: string, request: CreateSalesRepresentativeRequest) {
  return apiFetch<SalesRepresentative>(`/api/suppliers/${supplierId}/sales-representatives`, {
    method: 'POST',
    body: JSON.stringify(request),
  })
}
