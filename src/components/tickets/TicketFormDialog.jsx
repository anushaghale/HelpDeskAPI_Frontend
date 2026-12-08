import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import Alert from '../common/Alert'
import Modal from '../common/Modal'
import { TICKET_STATUSES } from '../../services/ticketService'
import { getApiErrorMessage } from '../../utils/apiError'
import userService from '../../services/userService'

export default function TicketFormDialog({ ticket, onClose, onSubmit, isAdmin = false, isTechnician = false }) {
  const isEditing = Boolean(ticket)
  console.log("FULL TICKET OBJECT:",   JSON.stringify(ticket, null, 2));
  const [title, setTitle] = useState(ticket?.title ?? '')
  const [description, setDescription] = useState(ticket?.description ?? '')
  const [status, setStatus] = useState(ticket?.status ?? 'Pending')
const [priority, setPriority] = useState(ticket?.priority || 'Medium')
const [category, setCategory] = useState(ticket?.category || 'Other')
  const [technicians, setTechnicians] = useState([])
  const [techniciansLoading, setTechniciansLoading] = useState(false)
  const [technicianId, setTechnicianId] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isAdmin || isEditing) return
    let active = true
    setTechniciansLoading(true)
    userService.listTechnicians()
      .then(items => { if (active) setTechnicians(Array.isArray(items) ? items : (items.data ?? [])) })
      .catch(error => { if (active) setError(getApiErrorMessage(error)) })
      .finally(() => { if (active) setTechniciansLoading(false) })
    return () => { active = false }
  }, [isAdmin, isEditing])
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!title.trim() || !description.trim()) {
      setError('Enter a title and description before saving.')
      return
    }
    setSaving(true)

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
      }
      if (isEditing) Object.assign(payload, { status, priority, category })
      else {
        Object.assign(payload, { priority, category })
        if (isAdmin && technicianId) payload.technicianId = Number(technicianId)
      }
      await onSubmit(payload)
    } catch (submitError) {
      setError(getApiErrorMessage(submitError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      description={
        isEditing
          ? 'Update the ticket details and current status.'
          : 'Describe the issue so the support team can help.'
      }
      onClose={onClose}
      title={isEditing ? 'Edit ticket' : 'Create a ticket'}
    >
      <form className="space-y-5 px-6 py-5" onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        <label className="block text-sm font-medium text-slate-700">
          Title
          <input
            autoFocus
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            maxLength={100}
            minLength={3}
            onChange={(event) => setTitle(event.target.value)}
            readOnly={isTechnician}
            placeholder="Briefly describe the issue"
            required
            value={title}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Description
          <textarea
            className="mt-2 min-h-32 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            maxLength={500}
            onChange={(event) => setDescription(event.target.value)}
            readOnly={isTechnician}
            placeholder="Add the details the support team will need"
            required
            rows={5}
            value={description}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">Category
            <select disabled={!isAdmin} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm disabled:bg-slate-50 disabled:text-slate-500" value={category} onChange={e => setCategory(e.target.value)}>
              {['Hardware','Software','Network','Access','Other'].map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">Priority
            <select disabled={!isAdmin} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm disabled:bg-slate-50 disabled:text-slate-500" value={priority} onChange={e => setPriority(e.target.value)}>
              {['Low','Medium','High','Critical'].map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
        </div>
        {!isEditing && isAdmin && (
          <label className="block text-sm font-medium text-slate-700">
            Assign technician <span className="font-normal text-slate-400">(optional)</span>
            <select
              value={technicianId}
              onChange={event => setTechnicianId(event.target.value)}
              disabled={techniciansLoading}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
            >
              <option value="">{techniciansLoading ? 'Loading technicians…' : 'Leave unassigned'}</option>
              {technicians.map(person => <option key={person.id} value={person.id}>{person.name} {person.email ? `(${person.email})` : ''}</option>)}
            </select>
            <span className="mt-1 block text-xs font-normal text-slate-400">The selected technician will be assigned when the ticket is created.</span>
          </label>
        )}
        {isEditing && (
          <label className="block text-sm font-medium text-slate-700">
            Status
            <select
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              onChange={(event) => setStatus(event.target.value)}
              disabled={!isAdmin && !isTechnician}
              value={status}
            >
              {TICKET_STATUSES.map((ticketStatus) => (
                <option key={ticketStatus} value={ticketStatus}>
                  {ticketStatus === 'InProgress' ? 'In progress' : ticketStatus}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            disabled={saving}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={saving}
            type="submit"
          >
            {saving && <LoaderCircle className="animate-spin" size={16} />}
            {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create ticket'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
