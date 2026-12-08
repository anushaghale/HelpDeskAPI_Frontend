import { useState } from 'react'
import { LoaderCircle, Trash2 } from 'lucide-react'
import Alert from './Alert'
import Modal from './Modal'
import { getApiErrorMessage } from '../../utils/apiError'

export default function ConfirmDialog({
  title,
  description,
  confirmLabel = 'Delete',
  onClose,
  onConfirm,
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    setError('')
    setBusy(true)
    try {
      await onConfirm()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
      setBusy(false)
    }
  }

  return (
    <Modal description={description} onClose={onClose} title={title}>
      <div className="space-y-5 px-6 py-5">
        {error && <Alert>{error}</Alert>}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            disabled={busy}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            disabled={busy}
            onClick={handleConfirm}
            type="button"
          >
            {busy ? <LoaderCircle className="animate-spin" size={16} /> : <Trash2 size={16} />}
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
