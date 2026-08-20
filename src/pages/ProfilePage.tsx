import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMe, updateProfile } from '@/users/usersApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const meQueryKey = ['me']

export function ProfilePage() {
  const queryClient = useQueryClient()

  const meQuery = useQuery({
    queryKey: meQueryKey,
    queryFn: getMe,
  })

  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')

  useEffect(() => {
    if (meQuery.data) {
      setFullName(meQuery.data.fullName)
      setPhoneNumber(meQuery.data.phoneNumber ?? '')
    }
  }, [meQuery.data])

  const hasPhoneNumber = meQuery.data?.role !== 'SuperAdmin'

  const mutation = useMutation({
    mutationFn: () =>
      updateProfile({
        fullName,
        phoneNumber: hasPhoneNumber ? phoneNumber : null,
      }),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(meQueryKey, updatedUser)
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? ((mutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to update profile.')
      : mutation.error
        ? 'Something went wrong. Please try again.'
        : null

  if (meQuery.isPending) {
    return <p className="text-muted-foreground text-sm p-4">Loading…</p>
  }

  if (meQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-sm p-4">
        Failed to load profile.
      </p>
    )
  }

  return (
    <div className="p-4 flex flex-col items-center gap-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>My profile</CardTitle>
          <CardDescription>{meQuery.data.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
              />
            </div>

            {hasPhoneNumber && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="phoneNumber">Phone number</Label>
                <Input
                  id="phoneNumber"
                  required
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                />
              </div>
            )}

            {errorMessage && (
              <p role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}
            {mutation.isSuccess && <p className="text-sm text-muted-foreground">Saved.</p>}

            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {meQuery.data.role === 'RestaurantManager' && (
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle className="text-sm">Assigned restaurants</CardTitle>
          </CardHeader>
          <CardContent>
            {meQuery.data.assignedRestaurants.length === 0 ? (
              <p className="text-muted-foreground text-sm">No restaurants assigned yet.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {meQuery.data.assignedRestaurants.map((restaurant) => (
                  <li key={restaurant.id} className="text-sm">
                    {restaurant.name}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
