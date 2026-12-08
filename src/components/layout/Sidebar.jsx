import { Bell, CircleUserRound, FilePlus2, LayoutDashboard, Ticket } from 'lucide-react'
import WorkspaceSidebar from './WorkspaceSidebar'

const EMPLOYEE_LINKS = [
  { label: 'Overview', path: '/employee', Icon: LayoutDashboard, end: true },
  { label: 'My Tickets', path: '/employee/tickets', Icon: Ticket },
  { label: 'Create Ticket', path: '/employee/create-ticket', Icon: FilePlus2, end: true },
  { label: 'Notifications', path: '/employee/notifications', Icon: Bell },
  { label: 'My Profile', path: '/employee/profile', Icon: CircleUserRound },
]

export default function Sidebar(props) {
  return (
    <WorkspaceSidebar
      {...props}
      brandName="HelpDesk"
      links={EMPLOYEE_LINKS}
      workspaceLabel="Employee workspace"
    />
  )
}
