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
  pictureUrl: string | null
  openOrdersCount: number
  managersCount: number
}

export function listRestaurants() {
  return apiFetch<Restaurant[]>('/api/restaurants')
}

export interface CreateRestaurantRequest {
  name: string
  address: Address
  deliveryAddress: Address
  picture: File | null
}

function setAddressFields(formData: FormData, prefix: string, address: Address) {
  formData.set(`${prefix}.Street`, address.street)
  formData.set(`${prefix}.City`, address.city)
  formData.set(`${prefix}.PostalCode`, address.postalCode)
  formData.set(`${prefix}.Country`, address.country)
}

export function createRestaurant(request: CreateRestaurantRequest) {
  const formData = new FormData()
  formData.set('Name', request.name)
  setAddressFields(formData, 'Address', request.address)
  setAddressFields(formData, 'DeliveryAddress', request.deliveryAddress)
  if (request.picture) {
    formData.set('Picture', request.picture)
  }

  return apiFetch<Restaurant>('/api/restaurants', {
    method: 'POST',
    body: formData,
  })
}

export interface UpdateRestaurantRequest {
  name: string
  address: Address
  deliveryAddress: Address
  picture: File | null
}

export function updateRestaurant(restaurantId: string, request: UpdateRestaurantRequest) {
  const formData = new FormData()
  formData.set('Name', request.name)
  setAddressFields(formData, 'Address', request.address)
  setAddressFields(formData, 'DeliveryAddress', request.deliveryAddress)
  if (request.picture) {
    formData.set('Picture', request.picture)
  }

  return apiFetch<Restaurant>(`/api/restaurants/${restaurantId}`, {
    method: 'PUT',
    body: formData,
  })
}
