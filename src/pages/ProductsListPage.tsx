import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { listProducts } from '@/products/productsApi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function ProductsListPage() {
  const [search, setSearch] = useState('')

  const productsQuery = useQuery({
    queryKey: ['products', search],
    queryFn: () => listProducts(search || undefined),
  })

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Products</h1>
        <Button asChild>
          <Link to="/products/new">New product</Link>
        </Button>
      </div>

      <Input
        placeholder="Search products…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="max-w-sm"
      />

      {productsQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {productsQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load products.
        </p>
      )}

      {productsQuery.data && productsQuery.data.length === 0 && (
        <p className="text-muted-foreground text-sm">No products yet.</p>
      )}

      {productsQuery.data && productsQuery.data.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead />
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Unit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productsQuery.data.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  {product.pictureUrl ? (
                    <img
                      src={product.pictureUrl}
                      alt={product.name}
                      className="h-10 w-10 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded bg-muted" />
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  <Link to={`/products/${product.id}`} className="hover:underline">
                    {product.name}
                  </Link>
                </TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.unitOfMeasure}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
