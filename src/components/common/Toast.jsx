import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export default function Toast({ message, onClose, variant = 'success' }) {
  useEffect(() => {
    const timeoutId = window.setTimeout(onClose, 4500)
    return () => window.clearTimeout(timeoutId)
  }, [message, onClose])

  if (!message) return null

  const isError = variant === 'error'

  const Icon = isError ? AlertCircle : CheckCircle2

  return (
    <div
      className={`fixed bottom-5 right-5 z-[60] flex w-[min(90vw,420px)] items-start gap-3 rounded-xl border px-4 py-3.5 shadow-lg ${
        isError
          ? 'border-rose-200 bg-white text-rose-700'
          : 'border-emerald-200 bg-white text-emerald-700'
      }`}
      role={isError ? 'alert' : 'status'}
    >
      <Icon className="mt-0.5 shrink-0" size={18} />
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-slate-400 hover:text-slate-700"
        onClick={onClose}
        type="button"
      >
        <X size={16} />
      </button>
    </div>
  )
}
