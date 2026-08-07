import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { listSuppliers } from '@/suppliers/suppliersApi'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function SuppliersListPage() {
  const suppliersQuery = useQuery({
    queryKey: ['suppliers'],
    queryFn: listSuppliers,
  })

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Suppliers</h1>
        <Button asChild>
          <Link to="/suppliers/new">New supplier</Link>
        </Button>
      </div>

      {suppliersQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {suppliersQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load suppliers.
        </p>
      )}

      {suppliersQuery.data && suppliersQuery.data.length === 0 && (
        <p className="text-muted-foreground text-sm">No suppliers yet.</p>
      )}

      {suppliersQuery.data && suppliersQuery.data.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Ordering window</TableHead>
              <TableHead>Reminders</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliersQuery.data.map((supplier) => (
              <TableRow key={supplier.id}>
                <TableCell className="font-medium">
                  <Link to={`/suppliers/${supplier.id}`} className="hover:underline">
                    {supplier.companyName}
                  </Link>
                </TableCell>
                <TableCell>{supplier.category}</TableCell>
                <TableCell>
                  {supplier.isAllDay ? 'All day' : `Until ${supplier.orderCutoffTime}`}
                </TableCell>
                <TableCell>
                  <Badge variant={supplier.priceReminderSchedule.remindersEnabled ? 'default' : 'secondary'}>
                    {supplier.priceReminderSchedule.remindersEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
