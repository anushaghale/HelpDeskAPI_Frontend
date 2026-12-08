import { ArrowUpRight, ChartNoAxesCombined } from 'lucide-react'
import { Link } from 'react-router-dom'
import Alert from '../components/common/Alert'
import LoadingState from '../components/common/LoadingState'

const STATUSES = [
  { key: 'pending', label: 'Pending', status: 'Pending', color: '#f59e0b', dot: 'bg-amber-500' },
  { key: 'inProgress', label: 'In progress', status: 'InProgress', color: '#6366f1', dot: 'bg-indigo-500' },
  { key: 'resolved', label: 'Resolved', status: 'Resolved', color: '#10b981', dot: 'bg-emerald-500' },
]

export default function TicketStatusDistribution({
  stats,
  loading,
  error,
  basePath,
  emptyTo,
}) {
  const total = stats?.total ?? 0
  const pendingEnd = total ? (stats.pending / total) * 100 : 0
  const inProgressEnd = total
    ? ((stats.pending + stats.inProgress) / total) * 100
    : 0
  const gradient = total
    ? `conic-gradient(${STATUSES[0].color} 0% ${pendingEnd}%, ${STATUSES[1].color} ${pendingEnd}% ${inProgressEnd}%, ${STATUSES[2].color} ${inProgressEnd}% 100%)`
    : '#e2e8f0'

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.035)]">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Ticket distribution</p>
          <p className="mt-1 text-xs text-slate-500">A live view of your current queue</p>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <ChartNoAxesCombined size={16} />
        </span>
      </div>

      <div className="p-5">
        {error ? (
          <Alert>{error}</Alert>
        ) : loading || !stats ? (
          <LoadingState className="min-h-36" label="Loading ticket distribution" />
        ) : total === 0 ? (
          <div className="py-2">
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-[14px] border-slate-100">
              <span className="text-2xl font-semibold tracking-tight text-slate-300">0</span>
            </div>
            <p className="mt-4 text-center text-sm font-medium text-slate-700">Your queue is clear</p>
            <p className="mt-1 text-center text-xs text-slate-500">Ticket status breakdown will appear here.</p>
            {emptyTo && (
              <Link
                className="mx-auto mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                to={emptyTo}
              >
                Create your first ticket <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div
              aria-label={`Ticket status distribution: ${STATUSES.map(({ key, label }) => `${label} ${stats[key]}`).join(', ')}`}
              className="relative h-32 w-32 shrink-0 rounded-full"
              role="img"
              style={{ background: gradient }}
            >
              <div className="absolute inset-[13px] flex flex-col items-center justify-center rounded-full bg-white">
                <span className="text-[26px] font-semibold leading-none tracking-[-0.05em] text-slate-900">{total}</span>
                <span className="mt-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">tickets</span>
              </div>
            </div>
            <div className="w-full space-y-3">
              {STATUSES.map(({ key, label, status, dot }) => {
                const count = stats[key]
                const percentage = Math.round((count / total) * 100)
                return (
                  <Link
                    className="group flex items-center gap-2.5 rounded-lg py-1 transition"
                    key={key}
                    to={`${basePath}?status=${status}`}
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
                    <span className="flex-1 text-xs text-slate-500 group-hover:text-slate-800">{label}</span>
                    <span className="text-xs font-semibold tabular-nums text-slate-800">{count}</span>
                    <span className="w-9 text-right text-[10px] tabular-nums text-slate-400">{percentage}%</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[11px] text-slate-500">
        Calculated from live ticket status totals.
      </div>
    </section>
  )
}
