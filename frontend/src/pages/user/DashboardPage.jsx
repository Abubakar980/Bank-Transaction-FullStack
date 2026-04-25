import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { accountAPI } from '../../services/api'
import './Dashboard.css'

function AccountCard({ account }) {
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    accountAPI.getBalance(account._id)
      .then(r => setBalance(r.data.balance))
      .catch(() => setBalance(0))
      .finally(() => setLoading(false))
  }, [account._id])

  const statusMap = { ACTIVE: 'badge-success', FROZEN: 'badge-warning', CLOSED: 'badge-danger' }

  return (
    <div className="acc-card card card-hover anim-fade-up">
      <div className="acc-card-top">
        <span className="acc-icon">◎</span>
        <span className={`badge ${statusMap[account.status] || 'badge-neutral'}`}>{account.status}</span>
      </div>
      <p className="acc-id">···· {account._id.slice(-6).toUpperCase()}</p>
      <div className="acc-balance">
        {loading ? <span className="spinner" /> : `₹${balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
      </div>
      <p className="acc-currency">{account.currency} Account</p>
      <div className="acc-actions">
        <Link to="/send" state={{ fromAccount: account._id }} className="btn btn-primary btn-sm">↗ Send</Link>
        <Link to={`/history?account=${account._id}`} className="btn btn-secondary btn-sm">History</Link>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [creating, setCreating] = useState(false)
  const [msg, setMsg] = useState(null) // { type, text }

  const fetchAccounts = () => {
    accountAPI.getAll()
      .then(r => setAccounts(r.data.accounts || []))
      .catch(() => setMsg({ type:'error', text:'Failed to load accounts' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAccounts() }, [])

  const createAccount = async () => {
    setCreating(true); setMsg(null)
    try {
      await accountAPI.create()
      setMsg({ type:'success', text:'New account created!' })
      fetchAccounts()
      setTimeout(() => setMsg(null), 4000)
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed to create account' })
    } finally { setCreating(false) }
  }

  const greet = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const activeCount = accounts.filter(a => a.status === 'ACTIVE').length

  return (
    <div>
      {/* Header */}
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">{greet()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="pg-sub">Here's your financial overview</p>
        </div>
        <button className="btn btn-primary" onClick={createAccount} disabled={creating}>
          {creating ? <><span className="spinner" />Creating...</> : '+ New Account'}
        </button>
      </div>

      {msg && (
        <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'} anim-fade-up`} style={{marginBottom:20}}>
          <span>{msg.type === 'error' ? '⚠' : '✓'}</span> {msg.text}
        </div>
      )}

      {/* Stats */}
      <div className="grid-3" style={{marginBottom:28}}>
        {[
          { label:'Total Accounts', val: accounts.length,        sub: 'all accounts'        },
          { label:'Active',         val: activeCount,            sub: 'ready to use'        },
          { label:'Currency',       val: 'INR',                  sub: 'Indian Rupee ₹'      },
        ].map((s,i) => (
          <div key={s.label} className={`card anim-fade-up d${i+1}`}>
            <p className="stat-label">{s.label}</p>
            <p className="stat-val">{s.val}</p>
            <p className="stat-sub">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Accounts */}
      <div className="sec-header">
        <span className="sec-title">Your Accounts</span>
        <span className="sec-count">{accounts.length}</span>
      </div>

      {loading ? (
        <div className="loading-page"><span className="spinner spinner-lg" /><p>Loading accounts...</p></div>
      ) : accounts.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">◎</div>
          <p className="empty-title">No accounts yet</p>
          <p className="empty-desc">Create your first account to start transacting</p>
          <button className="btn btn-primary" style={{marginTop:14}} onClick={createAccount}>Create Account</button>
        </div>
      ) : (
        <div className="acc-grid">{accounts.map(a => <AccountCard key={a._id} account={a} />)}</div>
      )}

      {/* Quick links */}
      <div className="quick-section anim-fade-up d4">
        <div className="sec-header"><span className="sec-title">Quick Actions</span></div>
        <div className="grid-2">
          <Link to="/send" className="quick-card card card-hover">
            <span className="quick-icon">↗</span>
            <div><p className="quick-title">Send Money</p><p className="quick-sub">Transfer funds instantly</p></div>
          </Link>
          <Link to="/history" className="quick-card card card-hover">
            <span className="quick-icon">⋮⋮</span>
            <div><p className="quick-title">Transaction History</p><p className="quick-sub">View all activity</p></div>
          </Link>
        </div>
      </div>
    </div>
  )
}
