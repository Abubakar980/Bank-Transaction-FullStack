import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'

const genKey = () => `sys_${Date.now()}_${Math.random().toString(36).slice(2,9)}`

export default function AdminAddFunds() {
  const [accounts, setAccounts] = useState([])
  const [fetching, setFetching] = useState(true)
  const [loading, setLoading]   = useState(false)
  const [msg, setMsg]           = useState(null)
  const [form, setForm] = useState({
    toAccount: '',
    amount: '',
    idempotencyKey: genKey(),
  })
  const [recentFunds, setRecentFunds] = useState([]) // track in session

  useEffect(() => {
    adminAPI.getAccounts()
      .then(r => {
        const accs = (r.data.accounts || []).filter(a => a.status === 'ACTIVE')
        setAccounts(accs)
        if (accs.length > 0) setForm(f => ({ ...f, toAccount: accs[0]._id }))
      })
      .finally(() => setFetching(false))
  }, [])

  const handleChange = e => { setForm(f => ({ ...f, [e.target.name]: e.target.value })); setMsg(null) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setMsg(null)
    if (!form.toAccount || !form.amount) { setMsg({ type:'error', text:'Please fill in all fields' }); return }
    const amount = parseFloat(form.amount)
    if (isNaN(amount) || amount <= 0) { setMsg({ type:'error', text:'Enter a valid amount greater than 0' }); return }

    setLoading(true)
    try {
      const { data } = await adminAPI.addFunds({ toAccount: form.toAccount, amount, idempotencyKey: form.idempotencyKey })
      setMsg({ type:'success', text: data.message || `₹${amount} added successfully!` })
      // Log this in session
      const acc = accounts.find(a => a._id === form.toAccount)
      setRecentFunds(prev => [{ acc: form.toAccount, amount, owner: acc?.user?.name || '—', time: new Date() }, ...prev].slice(0,10))
      setForm(f => ({ ...f, amount:'', idempotencyKey: genKey() }))
      // Refresh accounts balances
      adminAPI.getAccounts().then(r => {
        const accs = (r.data.accounts||[]).filter(a=>a.status==='ACTIVE')
        setAccounts(accs)
      })
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed to add funds. Please retry.' })
      setForm(f => ({ ...f, idempotencyKey: genKey() }))
    } finally { setLoading(false) }
  }

  const selectedAcc = accounts.find(a => a._id === form.toAccount)

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">Add Funds</h1>
          <p className="pg-sub">Credit any active account from the system wallet</p>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:20,alignItems:'start'}}>
        {/* ── Form ── */}
        <div className="card anim-fade-up d1">
          <h3 style={{fontFamily:'var(--font-display)',fontSize:'1.05rem',fontWeight:600,marginBottom:20}}>Fund Transfer — System → Account</h3>

          {fetching ? (
            <div className="loading-page"><span className="spinner spinner-lg" /></div>
          ) : accounts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◎</div>
              <p className="empty-title">No active accounts</p>
              <p className="empty-desc">There are no active accounts to add funds to</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:18}}>

              {/* Target account */}
              <div className="form-group">
                <label className="form-label">Target Account</label>
                <select className="form-input" name="toAccount" value={form.toAccount} onChange={handleChange}>
                  {accounts.map(a => (
                    // <option key={a._id} value={a._id}>
                    //   {a.user?.name || 'Unknown'} — ···· {a._id.slice(-8).toUpperCase()} (₹{(a.balance||0).toLocaleString('en-IN')})
                    // </option>
                    <option key={a._id} value={a._id}>
  {a.user?.name} ({a.user?.email}) — ···· {a._id.slice(-6).toUpperCase()}
</option>
                  ))}
                </select>
                {selectedAcc && (
                  <p className="form-hint">
                    Owner: <strong style={{color:'var(--text-primary)'}}>{selectedAcc.user?.name}</strong> ({selectedAcc.user?.email}) —
                    Current balance: <strong style={{color:'var(--success)'}}>₹{(selectedAcc.balance||0).toLocaleString('en-IN',{minimumFractionDigits:2})}</strong>
                  </p>
                )}
              </div>

              {/* Amount */}
              <div className="form-group">
                <label className="form-label">Amount to Add (₹)</label>
                <div style={{position:'relative'}}>
                  <span style={{position:'absolute',left:13,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)',pointerEvents:'none'}}>₹</span>
                  <input className="form-input" style={{paddingLeft:28}} type="number" name="amount"
                    placeholder="e.g. 5000" min="1" step="0.01"
                    value={form.amount} onChange={handleChange} />
                </div>
                <p className="form-hint">These funds will be credited to the selected account instantly via ledger entry.</p>
              </div>

              {/* Idempotency key */}
              <div className="form-group">
                <label className="form-label">System Reference Key</label>
                <div style={{display:'flex',alignItems:'center',gap:8,background:'var(--bg-input)',border:'1px solid var(--border)',borderRadius:'var(--r-md)',padding:'10px 12px'}}>
                  <code style={{flex:1,fontFamily:'monospace',fontSize:'0.78rem',color:'var(--text-muted)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{form.idempotencyKey}</code>
                  <button type="button" className="btn btn-ghost btn-sm"
                    onClick={() => setForm(f => ({ ...f, idempotencyKey: genKey() }))}>↺ Refresh</button>
                </div>
                <p className="form-hint">Prevents duplicate fund entries if you accidentally submit twice.</p>
              </div>

              {msg && (
                <div className={`alert alert-${msg.type==='error'?'error':'success'}`}>
                  <span>{msg.type==='error'?'⚠':'✓'}</span> {msg.text}
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? <><span className="spinner" />Adding funds...</> : '＋ Add Funds to Account'}
              </button>
            </form>
          )}
        </div>

        {/* ── Right panel ── */}
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div className="card anim-fade-up d2">
            <p style={{fontFamily:'var(--font-display)',fontSize:'0.95rem',fontWeight:600,marginBottom:14}}>How this works</p>
            {[
              {n:'1', t:'Select target account', d:'Choose which active user account to fund'},
              {n:'2', t:'Enter amount',           d:'Amount to credit from system wallet'},
              {n:'3', t:'Submit',                 d:'Ledger entries created atomically (DEBIT system, CREDIT user)'},
            ].map(s => (
              <div key={s.n} style={{display:'flex',gap:10,marginBottom:12,alignItems:'flex-start'}}>
                <div style={{width:20,height:20,borderRadius:'50%',background:'var(--accent-dim)',color:'var(--accent-light)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.7rem',fontWeight:700,flexShrink:0}}>{s.n}</div>
                <div>
                  <p style={{fontSize:'0.84rem',fontWeight:600,color:'var(--text-primary)'}}>{s.t}</p>
                  <p style={{fontSize:'0.76rem',color:'var(--text-muted)',marginTop:2}}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Recent in session */}
          {recentFunds.length > 0 && (
            <div className="card anim-fade-up">
              <p style={{fontFamily:'var(--font-display)',fontSize:'0.95rem',fontWeight:600,marginBottom:12}}>This Session</p>
              {recentFunds.map((r,i) => (
                <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--border)',gap:8}}>
                  <div>
                    <p style={{fontSize:'0.82rem',color:'var(--text-primary)',fontWeight:500}}>{r.owner}</p>
                    <p style={{fontSize:'0.72rem',color:'var(--text-muted)',fontFamily:'monospace'}}>···· {r.acc.slice(-6).toUpperCase()}</p>
                  </div>
                  <span style={{fontFamily:'var(--font-display)',fontWeight:700,color:'var(--success)',fontSize:'0.92rem'}}>+₹{r.amount.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
