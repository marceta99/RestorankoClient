import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { listRestaurants, updateRestaurant, type Address } from '@/restaurants/restaurantsApi'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const emptyAddress: Address = { street: '', city: '', postalCode: '', country: '' }

export function SingleRestaurantPage() {
  const queryClient = useQueryClient()
  const { showErrorToast } = useToast()
  const { id } = useParams<{ id: string }>()

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })

  const restaurant = restaurantsQuery.data?.find((restaurant) => restaurant.id === id)

  const [name, setName] = useState('')
  const [address, setAddress] = useState<Address>(emptyAddress)
  const [deliveryAddress, setDeliveryAddress] = useState<Address>(emptyAddress)
  const [picture, setPicture] = useState<File | null>(null)

  useEffect(() => {
    if (restaurant) {
      setName(restaurant.name)
      setAddress(restaurant.address)
      setDeliveryAddress(restaurant.deliveryAddress)
    }
  }, [restaurant])

  const mutation = useMutation({
    mutationFn: () => updateRestaurant(id!, { name, address, deliveryAddress, picture }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurants'] })
      setPicture(null)
    },
    onError: (error) => showErrorToast(error, 'Failed to update restaurant.'),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  if (restaurantsQuery.isPending) {
    return <p className="text-muted-foreground text-sm p-4">Loading…</p>
  }

  if (restaurantsQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-sm p-4">
        Failed to load restaurant.
      </p>
    )
  }

  if (!restaurant) {
    return <p className="text-muted-foreground text-sm p-4">Restaurant not found.</p>
  }

  return (
    <div className="p-4 flex items-center justify-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>{restaurant.name}</CardTitle>
          <CardDescription>Edit this restaurant's details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {restaurant.pictureUrl && (
              <img
                src={restaurant.pictureUrl}
                alt={restaurant.name}
                className="h-16 w-auto self-start rounded object-cover"
              />
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" required value={name} onChange={(event) => setName(event.target.value)} />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Address</span>
              <Input
                placeholder="Street"
                required
                value={address.street}
                onChange={(event) => setAddress({ ...address, street: event.target.value })}
              />
              <Input
                placeholder="City"
                required
                value={address.city}
                onChange={(event) => setAddress({ ...address, city: event.target.value })}
              />
              <Input
                placeholder="Postal code"
                required
                value={address.postalCode}
                onChange={(event) => setAddress({ ...address, postalCode: event.target.value })}
              />
              <Input
                placeholder="Country"
                required
                value={address.country}
                onChange={(event) => setAddress({ ...address, country: event.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Delivery address</span>
              <Input
                placeholder="Street"
                required
                value={deliveryAddress.street}
                onChange={(event) => setDeliveryAddress({ ...deliveryAddress, street: event.target.value })}
              />
              <Input
                placeholder="City"
                required
                value={deliveryAddress.city}
                onChange={(event) => setDeliveryAddress({ ...deliveryAddress, city: event.target.value })}
              />
              <Input
                placeholder="Postal code"
                required
                value={deliveryAddress.postalCode}
                onChange={(event) => setDeliveryAddress({ ...deliveryAddress, postalCode: event.target.value })}
              />
              <Input
                placeholder="Country"
                required
                value={deliveryAddress.country}
                onChange={(event) => setDeliveryAddress({ ...deliveryAddress, country: event.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="picture">{restaurant.pictureUrl ? 'Replace picture' : 'Picture (optional)'}</Label>
              <Input
                id="picture"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => setPicture(event.target.files?.[0] ?? null)}
              />
            </div>

            {mutation.isSuccess && <p className="text-sm text-muted-foreground">Saved.</p>}

            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
