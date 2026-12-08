import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'helpdesk.jwt'
export const USER_STORAGE_KEY = 'helpdesk.user'
export const AUTH_SESSION_EXPIRED_EVENT = 'helpdesk:session-expired'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'https://localhost:7002').replace(/\/$/, '')

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  if (!apiBaseUrl) {
    throw new Error('Set VITE_API_BASE_URL to your ASP.NET Core API origin.')
  }

  if (!config.skipAuth) {
    const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.skipAuth) {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
      window.sessionStorage.removeItem(USER_STORAGE_KEY)
      window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT))
    }
    return Promise.reject(error)
  },
)

export default apiClient
