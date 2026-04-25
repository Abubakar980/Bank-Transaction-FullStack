import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'

export default function AdminOverview() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminAPI.getUsers(),
      adminAPI.getAccounts(),
      adminAPI.getTransactions(),
    ]).then(([u, a, t]) => {
      const accounts = a.data.accounts || []
      const txns     = t.data.transactions || []
      setStats({
        users:        u.data.users?.length || 0,
        accounts:     accounts.length,
        activeAccs:   accounts.filter(a => a.status === 'ACTIVE').length,
        frozenAccs:   accounts.filter(a => a.status === 'FROZEN').length,
        transactions: txns.length,
        completed:    txns.filter(t => t.status === 'COMPLETED').length,
        pending:      txns.filter(t => t.status === 'PENDING').length,
        totalFunds:   accounts.reduce((s, a) => s + (a.balance || 0), 0),
      })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-page"><span className="spinner spinner-lg" /><p>Loading overview...</p></div>

  const cards = [
    { label:'Total Users',    val: stats.users,        icon:'⊛', link:'/admin/users',        color:'var(--accent-light)'  },
    { label:'Total Accounts', val: stats.accounts,     icon:'◎', link:'/admin/accounts',     color:'var(--success)'       },
    { label:'Active Accounts',val: stats.activeAccs,   icon:'◎', link:'/admin/accounts',     color:'var(--success)'       },
    { label:'Frozen Accounts',val: stats.frozenAccs,   icon:'◎', link:'/admin/accounts',     color:'var(--warning)'       },
    { label:'Transactions',   val: stats.transactions, icon:'⋮⋮', link:'/admin/transactions', color:'var(--accent-light)'  },
    { label:'Completed Txns', val: stats.completed,    icon:'✓',  link:'/admin/transactions', color:'var(--success)'       },
    { label:'Pending Txns',   val: stats.pending,      icon:'⏳', link:'/admin/transactions', color:'var(--warning)'       },
    { label:'Total Funds',    val:`₹${stats.totalFunds.toLocaleString('en-IN',{minimumFractionDigits:2})}`, icon:'₹', link:'/admin/funds', color:'var(--accent-light)' },
  ]

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">Admin Overview</h1>
          <p className="pg-sub">System-wide statistics and quick access</p>
        </div>
        <Link to="/admin/funds" className="btn btn-primary">＋ Add Funds</Link>
      </div>

      <div className="grid-4" style={{marginBottom:32}}>
        {cards.map((c, i) => (
          <Link to={c.link} key={c.label} className={`card card-hover anim-fade-up d${Math.min(i+1,5)}`} style={{textDecoration:'none'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
              <span style={{fontSize:'1.1rem',color:c.color}}>{c.icon}</span>
            </div>
            <p style={{fontFamily:'var(--font-display)',fontSize:'1.9rem',fontWeight:700,letterSpacing:'-0.03em',color:c.color,lineHeight:1}}>{c.val}</p>
            <p style={{fontSize:'0.75rem',textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--text-muted)',marginTop:7,fontWeight:600}}>{c.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick nav */}
      <div className="sec-header"><span className="sec-title">Quick Actions</span></div>
      <div className="grid-2">
        {[
          { to:'/admin/accounts',     icon:'◎', title:'Manage Accounts',    sub:'View, freeze, or close any account'     },
          { to:'/admin/transactions', icon:'⋮⋮', title:'All Transactions',   sub:'View every transaction in the system'   },
          { to:'/admin/users',        icon:'⊛', title:'User Management',    sub:'See all registered users'               },
          { to:'/admin/funds',        icon:'＋', title:'Add Funds',          sub:'Credit any account from system wallet'  },
        ].map(item => (
          <Link key={item.to} to={item.to} className="card card-hover anim-fade-up" style={{display:'flex',alignItems:'center',gap:14,textDecoration:'none'}}>
            <div style={{width:42,height:42,borderRadius:'var(--r-md)',background:'var(--accent-dim)',color:'var(--accent-light)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',flexShrink:0}}>{item.icon}</div>
            <div>
              <p style={{fontWeight:600,fontSize:'0.92rem',color:'var(--text-primary)'}}>{item.title}</p>
              <p style={{fontSize:'0.78rem',color:'var(--text-muted)',marginTop:2}}>{item.sub}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
