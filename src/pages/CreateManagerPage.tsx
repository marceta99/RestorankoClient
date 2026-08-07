import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { createManager, type ManagerType } from '@/managers/managersApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const managerTypeLabels: Record<ManagerType, string> = {
  Food: 'Food',
  Drink: 'Drink',
  FoodAndDrink: 'Food & drink',
}

export function CreateManagerPage() {
  const queryClient = useQueryClient()
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [managerType, setManagerType] = useState<ManagerType>('FoodAndDrink')
  const [phoneNumber, setPhoneNumber] = useState('')

  const mutation = useMutation({
    mutationFn: createManager,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['managers'] }),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate({ email, fullName, managerType, phoneNumber })
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? ((mutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to create manager.')
      : mutation.error
        ? 'Something went wrong. Please try again.'
        : null

  if (mutation.isSuccess) {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Manager created</CardTitle>
            <CardDescription>
              {mutation.data.fullName} was created and an invite was sent to {mutation.data.email}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/managers">Back to managers</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>New manager</CardTitle>
          <CardDescription>Create a manager and invite them.</CardDescription>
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
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="phoneNumber">Phone number</Label>
              <Input
                id="phoneNumber"
                required
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="managerType">Manager type</Label>
              <Select value={managerType} onValueChange={(value) => setManagerType(value as ManagerType)}>
                <SelectTrigger id="managerType" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(managerTypeLabels) as ManagerType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {managerTypeLabels[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {errorMessage && (
              <p role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : 'Create manager'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
