import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Target,
  UserRound,
  Wallet,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import brandLogo from '../../assets/finanzas-logo.png'

const navigation = [
  { label: 'Resumen', href: '/', icon: LayoutDashboard },
  { label: 'Movimientos', href: '/movimientos', icon: ArrowLeftRight },
  { label: 'Cuentas', href: '/cuentas', icon: Wallet },
  { label: 'Metas de ahorro', href: '/metas', icon: Target },
  { label: 'Mi perfil', href: '/perfil', icon: UserRound },
]

function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="sidebar" aria-label="Navegación principal">
      <NavLink className="brand" to="/" aria-label="FinanTICS, ir al resumen">
        <img className="brand__logo" src={brandLogo} alt="" />
        <span className="brand__name">FinanTICS</span>
      </NavLink>

      <p className="sidebar__caption">MENÚ</p>
      <nav className="sidebar__navigation">
        {navigation.map(({ label, href, icon: Icon }) => (
          <NavLink
            className={({ isActive }) =>
              `sidebar__link${isActive ? ' sidebar__link--active' : ''}`
            }
            end={href === '/'}
            key={label}
            to={href}
          >
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <span className="sidebar__avatar" aria-hidden="true">
          <UserRound size={16} strokeWidth={1.8} />
        </span>
        <span className="sidebar__profile-copy">
          <strong>{user?.name || 'Mi perfil'}</strong>
          <span>{user?.email || 'Finanzas personales'}</span>
        </span>
        <button
          className="sidebar__logout"
          onClick={logout}
          type="button"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
        >
          <LogOut size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
