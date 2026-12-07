import { useEffect, useState } from 'react'
import { bookingApi } from '../services/bookingApi'
import type { Employee, EmployeeId } from '../types/booking'

const STORAGE_KEY = 'shared-stuff-scheduler:employee-id'

function readStoredId(): EmployeeId | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === null ? null : Number(stored)
  } catch {
    return null
  }
}

/** Loads mock employees and tracks the selected one, simulating the signed-in user. */
export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [selectedId, setSelectedId] = useState<EmployeeId | null>(readStoredId)

  useEffect(() => {
    let cancelled = false

    bookingApi
      .getEmployees()
      .then((data) => {
        if (!cancelled) setEmployees(data)
      })
      .catch(() => {
        // The picker stays empty; booking is disabled until employees load.
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Fall back to the first employee if nothing valid is stored.
  const selected = employees.find((employee) => employee.id === selectedId) ?? employees[0]

  function select(id: EmployeeId) {
    setSelectedId(id)
    try {
      localStorage.setItem(STORAGE_KEY, String(id))
    } catch {
      // Persistence is best-effort.
    }
  }

  return { items: employees, selected, select }
}
