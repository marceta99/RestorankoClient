import { apiFetch } from '@/lib/api-client'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
}

export function login(request: LoginRequest) {
  return apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export interface ActivateProfileRequest {
  token: string
  newPassword: string
}

export interface ActivateProfileResponse {
  accessToken: string
}

export function activateProfile(request: ActivateProfileRequest) {
  return apiFetch<ActivateProfileResponse>('/api/auth/activate-profile', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}
