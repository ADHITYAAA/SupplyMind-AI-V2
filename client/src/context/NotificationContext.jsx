import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { notificationsApi } from '../api/notifications'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { token, isAuthenticated } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [toast, setToast] = useState(null)
  const socketRef = useRef(null)

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const [list, unread] = await Promise.all([
        notificationsApi.list({ limit: 20 }),
        notificationsApi.unreadCount()
      ])
      setNotifications(list.notifications)
      setUnreadCount(unread.unreadCount)
    } catch {
      // Notifications are a nice-to-have; a fetch failure shouldn't break the app.
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated || !token) {
      socketRef.current?.disconnect()
      socketRef.current = null
      setNotifications([])
      setUnreadCount(0)
      return
    }

    refresh()

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token }
    })

    socket.on('notification', (notification) => {
      setNotifications((prev) => [notification, ...prev].slice(0, 50))
      setUnreadCount((prev) => prev + 1)
      setToast(notification)
    })

    socketRef.current = socket

    return () => {
      socket.disconnect()
    }
  }, [isAuthenticated, token, refresh])

  const markAsRead = useCallback(async (id) => {
    await notificationsApi.markAsRead(id)
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }, [])

  const markAllAsRead = useCallback(async () => {
    await notificationsApi.markAllAsRead()
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    setUnreadCount(0)
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, markAsRead, markAllAsRead, refresh, toast, dismissToast }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used within a NotificationProvider')
  return ctx
}
