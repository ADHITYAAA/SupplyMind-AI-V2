import { useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import NavIcon from './NavIcon'
import HoverMenu from '../ui/HoverMenu'

export default function Topbar() {
  const { user, logout } = useAuth()
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const navigate = useNavigate()

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-paper-raised px-6">
      <div />

      <div className="flex items-center gap-3">
        <HoverMenu
          width="w-96"
          trigger={
            <button
              className="relative flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white text-ink-soft transition-colors hover:text-ink"
              aria-label="Notifications"
            >
              <NavIcon name="bell" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brick px-1 text-[10px] font-semibold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          }
        >
          <div className="rounded-lg border border-line bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="font-display text-sm font-semibold">Notifications</p>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="text-xs font-medium text-signal hover:underline">
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-ink-soft">No notifications yet.</p>
              )}
              {notifications.map((n) => (
                <button
                  key={n._id}
                  onClick={() => !n.isRead && markAsRead(n._id)}
                  className={`block w-full border-b border-line px-4 py-3 text-left transition-colors last:border-0 hover:bg-paper ${
                    n.isRead ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink">{n.title}</p>
                    {!n.isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-soft">{n.message}</p>
                  <p className="mt-1 text-[11px] text-ink-faint">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </HoverMenu>

        <HoverMenu
          width="w-52"
          trigger={
            <button className="flex items-center gap-2 rounded-md border border-line bg-white px-2.5 py-1.5 transition-colors hover:bg-paper">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-white">
                {user?.fullName?.[0]?.toUpperCase() || '?'}
              </span>
              <span className="text-sm font-medium text-ink">{user?.fullName}</span>
            </button>
          }
        >
          <div className="rounded-lg border border-line bg-white shadow-lg">
            <div className="border-b border-line px-3.5 py-3">
              <p className="text-sm font-medium text-ink">{user?.fullName}</p>
              <p className="text-xs text-ink-soft">{user?.role}</p>
            </div>
            <button
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-sm text-brick transition-colors hover:bg-brick-soft"
            >
              <NavIcon name="logout" className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </HoverMenu>
      </div>
    </header>
  )
}
