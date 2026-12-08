import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { useAuth } from '../context/useAuth'

export default function WorkspaceShell({ children, SidebarComponent = Sidebar }) {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  function handleSignOut() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f6fb] text-slate-900">
      <SidebarComponent
        onClose={() => setSidebarOpen(false)}
        open={sidebarOpen}
        user={user}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          onSignOut={handleSignOut}
          user={user}
        />
        <main className="mx-auto w-full max-w-[1520px] flex-1 px-4 py-6 sm:px-7 sm:py-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  )
}
