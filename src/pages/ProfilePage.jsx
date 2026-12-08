import { useAuth } from '../context/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()
  const profile = [
    { label: 'Full name', value: user.name },
    { label: 'Email address', value: user.email || 'Not provided by the sign-in response' },
    { label: 'Role', value: user.role },
    { label: 'User ID', value: user.id },
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Account</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">My profile</h1>
        <p className="mt-2 text-sm text-slate-500">
          Profile information available from your authenticated session.
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-slate-100 p-6">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-semibold text-indigo-700">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-900">{user.name}</h2>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
          </div>
          <span className="ml-auto rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {user.role}
          </span>
        </div>
        <dl className="grid gap-x-8 sm:grid-cols-2">
          {profile.map(({ label, value }) => (
            <div className="border-b border-slate-100 px-6 py-5 last:border-0" key={label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
              <dd className="mt-1 break-all text-sm font-medium text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 text-xs leading-5 text-slate-500">
          The backend profile endpoint currently confirms authentication only; it does not return a profile DTO.
        </p>
      </section>
    </div>
  )
}
