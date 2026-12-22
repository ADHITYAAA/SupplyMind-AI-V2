import { useEffect, useMemo, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { notificationsApi } from '../api/notifications'
import { useNotifications } from '../context/NotificationContext'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'Low Stock', label: 'Low Stock' },
  { key: 'Shipment Delivered', label: 'Shipments' },
  { key: 'Purchase Order Approved', label: 'Purchase Orders' },
  { key: 'Document Uploaded', label: 'Documents' }
]

export default function Notifications() {
  const { markAsRead, markAllAsRead, refresh: refreshBadge } = useNotifications()
  const [tab, setTab] = useState('all')
  const [items, setItems] = useState(null)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)

  const params = useMemo(() => {
    if (tab === 'all') return {}
    if (tab === 'unread') return { isRead: 'false' }
    return { type: tab }
  }, [tab])

  useEffect(() => {
    setPage(1)
  }, [tab])

  useEffect(() => {
    setItems(null)
    notificationsApi
      .list({ ...params, page, limit: 20 })
      .then((res) => {
        setItems(res.notifications)
        setPagination(res.pagination)
      })
      .catch(() => setItems([]))
  }, [params, page])

  async function handleRead(notification) {
    if (notification.isRead) return
    await markAsRead(notification._id)
    setItems((prev) => prev.map((n) => (n._id === notification._id ? { ...n, isRead: true } : n)))
  }

  async function handleMarkAllRead() {
    await markAllAsRead()
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
    refreshBadge()
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Stay updated with important alerts."
        actions={
          <Button variant="ghost" onClick={handleMarkAllRead}>
            Mark all read
          </Button>
        }
      />

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${
              tab === t.key ? 'border-signal text-ink' : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {items === null && (
        <div className="flex justify-center py-16">
          <Spinner className="h-6 w-6" />
        </div>
      )}

      {items && items.length === 0 && (
        <EmptyState title="Nothing here" description="No notifications match this filter." />
      )}

      {items && items.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          {items.map((n) => (
            <button
              key={n._id}
              onClick={() => handleRead(n)}
              className={`flex w-full items-start gap-3 border-b border-line px-5 py-4 text-left last:border-0 hover:bg-paper ${
                n.isRead ? 'opacity-60' : ''
              }`}
            >
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.isRead ? 'bg-line' : 'bg-signal'}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  <span className="shrink-0 text-xs text-ink-faint">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-ink-soft">{n.message}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  )
}
