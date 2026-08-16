import { apiFetch } from '@/lib/api-client'

export type ChainAdminAccountStatus = 'Pending' | 'Active'

export interface ChainListItem {
  id: string
  name: string
  logoUrl: string | null
  adminEmail: string
  adminAccountStatus: ChainAdminAccountStatus
  restaurantCount: number
}

export function listChains() {
  return apiFetch<ChainListItem[]>('/api/chains')
}

export function resendInvite(chainId: string) {
  return apiFetch<void>(`/api/chains/${chainId}/resend-invite`, { method: 'POST' })
}

export function deleteChain(chainId: string) {
  return apiFetch<void>(`/api/chains/${chainId}`, { method: 'DELETE' })
}

export interface CreateChainRequest {
  name: string
  adminEmail: string
  adminPhoneNumber: string
  logo: File | null
}

export function createChain(request: CreateChainRequest) {
  const formData = new FormData()
  formData.set('Name', request.name)
  formData.set('AdminEmail', request.adminEmail)
  formData.set('AdminPhoneNumber', request.adminPhoneNumber)
  if (request.logo) {
    formData.set('Logo', request.logo)
  }

  return apiFetch<ChainListItem>('/api/chains', {
    method: 'POST',
    body: formData,
  })
}
