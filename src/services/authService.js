import apiClient from './apiClient'

const authService = {
  async login(credentials) {
    const { data } = await apiClient.post('/api/User/Login', credentials, {
      skipAuth: true,
    })
    return data
  },

  async forgotPassword(email) {
    const { data } = await apiClient.post('/api/User/forgot-password', { email }, { skipAuth: true })
    return data
  },

  async resetPassword(payload) {
    const { data } = await apiClient.post('/api/User/reset-password', payload, { skipAuth: true })
    return data
  },

  async register(user) {
    const { data } = await apiClient.post('/api/User', user, {
      skipAuth: true,
    })
    return data
  },
}

export default authService
