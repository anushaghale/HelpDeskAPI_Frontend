import { useEffect, useState } from 'react'
import userService from '../services/userService'
import { getApiErrorMessage } from '../utils/apiError'

export default function useUsers(refreshKey = 0, enabled = true) {
  const requestKey = `${enabled}:${refreshKey}`
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!enabled) return undefined

    const controller = new AbortController()
    userService
      .list(controller.signal)
      .then((users) => {
        if (!Array.isArray(users)) {
          throw new Error('The user API returned an invalid response.')
        }
        setResult({ requestKey, users, error: '' })
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setResult({
            requestKey,
            users: [],
            error: getApiErrorMessage(requestError),
          })
        }
      })

    return () => controller.abort()
  }, [enabled, requestKey])

  const current = result?.requestKey === requestKey ? result : null
  return {
    users: current?.users ?? [],
    loading: enabled && !current,
    error: current?.error ?? '',
  }
}
