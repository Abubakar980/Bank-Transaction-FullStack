import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import '../Auth.css'

export default function RegisterPage() {
  const [form, setForm]   = useState({ name:'', email:'', password:'' })
  const [error, setError] = useState('')
  const { register, loading } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) { setError('Please fill in all fields'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    const result = await register(form.name, form.email, form.password)
    if (result.success) navigate('/dashboard')
    else setError(result.message)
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
          <h1>Your money,<br />your rules.</h1>
          <p>Open an account in seconds. Start transacting instantly.</p>
        </div>
        <div className="auth-pills anim-fade-up d2">
          {['Instant account setup', 'Email notifications', 'INR currency support'].map(t => (
            <div key={t} className="auth-pill"><span className="pill-dot" />{t}</div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap anim-fade-up">
          <h2>Create account</h2>
          <p className="sub">Get started in seconds — it's free</p>

          {error && <div className="alert alert-error" style={{marginBottom:16}}><span>⚠</span>{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" type="text" name="name" placeholder="John Doe"
                value={form.name} onChange={handleChange} autoComplete="name" />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" name="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange} autoComplete="email" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" name="password" placeholder="Min. 6 characters"
                value={form.password} onChange={handleChange} autoComplete="new-password" />
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account...</> : 'Create Account →'}
            </button>
          </form>

          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  )
}
