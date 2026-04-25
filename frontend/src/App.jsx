import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }    from './context/AuthContext'
import { ThemeProvider }   from './context/ThemeContext'
import { AppLayout, ProtectedRoute, AdminRoute } from './components/Layout'

// User pages
import LoginPage      from './pages/user/LoginPage'
import RegisterPage   from './pages/user/RegisterPage'
import DashboardPage  from './pages/user/DashboardPage'
import AccountsPage   from './pages/user/AccountsPage'
import SendMoneyPage  from './pages/user/SendMoneyPage'
import HistoryPage    from './pages/user/HistoryPage'

// Admin pages
import AdminOverview     from './pages/admin/AdminOverview'
import AdminUsers        from './pages/admin/AdminUsers'
import AdminAccounts     from './pages/admin/AdminAccounts'
import AdminTransactions from './pages/admin/AdminTransactions'
import AdminAddFunds     from './pages/admin/AdminAddFunds'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* ── Public ── */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* ── User (protected) ── */}
            <Route path="/dashboard" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
            <Route path="/accounts"  element={<ProtectedRoute><AppLayout><AccountsPage /></AppLayout></ProtectedRoute>} />
            <Route path="/send"      element={<ProtectedRoute><AppLayout><SendMoneyPage /></AppLayout></ProtectedRoute>} />
            <Route path="/history"   element={<ProtectedRoute><AppLayout><HistoryPage /></AppLayout></ProtectedRoute>} />

            {/* ── Admin (systemUser only) ── */}
            <Route path="/admin"              element={<AdminRoute><AppLayout><AdminOverview /></AppLayout></AdminRoute>} />
            <Route path="/admin/users"        element={<AdminRoute><AppLayout><AdminUsers /></AppLayout></AdminRoute>} />
            <Route path="/admin/accounts"     element={<AdminRoute><AppLayout><AdminAccounts /></AppLayout></AdminRoute>} />
            <Route path="/admin/transactions" element={<AdminRoute><AppLayout><AdminTransactions /></AppLayout></AdminRoute>} />
            <Route path="/admin/funds"        element={<AdminRoute><AppLayout><AdminAddFunds /></AppLayout></AdminRoute>} />

            {/* ── Fallback ── */}
            <Route path="/"  element={<Navigate to="/dashboard" replace />} />
            <Route path="*"  element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
