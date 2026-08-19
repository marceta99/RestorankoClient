import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import {
  getSupplier,
  updateSupplier,
  type DayOfWeek,
  type ReminderFrequency,
  type SupplierCategory,
} from '@/suppliers/suppliersApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SalesRepresentativesSection } from '@/suppliers/SalesRepresentativesSection'
import { RestaurantRepresentativesSection } from '@/suppliers/RestaurantRepresentativesSection'
import { SupplierProductsSection } from '@/suppliers/SupplierProductsSection'
import { PriceReminderHistorySection } from '@/suppliers/PriceReminderHistorySection'

const categoryLabels: Record<SupplierCategory, string> = {
  Food: 'Food',
  Drink: 'Drink',
  Both: 'Food & drink',
}

const daysOfWeek: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

function toInputTime(value: string) {
  return value.slice(0, 5)
}

export function SingleSupplierPage() {
  const queryClient = useQueryClient()
  const { id } = useParams<{ id: string }>()

  const supplierQuery = useQuery({
    queryKey: ['suppliers', id],
    queryFn: () => getSupplier(id!),
    enabled: !!id,
  })

  const [companyName, setCompanyName] = useState('')
  const [category, setCategory] = useState<SupplierCategory>('Both')
  const [isAllDay, setIsAllDay] = useState(true)
  const [orderCutoffTime, setOrderCutoffTime] = useState('14:00')
  const [remindersEnabled, setRemindersEnabled] = useState(false)
  const [frequency, setFrequency] = useState<ReminderFrequency>('Weekly')
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('Monday')
  const [dayOfMonth, setDayOfMonth] = useState(1)
  const [timeOfDay, setTimeOfDay] = useState('09:00')

  useEffect(() => {
    const supplier = supplierQuery.data
    if (supplier) {
      setCompanyName(supplier.companyName)
      setCategory(supplier.category)
      setIsAllDay(supplier.isAllDay)
      setOrderCutoffTime(supplier.orderCutoffTime ? toInputTime(supplier.orderCutoffTime) : '14:00')
      setRemindersEnabled(supplier.priceReminderSchedule.remindersEnabled)
      setFrequency(supplier.priceReminderSchedule.frequency)
      setDayOfWeek(supplier.priceReminderSchedule.dayOfWeek ?? 'Monday')
      setDayOfMonth(supplier.priceReminderSchedule.dayOfMonth ?? 1)
      setTimeOfDay(toInputTime(supplier.priceReminderSchedule.timeOfDay))
    }
  }, [supplierQuery.data])

  const mutation = useMutation({
    mutationFn: () =>
      updateSupplier(id!, {
        companyName,
        category,
        isAllDay,
        orderCutoffTime: isAllDay ? null : `${orderCutoffTime}:00`,
        priceReminderSchedule: {
          remindersEnabled,
          frequency,
          dayOfWeek: frequency === 'Weekly' ? dayOfWeek : null,
          dayOfMonth: frequency === 'Monthly' ? dayOfMonth : null,
          timeOfDay: `${timeOfDay}:00`,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] })
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? ((mutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to update supplier.')
      : mutation.error
        ? 'Something went wrong. Please try again.'
        : null

  if (supplierQuery.isPending) {
    return <p className="text-muted-foreground text-sm p-4">Loading…</p>
  }

  if (supplierQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-sm p-4">
        Failed to load supplier.
      </p>
    )
  }

  return (
    <div className="p-4 flex flex-col items-center gap-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>{supplierQuery.data.companyName}</CardTitle>
          <CardDescription>Edit this supplier's details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="companyName">Company name</Label>
              <Input
                id="companyName"
                required
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={(value) => setCategory(value as SupplierCategory)}>
                <SelectTrigger id="category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(categoryLabels) as SupplierCategory[]).map((value) => (
                    <SelectItem key={value} value={value}>
                      {categoryLabels[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium">Ordering window</span>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isAllDay"
                  checked={isAllDay}
                  onCheckedChange={(checked) => setIsAllDay(checked === true)}
                />
                <Label htmlFor="isAllDay" className="font-normal">
                  Accepts orders all day
                </Label>
              </div>
              {!isAllDay && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="orderCutoffTime">Order cutoff time</Label>
                  <Input
                    id="orderCutoffTime"
                    type="time"
                    required
                    value={orderCutoffTime}
                    onChange={(event) => setOrderCutoffTime(event.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium">Price reminders</span>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remindersEnabled"
                  checked={remindersEnabled}
                  onCheckedChange={(checked) => setRemindersEnabled(checked === true)}
                />
                <Label htmlFor="remindersEnabled" className="font-normal">
                  Send price reminders
                </Label>
              </div>
              {remindersEnabled && (
                <>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select value={frequency} onValueChange={(value) => setFrequency(value as ReminderFrequency)}>
                      <SelectTrigger id="frequency" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Weekly">Weekly</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {frequency === 'Weekly' ? (
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="dayOfWeek">Day of week</Label>
                      <Select value={dayOfWeek} onValueChange={(value) => setDayOfWeek(value as DayOfWeek)}>
                        <SelectTrigger id="dayOfWeek" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {daysOfWeek.map((day) => (
                            <SelectItem key={day} value={day}>
                              {day}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="dayOfMonth">Day of month</Label>
                      <Input
                        id="dayOfMonth"
                        type="number"
                        min={1}
                        max={28}
                        required
                        value={dayOfMonth}
                        onChange={(event) => setDayOfMonth(Number(event.target.value))}
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="timeOfDay">Time of day</Label>
                    <Input
                      id="timeOfDay"
                      type="time"
                      required
                      value={timeOfDay}
                      onChange={(event) => setTimeOfDay(event.target.value)}
                    />
                  </div>
                </>
              )}
            </div>

            {errorMessage && (
              <p role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}
            {mutation.isSuccess && <p className="text-sm text-muted-foreground">Saved.</p>}

            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <SalesRepresentativesSection supplierId={id!} />
      <RestaurantRepresentativesSection supplierId={id!} />
      <SupplierProductsSection supplierId={id!} />
      <PriceReminderHistorySection supplierId={id!} />
    </div>
  )
}
