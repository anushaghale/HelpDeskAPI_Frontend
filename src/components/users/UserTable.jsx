import { Eye, Pencil, Trash2 } from 'lucide-react'

export default function UserTable({ users, onView, onEdit, onDelete }) {
  return (
    <>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[700px] text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">User</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Email</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Role</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr className="hover:bg-slate-50/70" key={user.id}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.name} />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                      <p className="text-xs text-slate-400">ID #{user.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-slate-600">{user.email}</td>
                <td className="px-4 py-4"><RoleBadge role={user.role} /></td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    <ActionButton label={`View ${user.name}`} onClick={() => onView(user)}><Eye size={17} /></ActionButton>
                    <ActionButton label={`Edit ${user.name}`} onClick={() => onEdit(user)}><Pencil size={16} /></ActionButton>
                    <ActionButton danger label={`Delete ${user.name}`} onClick={() => onDelete(user)}><Trash2 size={16} /></ActionButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 sm:hidden">
        {users.map((user) => (
          <article className="space-y-3 p-4" key={user.id}>
            <div className="flex items-center gap-3">
              <Avatar name={user.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{user.name}</p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
              <RoleBadge role={user.role} />
            </div>
            <p className="text-xs text-slate-400">User ID #{user.id}</p>
            <div className="flex gap-2 border-t border-slate-100 pt-2">
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm text-indigo-700 hover:bg-indigo-50" onClick={() => onView(user)} type="button"><Eye size={16} /> View</button>
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm text-slate-600 hover:bg-slate-100" onClick={() => onEdit(user)} type="button"><Pencil size={15} /> Edit</button>
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm text-rose-700 hover:bg-rose-50" onClick={() => onDelete(user)} type="button"><Trash2 size={15} /> Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

function Avatar({ name }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}

function RoleBadge({ role }) {
  const isAdmin = role === 'Admin'
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
      isAdmin
        ? 'border-violet-200 bg-violet-50 text-violet-700'
        : 'border-slate-200 bg-slate-50 text-slate-600'
    }`}>
      {role}
    </span>
  )
}

function ActionButton({ label, onClick, danger = false, children }) {
  return (
    <button
      aria-label={label}
      className={`rounded-lg p-2 ${
        danger
          ? 'text-slate-500 hover:bg-rose-50 hover:text-rose-700'
          : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-700'
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}
