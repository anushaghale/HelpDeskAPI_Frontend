import DashboardOverview from '../../dashboard/DashboardOverview'
import { useAuth } from '../../context/useAuth'

export default function EmployeeDashboard() {
  const { user } = useAuth()
  return <DashboardOverview user={user} />
}
