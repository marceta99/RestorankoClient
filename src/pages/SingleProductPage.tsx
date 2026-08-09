import { useState } from 'react'
import { useParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { linkSupplierProduct, listOffersForProduct, listProducts } from '@/products/productsApi'
import { listSuppliers } from '@/suppliers/suppliersApi'
import { PriceEditor } from '@/pricing/PriceEditor'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function SingleProductPage() {
  const queryClient = useQueryClient()
  const { id } = useParams<{ id: string }>()
  const offersQueryKey = ['products', id, 'suppliers-offers']

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: () => listProducts(),
  })
  const product = productsQuery.data?.find((product) => product.id === id)

  const offersQuery = useQuery({
    queryKey: offersQueryKey,
    queryFn: () => listOffersForProduct(id!),
    enabled: !!id,
  })

  const suppliersQuery = useQuery({
    queryKey: ['suppliers'],
    queryFn: listSuppliers,
  })

  const [selectedSupplierId, setSelectedSupplierId] = useState('')

  const linkMutation = useMutation({
    mutationFn: (supplierId: string) => linkSupplierProduct(id!, supplierId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: offersQueryKey })
      setSelectedSupplierId('')
    },
  })

  const errorMessage =
    linkMutation.error instanceof ApiError
      ? ((linkMutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to link supplier.')
      : linkMutation.error
        ? 'Something went wrong. Please try again.'
        : null

  if (productsQuery.isPending) {
    return <p className="text-muted-foreground text-sm p-4">Loading…</p>
  }

  if (productsQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-sm p-4">
        Failed to load product.
      </p>
    )
  }

  if (!product) {
    return <p className="text-muted-foreground text-sm p-4">Product not found.</p>
  }

  const linkedSupplierIds = new Set(offersQuery.data?.map((offer) => offer.supplierId))
  const linkableSuppliers = (suppliersQuery.data ?? []).filter((supplier) => !linkedSupplierIds.has(supplier.id))

  return (
    <div className="p-4 flex items-center justify-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>{product.name}</CardTitle>
          <CardDescription>
            {product.category} · {product.unitOfMeasure}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {offersQuery.isPending && <p className="text-muted-foreground text-sm">Loading suppliers…</p>}
          {offersQuery.isError && (
            <p role="alert" className="text-destructive text-sm">
              Failed to load linked suppliers.
            </p>
          )}
          {offersQuery.data && offersQuery.data.length === 0 && (
            <p className="text-muted-foreground text-sm">Not linked to any suppliers yet.</p>
          )}

          {offersQuery.data && offersQuery.data.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Current price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offersQuery.data.map((offer) => (
                  <TableRow key={offer.supplierId}>
                    <TableCell className="font-medium">{offer.supplierCompanyName}</TableCell>
                    <TableCell>
                      <PriceEditor
                        supplierId={offer.supplierId}
                        productId={id!}
                        currentPrice={offer.currentPrice}
                        queryKey={offersQueryKey}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {linkableSuppliers.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <span className="text-sm font-medium">Link a supplier</span>
              <div className="flex gap-2">
                <Select value={selectedSupplierId} onValueChange={setSelectedSupplierId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a supplier…" />
                  </SelectTrigger>
                  <SelectContent>
                    {linkableSuppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.companyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  disabled={!selectedSupplierId || linkMutation.isPending}
                  onClick={() => linkMutation.mutate(selectedSupplierId)}
                >
                  Link
                </Button>
              </div>
              {errorMessage && (
                <p role="alert" className="text-destructive text-sm">
                  {errorMessage}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
