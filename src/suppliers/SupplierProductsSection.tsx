import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listProductsForSupplier } from '@/suppliers/suppliersApi'
import { linkSupplierProduct, listProducts } from '@/products/productsApi'
import { PriceEditor } from '@/pricing/PriceEditor'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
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

export function SupplierProductsSection({ supplierId }: { supplierId: string }) {
  const queryClient = useQueryClient()
  const offersQueryKey = ['suppliers', supplierId, 'products']

  const offersQuery = useQuery({
    queryKey: offersQueryKey,
    queryFn: () => listProductsForSupplier(supplierId),
  })

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: () => listProducts(),
  })

  const [selectedProductId, setSelectedProductId] = useState('')

  const linkMutation = useMutation({
    mutationFn: (productId: string) => linkSupplierProduct(productId, supplierId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: offersQueryKey })
      setSelectedProductId('')
    },
  })

  const errorMessage =
    linkMutation.error instanceof ApiError
      ? ((linkMutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to link product.')
      : linkMutation.error
        ? 'Something went wrong. Please try again.'
        : null

  const linkedProductIds = new Set(offersQuery.data?.map((offer) => offer.productId))
  const linkableProducts = (productsQuery.data ?? []).filter((product) => !linkedProductIds.has(product.id))

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Products</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {(offersQuery.isPending || productsQuery.isPending) && (
          <p className="text-muted-foreground text-sm">Loading…</p>
        )}
        {(offersQuery.isError || productsQuery.isError) && (
          <p role="alert" className="text-destructive text-sm">
            Failed to load products.
          </p>
        )}
        {offersQuery.data && offersQuery.data.length === 0 && (
          <p className="text-muted-foreground text-sm">Not linked to any products yet.</p>
        )}

        {offersQuery.data && offersQuery.data.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Current price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offersQuery.data.map((offer) => (
                <TableRow key={offer.productId}>
                  <TableCell className="font-medium">{offer.productName}</TableCell>
                  <TableCell>{offer.category}</TableCell>
                  <TableCell>{offer.unitOfMeasure}</TableCell>
                  <TableCell>
                    <PriceEditor
                      supplierId={supplierId}
                      productId={offer.productId}
                      currentPrice={offer.currentPrice}
                      queryKey={offersQueryKey}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {linkableProducts.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <span className="text-sm font-medium">Link a product</span>
            <div className="flex gap-2">
              <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a product…" />
                </SelectTrigger>
                <SelectContent>
                  {linkableProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                disabled={!selectedProductId || linkMutation.isPending}
                onClick={() => linkMutation.mutate(selectedProductId)}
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
  )
}
