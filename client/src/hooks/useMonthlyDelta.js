import { useEffect, useState } from 'react'

/*
  Computes a genuine month-over-month delta from real record
  timestamps: how many records were created this calendar month
  vs last calendar month. This is NOT a fabricated trend number —
  it's derived entirely from actual createdAt values already
  returned by the list endpoint.

  fetchRecords should return a promise resolving to an array of
  records, each with a createdAt (or other) date field.
*/
export function useMonthlyDelta(fetchRecords, dateField = 'createdAt') {
  const [delta, setDelta] = useState(null)

  useEffect(() => {
    let cancelled = false

    fetchRecords()
      .then((records) => {
        if (cancelled) return

        const now = new Date()
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)

        let current = 0
        let previous = 0

        records.forEach((record) => {
          const raw = record[dateField]
          if (!raw) return
          const d = new Date(raw)
          if (Number.isNaN(d.getTime())) return
          if (d >= thisMonthStart) current += 1
          else if (d >= lastMonthStart) previous += 1
        })

        let percent = null
        if (previous > 0) {
          percent = Math.round(((current - previous) / previous) * 100)
        } else if (current > 0) {
          percent = null // no previous-month baseline — showing a % would be misleading noise
        }

        /*
          Real weekly trend for the sparkline: cumulative record count
          at the end of each of the last 8 weeks, computed from the
          same real timestamps — not fabricated.
        */
        const weeks = 8
        const msPerWeek = 7 * 24 * 60 * 60 * 1000
        const sortedTimes = records
          .map((r) => new Date(r[dateField]))
          .filter((d) => !Number.isNaN(d.getTime()))
          .sort((a, b) => a - b)

        const trend = []
        for (let i = weeks - 1; i >= 0; i--) {
          const cutoff = new Date(now.getTime() - i * msPerWeek)
          trend.push(sortedTimes.filter((d) => d <= cutoff).length)
        }

        setDelta({ current, previous, percent, trend })
      })
      .catch(() => setDelta(null))

    return () => {
      cancelled = true
    }
    // Intentionally runs once — fetchRecords is typically an inline
    // function per dashboard mount, not a stable reference to depend on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return delta
}
