import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { createProduct, type ProductCategory, type UnitOfMeasure } from '@/products/productsApi'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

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

export function CreateProductPage() {
  const queryClient = useQueryClient()
  const { showErrorToast } = useToast()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ProductCategory>('Food')
  const [unitOfMeasure, setUnitOfMeasure] = useState<UnitOfMeasure>('Kilogram')
  const [picture, setPicture] = useState<File | null>(null)

  const mutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
    onError: (error) => showErrorToast(error, 'Failed to create product.'),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate({ name, category, unitOfMeasure, picture })
  }

  if (mutation.isSuccess) {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Product created</CardTitle>
            <CardDescription>{mutation.data.name} was added.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/products">Back to products</Link>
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
          <CardTitle>New product</CardTitle>
          <CardDescription>Add a product to your catalog.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
              <Label htmlFor="picture">Picture (optional)</Label>
              <Input
                id="picture"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => setPicture(event.target.files?.[0] ?? null)}
              />
            </div>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : 'Create product'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
