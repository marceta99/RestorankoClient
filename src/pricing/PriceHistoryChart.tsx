import { useState, type PointerEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getPriceHistory } from '@/pricing/pricingApi'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const WIDTH = 320
const HEIGHT = 120
const PADDING = { top: 12, right: 12, bottom: 20, left: 40 }
const INNER_WIDTH = WIDTH - PADDING.left - PADDING.right
const INNER_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom

const sourceLabels = {
  RestaurantManager: 'You',
  Supplier: 'Supplier',
}

export function PriceHistoryChart({ supplierId, productId }: { supplierId: string; productId: string }) {
  const [showTable, setShowTable] = useState(false)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  const historyQuery = useQuery({
    queryKey: ['suppliers', supplierId, 'products', productId, 'priceHistory'],
    queryFn: () => getPriceHistory(supplierId, productId),
  })

  if (historyQuery.isPending) {
    return <p className="text-muted-foreground text-xs">Loading price history…</p>
  }

  if (historyQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-xs">
        Failed to load price history.
      </p>
    )
  }

  const history = historyQuery.data
  if (history.length === 0) {
    return <p className="text-muted-foreground text-xs">No price history yet.</p>
  }

  const points = history.map((change) => ({ date: new Date(change.changedAt), change }))

  const minTime = points[0].date.getTime()
  const maxTime = points[points.length - 1].date.getTime()
  const timeSpan = maxTime - minTime || 1

  const prices = history.map((change) => change.newPrice)
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  const pricePadding = (maxPrice - minPrice) * 0.1 || Math.max(minPrice * 0.1, 1)
  const paddedMinPrice = minPrice - pricePadding
  const paddedMaxPrice = maxPrice + pricePadding
  const priceSpan = paddedMaxPrice - paddedMinPrice || 1

  function xForTime(time: number) {
    return PADDING.left + ((time - minTime) / timeSpan) * INNER_WIDTH
  }

  function yForPrice(price: number) {
    return PADDING.top + INNER_HEIGHT - ((price - paddedMinPrice) / priceSpan) * INNER_HEIGHT
  }

  const coords = points.map((point) => ({ x: xForTime(point.date.getTime()), y: yForPrice(point.change.newPrice) }))
  const linePath = coords.map((coord, index) => `${index === 0 ? 'M' : 'L'} ${coord.x} ${coord.y}`).join(' ')

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const relativeX = ((event.clientX - rect.left) / rect.width) * WIDTH
    let closestIndex = 0
    let closestDistance = Infinity
    coords.forEach((coord, index) => {
      const distance = Math.abs(coord.x - relativeX)
      if (distance < closestDistance) {
        closestDistance = distance
        closestIndex = index
      }
    })
    setHoverIndex(closestIndex)
  }

  const activeIndex = hoverIndex ?? points.length - 1
  const activePoint = points[activeIndex]
  const activeCoord = coords[activeIndex]

  return (
    <div className="flex flex-col gap-2 border-t border-border pt-2 mt-2">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto touch-none"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverIndex(null)}
        role="img"
        aria-label="Price history over time"
      >
        <line
          x1={PADDING.left}
          y1={PADDING.top + INNER_HEIGHT}
          x2={WIDTH - PADDING.right}
          y2={PADDING.top + INNER_HEIGHT}
          stroke="var(--color-border)"
          strokeWidth={1}
        />
        <line
          x1={activeCoord.x}
          y1={PADDING.top}
          x2={activeCoord.x}
          y2={PADDING.top + INNER_HEIGHT}
          stroke="var(--color-border)"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <path
          d={linePath}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((coord, index) => (
          <circle
            key={history[index].id}
            cx={coord.x}
            cy={coord.y}
            r={index === activeIndex ? 4 : 3}
            fill="var(--color-primary)"
          />
        ))}
      </svg>

      <p className="text-xs text-muted-foreground">
        {activePoint.date.toLocaleDateString()} · {activePoint.change.newPrice} ·{' '}
        {sourceLabels[activePoint.change.source]}
      </p>

      <Button type="button" size="sm" variant="ghost" className="self-start" onClick={() => setShowTable((value) => !value)}>
        {showTable ? 'Hide table' : 'View as table'}
      </Button>

      {showTable && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Old price</TableHead>
              <TableHead>New price</TableHead>
              <TableHead>Changed by</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.map((change) => (
              <TableRow key={change.id}>
                <TableCell>{new Date(change.changedAt).toLocaleString()}</TableCell>
                <TableCell>{change.oldPrice ?? '—'}</TableCell>
                <TableCell>{change.newPrice}</TableCell>
                <TableCell>{sourceLabels[change.source]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
