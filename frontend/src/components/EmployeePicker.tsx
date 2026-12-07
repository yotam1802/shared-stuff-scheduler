import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import type { Employee, EmployeeId } from '../types/booking'
import { Avatar } from './Avatar'

interface Props {
  employees: Employee[]
  selected: Employee | undefined
  onSelect: (id: EmployeeId) => void
}

/** Compact dropdown that simulates who is using the app (mock; no authentication). */
export function EmployeePicker({ employees, selected, onSelect }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!selected) return null

  return (
    <div className="employee-picker" ref={rootRef}>
      <button
        type="button"
        className="employee-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Acting as ${selected.name}. Change employee`}
        onClick={() => setOpen((o) => !o)}
      >
        <Avatar name={selected.name} />
        <span className="employee-name">{selected.name}</span>
        <ChevronDown size={14} aria-hidden />
      </button>

      {open && (
        <ul className="employee-menu" role="listbox" aria-label="Employee">
          {employees.map((employee) => (
            <li key={employee.id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={employee.id === selected.id}
                className="employee-option"
                onClick={() => {
                  onSelect(employee.id)
                  setOpen(false)
                }}
              >
                <Avatar name={employee.name} />
                <span className="employee-name">{employee.name}</span>
                {employee.id === selected.id && <Check size={16} aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
