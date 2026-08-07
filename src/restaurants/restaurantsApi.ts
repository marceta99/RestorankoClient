import { apiFetch } from '@/lib/api-client'

export interface Address {
  street: string
  city: string
  postalCode: string
  country: string
}

export interface Restaurant {
  id: string
  name: string
  address: Address
  deliveryAddress: Address
}

export function listRestaurants() {
  return apiFetch<Restaurant[]>('/api/restaurants')
}
