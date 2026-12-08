import { ArrowRight, BarChart3, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import Alert from '../../components/common/Alert'
import LoadingState from '../../components/common/LoadingState'
import StatCard from '../../components/common/StatCard'
import useTicketStats from '../../hooks/useTicketStats'
import useUsers from '../../hooks/useUsers'

const REPORT_ROWS = [
  { key: 'pending', label: 'Pending', color: 'bg-amber-400', status: 'Pending' },
  { key: 'inProgress', label: 'In progress', color: 'bg-indigo-500', status: 'InProgress' },
  { key: 'resolved', label: 'Resolved', color: 'bg-emerald-500', status: 'Resolved' },
]

export default function ReportsPage() {
  const { stats, loading, error } = useTicketStats()
  const users = useUsers()

  const employeeCount = users.users.filter((user) => user.role === 'Employee').length

  return (
    <div className="space-y-7">
      <header>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Administration</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Analytics & reports</h1>
        <p className="mt-2 text-sm text-slate-500">Live ticket counts derived from the documented API filters.</p>
      </header>

      {error && <Alert>{error}</Alert>}
      {users.error && <Alert>{users.error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          <LoadingState className="col-span-full rounded-2xl border border-slate-200 bg-white" label="Loading ticket report" />
        ) : error || !stats ? (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
              Ticket statistics are unavailable.
            </div>
        ) : (
          <>
            <StatCard Icon={BarChart3} label="Total tickets" tone="indigo" value={stats.total} />
            <StatCard
              Icon={UsersRound}
              label="Employees"
              tone="blue"
              value={users.error ? '—' : users.loading ? '…' : employeeCount}
            />
            {REPORT_ROWS.map((row) => (
              <StatCard
                Icon={BarChart3}
                key={row.key}
                label={row.label}
                tone={row.key === 'pending' ? 'amber' : row.key === 'resolved' ? 'emerald' : 'violet'}
                value={stats[row.key]}
              />
            ))}
          </>
        )}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">Ticket status distribution</h2>
            <p className="mt-1 text-sm text-slate-500">Counts are returned by the API for each supported status.</p>
          </div>
          <Link className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700" to="/admin/tickets">
            View tickets <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <LoadingState className="min-h-48" label="Loading distribution" />
        ) : error || !stats ? (
          <p className="py-12 text-center text-sm text-slate-500">Ticket distribution is unavailable.</p>
        ) : stats.total === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">No ticket data is available yet.</div>
        ) : (
          <div className="mt-7 space-y-6">
            {REPORT_ROWS.map((row) => {
              const count = stats[row.key]
              const percentage = Math.round((count / stats.total) * 100)
              return (
                <div key={row.key}>
                  <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                    <Link
                      className="font-medium text-slate-700 hover:text-indigo-700"
                      to={`/admin/tickets?status=${row.status}`}
                    >
                      {row.label}
                    </Link>
                    <span className="text-slate-500">{count} <span className="ml-1 text-xs">({percentage}%)</span></span>
                  </div>
                  <div
                    aria-label={`${row.label}: ${percentage}%`}
                    className="h-2 overflow-hidden rounded-full bg-slate-100"
                    role="img"
                  >
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <aside className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm leading-6 text-amber-900">
        The ticket API does not expose creation dates or resolution timestamps. Date-based trends and resolution-time metrics are therefore not shown.
      </aside>
    </div>
  )
}
