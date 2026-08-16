import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { createChain } from '@/chains/chainsApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function CreateChainPage() {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPhoneNumber, setAdminPhoneNumber] = useState('')
  const [logo, setLogo] = useState<File | null>(null)

  const mutation = useMutation({
    mutationFn: createChain,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chains'] }),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate({ name, adminEmail, adminPhoneNumber, logo })
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? ((mutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to create chain.')
      : mutation.error
        ? 'Something went wrong. Please try again.'
        : null

  if (mutation.isSuccess) {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Chain created</CardTitle>
            <CardDescription>
              {mutation.data.name} was created and an invite was sent to {mutation.data.adminEmail}
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/chains">Back to chains</Link>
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
          <CardTitle>New chain</CardTitle>
          <CardDescription>Create a chain and invite its admin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Chain name</Label>
              <Input
                id="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="adminEmail">Admin email</Label>
              <Input
                id="adminEmail"
                type="email"
                required
                value={adminEmail}
                onChange={(event) => setAdminEmail(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="adminPhoneNumber">Admin phone number</Label>
              <Input
                id="adminPhoneNumber"
                type="tel"
                required
                value={adminPhoneNumber}
                onChange={(event) => setAdminPhoneNumber(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="logo">Logo (optional)</Label>
              <Input
                id="logo"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
              />
            </div>
            {errorMessage && (
              <p role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : 'Create chain'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
