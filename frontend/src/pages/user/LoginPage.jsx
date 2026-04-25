import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { adminAPI } from '../../services/api'
import '../Auth.css'

export default function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [error, setError]     = useState('')
  const [isAdminLogin, setIsAdminLogin] = useState(false)
  const { login, loading, setUser } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('Please fill in all fields'); return }

    const result = await login(form.email, form.password)
    if (!result.success) { setError(result.message); return }

    // If admin login selected, verify by calling an admin route
    if (isAdminLogin) {
      try {
        await adminAPI.getUsers() // Will 403 if not admin
        // Mark as admin in stored user
        const updatedUser = { ...result.user, isAdmin: true }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        navigate('/admin')
      } catch {
        setError('This account does not have admin (system user) access.')
      }
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <div className="auth-wrap">
      <button className="auth-theme-btn" onClick={toggleTheme}>{theme === 'dark' ? '☀' : '◑'}</button>

      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">N</div>
          <span className="auth-brand-name">NexPay</span>
        </div>
        <div className="auth-copy anim-fade-up">
          <h1>Banking<br />Reimagined.</h1>
          <p>Secure, ledger-based transactions at the speed of thought.</p>
        </div>
        <div className="auth-pills anim-fade-up d2">
          {['Double-entry ledger system', 'Idempotent transfers', 'Real-time balance tracking'].map(t => (
            <div key={t} className="auth-pill"><span className="pill-dot" />{t}</div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap anim-fade-up">
          <h2>Welcome back</h2>
          <p className="sub">Sign in to your account</p>

          {/* Toggle admin/user */}
          <div style={{ display:'flex', gap:8, marginBottom:20 }}>
            <button
              type="button"
              className={`btn btn-sm ${!isAdminLogin ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setIsAdminLogin(false)}
            >User Login</button>
            <button
              type="button"
              className={`btn btn-sm ${isAdminLogin ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setIsAdminLogin(true)}
            >Admin Login</button>
          </div>

          {isAdminLogin && (
            <div className="admin-login-note">
              ⚑ Requires a system user account with admin privileges.
            </div>
          )}

          {error && <div className="alert alert-error" style={{marginBottom:16}}><span>⚠</span>{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" name="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange} autoComplete="email" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" name="password" placeholder="••••••••"
                value={form.password} onChange={handleChange} autoComplete="current-password" />
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing in...</> : 'Sign In →'}
            </button>
          </form>

          <p className="auth-switch">Don't have an account? <Link to="/register">Create one</Link></p>
        </div>
      </div>
    </div>
  )
}
