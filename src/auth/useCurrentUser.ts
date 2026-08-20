import { useQuery } from '@tanstack/react-query'
import { getMe, meQueryKey } from '@/users/usersApi'

export function useCurrentUser(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: getMe,
    enabled: options?.enabled,
  })
}
