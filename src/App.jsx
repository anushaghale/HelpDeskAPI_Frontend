import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import AppLayout from './layouts/AppLayout'
import AdminLayout from './layouts/AdminLayout'
import DashboardPage from './pages/DashboardPage'
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import CreateTicketPage from './pages/employee/CreateTicketPage'
import AdminOverview from './pages/admin/AdminOverview'
import TicketsPage from './pages/tickets/TicketsPage'
import TicketDetailsPage from './pages/tickets/TicketDetailsPage'
import ProfilePage from './pages/ProfilePage'
import UserManagementPage from './pages/admin/UserManagementPage'
import ReportsPage from './pages/admin/ReportsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TechnicianLayout from './layouts/TechnicianLayout'
import TechnicianDashboard from './pages/technician/TechnicianDashboard'
import NotificationsPage from './pages/NotificationsPage'
import AuditLogsPage from './pages/admin/AuditLogsPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'

function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  return user ? children : <Navigate to="/login" replace state={{ from: location }} />
}

function RequireRole({ role }) {
  const { user } = useAuth()
  const destination = user.role === 'Admin' ? '/admin' : user.role === 'Technician' ? '/technician' : '/employee'

  return user.role === role ? <Outlet /> : <Navigate to={destination} replace />
}

function PublicOnly({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to={user.role === 'Admin' ? '/admin' : user.role === 'Technician' ? '/technician' : '/employee'} replace /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnly>
                <LoginPage />
              </PublicOnly>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/register"
            element={
              <PublicOnly>
                <RegisterPage />
              </PublicOnly>
            }
          />
          <Route element={<RequireAuth><Outlet /></RequireAuth>}>
            <Route index element={<DashboardPage />} />
            <Route element={<RequireRole role="Employee" />}>
              <Route element={<AppLayout />}>
                <Route path="employee" element={<EmployeeDashboard />} />
                <Route path="employee/create-ticket" element={<CreateTicketPage />} />
                <Route path="employee/tickets" element={<TicketsPage isAdmin={false} />} />
                <Route path="employee/tickets/:ticketId" element={<TicketDetailsPage isAdmin={false} />} />
                <Route path="employee/profile" element={<ProfilePage />} />
                <Route path="employee/notifications" element={<NotificationsPage />} />
              </Route>
            </Route>
            <Route element={<RequireRole role="Technician" />}>
              <Route element={<TechnicianLayout />}>
                <Route path="technician" element={<TechnicianDashboard />} />
                <Route path="technician/tickets" element={<TicketsPage isTechnician />} />
                <Route path="technician/tickets/:ticketId" element={<TicketDetailsPage isTechnician />} />
                <Route path="technician/profile" element={<ProfilePage />} />
                <Route path="technician/notifications" element={<NotificationsPage />} />
              </Route>
            </Route>
            <Route element={<RequireRole role="Admin" />}>
              <Route element={<AdminLayout />}>
                <Route path="admin" element={<AdminOverview />} />
                <Route path="admin/tickets" element={<TicketsPage isAdmin />} />
                <Route path="admin/tickets/:ticketId" element={<TicketDetailsPage isAdmin />} />
                <Route path="admin/users" element={<UserManagementPage />} />
                <Route path="admin/analytics" element={<ReportsPage />} />
                <Route path="admin/reports" element={<Navigate to="/admin/analytics" replace />} />
                <Route path="admin/profile" element={<ProfilePage />} />
                <Route path="admin/notifications" element={<NotificationsPage />} />
                <Route path="admin/audit-logs" element={<AuditLogsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
