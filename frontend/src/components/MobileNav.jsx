import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Sidebar.css'

const USER_NAV  = [
  { to: '/dashboard', icon: '⬡', label: 'Home'     },
  { to: '/accounts',  icon: '◎', label: 'Accounts' },
  { to: '/send',      icon: '↗', label: 'Send'     },
  { to: '/history',   icon: '⋮⋮', label: 'History'  },
]
const ADMIN_NAV = [
  { to: '/admin',              icon: '⬡', label: 'Overview' },
  { to: '/admin/users',        icon: '⊛', label: 'Users'    },
  { to: '/admin/accounts',     icon: '◎', label: 'Accounts' },
  { to: '/admin/transactions', icon: '⋮⋮', label: 'Txns'    },
  { to: '/admin/funds',        icon: '＋', label: 'Funds'   },
]

export default function MobileNav() {
  const { isAdmin } = useAuth()
  const items = isAdmin ? ADMIN_NAV : USER_NAV
  return (
    <nav className="mob-nav">
      <div className="mob-nav-inner">
        {items.map(item => (
          <NavLink
            key={item.to} to={item.to}
            end={item.to === '/admin' || item.to === '/dashboard'}
            className={({ isActive }) => `mob-link ${isActive ? 'active' : ''}`}
          >
            <span className="mob-link-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
