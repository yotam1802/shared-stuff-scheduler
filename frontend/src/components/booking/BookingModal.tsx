import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  open: boolean
  title: string
  busy: boolean
  onClose: () => void
  children: ReactNode
}

/** Displays a modal using the browser's native dialog element. */
export function BookingModal({ open, title, busy, onClose, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    // Synchronize the native dialog with the open prop.
    if (open && !dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      aria-labelledby="drawer-title"
      onCancel={(event) => {
        event.preventDefault()

        if (!busy) {
          onClose()
        }
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose()
        }
      }}
    >
      {open && (
        <div className="drawer-panel">
          <header className="drawer-header">
            <h2 id="drawer-title">{title}</h2>

            <button
              type="button"
              className="icon-button"
              aria-label="Close"
              disabled={busy}
              onClick={onClose}
            >
              <X size={20} aria-hidden />
            </button>
          </header>

          {children}
        </div>
      )}
    </dialog>
  )
}