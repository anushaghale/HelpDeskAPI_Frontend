import { useMemo, useState } from 'react'
import { Search, UserPlus, UsersRound } from 'lucide-react'
import Alert from '../../components/common/Alert'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import { TableSkeleton } from '../../components/common/LoadingSkeleton'
import Toast from '../../components/common/Toast'
import UserDetailsDialog from '../../components/users/UserDetailsDialog'
import UserFormDialog from '../../components/users/UserFormDialog'
import UserTable from '../../components/users/UserTable'
import useUsers from '../../hooks/useUsers'
import userService from '../../services/userService'

export default function UserManagementPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const { users, loading, error } = useUsers(refreshKey)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('all')
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState('')

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return users.filter((user) => {
      const matchesRole = role === 'all' || user.role === role
      const matchesQuery =
        !normalizedQuery ||
        `${user.id} ${user.name} ${user.email} ${user.role}`
          .toLocaleLowerCase()
          .includes(normalizedQuery)
      return matchesRole && matchesQuery
    })
  }, [users, query, role])

  async function saveUser(payload) {
    if (dialog.type === 'edit') {
      await userService.update(dialog.user.id, payload)
      setToast('User updated successfully.')
    } else {
      if (dialog.createRole === 'Technician') { await userService.createTechnician(payload); setToast('Technician account created successfully.') }
      else { await userService.create(payload); setToast('Employee account created successfully.') }
    }
    setDialog(null)
    setRefreshKey((key) => key + 1)
  }

  async function deleteUser() {
    await userService.remove(dialog.user.id)
    setDialog(null)
    setToast('User deleted successfully.')
    setRefreshKey((key) => key + 1)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Administration</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">User management</h1>
          <p className="mt-2 text-sm text-slate-500">Manage employee, technician, and administrator accounts returned by the user API.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700" onClick={() => setDialog({ type: 'create', createRole: 'Employee' })} type="button"><UserPlus size={17} /> Add employee</button>
          <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50" onClick={() => setDialog({ type: 'create', createRole: 'Technician' })} type="button"><UserPlus size={17} /> Add technician</button>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-semibold text-slate-900">Users</h2>
            <p className="mt-1 text-sm text-slate-500">
              {visibleUsers.length} {visibleUsers.length === 1 ? 'user' : 'users'}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative">
              <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                aria-label="Search users"
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 sm:w-56"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search users"
                type="search"
                value={query}
              />
            </label>
            <select
              aria-label="Filter users by role"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              onChange={(event) => setRole(event.target.value)}
              value={role}
            >
              <option value="all">All roles</option>
              <option value="Admin">Admin</option>
              <option value="Employee">Employee</option>
              <option value="Technician">Technician</option>
            </select>
          </div>
        </div>

        {loading ? (
          <TableSkeleton columns={4} />
        ) : error ? (
          <div className="p-5"><Alert>{error}</Alert></div>
        ) : visibleUsers.length ? (
          <UserTable
            onDelete={(user) => setDialog({ type: 'delete', user })}
            onEdit={(user) => setDialog({ type: 'edit', user })}
            onView={(user) => setDialog({ type: 'view', user })}
            users={visibleUsers}
          />
        ) : (
          <EmptyState
            description={
              query || role !== 'all'
                ? 'Try another search or role filter.'
                : 'No user records were returned by the API.'
            }
            Icon={UsersRound}
            title={query || role !== 'all' ? 'No matching users' : 'No users to show'}
          />
        )}
      </section>

      {dialog?.type === 'create' && (
        <UserFormDialog
          key="create-user"
          onClose={() => setDialog(null)}
          onSubmit={saveUser}
          createRole={dialog.createRole}
          user={null}
        />
      )}
      {dialog?.type === 'edit' && (
        <UserFormDialog
          key={`edit-user-${dialog.user.id}`}
          onClose={() => setDialog(null)}
          onSubmit={saveUser}
          user={dialog.user}
        />
      )}
      {dialog?.type === 'view' && (
        <UserDetailsDialog onClose={() => setDialog(null)} user={dialog.user} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          description={`Delete ${dialog.user.name} (${dialog.user.email})? This cannot be undone.`}
          onClose={() => setDialog(null)}
          onConfirm={deleteUser}
          title="Delete user?"
        />
      )}
      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  )
}
