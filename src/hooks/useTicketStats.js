import { useEffect, useState } from 'react'
import ticketService from '../services/ticketService'
import { getApiErrorMessage } from '../utils/apiError'

export default function useTicketStats(refreshKey) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      try {
        setStats(await ticketService.counts(controller.signal))
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError))
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [refreshKey])

  return { stats, loading, error }
}
