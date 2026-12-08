import { useCallback, useEffect, useMemo, useState } from 'react'
import authService from '../services/authService'
import {
  AUTH_SESSION_EXPIRED_EVENT,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../services/apiClient'
import { createAuthSession, decodeJwtPayload } from '../utils/jwt'
import AuthContext from './contextInstance'

function clearStoredSession() {
  window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  window.sessionStorage.removeItem(USER_STORAGE_KEY)
}

function restoreSession() {
  const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
  const storedUser = window.sessionStorage.getItem(USER_STORAGE_KEY)

  if (!token || !storedUser) {
    clearStoredSession()
    return null
  }

  try {
    const user = JSON.parse(storedUser)
    const claims = decodeJwtPayload(token)
    if (!claims || Number(claims.exp) * 1000 <= Date.now()) {
      clearStoredSession()
      return null
    }

    return createAuthSession(token, user)
  } catch {
    clearStoredSession()
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(restoreSession)

  const logout = useCallback(() => {
    clearStoredSession()
    setSession(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const response = await authService.login({ email, password })
    const nextSession = createAuthSession(response.token, response.user)

    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, nextSession.token)
    window.sessionStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        id: nextSession.user.id,
        name: nextSession.user.name,
        email: nextSession.user.email,
      }),
    )
    setSession(nextSession)
    return nextSession.user
  }, [])

  useEffect(() => {
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, logout)
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, logout)
  }, [logout])

  useEffect(() => {
    if (!session) return undefined

    let timerId
    const checkExpiry = () => {
      const remaining = session.expiresAt - Date.now()
      if (remaining <= 0) {
        logout()
        return
      }
      timerId = window.setTimeout(checkExpiry, Math.min(remaining, 2147483647))
    }

    checkExpiry()
    return () => window.clearTimeout(timerId)
  }, [session, logout])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      loading: false,
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
