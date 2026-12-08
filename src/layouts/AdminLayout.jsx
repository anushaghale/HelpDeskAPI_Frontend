import { Outlet } from 'react-router-dom'
import AdminSidebar from '../components/layout/AdminSidebar'
import WorkspaceShell from './WorkspaceShell'

export default function AdminLayout() {
  return <WorkspaceShell SidebarComponent={AdminSidebar}><Outlet /></WorkspaceShell>
}
