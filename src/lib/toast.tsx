import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ApiError } from '@/lib/api-client'

type ToastVariant = 'default' | 'destructive'

interface ToastItem {
  id: number
  message: string
  variant: ToastVariant
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void
  showErrorToast: (error: unknown, fallback: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const DISMISS_AFTER_MS = 5000

let nextToastId = 0

// Reads the backend's Error shape (code + message) off a failed request the same way every
// page used to do it inline - the message is already user-facing text written server-side in
// <Domain>Errors, so we just surface it verbatim instead of guessing our own wording.
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return (error.body as { message?: string } | undefined)?.message ?? fallback
  }
  if (error) {
    return 'Something went wrong. Please try again.'
  }
  return fallback
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'default') => {
      const id = nextToastId++
      setToasts((current) => [...current, { id, message, variant }])
      setTimeout(() => dismiss(id), DISMISS_AFTER_MS)
    },
    [dismiss],
  )

  const showErrorToast = useCallback(
    (error: unknown, fallback: string) => showToast(getErrorMessage(error, fallback), 'destructive'),
    [showToast],
  )

  return (
    <ToastContext.Provider value={{ showToast, showErrorToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="alert"
            onClick={() => dismiss(toast.id)}
            className={cn(
              'animate-in fade-in slide-in-from-bottom-2 cursor-pointer rounded-lg border px-4 py-3 text-sm shadow-lg',
              toast.variant === 'destructive'
                ? 'border-destructive/30 bg-destructive/10 text-destructive'
                : 'border-border bg-card text-card-foreground',
            )}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
