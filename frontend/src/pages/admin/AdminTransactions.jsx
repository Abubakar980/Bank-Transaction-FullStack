import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'

const statusBadge = { COMPLETED:'badge-success', PENDING:'badge-warning', FAILED:'badge-danger', REVERSED:'badge-neutral' }

export default function AdminTransactions() {
  const [transactions, setTxns] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [filter, setFilter]     = useState('ALL')
  const [search, setSearch]     = useState('')

  useEffect(() => {
    adminAPI.getTransactions()
      .then(r => setTxns(r.data.transactions || []))
      .catch(() => setError('Failed to load transactions'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = transactions
    .filter(t => filter === 'ALL' || t.status === filter)
    .filter(t => {
      const s = search.toLowerCase()
      const from = (t.fromAccount?._id || t.fromAccount || '').toString()
      const to   = (t.toAccount?._id   || t.toAccount   || '').toString()
      return from.includes(s) || to.includes(s) || t._id.includes(s)
    })

  const totalCompleted = transactions.filter(t => t.status==='COMPLETED').reduce((s,t) => s+t.amount, 0)

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">All Transactions</h1>
          <p className="pg-sub">Complete transaction ledger across all accounts</p>
        </div>
        <span className="sec-count" style={{padding:'6px 14px',fontSize:'0.85rem'}}>{transactions.length} total</span>
      </div>

      {/* Summary row */}
      {!loading && transactions.length > 0 && (
        <div className="grid-4 anim-fade-up d1" style={{marginBottom:24}}>
          {[
            { label:'Total',     val: transactions.length,                                          color:'var(--text-primary)'  },
            { label:'Completed', val: transactions.filter(t=>t.status==='COMPLETED').length,        color:'var(--success)'       },
            { label:'Pending',   val: transactions.filter(t=>t.status==='PENDING').length,          color:'var(--warning)'       },
            { label:'Volume',    val:`₹${totalCompleted.toLocaleString('en-IN',{minimumFractionDigits:2})}`, color:'var(--accent-light)' },
          ].map(s => (
            <div key={s.label} className="card">
              <p className="stat-label">{s.label}</p>
              <p style={{fontFamily:'var(--font-display)',fontSize:'1.4rem',fontWeight:700,letterSpacing:'-0.03em',color:s.color,marginTop:6}}>{s.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="anim-fade-up d2" style={{display:'flex',gap:10,marginBottom:20,flexWrap:'wrap'}}>
        <input className="form-input" style={{maxWidth:280}} placeholder="Search by account ID or transaction ID..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <div style={{display:'flex',gap:6}}>
          {['ALL','COMPLETED','PENDING','FAILED','REVERSED'].map(s => (
            <button key={s} className={`btn btn-sm ${filter===s?'btn-primary':'btn-secondary'}`} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error" style={{marginBottom:16}}><span>⚠</span>{error}</div>}

      <div className="card anim-fade-up d3">
        <div className="sec-header">
          <span className="sec-title">Transactions</span>
          <span className="sec-count">{filtered.length}</span>
        </div>

        {loading ? (
          <div className="loading-page"><span className="spinner spinner-lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">⋮⋮</div><p className="empty-title">No transactions found</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>From Account</th>
                  <th>To Account</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Idempotency Key</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(tx => {
                  const from = (tx.fromAccount?._id || tx.fromAccount || '').toString()
                  const to   = (tx.toAccount?._id   || tx.toAccount   || '').toString()
                  return (
                    <tr key={tx._id}>
                      <td><code className="td-mono">···· {from.slice(-8).toUpperCase()}</code></td>
                      <td><code className="td-mono">···· {to.slice(-8).toUpperCase()}</code></td>
                      <td>
                        <span style={{fontFamily:'var(--font-display)',fontWeight:700,color:'var(--text-primary)'}}>
                          ₹{tx.amount.toLocaleString('en-IN',{minimumFractionDigits:2})}
                        </span>
                      </td>
                      <td><span className={`badge ${statusBadge[tx.status]||'badge-neutral'}`}>{tx.status}</span></td>
                      <td><code style={{fontSize:'0.72rem',color:'var(--text-muted)'}}>{tx.idempotencyKey}</code></td>
                      <td style={{fontSize:'0.8rem'}}>{new Date(tx.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
