import { useMemo, useState } from 'react'
import { FilePlus2, Search, SearchX, Ticket as TicketIcon } from 'lucide-react'
import { Link, useLocation, useSearchParams, useNavigate } from 'react-router-dom'
import Alert from '../../components/common/Alert'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import { TableSkeleton } from '../../components/common/LoadingSkeleton'
import TicketFormDialog from '../../components/tickets/TicketFormDialog'
import TicketTable from '../../components/tickets/TicketTable'
import Toast from '../../components/common/Toast'
import useTickets from '../../hooks/useTickets'
import ticketService from '../../services/ticketService'

const PAGE_SIZE = 10
const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'Pending', label: 'Pending' },
  { value: 'InProgress', label: 'In progress' },
  { value: 'Resolved', label: 'Resolved' },
]

export default function TicketsPage({ isAdmin = false, isTechnician = false }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchParam = searchParams.get('search') ?? ''
  const location = useLocation()
  const navigate = useNavigate()
  const statusParam = searchParams.get('status')
  const status = STATUS_FILTERS.some((option) => option.value === statusParam)
    ? statusParam
    : 'all'
  const createRequested = searchParams.get('create') === '1' && !isAdmin && !isTechnician
  const basePath = isAdmin ? '/admin/tickets' : isTechnician ? '/technician/tickets' : '/employee/tickets'
  const [page, setPage] = useState(1)
  const search = searchParam
  const [refreshKey, setRefreshKey] = useState(0)
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(location.state?.notification ?? '')

  const tickets = useTickets({ page, pageSize: PAGE_SIZE, status, refreshKey })

  function updateSearch(value) {
    setPage(1)
    setSearchParams((current) => {
      if (value.trim()) current.set('search', value)
      else current.delete('search')
      return current
    }, { replace: true })
  }

  const visibleTickets = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return tickets.data
    return tickets.data.filter((ticket) =>
      `${ticket.id} ${ticket.title} ${ticket.description}`.toLocaleLowerCase().includes(query),
    )
  }, [tickets.data, search])

  function setStatusFilter(nextStatus) {
    setPage(1)
    setSearchParams((current) => {
      if (nextStatus === 'all') current.delete('status')
      else current.set('status', nextStatus)
      current.delete('create')
      return current
    })
  }

  function dismissCreate() {
    setSearchParams((current) => {
      current.delete('create')
      return current
    })
  }

 async function saveTicket(payload) {
  if (dialog?.type === 'edit') {
    await ticketService.update(dialog.ticket.id, payload)
    setDialog(null)
    setToast('Ticket updated successfully.')
  } else {
    if (isAdmin) await ticketService.createWithDetails(payload)
    else await ticketService.create(payload)
    setDialog(null)
    dismissCreate()
    setToast('Ticket created successfully.')
    setStatusFilter('all')
  }

  setRefreshKey((key) => key + 1)
}

  async function deleteTicket() {
    await ticketService.remove(dialog.ticket.id)
    setDialog(null)
    if (tickets.data.length === 1 && tickets.currentPage > 1) {
      setPage((currentPage) => currentPage - 1)
    }
    setToast('Ticket deleted successfully.')
    setRefreshKey((key) => key + 1)
  }

  function changePage(nextPage) {
    setPage(Math.max(1, Math.min(tickets.totalPages, nextPage)))
  }

  const totalPages = Math.max(tickets.totalPages, 1)

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">
            {isAdmin ? 'Administration' : isTechnician ? 'Technician workspace' : 'Employee workspace'}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            {isAdmin ? 'All tickets' : isTechnician ? 'Assigned tickets' : 'My tickets'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isAdmin ? 'Review and manage support requests across employees.' : isTechnician ? 'Review requests assigned to you and update their progress.' : 'Search, filter, and manage your support requests.'}
          </p>
        </div>
       {isAdmin ? (
  <button
    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
    onClick={() => setDialog({ type: 'create' })}
    type="button"
  >
    <FilePlus2 size={17} />
    Create ticket
  </button>
) : !isTechnician && (
  <Link
    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
    to="/employee/create-ticket"
  >
    <FilePlus2 size={17} />
    Create ticket
  </Link>
)}
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.035)]">
        <div className="flex flex-col gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Ticket list</h2>
            <p className="mt-1 text-xs text-slate-500">
              {tickets.totalRecords} {tickets.totalRecords === 1 ? 'ticket' : 'tickets'}
              {status !== 'all'
                ? ` · ${STATUS_FILTERS.find((option) => option.value === status)?.label}`
                : ''}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                aria-label="Search tickets on this page"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-9 pr-3 text-xs outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 sm:w-56"
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Search this page"
                type="search"
                value={search}
              />
            </label>
            <select
              aria-label="Filter tickets by status"
              className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs text-slate-700 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              onChange={(event) => setStatusFilter(event.target.value)}
              value={status}
            >
              {STATUS_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        {tickets.error ? (
          <div className="p-5"><Alert>{tickets.error}</Alert></div>
        ) : tickets.loading ? (
          <TableSkeleton columns={isAdmin ? 5 : 4} />
        ) : visibleTickets.length > 0 ? (
          <TicketTable
            isAdmin={isAdmin}
            isTechnician={isTechnician}
            onDelete={(ticket) => setDialog({ type: 'delete', ticket })}
            onEdit={(ticket) => setDialog({ type: 'edit', ticket })}
            onView={(ticket) => navigate(`${basePath}/${ticket.id}`)}
            tickets={visibleTickets}
          />
        ) : (
          <EmptyState
            action={search ? (
              <button
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                onClick={() => updateSearch('')}
                type="button"
              >
                Clear search
              </button>
            ) : !isAdmin && !isTechnician ? (
              <Link className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700" to="/employee/create-ticket">
                <FilePlus2 size={16} /> Create your first ticket
              </Link>
            ) : null}
            description={
              search
                ? 'Try another search or clear the search field.'
                : status !== 'all'
                  ? 'Try another status filter to find tickets.'
                  : isAdmin
                    ? 'Tickets will appear here when employees submit support requests.'
                    : isTechnician ? 'Tickets will appear here when an administrator assigns work to you.' : 'Create a ticket when you need help from your support team.'
            }
            Icon={search ? SearchX : TicketIcon}
            title={
              search
                ? 'No tickets match your search'
                : status !== 'all'
                  ? 'No tickets with this status'
                  : isTechnician ? 'No assigned tickets' : 'No tickets yet'
            }
          />
        )}

        {!tickets.error && !tickets.loading && tickets.totalPages > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page {tickets.currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={tickets.currentPage <= 1}
                onClick={() => changePage(tickets.currentPage - 1)}
                type="button"
              >
                Previous
              </button>
              <button
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={tickets.currentPage >= tickets.totalPages}
                onClick={() => changePage(tickets.currentPage + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

    {(createRequested || dialog?.type === 'create') && (
  <TicketFormDialog
    key="create-ticket"
    onClose={() => {
      setDialog(null)
      dismissCreate()
    }}
    onSubmit={saveTicket}
    isAdmin={isAdmin}
    ticket={null}
  />
)}
      {dialog?.type === 'edit' && (
        <TicketFormDialog
          key={`edit-${dialog.ticket.id}`}
          onClose={() => setDialog(null)}
          onSubmit={saveTicket}
          isAdmin={isAdmin}
          isTechnician={isTechnician}
          ticket={dialog.ticket}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          description={`“${dialog.ticket.title}” will be permanently deleted.`}
          onClose={() => setDialog(null)}
          onConfirm={deleteTicket}
          title="Delete ticket?"
        />
      )}
      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  )
}
