import { useEffect, useState } from "react"

/** Returns the current timestamp, refreshed every minute. */
export function useTime(intervalMs = 60_000) {
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
      // Update now with the current time every intervalMs
      const id = setInterval(() => setNow(Date.now()), intervalMs)

      // Clean up the timer when the component unmounts or the interval changes
      return () => clearInterval(id)
    }, [intervalMs])

    return now
}