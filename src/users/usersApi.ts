import { apiFetch } from '@/lib/api-client'

export type Role = 'SuperAdmin' | 'RestaurantChainAdmin' | 'RestaurantManager'
export type ManagerType = 'Food' | 'Drink' | 'FoodAndDrink'

export interface AssignedRestaurant {
  id: string
  name: string
  street: string
  city: string
}

export interface CurrentUser {
  id: string
  email: string
  fullName: string
  role: Role
  chainId: string | null
  managerType: ManagerType | null
  phoneNumber: string | null
  assignedRestaurants: AssignedRestaurant[]
}

export const meQueryKey = ['me'] as const

export function getMe() {
  return apiFetch<CurrentUser>('/api/users/me')
}

export interface UpdateProfileRequest {
  fullName: string
  phoneNumber: string | null
}

export function updateProfile(request: UpdateProfileRequest) {
  return apiFetch<CurrentUser>('/api/users/me', {
    method: 'PUT',
    body: JSON.stringify(request),
  })
}
