import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, ListTodo } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import ticketService from "../../services/ticketService";
import StatCard from "../../components/common/StatCard";
import LoadingState from "../../components/common/LoadingState";
import Alert from "../../components/common/Alert";
import StatusBadge from "../../components/common/StatusBadge";
export default function TechnicianDashboard() {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, error: "", tickets: [] });

useEffect(() => {
  const controller = new AbortController()

  async function loadTickets() {
    try {
      const response = await ticketService.list({
        page: 1,
        pageSize: 100,
        signal: controller.signal,
      })

      if (!controller.signal.aborted) {
        setState({
          loading: false,
          error: '',
          tickets: response.data,
        })
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setState({
          loading: false,
          error: error.message || 'Unable to load work queue.',
          tickets: [],
        })
      }
    }
  }

  loadTickets()

  const intervalId = setInterval(loadTickets, 10000)

  return () => {
    controller.abort()
    clearInterval(intervalId)
  }
}, [])

  const t = state.tickets;
  const counts = {
    total: t.length,
    pending: t.filter((x) => x.status === "Pending").length,
    active: t.filter((x) => x.status === "InProgress").length,
    resolved: t.filter((x) => x.status === "Resolved").length,
  };
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
          Technician workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Your work queue, {user.name.split(/\s+/)[0]}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage assigned requests and keep their progress up to date.
        </p>
      </header>
      {state.error && <Alert>{state.error}</Alert>}
      {state.loading ? (
        <LoadingState label="Loading assigned work" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              Icon={ListTodo}
              label="Assigned to me"
              value={counts.total}
              hint="All tickets in your queue"
              tone="blue"
            />
            <StatCard
              Icon={Clock3}
              label="Pending"
              value={counts.pending}
              hint="Waiting to be started"
              tone="amber"
            />
            <StatCard
              Icon={ListTodo}
              label="In progress"
              value={counts.active}
              hint="Currently being worked on"
              tone="violet"
            />
            <StatCard
              Icon={CheckCircle2}
              label="Resolved"
              value={counts.resolved}
              hint="Completed requests"
              tone="emerald"
            />
          </div>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Recently assigned
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest assigned requests
                </p>
              </div>
              <Link
                className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600"
                to="/technician/tickets"
              >
                Open work queue <ArrowRight size={15} />
              </Link>
            </div>
            {t.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No tickets are assigned to you yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {[...t]
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .slice(0, 8)
                  .map((x) => (
                    <Link
                      key={x.id}
                      to={`/technician/tickets/${x.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">
                          Ticket #{x.id} · {x.category || "Other"} ·{" "}
                          {x.priority || "Medium"} priority
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                          {x.title}
                        </p>
                      </div>
                      <StatusBadge status={x.status} />
                    </Link>
                  ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
