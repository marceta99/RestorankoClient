import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { createRestaurant, type Address } from '@/restaurants/restaurantsApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const emptyAddress: Address = { street: '', city: '', postalCode: '', country: '' }

export function CreateRestaurantPage() {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [address, setAddress] = useState<Address>(emptyAddress)
  const [deliveryAddress, setDeliveryAddress] = useState<Address>(emptyAddress)

  const mutation = useMutation({
    mutationFn: createRestaurant,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['restaurants'] }),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate({ name, address, deliveryAddress })
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? ((mutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to create restaurant.')
      : mutation.error
        ? 'Something went wrong. Please try again.'
        : null

  if (mutation.isSuccess) {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Restaurant created</CardTitle>
            <CardDescription>{mutation.data.name} was added.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/">Back to restaurants</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 flex items-center justify-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>New restaurant</CardTitle>
          <CardDescription>Add a restaurant to your chain.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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

            {errorMessage && (
              <p role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}

            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : 'Create restaurant'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
