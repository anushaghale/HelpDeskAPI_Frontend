import { CircleUserRound, Mail, Shield } from 'lucide-react'
import Modal from '../common/Modal'

export default function UserDetailsDialog({ user, onClose }) {
  const details = [
    { label: 'User ID', value: user.id, Icon: CircleUserRound },
    { label: 'Email', value: user.email, Icon: Mail },
    { label: 'Role', value: user.role, Icon: Shield },
  ]

  return (
    <Modal onClose={onClose} title="User details">
      <div className="space-y-5 px-6 py-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <h3 className="font-semibold text-slate-900">{user.name}</h3>
            <p className="text-sm text-slate-500">Account information from the user API</p>
          </div>
        </div>
        <dl className="divide-y divide-slate-100 rounded-xl border border-slate-100">
          {details.map(({ label, value, Icon }) => (
            <div className="flex items-center gap-3 px-4 py-3.5" key={label}>
              <Icon className="text-slate-400" size={17} />
              <dt className="w-20 text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
              <dd className="break-all text-sm font-medium text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex justify-end">
          <button
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  )
}
