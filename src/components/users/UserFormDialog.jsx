import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import Alert from '../common/Alert'
import Modal from '../common/Modal'
import { getApiErrorMessage } from '../../utils/apiError'

export default function UserFormDialog({ user, onClose, onSubmit, createRole = 'Employee' }) {
  const isEditing = Boolean(user)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!name.trim()) {
      setError('Name is required.')
      return
    }
    if (!isEditing && !password) {
      setError('Password is required.')
      return
    }

    setBusy(true)
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
      }
      if (!isEditing) payload.password = password
      await onSubmit(payload)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      description={
        isEditing
          ? 'Update the user name and email address.'
          : `Create a ${createRole.toLowerCase()} account. The backend assigns the role securely.`
      }
      onClose={onClose}
      title={isEditing ? 'Edit user' : `Add ${createRole.toLowerCase()}`}
    >
      <form className="space-y-5 px-6 py-5" onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        <label className="block text-sm font-medium text-slate-700">
          Full name
          <input
            autoFocus
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            maxLength={isEditing ? 100 : undefined}
            minLength={isEditing ? 2 : undefined}
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Email address
          <input
            autoComplete="email"
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            maxLength={254}
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        {!isEditing && (
          <label className="block text-sm font-medium text-slate-700">
            Temporary password
            <input
              autoComplete="new-password"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
            <span className="mt-1.5 block text-xs font-normal text-slate-500">At least 8 characters.</span>
          </label>
        )}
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
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy && <LoaderCircle className="animate-spin" size={16} />}
            {busy ? 'Saving…' : isEditing ? 'Save changes' : `Create ${createRole.toLowerCase()}`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
