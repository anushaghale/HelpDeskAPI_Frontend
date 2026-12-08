import { Outlet } from 'react-router-dom'
import WorkspaceShell from './WorkspaceShell'

export default function AppLayout() {
  return <WorkspaceShell><Outlet /></WorkspaceShell>
}
