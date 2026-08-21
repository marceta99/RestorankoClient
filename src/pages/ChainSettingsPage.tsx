import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCurrentChain, updateCurrentChain } from '@/chains/chainsApi'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const currentChainQueryKey = ['chains', 'current']

export function ChainSettingsPage() {
  const queryClient = useQueryClient()
  const { showErrorToast } = useToast()

  const chainQuery = useQuery({
    queryKey: currentChainQueryKey,
    queryFn: getCurrentChain,
  })

  const [name, setName] = useState('')
  const [logo, setLogo] = useState<File | null>(null)

  useEffect(() => {
    if (chainQuery.data) {
      setName(chainQuery.data.name)
    }
  }, [chainQuery.data])

  const mutation = useMutation({
    mutationFn: () => updateCurrentChain({ name, logo }),
    onSuccess: (updatedChain) => {
      queryClient.setQueryData(currentChainQueryKey, updatedChain)
      setLogo(null)
    },
    onError: (error) => showErrorToast(error, 'Failed to update chain.'),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  if (chainQuery.isPending) {
    return <p className="text-muted-foreground text-sm p-4">Loading…</p>
  }

  if (chainQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-sm p-4">
        Failed to load chain settings.
      </p>
    )
  }

  return (
    <div className="p-4 flex items-center justify-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Chain settings</CardTitle>
          <CardDescription>Manage your chain's name and logo.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {chainQuery.data.logoUrl && (
              <img
                src={chainQuery.data.logoUrl}
                alt={`${chainQuery.data.name} logo`}
                className="h-16 w-auto self-start rounded"
              />
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Chain name</Label>
              <Input id="name" required value={name} onChange={(event) => setName(event.target.value)} />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="logo">{chainQuery.data.logoUrl ? 'Replace logo' : 'Logo (optional)'}</Label>
              <Input
                id="logo"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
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
