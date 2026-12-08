import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function DashboardPage() {
  const { user } = useAuth()
  return <Navigate to={user.role === 'Admin' ? '/admin' : user.role === 'Technician' ? '/technician' : '/employee'} replace />
}
