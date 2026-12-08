import apiClient from './apiClient'

const userService = {
  async list(signal) {
    const { data } = await apiClient.get('/api/User', { signal })
    return data
  },

  async listTechnicians(signal) {
    const { data } = await apiClient.get('/api/User/technicians', { signal })
    return data
  },

  async getById(id) {
    const { data } = await apiClient.get(`/api/User/${encodeURIComponent(id)}`)
    return data
  },

  async createTechnician(user) {
    const { data } = await apiClient.post('/api/User/technicians', user)
    return data
  },

  async create(user) {
    const { data } = await apiClient.post('/api/User', user)
    return data
  },

  async update(id, user) {
    const { data } = await apiClient.put(
      `/api/User/${encodeURIComponent(id)}`,
      user,
    )
    return data
  },

  async remove(id) {
    await apiClient.delete(`/api/User/${encodeURIComponent(id)}`)
  },
}

export default userService
