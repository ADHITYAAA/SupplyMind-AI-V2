const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/*
  Groups records by the month of a date field into the last `months`
  calendar months (oldest first), counting how many records fall in
  each. Used for trend charts built from real record timestamps
  rather than any invented time-series data.
*/
export function groupByMonth(records, dateField, months = 6) {
  const now = new Date()
  const buckets = []

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({ year: d.getFullYear(), month: d.getMonth(), label: MONTH_LABELS[d.getMonth()], value: 0 })
  }

  records.forEach((record) => {
    const raw = record[dateField]
    if (!raw) return
    const d = new Date(raw)
    if (Number.isNaN(d.getTime())) return
    const bucket = buckets.find((b) => b.year === d.getFullYear() && b.month === d.getMonth())
    if (bucket) bucket.value += 1
  })

  return buckets
}

/*
  Groups records by a (possibly nested) field's display value and
  returns the top N by count, descending.
*/
export function topByField(records, getLabel, limit = 5) {
  const counts = new Map()

  records.forEach((record) => {
    const label = getLabel(record)
    if (!label) return
    counts.set(label, (counts.get(label) || 0) + 1)
  })

  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
}

/*
  Like groupByMonth, but sums a numeric field (e.g. invoice totals)
  instead of counting records.
*/
export function sumByMonth(records, dateField, amountField, months = 6) {
  const now = new Date()
  const buckets = []

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({ year: d.getFullYear(), month: d.getMonth(), label: MONTH_LABELS[d.getMonth()], value: 0 })
  }

  records.forEach((record) => {
    const raw = record[dateField]
    if (!raw) return
    const d = new Date(raw)
    if (Number.isNaN(d.getTime())) return
    const bucket = buckets.find((b) => b.year === d.getFullYear() && b.month === d.getMonth())
    if (bucket) bucket.value += record[amountField] || 0
  })

  return buckets
}
