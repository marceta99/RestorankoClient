import { apiFetch } from '@/lib/api-client'

export type ManagerType = 'Food' | 'Drink' | 'FoodAndDrink'
export type ManagerAssignmentStatus = 'NotAssigned' | 'Assigned'

export interface AssignedRestaurant {
  id: string
  name: string
}

export interface Manager {
  id: string
  email: string
  fullName: string
  managerType: ManagerType
  phoneNumber: string
  assignmentStatus: ManagerAssignmentStatus
  assignedRestaurants: AssignedRestaurant[]
}

export function listManagers() {
  return apiFetch<Manager[]>('/api/managers')
}

export interface CreateManagerRequest {
  email: string
  fullName: string
  managerType: ManagerType
  phoneNumber: string
}

export function createManager(request: CreateManagerRequest) {
  return apiFetch<Manager>('/api/managers', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export function assignManagerToRestaurant(managerId: string, restaurantId: string) {
  return apiFetch<void>(`/api/managers/${managerId}/restaurants/${restaurantId}`, {
    method: 'POST',
  })
}

export function unassignManagerFromRestaurant(managerId: string, restaurantId: string) {
  return apiFetch<void>(`/api/managers/${managerId}/restaurants/${restaurantId}`, {
    method: 'DELETE',
  })
}
