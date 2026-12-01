import type { ReactNode } from 'react'

interface Props {
  value: string
  label: string
  onChange: (date: string) => void
  className?: string
  children: ReactNode
}

/** Opens the native date picker when supported. */
function openPicker(input: HTMLInputElement) {
  try {
    input.showPicker()
  } catch {
    // Fall back to native input behavior if the picker cannot open.
  }
}

/** Provides a custom-styled trigger for the native date picker. */
export function DatePicker({ value, label, onChange, className, children }: Props) {
  return (
    <label className={`date-picker${className ? ` ${className}` : ''}`}>
      {children}
      <input
        type="date"
        aria-label={label}
        value={value}
        onChange={(event) => {
          if (event.target.value) {
            onChange(event.target.value)
          }
        }}
        onClick={(event) => openPicker(event.currentTarget)}
      />
    </label>
  )
}