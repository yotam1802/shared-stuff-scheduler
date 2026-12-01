import { useState } from 'react'
import {
  addDays,
  formatWeekRange,
  formatWeekYear,
  mondayOf,
  todayDate,
} from '../utils/dates'

export function useCalendar() {
  const [weekStart, setWeekStart] = useState(() => mondayOf(todayDate()))

  // Generate the displayed workweek (Monday–Friday).
  const days = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i))
  
  // Saturday is the exclusive upper boundary for reservation filtering.
  const weekEndExclusive = addDays(weekStart, 5)

  const weekLabel = formatWeekRange(weekStart, days[4])
  const weekYear = formatWeekYear(weekStart, days[4])

  return {
    weekStart,
    weekEndExclusive,
    days,
    weekLabel,
    weekYear,
    previousWeek: () => setWeekStart((w) => addDays(w, -7)),
    nextWeek: () => setWeekStart((w) => addDays(w, 7)),
    goToToday: () => setWeekStart(mondayOf(todayDate())),
    goToDate: (date: string) => setWeekStart(mondayOf(date)),
  }
}
