import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { accountAPI, transactionAPI } from '../../services/api'

export default function HistoryPage() {
  const [searchParams] = useSearchParams()
  const prefill = searchParams.get('account') || ''

  const [accounts, setAccounts]         = useState([])
  const [selectedAcc, setSelectedAcc]   = useState(prefill)
  const [transactions, setTransactions] = useState([])
  const [fetching, setFetching]         = useState(true)
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState('')

  useEffect(() => {
    accountAPI.getAll().then(r => {
      const accs = r.data.accounts || []
      setAccounts(accs)
      if (!prefill && accs.length > 0) setSelectedAcc(accs[0]._id)
    }).finally(() => setFetching(false))
  }, [])

  useEffect(() => {
    if (!selectedAcc) return
    setLoading(true); setError('')
    transactionAPI.getHistory(selectedAcc)
      .then(r => setTransactions(r.data.transactions || []))
      .catch(err => setError(err.response?.data?.message || 'Failed to load transactions'))
      .finally(() => setLoading(false))
  }, [selectedAcc])

  const statusMap = { COMPLETED:'badge-success', PENDING:'badge-warning', FAILED:'badge-danger', REVERSED:'badge-neutral' }

  const totalSent = transactions.filter(t => t.status==='COMPLETED' && (t.fromAccount?._id===selectedAcc||t.fromAccount===selectedAcc)).reduce((s,t) => s+t.amount, 0)
  const totalRcvd = transactions.filter(t => t.status==='COMPLETED' && (t.toAccount?._id===selectedAcc||t.toAccount===selectedAcc)).reduce((s,t) => s+t.amount, 0)

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">Transaction History</h1>
          <p className="pg-sub">Full ledger activity for your accounts</p>
        </div>
      </div>

      {/* Account selector */}
      <div className="anim-fade-up d1" style={{maxWidth:340, marginBottom:24}}>
        <div className="form-group">
          <label className="form-label">Select Account</label>
          {fetching ? (
            <div className="form-input" style={{display:'flex',alignItems:'center',gap:8,color:'var(--text-muted)'}}>
              <span className="spinner" /> Loading accounts...
            </div>
          ) : (
            <select className="form-input" value={selectedAcc} onChange={e => setSelectedAcc(e.target.value)}>
              <option value="">Choose an account</option>
              {accounts.map(a => (
                <option key={a._id} value={a._id}>···· {a._id.slice(-8).toUpperCase()} — {a.currency} ({a.status})</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Summary */}
      {selectedAcc && transactions.length > 0 && (
        <div className="grid-3 anim-fade-up d2" style={{marginBottom:24}}>
          {[
            { label:'Total Sent',     val:`₹${totalSent.toLocaleString('en-IN',{minimumFractionDigits:2})}`, color:'var(--danger)' },
            { label:'Total Received', val:`₹${totalRcvd.toLocaleString('en-IN',{minimumFractionDigits:2})}`, color:'var(--success)' },
            { label:'Transactions',   val: transactions.length, color:'var(--text-primary)' },
          ].map(s => (
            <div key={s.label} className="card">
              <p className="stat-label">{s.label}</p>
              <p style={{fontFamily:'var(--font-display)',fontSize:'1.6rem',fontWeight:700,letterSpacing:'-0.03em',color:s.color,marginTop:6}}>{s.val}</p>
            </div>
          ))}
        </div>
      )}

      {error && <div className="alert alert-error anim-fade-up" style={{marginBottom:16}}><span>⚠</span>{error}</div>}

      {/* Table */}
      <div className="card anim-fade-up d3">
        <div className="sec-header">
          <span className="sec-title">Transactions</span>
          {!loading && selectedAcc && <span className="sec-count">{transactions.length}</span>}
        </div>

        {!selectedAcc ? (
          <div className="empty-state"><div className="empty-icon">⋮⋮</div><p className="empty-title">Select an account above</p></div>
        ) : loading ? (
          <div className="loading-page"><span className="spinner spinner-lg" /></div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⋮⋮</div>
            <p className="empty-title">No transactions yet</p>
            <p className="empty-desc">Send or receive money to see activity here</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Counterpart Account</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => {
                  const isDebit = tx.fromAccount?._id === selectedAcc || tx.fromAccount === selectedAcc
                  const counterpart = isDebit
                    ? (tx.toAccount?._id || tx.toAccount || '').toString()
                    : (tx.fromAccount?._id || tx.fromAccount || '').toString()
                  return (
                    <tr key={tx._id}>
                      <td>
                        <div style={{display:'flex',alignItems:'center',gap:8}}>
                          <span style={{
                            width:28, height:28, borderRadius:'50%', display:'flex', alignItems:'center',
                            justifyContent:'center', fontSize:'0.85rem', fontWeight:700,
                            background: isDebit ? 'var(--danger-bg)' : 'var(--success-bg)',
                            color: isDebit ? 'var(--danger)' : 'var(--success)',
                            flexShrink:0
                          }}>{isDebit ? '↑' : '↓'}</span>
                          <span className="td-primary">{isDebit ? 'Sent' : 'Received'}</span>
                        </div>
                      </td>
                      <td><code className="td-mono">···· {counterpart.slice(-8).toUpperCase()}</code></td>
                      <td>
                        <span style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.95rem',color: isDebit ? 'var(--danger)' : 'var(--success)'}}>
                          {isDebit ? '−' : '+'}₹{tx.amount.toLocaleString('en-IN',{minimumFractionDigits:2})}
                        </span>
                      </td>
                      <td><span className={`badge ${statusMap[tx.status]||'badge-neutral'}`}>{tx.status}</span></td>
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
