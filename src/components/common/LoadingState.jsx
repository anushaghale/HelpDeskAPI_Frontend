import { LoaderCircle } from 'lucide-react'

export default function LoadingState({ label = 'Loading', className = '' }) {
  return (
    <div
      aria-live="polite"
      className={`flex min-h-40 items-center justify-center gap-3 text-sm text-slate-500 ${className}`}
      role="status"
    >
      <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-600" size={19} />
      {label}…
    </div>
  )
}
