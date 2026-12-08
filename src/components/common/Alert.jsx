import { AlertCircle, CheckCircle2 } from 'lucide-react'

export default function Alert({ children, variant = 'error', className = '' }) {
  const isSuccess = variant === 'success'
  const Icon = isSuccess ? CheckCircle2 : AlertCircle

  return (
    <div
      className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-rose-200 bg-rose-50 text-rose-800'
      } ${className}`}
      role={isSuccess ? 'status' : 'alert'}
    >
      <Icon aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
      <span>{children}</span>
    </div>
  )
}
