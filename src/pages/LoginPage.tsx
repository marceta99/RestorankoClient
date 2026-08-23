import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useLocation, useNavigate, type Location } from 'react-router'
import { ArrowRight, Mail } from 'lucide-react'
import { login } from '@/auth/authApi'
import { setAuthToken } from '@/auth/token'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Testimonial } from '@/components/auth/Testimonial'
import { PasswordInput } from '@/components/auth/PasswordInput'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { showErrorToast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const from = (location.state as { from?: Location } | null)?.from?.pathname ?? '/'

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuthToken(data.accessToken)
      navigate(from, { replace: true })
    },
    onError: (error) => showErrorToast(error, 'Login failed.'),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate({ email, password })
  }

  return (
    <AuthLayout
      headline="Procurement, simplified for every restaurant."
      subtitle="Manage suppliers, catalog pricing and orders across all your locations — in one place."
      brandExtra={
        <Testimonial
          quote="We cut our weekly ordering time in half and finally have pricing we can trust across restaurants."
          name="Marco Bianchi"
          role="Owner, Bella Cucina Group"
        />
      }
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="font-heading text-2xl font-semibold">Welcome back</h2>
        <p className="text-sm text-muted-foreground">Sign in to your Restoranko account</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              className="h-10 pl-8"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
          </div>
          <PasswordInput
            id="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <Button type="submit" size="lg" className="h-10" disabled={mutation.isPending}>
          {mutation.isPending ? 'Signing in…' : 'Sign in'}
          {!mutation.isPending && <ArrowRight data-icon="inline-end" />}
        </Button>
      </form>
    </AuthLayout>
  )
}
