import { useEffect } from 'react'
import { AlertCircle, CircleCheck, X } from 'lucide-react'
import type { ToastState } from '../types/booking'

interface Props {
  toast: ToastState | null
  onDismiss: () => void
}

const TOAST_DURATION_MS = 5000

export function Toast({ toast, onDismiss }: Props) {
  useEffect(() => {
    if (!toast) return

    // Automatically dismiss the toast after five seconds.
    const timeoutId = setTimeout(onDismiss, TOAST_DURATION_MS)

    return () => clearTimeout(timeoutId)
  }, [toast, onDismiss])

  const Icon = toast?.kind === 'success' ? CircleCheck : AlertCircle

  return (
    <div className="toast-region" role="status">
      {toast && (
        <div className={`toast toast-${toast.kind}`}>
          <Icon className="toast-icon" size={22} color="#fff" aria-hidden />

          <span>{toast.message}</span>

          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss notification"
            onClick={onDismiss}
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}