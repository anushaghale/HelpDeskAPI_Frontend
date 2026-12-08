import { CheckCircle2, CircleDashed, ClipboardList, Clock3 } from 'lucide-react'
import Alert from '../components/common/Alert'
import StatCard from '../components/common/StatCard'
import { StatSkeleton } from '../components/common/LoadingSkeleton'

const STAT_CARDS = [
  { key: 'total', label: 'Total tickets', Icon: ClipboardList, tone: 'indigo' },
  { key: 'pending', label: 'Pending', Icon: Clock3, tone: 'amber' },
  { key: 'inProgress', label: 'In progress', Icon: CircleDashed, tone: 'violet' },
  { key: 'resolved', label: 'Resolved', Icon: CheckCircle2, tone: 'emerald' },
]

export default function StatsGrid({ stats, loading, error }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map((card) => <StatSkeleton key={card.key} />)}
      </div>
    )
  }
  if (error || !stats) {
    return <Alert>{error || 'Ticket statistics are unavailable.'}</Alert>
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {STAT_CARDS.map(({ key, label, Icon, tone }) => (
        <StatCard
          hint={key === 'total' ? 'Tickets in your workspace' : `${stats.total ? Math.round((stats[key] / stats.total) * 100) : 0}% of all tickets`}
          Icon={Icon}
          key={key}
          label={label}
          share={key === 'total' ? undefined : (stats.total ? Math.round((stats[key] / stats.total) * 100) : 0)}
          tone={tone}
          value={stats[key]}
        />
      ))}
    </div>
  )
}
