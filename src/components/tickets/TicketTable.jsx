import { Eye, Pencil, Trash2 } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'

export default function TicketTable({
  tickets,
  isAdmin,
  isTechnician = false,
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
                <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">ID</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Request</th>
                {isAdmin && <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Employee</th>}
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Status</th>
                <th className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tickets.map((ticket) => (
              <tr className="group transition-colors hover:bg-indigo-50/30" key={ticket.id}>
                <td className="px-5 py-4 text-xs font-medium text-slate-400">#{ticket.id}</td>
                <td className="max-w-[360px] px-4 py-4">
                  <p className="truncate text-[13px] font-semibold text-slate-800">{ticket.title}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{ticket.description}</p><p className="mt-1 text-[11px] text-slate-400">{ticket.category || 'Other'} · {ticket.priority || 'Medium'} priority</p>
                </td>
                {isAdmin && <td className="px-4 py-4 text-xs font-medium text-slate-500">User #{ticket.userId}</td>}
                <td className="px-4 py-4"><StatusBadge status={ticket.status} /></td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    <ActionButton label={`View ticket ${ticket.id}`} onClick={() => onView(ticket)} title="View details">
                      <Eye size={17} />
                    </ActionButton>
                    {!isTechnician && <ActionButton label={`Edit ticket ${ticket.id}`} onClick={() => onEdit(ticket)} title="Edit ticket"><Pencil size={16} /></ActionButton>}
                    {!isTechnician && <ActionButton danger label={`Delete ticket ${ticket.id}`} onClick={() => onDelete(ticket)} title="Delete ticket"><Trash2 size={16} /></ActionButton>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 sm:hidden">
        {tickets.map((ticket) => (
          <article className="space-y-3 p-4 transition-colors hover:bg-slate-50/70" key={ticket.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-400">Ticket #{ticket.id}</p>
                <p className="mt-1 font-semibold text-slate-900">{ticket.title}</p>
              </div>
              <StatusBadge status={ticket.status} />
            </div>
            <p className="line-clamp-3 text-sm leading-5 text-slate-500">{ticket.description}</p><p className="text-xs text-slate-400">{ticket.category || 'Other'} · {ticket.priority || 'Medium'} priority</p>
            {isAdmin && <p className="text-xs text-slate-500">Employee ID: {ticket.userId}</p>}
            <div className="flex gap-2 border-t border-slate-100 pt-2">
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50" onClick={() => onView(ticket)} type="button">
                <Eye size={16} /> View
              </button>
              {!isTechnician && <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-slate-600 hover:bg-slate-100" onClick={() => onEdit(ticket)} type="button"><Pencil size={15} /> Edit</button>}
              {!isTechnician && <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-rose-700 hover:bg-rose-50" onClick={() => onDelete(ticket)} type="button"><Trash2 size={15} /> Delete</button>}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

function ActionButton({ label, title, onClick, danger = false, children }) {
  return (
    <button
      aria-label={label}
      className={`rounded-lg p-2 transition-colors ${
        danger
          ? 'text-slate-500 hover:bg-rose-50 hover:text-rose-700'
          : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-700'
      }`}
      onClick={onClick}
      title={title}
      type="button"
    >
      {children}
    </button>
  )
}
