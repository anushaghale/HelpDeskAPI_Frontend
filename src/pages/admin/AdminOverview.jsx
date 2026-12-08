import { ArrowRight, ChartNoAxesCombined, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import Alert from '../../components/common/Alert'
import LoadingState from '../../components/common/LoadingState'
import StatCard from '../../components/common/StatCard'
import { useAuth } from '../../context/useAuth'
import useRecentTickets from '../../hooks/useRecentTickets'
import useTicketStats from '../../hooks/useTicketStats'
import useUsers from '../../hooks/useUsers'
import RecentTicketsTable from '../../dashboard/RecentTicketsTable'
import StatsGrid from '../../dashboard/StatsGrid'
import TicketStatusDistribution from '../../dashboard/TicketStatusDistribution'

export default function AdminOverview() {
  const { user } = useAuth()
  const tickets = useTicketStats()
  const recentTickets = useRecentTickets()
  const users = useUsers()
  const employeeCount = users.users.filter((account) => account.role === 'Employee').length
  const firstName = user.name.trim().split(/\s+/)[0]

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-700">
            Organization console
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-900 sm:text-[36px]">
            Good to see you, {firstName}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Here&apos;s what&apos;s happening across your support workspace.
          </p>
        </div>
        <Link
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700"
          to="/admin/analytics"
        >
          <ChartNoAxesCombined size={17} /> View analytics
        </Link>
      </header>

      <StatsGrid
        error={tickets.error}
        loading={tickets.loading}
        stats={tickets.stats}
      />

      {users.error ? (
        <Alert>{users.error}</Alert>
      ) : users.loading ? (
        <LoadingState
          className="min-h-24 rounded-2xl border border-slate-200 bg-white"
          label="Loading organization users"
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            hint="Accounts with the Employee role"
            Icon={UsersRound}
            label="Employees"
            tone="blue"
            value={employeeCount}
          />
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)]">
        <RecentTicketsTable
          error={recentTickets.error}
          isAdmin
          loading={recentTickets.loading}
          tickets={recentTickets.data}
        />
        <TicketStatusDistribution
          basePath="/admin/tickets"
          error={tickets.error}
          loading={tickets.loading}
          stats={tickets.stats}
        />
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <QuickLink
          detail="Review, update, and manage organization-wide requests."
          title="All tickets"
          to="/admin/tickets"
        />
        <QuickLink
          detail="View employee and administrator accounts."
          title="User management"
          to="/admin/users"
        />
        <QuickLink
          detail="Explore live ticket totals and status breakdown."
          title="Analytics & reports"
          to="/admin/analytics"
        />
      </section>
    </div>
  )
}

function QuickLink({ title, detail, to }) {
  return (
    <Link
      className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_3px_12px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)]"
      to={to}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <ArrowRight className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600" size={16} />
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-500">{detail}</p>
    </Link>
  )
}
