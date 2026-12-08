import { Outlet } from 'react-router-dom'
import TechnicianSidebar from '../components/layout/TechnicianSidebar'
import WorkspaceShell from './WorkspaceShell'
export default function TechnicianLayout(){return <WorkspaceShell SidebarComponent={TechnicianSidebar}><Outlet/></WorkspaceShell>}
