import { useEffect, useState } from 'react'
import ticketService from '../services/ticketService'
import { getApiErrorMessage } from '../utils/apiError'

export default function useTickets({ page, pageSize, status, refreshKey }) {
  const requestKey = JSON.stringify([page, pageSize, status, refreshKey])
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    ticketService
      .list({ page, pageSize, status, signal: controller.signal })
      .then((response) => {
        setResult({ requestKey, response, error: '' })
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setResult({
            requestKey,
            response: null,
            error: getApiErrorMessage(requestError),
          })
        }
      })
    return () => controller.abort()
  }, [page, pageSize, status, requestKey])

  const currentResult = result?.requestKey === requestKey ? result : null
  const response = currentResult?.response

  return {
    data: response?.data ?? [],
    currentPage: response?.currentPage ?? page,
    pageSize: response?.pageSize ?? pageSize,
    totalRecords: response?.totalRecords ?? 0,
    totalPages: response?.totalPages ?? 0,
    loading: !currentResult,
    error: currentResult?.error ?? '',
  }
}
