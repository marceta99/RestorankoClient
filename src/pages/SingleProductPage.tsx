import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  linkSupplierProduct,
  listOffersForProduct,
  listProducts,
  updateProduct,
  type ProductCategory,
  type UnitOfMeasure,
} from '@/products/productsApi'
import { listSuppliers } from '@/suppliers/suppliersApi'
import { PriceEditor } from '@/pricing/PriceEditor'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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

const categoryLabels: Record<ProductCategory, string> = {
  Food: 'Food',
  Drink: 'Drink',
}

const unitLabels: Record<UnitOfMeasure, string> = {
  Kilogram: 'Kilogram',
  Gram: 'Gram',
  Litre: 'Litre',
  Millilitre: 'Millilitre',
  Piece: 'Piece',
}

export function SingleProductPage() {
  const queryClient = useQueryClient()
  const { showErrorToast } = useToast()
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
    queryFn: () => listSuppliers(),
  })

  const [selectedSupplierId, setSelectedSupplierId] = useState('')

  const [name, setName] = useState('')
  const [category, setCategory] = useState<ProductCategory>('Food')
  const [unitOfMeasure, setUnitOfMeasure] = useState<UnitOfMeasure>('Kilogram')
  const [picture, setPicture] = useState<File | null>(null)

  useEffect(() => {
    if (product) {
      setName(product.name)
      setCategory(product.category)
      setUnitOfMeasure(product.unitOfMeasure)
    }
  }, [product])

  const updateMutation = useMutation({
    mutationFn: () => updateProduct(id!, { name, category, unitOfMeasure, picture }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setPicture(null)
    },
    onError: (error) => showErrorToast(error, 'Failed to update product.'),
  })

  function handleUpdateSubmit(event: FormEvent) {
    event.preventDefault()
    updateMutation.mutate()
  }

  const linkMutation = useMutation({
    mutationFn: (supplierId: string) => linkSupplierProduct(id!, supplierId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: offersQueryKey })
      setSelectedSupplierId('')
    },
    onError: (error) => showErrorToast(error, 'Failed to link supplier.'),
  })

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
    <div className="p-4 flex flex-col items-center gap-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>{product.name}</CardTitle>
          <CardDescription>Edit this product's details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateSubmit} className="flex flex-col gap-4">
            {product.pictureUrl && (
              <img
                src={product.pictureUrl}
                alt={product.name}
                className="h-16 w-auto self-start rounded object-cover"
              />
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" required value={name} onChange={(event) => setName(event.target.value)} />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={(value) => setCategory(value as ProductCategory)}>
                <SelectTrigger id="category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(categoryLabels) as ProductCategory[]).map((value) => (
                    <SelectItem key={value} value={value}>
                      {categoryLabels[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="unitOfMeasure">Unit of measure</Label>
              <Select value={unitOfMeasure} onValueChange={(value) => setUnitOfMeasure(value as UnitOfMeasure)}>
                <SelectTrigger id="unitOfMeasure" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(unitLabels) as UnitOfMeasure[]).map((value) => (
                    <SelectItem key={value} value={value}>
                      {unitLabels[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="picture">{product.pictureUrl ? 'Replace picture' : 'Picture (optional)'}</Label>
              <Input
                id="picture"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => setPicture(event.target.files?.[0] ?? null)}
              />
            </div>

            {updateMutation.isSuccess && <p className="text-sm text-muted-foreground">Saved.</p>}

            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="w-full max-w-lg">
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
