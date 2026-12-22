import { useEffect, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { notificationsApi } from '../../api/notifications'
import Spinner from '../ui/Spinner'
import EmptyState from '../ui/EmptyState'

export default function ActivityFeed({ limit = 6 }) {
  const [items, setItems] = useState(null)

  useEffect(() => {
    notificationsApi
      .list({ limit })
      .then((res) => setItems(res.notifications))
      .catch(() => setItems([]))
  }, [limit])

  if (items === null) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner />
      </div>
    )
  }

  if (items.length === 0) {
    return <EmptyState title="No recent activity" description="Notifications will appear here as things happen." />
  }

  return (
    <div className="flex flex-col divide-y divide-line">
      {items.map((n) => (
        <div key={n._id} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
          <div className="min-w-0">
            <p className="text-sm text-ink">{n.message}</p>
            <p className="text-[11px] text-ink-faint">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
