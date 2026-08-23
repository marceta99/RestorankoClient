import { useMemo, useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import { ArrowRight, Check, Circle } from 'lucide-react'
import { activateProfile } from '@/auth/authApi'
import { setAuthToken } from '@/auth/token'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { OnboardingSteps } from '@/components/auth/OnboardingSteps'
import { PasswordInput } from '@/components/auth/PasswordInput'

const ONBOARDING_STEPS = ['Account created', 'Set your password', 'Start ordering']

const PASSWORD_RULES = [
  { label: 'At least 10 characters', test: (value: string) => value.length >= 10 },
  { label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { label: 'One number or symbol', test: (value: string) => /[0-9\W]/.test(value) },
]

export function ActivateAccountPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMismatch, setPasswordMismatch] = useState(false)
  const { showErrorToast } = useToast()

  const ruleResults = useMemo(
    () => PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(newPassword) })),
    [newPassword]
  )
  const passwordMeetsRules = ruleResults.every((rule) => rule.met)

  const mutation = useMutation({
    mutationFn: activateProfile,
    onSuccess: (data) => {
      setAuthToken(data.accessToken)
      navigate('/', { replace: true })
    },
    onError: (error) => showErrorToast(error, 'Activation failed.'),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (newPassword !== confirmPassword) {
      setPasswordMismatch(true)
      return
    }
    setPasswordMismatch(false)

    if (!token || !passwordMeetsRules) return
    mutation.mutate({ token, newPassword })
  }

  if (!token) {
    return (
      <AuthLayout headline="Invalid activation link">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-heading text-2xl font-semibold">Invalid link</h2>
          <p className="text-sm text-muted-foreground">
            This activation link is missing its token. Please use the link from your invite email.
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      headline="You've been invited to join Restoranko."
      subtitle="Set a password to activate your account and start managing orders."
      brandExtra={<OnboardingSteps steps={ONBOARDING_STEPS} activeStep={1} />}
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="font-heading text-2xl font-semibold">Activate your account</h2>
        <p className="text-sm text-muted-foreground">Choose a password to finish setting up your account.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="newPassword">New password</Label>
          <PasswordInput
            id="newPassword"
            required
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <PasswordInput
            id="confirmPassword"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </div>

        <ul className="flex flex-col gap-1.5">
          {ruleResults.map((rule) => (
            <li
              key={rule.label}
              className={cn(
                'flex items-center gap-2 text-xs',
                rule.met ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              {rule.met ? (
                <Check className="size-3.5" strokeWidth={2.5} />
              ) : (
                <Circle className="size-3.5" />
              )}
              {rule.label}
            </li>
          ))}
        </ul>

        {passwordMismatch && (
          <p role="alert" className="text-destructive text-sm">
            Passwords do not match.
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="h-10"
          disabled={mutation.isPending || !passwordMeetsRules || !confirmPassword}
        >
          {mutation.isPending ? 'Activating…' : 'Activate account'}
          {!mutation.isPending && <ArrowRight data-icon="inline-end" />}
        </Button>

        <p className="text-center text-xs text-muted-foreground">This invite link expires in 7 days.</p>
      </form>
    </AuthLayout>
  )
}
