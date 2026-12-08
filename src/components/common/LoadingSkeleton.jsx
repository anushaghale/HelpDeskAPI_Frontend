export function StatSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
      <div className="mt-5 h-8 w-16 animate-pulse rounded bg-slate-100" />
      <div className="mt-3 h-3 w-36 animate-pulse rounded bg-slate-100" />
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="animate-pulse space-y-4 p-5" aria-label="Loading tickets">
      {Array.from({ length: rows }, (_, row) => (
        <div className="flex gap-4" key={row}>
          {Array.from({ length: columns }, (_, column) => (
            <div
              className="h-10 flex-1 rounded-lg bg-slate-100"
              key={column}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
