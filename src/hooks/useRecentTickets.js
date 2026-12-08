import { useEffect, useState } from 'react'
import ticketService from '../services/ticketService'
import { getApiErrorMessage } from '../utils/apiError'

const RECENT_PAGE_SIZE = 5

export default function useRecentTickets(refreshKey = 0) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const firstPage = await ticketService.list({
          page: 1,
          pageSize: RECENT_PAGE_SIZE,
          status: 'all',
          signal: controller.signal,
        })
        const latestPage =
          firstPage.totalPages > 1
            ? await ticketService.list({
                page: firstPage.totalPages,
                pageSize: RECENT_PAGE_SIZE,
                status: 'all',
                signal: controller.signal,
              })
            : firstPage
        if (!controller.signal.aborted) {
          setResult({ requestKey: refreshKey, data: latestPage.data, error: '' })
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setResult({
            requestKey: refreshKey,
            data: [],
            error: getApiErrorMessage(requestError),
          })
        }
      }
    }

    load()
    return () => controller.abort()
  }, [refreshKey])

  const current = result?.requestKey === refreshKey ? result : null
  return {
    data: current?.data ?? [],
    loading: !current,
    error: current?.error ?? '',
  }
}
