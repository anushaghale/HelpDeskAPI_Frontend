export default function EmptyState({
  Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div className={`px-6 py-14 text-center ${className}`}>
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        {Icon && <Icon aria-hidden="true" size={21} />}
      </span>
      <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
