import { useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { resolveByToken } from '@/pricing/pricingApi'
import { PublicPriceEditor } from '@/pricing/PublicPriceEditor'
import { ApiError } from '@/lib/api-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function PublicPriceUpdatePage() {
  const { token } = useParams<{ token: string }>()
  const queryKey = ['public', 'price-updates', token]

  const profileQuery = useQuery({
    queryKey,
    queryFn: () => resolveByToken(token!),
    enabled: !!token,
  })

  const errorMessage =
    profileQuery.error instanceof ApiError
      ? ((profileQuery.error.body as { message?: string } | undefined)?.message ?? 'Failed to load this link.')
      : 'This price update link is invalid or has expired.'

  return (
    <div className="min-h-svh bg-background text-foreground flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        {profileQuery.isPending && (
          <CardContent>
            <p className="text-muted-foreground text-sm">Loading…</p>
          </CardContent>
        )}

        {profileQuery.isError && (
          <CardContent>
            <p role="alert" className="text-destructive text-sm">
              {errorMessage}
            </p>
          </CardContent>
        )}

        {profileQuery.data && (
          <>
            <CardHeader>
              <CardTitle>{profileQuery.data.supplierCompanyName}</CardTitle>
              <CardDescription>Update your current prices for these products.</CardDescription>
            </CardHeader>
            <CardContent>
              {profileQuery.data.products.length === 0 && (
                <p className="text-muted-foreground text-sm">No products linked yet.</p>
              )}
              {profileQuery.data.products.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profileQuery.data.products.map((product) => (
                      <TableRow key={product.productId}>
                        <TableCell className="font-medium">{product.productName}</TableCell>
                        <TableCell>{product.unitOfMeasure}</TableCell>
                        <TableCell>
                          <PublicPriceEditor
                            token={token!}
                            productId={product.productId}
                            currentPrice={product.currentPrice}
                            queryKey={queryKey}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </>
        )}
      </Card>
    </div>
  )
}
