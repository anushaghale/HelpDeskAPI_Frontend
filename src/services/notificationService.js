import apiClient from './apiClient'

const notificationService = {
  async getAll(params = {}) {
    const { data } = await apiClient.get('/api/Notifications', { params })
    return data
  },
  async getUnreadCount() {
    const { data } = await apiClient.get('/api/Notifications/unread-count')
    return data.unreadCount ?? 0
  },
  async markRead(id) {
    await apiClient.post(`/api/Notifications/${id}/read`)
  },
  async markAllRead() {
    await apiClient.post('/api/Notifications/read-all')
  },
}
export default notificationService
