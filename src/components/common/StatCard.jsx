export default function StatCard({ label, value, Icon, tone = 'indigo', hint, share }) {
  const iconTones = {
    indigo: { icon: 'bg-indigo-50 text-indigo-600', bar: 'bg-indigo-500', edge: 'border-l-indigo-400' },
    amber: { icon: 'bg-amber-50 text-amber-700', bar: 'bg-amber-400', edge: 'border-l-amber-400' },
    violet: { icon: 'bg-violet-50 text-violet-600', bar: 'bg-violet-500', edge: 'border-l-violet-400' },
    emerald: { icon: 'bg-emerald-50 text-emerald-600', bar: 'bg-emerald-500', edge: 'border-l-emerald-400' },
    blue: { icon: 'bg-blue-50 text-blue-600', bar: 'bg-blue-500', edge: 'border-l-blue-400' },
  }
  const toneStyles = iconTones[tone] ?? iconTones.indigo

  return (
    <article className={`group rounded-xl border border-slate-200/90 border-l-[3px] bg-white px-4 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)] ${toneStyles.edge}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.04em] text-slate-900">
            {value}
          </p>
        </div>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${toneStyles.icon}`}>
          <Icon aria-hidden="true" size={18} />
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        {hint && <p className="truncate text-[11px] text-slate-500">{hint}</p>}
        {Number.isFinite(share) && (
          <span className="shrink-0 text-[11px] font-semibold tabular-nums text-slate-500">{share}%</span>
        )}
      </div>
      {Number.isFinite(share) && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
          <div className={`h-full rounded-full ${toneStyles.bar}`} style={{ width: `${share}%` }} />
        </div>
      )}
    </article>
  )
}
