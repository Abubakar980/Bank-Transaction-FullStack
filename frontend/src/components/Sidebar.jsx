import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import './Sidebar.css'

const USER_NAV = [
  { to: '/dashboard', icon: '⬡', label: 'Dashboard' },
  { to: '/accounts',  icon: '◎', label: 'Accounts'  },
  { to: '/send',      icon: '↗', label: 'Send Money' },
  { to: '/history',   icon: '⋮⋮', label: 'History'   },
]

const ADMIN_NAV = [
  { to: '/admin',              icon: '⬡', label: 'Overview'     },
  { to: '/admin/users',        icon: '⊛', label: 'Users'        },
  { to: '/admin/accounts',     icon: '◎', label: 'Accounts'     },
  { to: '/admin/transactions', icon: '⋮⋮', label: 'Transactions' },
  { to: '/admin/funds',        icon: '＋', label: 'Add Funds'    },
]

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const navItems = isAdmin ? ADMIN_NAV : USER_NAV

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sb-brand">
        <div className="sb-logo">N</div>
        <div>
          <span className="sb-logo-text">NexPay</span>
          {isAdmin && <span className="sb-role-pill">Admin</span>}
        </div>
      </div>

      {/* Nav section label */}
      <p className="sb-section-label">{isAdmin ? 'Admin Panel' : 'Main Menu'}</p>

      {/* Nav links */}
      <nav className="sb-nav">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin' || item.to === '/dashboard'}
            className={({ isActive }) => `sb-link ${isActive ? 'active' : ''}`}
          >
            <span className="sb-link-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Bottom */}
      <div className="sb-bottom">
        <button className="sb-theme-btn" onClick={toggleTheme}>
          <span>{theme === 'dark' ? '☀' : '◑'}</span>
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <div className="divider" style={{ margin: '10px 0' }} />

        <div className="sb-user">
          <div className="sb-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="sb-user-info">
            <p className="sb-user-name">{user?.name}</p>
            <p className="sb-user-email">{user?.email}</p>
          </div>
        </div>

        <button className="sb-logout" onClick={handleLogout}>
          <span>→</span> Sign Out
        </button>
      </div>
    </aside>
  )
}
