import { Headset } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export default function WorkspaceSidebar({
  user,
  open,
  onClose,
  links,
  brandName,
  workspaceLabel,
  admin = false,
}) {
  const panel = admin
    ? 'border-[#202943] bg-[#0d1426]'
    : 'border-[#202943] bg-[#111a31]'
  const brand = 'text-white'
  const muted = 'text-slate-400'
  const navLabel = 'text-slate-500'
  const activeLink = admin
    ? 'border-l-2 border-violet-300 bg-violet-400/10 text-white'
    : 'border-l-2 border-indigo-300 bg-indigo-400/10 text-white'
  const idleLink = 'border-l-2 border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'

  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/35 lg:hidden"
          onClick={onClose}
          type="button"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${panel} ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className={`flex h-[82px] items-center gap-3 border-b px-6 ${admin ? 'border-[#202943]' : 'border-[#202943]'}`}>
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg ${
            admin ? 'bg-violet-500 shadow-violet-950/40' : 'bg-indigo-500 shadow-indigo-950/40'
          }`}>
            <Headset size={21} />
          </span>
          <div>
            <p className={`font-semibold tracking-tight ${brand}`}>{brandName}</p>
            <p className={`mt-0.5 text-[11px] ${muted}`}>{workspaceLabel}</p>
          </div>
        </div>

        <div className="px-4 pt-7">
          <p className={`mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] ${navLabel}`}>
            Workspace
          </p>
          <nav aria-label="Main navigation" className="space-y-1">
            {links.map(({ label, path, Icon, end }) => (
              <NavLink
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-r-lg px-3 py-2.5 text-sm font-medium transition duration-150 ${
                    isActive ? activeLink : idleLink
                  }`
                }
                end={end}
                key={path}
                onClick={onClose}
                to={path}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#202943] p-4">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.035] p-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
              admin ? 'bg-violet-400/15 text-violet-200' : 'bg-indigo-400/15 text-indigo-200'
            }`}>
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-100">{user.name}</p>
              <p className={`text-xs ${muted}`}>{user.role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
