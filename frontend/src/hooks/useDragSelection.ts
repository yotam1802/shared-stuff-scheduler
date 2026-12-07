import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { BookingSlot } from '../types/booking'
import {
  DAY_START_MINUTES,
  SLOT_COUNT,
  SLOT_MINUTES,
  slotAtOffset,
} from '../utils/calendarTime'
import { dateTimeToMs, minutesToTime } from '../utils/dates'

interface Drag {
  date: string
  anchor: number // Slot index where the drag started
  current: number // Slot index under the pointer
}

export interface DragSelection {
  date: string
  startSlot: number
  endSlot: number // Exclusive
}

const slotStartTime = (slot: number) => minutesToTime(DAY_START_MINUTES + slot * SLOT_MINUTES)

/** Lets users drag across a day column to select a range of 30-minute slots. */
export function useDragSelection(now: number, onSelect: (slot: BookingSlot) => void) {
  const [drag, setDrag] = useState<Drag | null>(null)
  const dragRef = useRef<Drag | null>(null)

  function update(next: Drag | null) {
    dragRef.current = next
    setDrag(next)
  }

  // Cancel the selection with Escape.
  useEffect(() => {
    if (!drag) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') update(null)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drag])

  const isPast = (date: string, slot: number) => dateTimeToMs(date, slotStartTime(slot)) < now

  // Slot under the pointer, relative to the top of the day column.
  const slotFromEvent = (event: PointerEvent<HTMLElement>) =>
    slotAtOffset(event.clientY - event.currentTarget.getBoundingClientRect().top)

  function columnProps(date: string) {
    return {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (event.button !== 0 || (event.target as Element).closest('.reservation-card')) return

        const slot = slotFromEvent(event)
        if (isPast(date, slot)) return

        // Touch is limited to taps so the calendar can still scroll.
        if (event.pointerType !== 'touch') event.currentTarget.setPointerCapture(event.pointerId)
        update({ date, anchor: slot, current: slot })
      },

      onPointerMove(event: PointerEvent<HTMLElement>) {
        const active = dragRef.current
        if (!active || active.date !== date || event.pointerType === 'touch') return

        // Keep the selection out of the past.
        let current = slotFromEvent(event)
        while (current < SLOT_COUNT - 1 && isPast(date, current)) current++

        if (current !== active.current) update({ ...active, current })
      },

      onPointerUp() {
        const active = dragRef.current
        if (!active || active.date !== date) return

        const startSlot = Math.min(active.anchor, active.current)
        const endSlot = Math.max(active.anchor, active.current) + 1

        update(null)
        onSelect({ date, startTime: slotStartTime(startSlot), endTime: slotStartTime(endSlot) })
      },

      onPointerCancel() {
        update(null)
      },
    }
  }

  const selection: DragSelection | null = drag && {
    date: drag.date,
    startSlot: Math.min(drag.anchor, drag.current),
    endSlot: Math.max(drag.anchor, drag.current) + 1,
  }

  return { selection, columnProps }
}
