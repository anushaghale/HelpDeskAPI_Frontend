import { useState } from 'react'
import { ArrowLeft, FilePlus2, LoaderCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Alert from '../../components/common/Alert'
import ticketService from '../../services/ticketService'
import { getApiErrorMessage } from '../../utils/apiError'

export default function CreateTicketPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [category, setCategory] = useState('Other')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!title.trim() || !description.trim()) {
      setError('Enter a title and description before submitting.')
      return
    }

    setSaving(true)
    try {
      await ticketService.create({
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
      })
      navigate('/employee/tickets', {
        replace: true,
        state: { notification: 'Ticket created successfully.' },
      })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-700"
        to="/employee/tickets"
      >
        <ArrowLeft size={16} /> Back to my tickets
      </Link>

      <header>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">
          Employee workspace
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Create a ticket</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Describe the issue and your support team will review your request.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
        <form
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7"
          onSubmit={handleSubmit}
        >
          {error && <Alert>{error}</Alert>}
          <label className="block text-sm font-medium text-slate-700">
            Ticket title
            <input
              autoFocus
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              maxLength={100}
              minLength={3}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Briefly describe the issue"
              required
              value={title}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              className="mt-2 min-h-40 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              maxLength={500}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Include what happened, when it started, and any steps you have tried"
              required
              rows={7}
              value={description}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">Category
              <select value={category} onChange={e => setCategory(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm">
                {['Hardware','Software','Network','Access','Other'].map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">Priority
              <select value={priority} onChange={e => setPriority(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm">
                {['Low','Medium','High','Critical'].map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
          </div>
          <p className="-mt-2 text-xs text-slate-400">New tickets are submitted with Pending status. Critical priority should be used for business-stopping incidents.</p>
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <Link
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              to="/employee/tickets"
            >
              Cancel
            </Link>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              type="submit"
            >
              {saving ? <LoaderCircle className="animate-spin" size={17} /> : <FilePlus2 size={17} />}
              {saving ? 'Submitting…' : 'Submit ticket'}
            </button>
          </div>
        </form>

        <aside className="h-fit rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 sm:p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
            <FilePlus2 size={19} />
          </span>
          <h2 className="mt-4 font-semibold text-slate-900">A helpful request starts with details</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Include the device or service affected, any error message, and what you were doing when the issue occurred.
          </p>
          <p className="mt-4 border-t border-indigo-100 pt-4 text-xs leading-5 text-slate-500">
            Your request is linked to your signed-in account automatically.
          </p>
        </aside>
      </div>
    </div>
  )
}
