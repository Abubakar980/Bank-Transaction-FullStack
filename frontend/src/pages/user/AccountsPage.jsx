import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { accountAPI } from '../../services/api'

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([])
  const [balances, setBalances] = useState({})
  const [loading, setLoading]   = useState(true)
  const [creating, setCreating] = useState(false)
  const [msg, setMsg] = useState(null)

  const fetchAccounts = async () => {
    try {
      const { data } = await accountAPI.getAll()
      const accs = data.accounts || []
      setAccounts(accs)
      // Fetch balances in parallel
      const bals = await Promise.all(accs.map(a => accountAPI.getBalance(a._id).then(r => [a._id, r.data.balance]).catch(() => [a._id, 0])))
      setBalances(Object.fromEntries(bals))
    } catch { setMsg({ type:'error', text:'Failed to load accounts' }) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAccounts() }, [])

  const createAccount = async () => {
    setCreating(true); setMsg(null)
    try {
      await accountAPI.create()
      setMsg({ type:'success', text:'Account created successfully!' })
      fetchAccounts()
      setTimeout(() => setMsg(null), 4000)
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed to create account' })
    } finally { setCreating(false) }
  }

  const copyId = (id) => {
    navigator.clipboard.writeText(id)
    setMsg({ type:'success', text:'Account ID copied to clipboard!' })
    setTimeout(() => setMsg(null), 2500)
  }

  const statusMap = { ACTIVE: 'badge-success', FROZEN: 'badge-warning', CLOSED: 'badge-danger' }

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">Accounts</h1>
          <p className="pg-sub">Manage your bank accounts</p>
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

      {loading ? (
        <div className="loading-page"><span className="spinner spinner-lg" /></div>
      ) : accounts.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">◎</div>
          <p className="empty-title">No accounts yet</p>
          <button className="btn btn-primary" style={{marginTop:14}} onClick={createAccount}>Create Account</button>
        </div>
      ) : (
        <div style={{display:'flex', flexDirection:'column', gap:12}}>
          {accounts.map((acc, i) => (
            <div key={acc._id} className={`card card-hover anim-fade-up d${Math.min(i+1,5)}`}>
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, flexWrap:'wrap'}}>
                {/* Left info */}
                <div style={{display:'flex', alignItems:'center', gap:16}}>
                  <div style={{width:44, height:44, borderRadius:'50%', background:'var(--accent-dim)', color:'var(--accent-light)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem', flexShrink:0}}>◎</div>
                  <div>
                    <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:3}}>
                      <code style={{fontSize:'0.8rem', color:'var(--text-secondary)', fontFamily:'monospace'}}>{acc._id}</code>
                      <button className="btn btn-ghost btn-sm" style={{padding:'2px 8px', fontSize:'0.72rem'}} onClick={() => copyId(acc._id)}>⧉</button>
                    </div>
                    <div style={{display:'flex', alignItems:'center', gap:8}}>
                      <span className={`badge ${statusMap[acc.status] || 'badge-neutral'}`}>{acc.status}</span>
                      <span style={{fontSize:'0.75rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em'}}>{acc.currency}</span>
                      <span style={{fontSize:'0.75rem', color:'var(--text-muted)'}}>
                        Created {new Date(acc.createdAt).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'})}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Balance */}
                <div style={{textAlign:'right'}}>
                  <p style={{fontSize:'0.72rem', textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-muted)', marginBottom:3}}>Balance</p>
                  <p style={{fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:700, letterSpacing:'-0.03em'}}>
                    {balances[acc._id] !== undefined
                      ? `₹${balances[acc._id].toLocaleString('en-IN', {minimumFractionDigits:2})}`
                      : <span className="spinner" />
                    }
                  </p>
                </div>

                {/* Actions */}
                <div style={{display:'flex', gap:8}}>
                  <Link to="/send" state={{fromAccount: acc._id}} className="btn btn-primary btn-sm">↗ Send</Link>
                  <Link to={`/history?account=${acc._id}`} className="btn btn-secondary btn-sm">History</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
