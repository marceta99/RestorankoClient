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

export interface CreateRestaurantRequest {
  name: string
  address: Address
  deliveryAddress: Address
}

export function createRestaurant(request: CreateRestaurantRequest) {
  return apiFetch<Restaurant>('/api/restaurants', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export interface UpdateRestaurantRequest {
  name: string
  address: Address
  deliveryAddress: Address
}

export function updateRestaurant(restaurantId: string, request: UpdateRestaurantRequest) {
  return apiFetch<Restaurant>(`/api/restaurants/${restaurantId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  })
}
