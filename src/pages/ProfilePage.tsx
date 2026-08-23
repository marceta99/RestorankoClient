import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Lock } from 'lucide-react'
import { getMe, meQueryKey, updateProfile } from '@/users/usersApi'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RoleBadge } from '@/components/profile/RoleBadge'
import { RestaurantRow } from '@/components/profile/RestaurantRow'
import { usePageHeader } from '@/layouts/PageHeaderContext'

const PROFILE_FORM_ID = 'profile-form'

export function ProfilePage() {
  const queryClient = useQueryClient()
  const { showErrorToast } = useToast()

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

  const isDirty = meQuery.data
    ? fullName !== meQuery.data.fullName ||
      (hasPhoneNumber && phoneNumber !== (meQuery.data.phoneNumber ?? ''))
    : false

  const mutation = useMutation({
    mutationFn: () =>
      updateProfile({
        fullName,
        phoneNumber: hasPhoneNumber ? phoneNumber : null,
      }),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(meQueryKey, updatedUser)
    },
    onError: (error) => showErrorToast(error, 'Failed to update profile.'),
  })

  const canSave = isDirty && !mutation.isPending

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  // Mirrored into the mobile top bar (replacing its logo) so Save stays reachable without
  // scrolling back up. Memoized so it only re-renders that bar when save-ability actually changes.
  const mobileSaveButton = useMemo(
    () => (
      <Button type="submit" form={PROFILE_FORM_ID} size="sm" className="h-8 px-3" disabled={!canSave}>
        <Check data-icon="inline-start" className="size-3.5" />
        {mutation.isPending ? 'Saving…' : 'Save'}
      </Button>
    ),
    [canSave, mutation.isPending],
  )
  usePageHeader('Your Profile', mobileSaveButton)

  if (meQuery.isPending) {
    return <p className="p-4 text-sm text-muted-foreground">Loading…</p>
  }

  if (meQuery.isError) {
    return (
      <p role="alert" className="p-4 text-sm text-destructive">
        Failed to load profile.
      </p>
    )
  }

  const currentUser = meQuery.data
  const initials = (currentUser.fullName || currentUser.email).charAt(0).toUpperCase()

  return (
    <form
      id={PROFILE_FORM_ID}
      onSubmit={handleSubmit}
      className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-6"
    >
      <div className="hidden sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Your Profile</h1>
          <p className="text-sm text-muted-foreground">Manage your personal details and access</p>
        </div>
        <Button type="submit" size="sm" className="h-9 px-4" disabled={!canSave}>
          <Check data-icon="inline-start" />
          {mutation.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>

      {mutation.isSuccess && <p className="text-sm text-muted-foreground">Saved.</p>}

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-6">
        <h2 className="mb-4 text-sm font-semibold">Personal Information</h2>

        <div className="mb-6 flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xl font-semibold text-primary">
            {initials}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              required
              className="h-10"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </div>

          {hasPhoneNumber && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phoneNumber">Phone</Label>
              <Input
                id="phoneNumber"
                required
                className="h-10"
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value)}
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Input id="email" disabled className="h-10 bg-muted/60 pr-9" value={currentUser.email} readOnly />
              <Lock className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-6">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Assigned Restaurants</h2>
            <p className="text-xs text-muted-foreground">Locations you can view and order for</p>
          </div>
          <RoleBadge role={currentUser.role} managerType={currentUser.managerType} />
        </div>

        {currentUser.assignedRestaurants.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">No restaurants assigned yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {currentUser.assignedRestaurants.map((restaurant, index) => (
              <RestaurantRow key={restaurant.id} restaurant={restaurant} index={index} />
            ))}
          </ul>
        )}
      </div>
    </form>
  )
}
