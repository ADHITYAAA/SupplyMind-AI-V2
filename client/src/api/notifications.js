import client from './client'

export const notificationsApi = {
  list: (params) => client.get('/notifications', { params }).then((res) => res.data),
  unreadCount: () => client.get('/notifications/unread-count').then((res) => res.data),
  markAsRead: (id) => client.patch(`/notifications/${id}/read`).then((res) => res.data),
  markAllAsRead: () => client.patch('/notifications/read-all').then((res) => res.data)
}
