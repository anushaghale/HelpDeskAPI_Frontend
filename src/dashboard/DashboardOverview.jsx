import {
  ArrowRight,
  ArrowUpRight,
  FilePlus2,
  LifeBuoy,
  ListFilter,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import RecentTicketsTable from './RecentTicketsTable'
import StatsGrid from './StatsGrid'
import TicketStatusDistribution from './TicketStatusDistribution'
import useRecentTickets from '../hooks/useRecentTickets'
import useTicketStats from '../hooks/useTicketStats'

export default function DashboardOverview({ user }) {
  const ticketStats = useTicketStats()
  const recentTickets = useRecentTickets()
  const firstName = user.name.trim().split(/\s+/)[0]
  const openCount = ticketStats.stats
    ? ticketStats.stats.pending + ticketStats.stats.inProgress
    : null

  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-br from-[#101a35] via-[#172446] to-[#302766] px-6 py-7 text-white shadow-[0_18px_50px_rgba(27,39,79,0.18)] sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-20 -top-40 h-[360px] w-[360px] rounded-full border border-white/[0.08]" />
          <div className="absolute -right-5 -top-24 h-[250px] w-[250px] rounded-full border border-white/[0.08]" />
          <div className="absolute -bottom-36 right-[18%] h-[250px] w-[250px] rounded-full bg-indigo-400/10 blur-3xl" />
          <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-violet-300/[0.04] to-transparent" />
        </div>

        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]" />
              Employee workspace
            </div>
            <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.04em] sm:text-[38px]">
              Good to see you, {firstName}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-[15px]">
              Your support requests, updates, and next steps — all in one place.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col md:items-stretch">
            <Link
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-slate-950/10 transition hover:-translate-y-0.5 hover:bg-indigo-50"
              to="/employee/create-ticket"
            >
              <FilePlus2 size={17} /> Create a ticket <ArrowUpRight size={15} />
            </Link>
            <Link
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
              to="/employee/tickets"
            >
              View my tickets <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <StatsGrid
        error={ticketStats.error}
        loading={ticketStats.loading}
        stats={ticketStats.stats}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)]">
        <RecentTicketsTable
          error={recentTickets.error}
          isAdmin={false}
          loading={recentTickets.loading}
          tickets={recentTickets.data}
        />

        <div className="space-y-5">
          <TicketStatusDistribution
            basePath="/employee/tickets"
            emptyTo="/employee/create-ticket"
            error={ticketStats.error}
            loading={ticketStats.loading}
            stats={ticketStats.stats}
          />

          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.035)]">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <LifeBuoy size={18} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Support summary</h2>
                <p className="mt-0.5 text-xs text-slate-500">Your current queue at a glance</p>
              </div>
            </div>

            <div className="px-5 py-4">
              <Link
                className="group flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 transition hover:bg-indigo-50/70"
                to="/employee/tickets"
              >
                <span>
                  <span className="block text-xs font-medium text-slate-500">Open requests</span>
                  <span className="mt-1 block text-2xl font-semibold leading-none tracking-tight text-slate-900">
                    {ticketStats.loading || ticketStats.error ? '—' : openCount}
                  </span>
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm transition group-hover:text-indigo-600">
                  <ArrowRight size={17} />
                </span>
              </Link>
              <p className="mt-2 px-1 text-[11px] leading-5 text-slate-500">
                Open requests include tickets that are pending or in progress.
              </p>
            </div>

            <div className="grid grid-cols-2 border-t border-slate-100">
              <QuickAction Icon={ListFilter} label="Browse tickets" to="/employee/tickets" />
              <QuickAction Icon={UserRound} label="My profile" to="/employee/profile" />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function QuickAction({ Icon, label, to }) {
  return (
    <Link
      className="flex items-center gap-2.5 px-5 py-3.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"
      to={to}
    >
      <Icon className="text-slate-400" size={16} />
      {label}
    </Link>
  )
}
