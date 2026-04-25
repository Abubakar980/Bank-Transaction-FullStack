import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'

export default function AdminUsers() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [search, setSearch]   = useState('')

  useEffect(() => {
    adminAPI.getUsers()
      .then(r => setUsers(r.data.users || []))
      .catch(() => setError('Failed to load users'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="pg-header anim-fade-up">
        <div>
          <h1 className="pg-title">Users</h1>
          <p className="pg-sub">All registered users on the platform</p>
        </div>
        <div className="sec-count" style={{padding:'6px 14px',fontSize:'0.85rem'}}>{users.length} users</div>
      </div>

      {/* Search */}
      <div className="anim-fade-up d1" style={{maxWidth:340, marginBottom:20}}>
        <input className="form-input" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {error && <div className="alert alert-error" style={{marginBottom:16}}><span>⚠</span>{error}</div>}

      <div className="card anim-fade-up d2">
        <div className="sec-header">
          <span className="sec-title">All Users</span>
          <span className="sec-count">{filtered.length}</span>
        </div>

        {loading ? (
          <div className="loading-page"><span className="spinner spinner-lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⊛</div>
            <p className="empty-title">{search ? 'No users match your search' : 'No users found'}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>User ID</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <div style={{width:32,height:32,borderRadius:'50%',background:'var(--accent-dim)',color:'var(--accent-light)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.85rem',flexShrink:0}}>
                          {u.name[0].toUpperCase()}
                        </div>
                        <span className="td-primary">{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td style={{fontSize:'0.8rem'}}>{new Date(u.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td>
                    <td><code className="td-mono">{u._id}</code></td>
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
