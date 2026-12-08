import { ArrowRight, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import StatusBadge from '../components/common/StatusBadge'
import { TableSkeleton } from '../components/common/LoadingSkeleton'

export default function RecentTicketsTable({
  tickets,
  loading,
  error,
  isAdmin,
}) {
  const basePath = isAdmin ? '/admin/tickets' : '/employee/tickets'

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.035)]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Recent tickets</h2>
          <p className="mt-1 text-xs text-slate-500">
            Sorted by ticket ID. Timestamps are not provided by the API.
          </p>
        </div>
        <Link
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
          to={basePath}
        >
          View all <ArrowRight size={16} />
        </Link>
      </div>

      {error ? (
        <div className="p-5 text-sm text-rose-700" role="alert">{error}</div>
      ) : loading ? (
        <TableSkeleton columns={isAdmin ? 5 : 4} rows={3} />
      ) : tickets.length === 0 ? (
        <EmptyState
          description="Support requests will appear here after they are submitted."
          Icon={Eye}
          title="No tickets to show"
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[580px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="w-24 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">ID</th>
                  <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Request</th>
                  {isAdmin && <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Employee</th>}
                  <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Status</th>
                  <th className="w-14 px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {tickets.map((ticket) => (
                  <tr className="group transition-colors hover:bg-slate-50/70" key={ticket.id}>
                    <td className="px-5 py-4 align-middle">
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-500">#{ticket.id}</span>
                    </td>
                    <td className="max-w-[360px] px-4 py-4">
                      <p className="truncate text-[13px] font-semibold text-slate-800">{ticket.title}</p>
                      <p className="mt-1 truncate text-xs text-slate-500">{ticket.description}</p>
                    </td>
                    {isAdmin && <td className="px-4 py-4 text-xs font-medium text-slate-500">User #{ticket.userId}</td>}
                    <td className="px-4 py-4"><StatusBadge status={ticket.status} /></td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        aria-label={`View ticket ${ticket.id}`}
                        className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-700"
                        to={`${basePath}/${ticket.id}`}
                      >
                        <Eye size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-slate-100 sm:hidden">
            {tickets.map((ticket) => (
              <Link
                className="block p-4 transition hover:bg-slate-50"
                key={ticket.id}
                to={`${basePath}/${ticket.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mb-1 font-mono text-[10px] font-medium text-slate-400">TICKET #{ticket.id}</p>
                    <p className="truncate text-sm font-semibold text-slate-800">{ticket.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{ticket.description}</p>
                    {isAdmin && <p className="mt-2 text-xs text-slate-500">Employee ID: {ticket.userId}</p>}
                  </div>
                  <StatusBadge status={ticket.status} />
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
