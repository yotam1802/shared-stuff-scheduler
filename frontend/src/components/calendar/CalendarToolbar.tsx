import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { DatePicker } from '../DatePicker'

interface Props {
  weekStart: string
  weekLabel: string
  weekYear: string
  onPreviousWeek: () => void
  onNextWeek: () => void
  onToday: () => void
  onGoToDate: (date: string) => void
}

export function CalendarToolbar({
  weekStart,
  weekLabel,
  weekYear,
  onPreviousWeek,
  onNextWeek,
  onToday,
  onGoToDate,
}: Props) {
  return (
    <div className="toolbar">
      <div>
        <h1>
          <DatePicker
            className="week-picker"
            value={weekStart}
            label="Jump to week"
            onChange={onGoToDate}
          >
            <span>{weekLabel}</span>
            <ChevronDown size={22} strokeWidth={2.25} aria-hidden />
          </DatePicker>
        </h1>

        <p className="muted toolbar-subtitle">{weekYear} · Mountain Time</p>
      </div>

      <div className="toolbar-actions">
        <button type="button" className="btn" onClick={onToday}>
          Today
        </button>

        <button
          type="button"
          className="btn btn-icon"
          aria-label="Previous week"
          onClick={onPreviousWeek}
        >
          <ChevronLeft size={18} aria-hidden />
        </button>

        <button
          type="button"
          className="btn btn-icon"
          aria-label="Next week"
          onClick={onNextWeek}
        >
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}