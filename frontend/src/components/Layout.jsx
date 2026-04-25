import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'

export function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <MobileNav />
      <main className="page-content">{children}</main>
    </div>
  )
}

export function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

export function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return children
}
