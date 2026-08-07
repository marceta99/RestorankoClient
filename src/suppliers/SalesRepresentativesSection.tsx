import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createSalesRepresentative, listSalesRepresentatives, type Channel } from '@/suppliers/salesRepsApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const channelLabels: Record<Channel, string> = {
  Sms: 'SMS',
  Email: 'Email',
}

export function SalesRepresentativesSection({ supplierId }: { supplierId: string }) {
  const queryClient = useQueryClient()
  const repsQueryKey = ['suppliers', supplierId, 'sales-representatives']

  const repsQuery = useQuery({
    queryKey: repsQueryKey,
    queryFn: () => listSalesRepresentatives(supplierId),
  })

  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [preferredChannel, setPreferredChannel] = useState<Channel>('Sms')

  const createMutation = useMutation({
    mutationFn: () =>
      createSalesRepresentative(supplierId, {
        fullName,
        phoneNumber,
        email: email || null,
        preferredChannel,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: repsQueryKey })
      setFullName('')
      setPhoneNumber('')
      setEmail('')
      setPreferredChannel('Sms')
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    createMutation.mutate()
  }

  const errorMessage =
    createMutation.error instanceof ApiError
      ? ((createMutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to add representative.')
      : createMutation.error
        ? 'Something went wrong. Please try again.'
        : null

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Sales representatives</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {repsQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
        {repsQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            Failed to load representatives.
          </p>
        )}
        {repsQuery.data && repsQuery.data.length === 0 && (
          <p className="text-muted-foreground text-sm">No representatives yet.</p>
        )}
        {repsQuery.data && repsQuery.data.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Preferred channel</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {repsQuery.data.map((rep) => (
                <TableRow key={rep.id}>
                  <TableCell className="font-medium">{rep.fullName}</TableCell>
                  <TableCell>{rep.phoneNumber}</TableCell>
                  <TableCell>{rep.email ?? '—'}</TableCell>
                  <TableCell>{channelLabels[rep.preferredChannel]}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 border-t border-border pt-4">
          <span className="text-sm font-medium">New representative</span>
          <div className="flex flex-col gap-2">
            <Label htmlFor="repFullName">Full name</Label>
            <Input
              id="repFullName"
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="repPhoneNumber">Phone number</Label>
            <Input
              id="repPhoneNumber"
              required
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="repEmail">Email (optional)</Label>
            <Input id="repEmail" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="repPreferredChannel">Preferred channel</Label>
            <Select value={preferredChannel} onValueChange={(value) => setPreferredChannel(value as Channel)}>
              <SelectTrigger id="repPreferredChannel" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(channelLabels) as Channel[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {channelLabels[value]}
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
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Adding…' : 'Add representative'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
