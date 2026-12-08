const STYLES = {
  Pending: {
    label: 'Pending',
    className: 'border-amber-200/80 bg-amber-50/80 text-amber-800',
    dot: 'bg-amber-500',
  },
  InProgress: {
    label: 'In progress',
    className: 'border-indigo-200/80 bg-indigo-50/80 text-indigo-800',
    dot: 'bg-indigo-500',
  },
  Resolved: {
    label: 'Resolved',
    className: 'border-emerald-200/80 bg-emerald-50/80 text-emerald-800',
    dot: 'bg-emerald-500',
  },
}

export default function StatusBadge({ status }) {
  const config = STYLES[status] ?? {
    label: status || 'Unknown',
    className: 'border-slate-200 bg-slate-50 text-slate-600',
    dot: 'bg-slate-400',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-[0.01em] ${config.className}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  )
}
