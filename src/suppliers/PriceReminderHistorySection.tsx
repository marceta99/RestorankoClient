import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPriceReminderHistory, sendPriceReminderNow, type MessageStatus } from '@/suppliers/suppliersApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

function statusVariant(status: MessageStatus) {
  if (status === 'Failed') {
    return 'destructive'
  }
  if (status === 'Sent') {
    return 'secondary'
  }
  return 'outline'
}

export function PriceReminderHistorySection({ supplierId }: { supplierId: string }) {
  const queryClient = useQueryClient()
  const historyQueryKey = ['suppliers', supplierId, 'price-reminders']
  const [confirmOpen, setConfirmOpen] = useState(false)

  const historyQuery = useQuery({
    queryKey: historyQueryKey,
    queryFn: () => getPriceReminderHistory(supplierId),
  })

  const sendMutation = useMutation({
    mutationFn: () => sendPriceReminderNow(supplierId),
    onSuccess: () => {
      setConfirmOpen(false)
      queryClient.invalidateQueries({ queryKey: historyQueryKey })
    },
  })

  const errorMessage =
    sendMutation.error instanceof ApiError
      ? ((sendMutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to send reminder.')
      : sendMutation.error
        ? 'Something went wrong. Please try again.'
        : null

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Price reminders</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <Button className="self-start" onClick={() => setConfirmOpen(true)}>
            Send reminder now
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send price reminder now?</DialogTitle>
              <DialogDescription>
                This sends a reminder to every sales representative assigned to this supplier, right now.
              </DialogDescription>
            </DialogHeader>
            {errorMessage && (
              <p role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={sendMutation.isPending}>
                Cancel
              </Button>
              <Button onClick={() => sendMutation.mutate()} disabled={sendMutation.isPending}>
                {sendMutation.isPending ? 'Sending…' : 'Send'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {historyQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
        {historyQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            Failed to load reminder history.
          </p>
        )}

        {historyQuery.data && historyQuery.data.length === 0 && (
          <p className="text-muted-foreground text-sm">No reminders sent yet.</p>
        )}

        {historyQuery.data && historyQuery.data.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sent</TableHead>
                <TableHead>Representative</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {historyQuery.data.map((reminder) => (
                <TableRow key={reminder.id}>
                  <TableCell>{new Date(reminder.createdAt).toLocaleString()}</TableCell>
                  <TableCell>{reminder.salesRepresentativeFullName}</TableCell>
                  <TableCell>{reminder.channel}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(reminder.status)}>{reminder.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
