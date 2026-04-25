import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { accountAPI, transactionAPI } from '../../services/api'
import './SendMoney.css'

const genKey = () => `txn_${Date.now()}_${Math.random().toString(36).slice(2,9)}`

export default function SendMoneyPage() {
  const location = useLocation()
  const prefill  = location.state?.fromAccount || ''

  const [accounts, setAccounts]   = useState([])
  const [fetching, setFetching]   = useState(true)
  const [loading, setLoading]     = useState(false)
  const [balance, setBalance]     = useState(null)
  const [msg, setMsg]             = useState(null)
  const [form, setForm] = useState({
    fromAccount: prefill,
    toAccount: '',
    amount: '',
    idempotencyKey: genKey(),
  })

  useEffect(() => {
    accountAPI.getAll().then(r => {
      const accs = (r.data.accounts || []).filter(a => a.status === 'ACTIVE')
      setAccounts(accs)
      if (!prefill && accs.length > 0) setForm(f => ({ ...f, fromAccount: accs[0]._id }))
    }).finally(() => setFetching(false))
  }, [])

  useEffect(() => {
    if (!form.fromAccount) { setBalance(null); return }
    accountAPI.getBalance(form.fromAccount)
      .then(r => setBalance(r.data.balance))
      .catch(() => setBalance(null))
  }, [form.fromAccount])

  const handleChange = e => { setForm(f => ({ ...f, [e.target.name]: e.target.value })); setMsg(null) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMsg(null)
    if (!form.fromAccount || !form.toAccount || !form.amount) { setMsg({ type:'error', text:'Please fill in all fields' }); return }
    if (form.fromAccount === form.toAccount) { setMsg({ type:'error', text:'Cannot transfer to the same account' }); return }
    const amount = parseFloat(form.amount)
    if (isNaN(amount) || amount <= 0) { setMsg({ type:'error', text:'Enter a valid amount greater than 0' }); return }
    if (balance !== null && amount > balance) { setMsg({ type:'error', text:`Insufficient balance. Available: ₹${balance.toLocaleString('en-IN')}` }); return }

    setLoading(true)
    try {
      const { data } = await transactionAPI.send({ fromAccount: form.fromAccount, toAccount: form.toAccount, amount, idempotencyKey: form.idempotencyKey })
      setMsg({ type:'success', text: data.message || 'Transaction completed successfully!' })
      accountAPI.getBalance(form.fromAccount).then(r => setBalance(r.data.balance)).catch(() => {})
      setForm(f => ({ ...f, amount:'', toAccount:'', idempotencyKey: genKey() }))
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Transaction failed. Please try again.' })
      setForm(f => ({ ...f, idempotencyKey: genKey() }))
    } finally { setLoading(false) }
  }

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">Send Money</h1>
          <p className="pg-sub">Transfer funds securely between accounts</p>
        </div>
      </div>

      <div className="send-layout">
        {/* ── Form ── */}
        <div className="card anim-fade-up d1">
          {fetching ? (
            <div className="loading-page"><span className="spinner spinner-lg" /></div>
          ) : accounts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◎</div>
              <p className="empty-title">No active accounts</p>
              <p className="empty-desc">Create an active account first to send money</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="send-form">
              <h3 className="send-form-title">Transfer Details</h3>

              {/* From */}
              <div className="form-group">
                <label className="form-label">From Account</label>
                <select className="form-input" name="fromAccount" value={form.fromAccount} onChange={handleChange}>
                  <option value="">Select account</option>
                  {accounts.map(a => (
                    <option key={a._id} value={a._id}>···· {a._id.slice(-8).toUpperCase()} — {a.currency}</option>
                  ))}
                </select>
                {balance !== null && (
                  <p className="form-hint">Available balance: <strong style={{color:'var(--success)'}}>₹{balance.toLocaleString('en-IN', {minimumFractionDigits:2})}</strong></p>
                )}
              </div>

              {/* To */}
              <div className="form-group">
                <label className="form-label">To Account ID</label>
                <input className="form-input" type="text" name="toAccount"
                  placeholder="Paste recipient's full Account ID"
                  value={form.toAccount} onChange={handleChange} />
                <p className="form-hint">Ask the recipient to copy their Account ID from the Accounts page</p>
              </div>

              {/* Amount */}
              <div className="form-group">
                <label className="form-label">Amount (₹)</label>
                <div className="amount-wrap">
                  <span className="amount-prefix">₹</span>
                  <input className="form-input" style={{paddingLeft:28}} type="number"
                    name="amount" placeholder="0.00" min="0.01" step="0.01"
                    value={form.amount} onChange={handleChange} />
                </div>
              </div>

              {/* Idempotency key */}
              <div className="form-group">
                <label className="form-label">Transaction Reference (Auto-generated)</label>
                <div className="idem-wrap">
                  <code className="idem-key">{form.idempotencyKey}</code>
                  <button type="button" className="btn btn-ghost btn-sm"
                    onClick={() => setForm(f => ({ ...f, idempotencyKey: genKey() }))}
                    title="Regenerate reference key">↺ Refresh</button>
                </div>
                <p className="form-hint">Unique key that prevents duplicate transactions. Auto-generated — you don't need to change it.</p>
              </div>

              {msg && (
                <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>
                  <span>{msg.type === 'error' ? '⚠' : '✓'}</span> {msg.text}
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? <><span className="spinner" />Processing transaction (up to 15s)...</> : '↗ Send Money'}
              </button>

              {loading && <p style={{textAlign:'center', fontSize:'0.8rem', color:'var(--text-muted)'}}>⏳ Please wait — transaction is being committed to the ledger...</p>}
            </form>
          )}
        </div>

        {/* ── Info panel ── */}
        <div className="send-side anim-fade-up d2">
          <div className="card" style={{marginBottom:14}}>
            <p className="sec-title" style={{marginBottom:16}}>How it works</p>
            {[
              {n:'1', t:'Select your account',   d:'Choose which active account to debit'},
              {n:'2', t:'Enter recipient ID',     d:'Paste the full 24-char MongoDB account ID'},
              {n:'3', t:'Enter amount',           d:'Must not exceed your available balance'},
              {n:'4', t:'Submit & wait ~15s',     d:'Transaction is committed atomically to the ledger'},
            ].map(s => (
              <div key={s.n} style={{display:'flex', gap:12, marginBottom:14, alignItems:'flex-start'}}>
                <div style={{width:22,height:22,borderRadius:'50%',background:'var(--accent-dim)',color:'var(--accent-light)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.72rem',fontWeight:700,flexShrink:0}}>{s.n}</div>
                <div>
                  <p style={{fontSize:'0.86rem',fontWeight:600,color:'var(--text-primary)'}}>{s.t}</p>
                  <p style={{fontSize:'0.78rem',color:'var(--text-muted)',marginTop:2}}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <p style={{fontSize:'1.3rem',marginBottom:8}}>🔒</p>
            <p className="sec-title" style={{marginBottom:6}}>Idempotency Protection</p>
            <p style={{fontSize:'0.82rem',color:'var(--text-secondary)',lineHeight:1.7}}>
              Each transaction has a unique reference key. If you accidentally submit twice,
              the second request is safely ignored — your money is never double-debited.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
