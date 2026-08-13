import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import {
  createSupplier,
  type DayOfWeek,
  type ReminderFrequency,
  type SupplierCategory,
} from '@/suppliers/suppliersApi'
import { setRestaurantRepresentative, type Channel } from '@/suppliers/salesRepsApi'
import { listRestaurants } from '@/restaurants/restaurantsApi'
import { ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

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

interface RepresentativeDraft {
  fullName: string
  phoneNumber: string
  email: string
  preferredChannel: Channel
}

function newRepresentativeDraft(): RepresentativeDraft {
  return { fullName: '', phoneNumber: '', email: '', preferredChannel: 'Sms' }
}

export function CreateSupplierPage() {
  const queryClient = useQueryClient()
  const [companyName, setCompanyName] = useState('')
  const [category, setCategory] = useState<SupplierCategory>('Both')
  const [isAllDay, setIsAllDay] = useState(true)
  const [orderCutoffTime, setOrderCutoffTime] = useState('14:00')
  const [remindersEnabled, setRemindersEnabled] = useState(false)
  const [frequency, setFrequency] = useState<ReminderFrequency>('Weekly')
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('Monday')
  const [dayOfMonth, setDayOfMonth] = useState(1)
  const [timeOfDay, setTimeOfDay] = useState('09:00')
  const [representatives, setRepresentatives] = useState<RepresentativeDraft[]>([newRepresentativeDraft()])
  // restaurantId -> index into `representatives`, for restaurants the user chose to link now.
  const [restaurantLinks, setRestaurantLinks] = useState<Record<string, number>>({})

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: listRestaurants,
  })

  const mutation = useMutation({
    mutationFn: async () => {
      const created = await createSupplier({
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
        representatives: representatives.map((representative) => ({
          fullName: representative.fullName,
          phoneNumber: representative.phoneNumber,
          email: representative.email.trim() === '' ? null : representative.email,
          preferredChannel: representative.preferredChannel,
        })),
      })

      await Promise.all(
        Object.entries(restaurantLinks).map(([restaurantId, representativeIndex]) =>
          setRestaurantRepresentative(created.supplier.id, restaurantId, created.representatives[representativeIndex].id),
        ),
      )

      return created
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  })

  function updateRepresentative(index: number, patch: Partial<RepresentativeDraft>) {
    setRepresentatives((current) =>
      current.map((representative, currentIndex) =>
        currentIndex === index ? { ...representative, ...patch } : representative,
      ),
    )
  }

  function addRepresentative() {
    setRepresentatives((current) => [...current, newRepresentativeDraft()])
  }

  function removeRepresentative(index: number) {
    setRepresentatives((current) => current.filter((_representative, currentIndex) => currentIndex !== index))
    setRestaurantLinks((current) => {
      const next: Record<string, number> = {}
      for (const [restaurantId, representativeIndex] of Object.entries(current)) {
        if (representativeIndex === index) {
          continue
        }
        next[restaurantId] = representativeIndex > index ? representativeIndex - 1 : representativeIndex
      }
      return next
    })
  }

  function toggleRestaurantLink(restaurantId: string, linked: boolean) {
    setRestaurantLinks((current) => {
      const next = { ...current }
      if (linked) {
        next[restaurantId] = 0
      } else {
        delete next[restaurantId]
      }
      return next
    })
  }

  function setRestaurantLinkRepresentative(restaurantId: string, representativeIndex: number) {
    setRestaurantLinks((current) => ({ ...current, [restaurantId]: representativeIndex }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? ((mutation.error.body as { message?: string } | undefined)?.message ?? 'Failed to create supplier.')
      : mutation.error
        ? 'Something went wrong. Please try again.'
        : null

  if (mutation.isSuccess) {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Supplier created</CardTitle>
            <CardDescription>
              {mutation.data.supplier.companyName} was added with {mutation.data.representatives.length}{' '}
              representative{mutation.data.representatives.length === 1 ? '' : 's'}
              {Object.keys(restaurantLinks).length > 0 &&
                `, linked to ${Object.keys(restaurantLinks).length} restaurant${Object.keys(restaurantLinks).length === 1 ? '' : 's'}`}
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/suppliers">Back to suppliers</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 flex items-center justify-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>New supplier</CardTitle>
          <CardDescription>Add a supplier and set its ordering window and reminders.</CardDescription>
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

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Sales representatives</span>
                <Button type="button" size="sm" variant="outline" onClick={addRepresentative}>
                  Add another
                </Button>
              </div>
              <p className="text-muted-foreground text-xs">At least one representative is required.</p>

              {representatives.map((representative, index) => (
                <div key={index} className="flex flex-col gap-2 border border-border rounded-md p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Representative {index + 1}</span>
                    {representatives.length > 1 && (
                      <Button type="button" size="sm" variant="ghost" onClick={() => removeRepresentative(index)}>
                        Remove
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`repFullName-${index}`}>Full name</Label>
                    <Input
                      id={`repFullName-${index}`}
                      required
                      value={representative.fullName}
                      onChange={(event) => updateRepresentative(index, { fullName: event.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`repPhoneNumber-${index}`}>Phone number</Label>
                    <Input
                      id={`repPhoneNumber-${index}`}
                      required
                      value={representative.phoneNumber}
                      onChange={(event) => updateRepresentative(index, { phoneNumber: event.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`repEmail-${index}`}>Email (optional)</Label>
                    <Input
                      id={`repEmail-${index}`}
                      type="email"
                      value={representative.email}
                      onChange={(event) => updateRepresentative(index, { email: event.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`repChannel-${index}`}>Preferred channel</Label>
                    <Select
                      value={representative.preferredChannel}
                      onValueChange={(value) => updateRepresentative(index, { preferredChannel: value as Channel })}
                    >
                      <SelectTrigger id={`repChannel-${index}`} className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sms">SMS</SelectItem>
                        <SelectItem value="Email">Email</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>

            {restaurantsQuery.data && restaurantsQuery.data.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="text-sm font-medium">Assign to restaurants (optional)</span>
                <p className="text-muted-foreground text-xs">
                  Skip this and assign representatives per restaurant later if you'd rather.
                </p>

                {restaurantsQuery.data.map((restaurant) => {
                  const isLinked = restaurant.id in restaurantLinks

                  return (
                    <div key={restaurant.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`restaurantLink-${restaurant.id}`}
                        checked={isLinked}
                        onCheckedChange={(checked) => toggleRestaurantLink(restaurant.id, checked === true)}
                      />
                      <Label htmlFor={`restaurantLink-${restaurant.id}`} className="font-normal flex-1">
                        {restaurant.name}
                      </Label>
                      {isLinked && (
                        <Select
                          value={String(restaurantLinks[restaurant.id])}
                          onValueChange={(value) => setRestaurantLinkRepresentative(restaurant.id, Number(value))}
                        >
                          <SelectTrigger size="sm" className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {representatives.map((representative, index) => (
                              <SelectItem key={index} value={String(index)}>
                                {representative.fullName || `Representative ${index + 1}`}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {errorMessage && (
              <p role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}

            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : 'Create supplier'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
