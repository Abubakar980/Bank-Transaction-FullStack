import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'

const STATUS_OPTIONS = ['ACTIVE', 'FROZEN', 'CLOSED']
const statusBadge    = { ACTIVE:'badge-success', FROZEN:'badge-warning', CLOSED:'badge-danger' }

export default function AdminAccounts() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [updating, setUpdating] = useState({}) // { [id]: true }
  const [msg, setMsg]           = useState(null)
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState('ALL')

  const fetchAccounts = () => {
    adminAPI.getAccounts()
      .then(r => setAccounts(r.data.accounts || []))
      .catch(() => setError('Failed to load accounts'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAccounts() }, [])

  const updateStatus = async (accountId, status) => {
    setUpdating(u => ({ ...u, [accountId]: true }))
    setMsg(null)
    try {
      await adminAPI.updateAccountStatus(accountId, status)
      setMsg({ type:'success', text:`Account status changed to ${status}` })
      setAccounts(prev => prev.map(a => a._id === accountId ? { ...a, status } : a))
      setTimeout(() => setMsg(null), 3000)
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed to update status' })
    } finally {
      setUpdating(u => ({ ...u, [accountId]: false }))
    }
  }

  const filtered = accounts
    .filter(a => filter === 'ALL' || a.status === filter)
    .filter(a => {
      const s = search.toLowerCase()
      return (
        a._id.toLowerCase().includes(s) ||
        a.user?.name?.toLowerCase().includes(s) ||
        a.user?.email?.toLowerCase().includes(s)
      )
    })

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">All Accounts</h1>
          <p className="pg-sub">View and manage every account in the system</p>
        </div>
        <span className="sec-count" style={{padding:'6px 14px',fontSize:'0.85rem'}}>{accounts.length} accounts</span>
      </div>

      {msg && <div className={`alert alert-${msg.type==='error'?'error':'success'} anim-fade-up`} style={{marginBottom:16}}><span>{msg.type==='error'?'⚠':'✓'}</span>{msg.text}</div>}

      {/* Filters */}
      <div className="anim-fade-up d1" style={{display:'flex',gap:10,marginBottom:20,flexWrap:'wrap'}}>
        <input className="form-input" style={{maxWidth:280}} placeholder="Search by ID, name, email..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <div style={{display:'flex',gap:6}}>
          {['ALL','ACTIVE','FROZEN','CLOSED'].map(s => (
            <button key={s} className={`btn btn-sm ${filter===s?'btn-primary':'btn-secondary'}`} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div className="card anim-fade-up d2">
        <div className="sec-header">
          <span className="sec-title">Accounts</span>
          <span className="sec-count">{filtered.length}</span>
        </div>

        {loading ? (
          <div className="loading-page"><span className="spinner spinner-lg" /></div>
        ) : error ? (
          <div className="alert alert-error"><span>⚠</span>{error}</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">◎</div><p className="empty-title">No accounts found</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Account ID</th>
                  <th>Owner</th>
                  <th>Balance</th>
                  <th>Currency</th>
                  <th>Status</th>
                  <th>Change Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(acc => (
                  <tr key={acc._id}>
                    <td><code className="td-mono">{acc._id}</code></td>
                    <td>
                      <p className="td-primary" style={{marginBottom:2}}>{acc.user?.name || '—'}</p>
                      <p style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>{acc.user?.email || ''}</p>
                    </td>
                    <td>
                      <span style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.95rem',color:'var(--text-primary)'}}>
                        ₹{(acc.balance||0).toLocaleString('en-IN',{minimumFractionDigits:2})}
                      </span>
                    </td>
                    <td><span className="badge badge-neutral">{acc.currency}</span></td>
                    <td><span className={`badge ${statusBadge[acc.status]||'badge-neutral'}`}>{acc.status}</span></td>
                    <td>
                      <div style={{display:'flex',gap:5}}>
                        {STATUS_OPTIONS.filter(s => s !== acc.status).map(s => (
                          <button
                            key={s}
                            className={`btn btn-sm ${s==='ACTIVE'?'btn-success':s==='FROZEN'?'btn-secondary':'btn-danger'}`}
                            onClick={() => updateStatus(acc._id, s)}
                            disabled={updating[acc._id]}
                          >
                            {updating[acc._id] ? <span className="spinner" /> : s}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td style={{fontSize:'0.8rem'}}>{new Date(acc.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
