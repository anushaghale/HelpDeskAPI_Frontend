
import { useCallback, useEffect, useState } from 'react'
import {
  ClipboardList,
  LoaderCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'

import auditService from '../../services/auditService'
import { getApiErrorMessage } from '../../utils/apiError'

// Convert stored JSON into an object.
function parseAuditValues(values) {
  if (!values) return {}

  if (typeof values === 'object') {
    return values
  }

  try {
    return JSON.parse(values)
  } catch {
    return {}
  }
}

// Make field names readable.
function formatFieldName(key) {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/Id$/, ' ID')
    .replace(/^./, character => character.toUpperCase())
}

// Make values readable.
function formatAuditValue(value) {
  if (value === null || value === undefined) return '—'

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }

  if (value === 'InProgress') {
    return 'In Progress'
  }

  if (typeof value === 'object') {
    return JSON.stringify(value)
  }

  return String(value)
}

// Compare old and new values and return only changed fields.
function getChangedFields(oldValues, newValues) {
  const oldData = parseAuditValues(oldValues)
  const newData = parseAuditValues(newValues)

  const keys = new Set([
    ...Object.keys(oldData),
    ...Object.keys(newData),
  ])

  return [...keys]
    .filter(key => {
      return JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])
    })
    .map(key => ({
      field: formatFieldName(key),
      previous: oldData[key],
      updated: newData[key],
    }))
}

// Display only actual changes.
function ChangedValues({ log }) {
  const changes = getChangedFields(log.oldValues, log.newValues)

  if (!changes.length) return null

  return (
    <details className="mt-4">
      <summary className="cursor-pointer text-sm font-semibold text-violet-600 hover:text-violet-700">
        View changes ({changes.length})
      </summary>

      <div className="mt-3 space-y-3">
        {changes.map(change => (
          <div
            key={change.field}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3"
          >
            <p className="mb-2 font-semibold text-slate-700">
              {change.field}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-rose-100 px-3 py-1.5 text-xs font-medium text-rose-700">
                {formatAuditValue(change.previous)}
              </span>

              <span className="text-slate-400">→</span>

              <span className="rounded-md bg-emerald-100 px-3 py-1.5 text-xs font-medium text-emerald-700">
                {formatAuditValue(change.updated)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </details>
  )
}

export default function AuditLogsPage() {
  const [filters, setFilters] = useState({
    action: '',
    entityType: '',
    userId: '',
  })

  const [page, setPage] = useState(1)

  const [result, setResult] = useState({
    data: [],
    totalPages: 1,
    totalRecords: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params = {
        page,
        pageSize: 20,
      }

      Object.entries(filters).forEach(([key, value]) => {
        if (value.trim()) {
          params[key] = value.trim()
        }
      })

      const response = await auditService.getLogs(params)

      setResult({
        data: response.data || [],
        totalPages: response.totalPages || 1,
        totalRecords: response.totalRecords || 0,
      })
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => {
    load()
  }, [load])

  const updateFilter = (key, value) => {
    setFilters(current => ({
      ...current,
      [key]: value,
    }))

    setPage(1)
  }

  const formatDate = date => {
    if (!date) return '—'

    return new Date(date).toLocaleString()
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-3">
              <ClipboardList className="h-6 w-6 text-violet-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Activity History
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Track and review system activities.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-slate-500">
          Total activity records
        </p>

        <p className="mt-2 text-3xl font-bold text-slate-900">
          {result.totalRecords}
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-semibold text-slate-800">
          Filter activity
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">
              Action
            </label>

            <input
              type="text"
              value={filters.action}
              onChange={e => updateFilter('action', e.target.value)}
              placeholder="e.g. TicketCreated"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">
              Entity Type
            </label>

            <input
              type="text"
              value={filters.entityType}
              onChange={e => updateFilter('entityType', e.target.value)}
              placeholder="e.g. Ticket"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">
              User ID
            </label>

            <input
              type="number"
              min="1"
              value={filters.userId}
              onChange={e => updateFilter('userId', e.target.value)}
              placeholder="Enter user ID"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={() => {
              setFilters({
                action: '',
                entityType: '',
                userId: '',
              })
              setPage(1)
            }}
            className="text-sm font-medium text-violet-600 hover:text-violet-700"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Activity Records */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Recent Activities
          </h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />

            <p className="mt-3 text-sm text-slate-500">
              Loading activity history...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <AlertCircle className="h-8 w-8 text-red-500" />

            <p className="mt-3 text-sm font-medium text-red-600">
              {error}
            </p>

            <button
              onClick={load}
              className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
            >
              Try again
            </button>
          </div>
        ) : result.data.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />

            <p className="mt-3 font-medium text-slate-700">
              No activity records found
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {result.data.map(log => (
              <div key={log.id} className="p-5 transition hover:bg-slate-50">

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-700">
                        {log.action}
                      </span>

                      {log.entityType && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          {log.entityType}
                        </span>
                      )}

                      {log.entityId != null && (
                        <span className="text-xs text-slate-400">
                          ID: {log.entityId}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm text-slate-700">
                      {log.description || 'No description available.'}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>
                        By: {log.userName || 'System'}
                      </span>

                      {log.userId != null && (
                        <span>
                          User ID: {log.userId}
                        </span>
                      )}

                      {log.ticketId != null && (
                        <span>
                          Ticket ID: {log.ticketId}
                        </span>
                      )}
                    </div>

                    {/* Clean changed fields */}
                    <ChangedValues log={log} />

                  </div>

                  <span className="shrink-0 text-xs text-slate-400">
                    {formatDate(log.createdAt)}
                  </span>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && !error && result.data.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Page {page} of {result.totalPages}
            {' · '}
            {result.totalRecords} records
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(current => Math.max(1, current - 1))}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              onClick={() => setPage(current => Math.min(result.totalPages, current + 1))}
              disabled={page >= result.totalPages}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
