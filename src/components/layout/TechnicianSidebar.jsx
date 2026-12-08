import { Bell, CircleUserRound, LayoutDashboard, Ticket } from 'lucide-react'
import WorkspaceSidebar from './WorkspaceSidebar'
const LINKS=[{label:'Work queue',path:'/technician',Icon:LayoutDashboard,end:true},{label:'Assigned tickets',path:'/technician/tickets',Icon:Ticket},{label:'Notifications',path:'/technician/notifications',Icon:Bell},{label:'My profile',path:'/technician/profile',Icon:CircleUserRound}]
export default function TechnicianSidebar(props){return <WorkspaceSidebar {...props} brandName="HelpDesk" links={LINKS} workspaceLabel="Technician workspace"/>}
