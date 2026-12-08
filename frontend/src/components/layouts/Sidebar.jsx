import {
  ArrowLeftRight,
  LayoutDashboard,
  Target,
  UserRound,
  Wallet,
} from 'lucide-react'

const navigation = [
  { label: 'Resumen', href: '/', icon: LayoutDashboard },
  { label: 'Movimientos', href: '/movimientos', icon: ArrowLeftRight },
  { label: 'Cuentas', href: '/cuentas', icon: Wallet },
  { label: 'Metas de ahorro', href: '/metas', icon: Target },
]

function Sidebar({ activeItem = 'Resumen' }) {
  return (
    <aside className="sidebar" aria-label="Navegación principal">
      <a className="brand" href="/" aria-label="Finanzas, ir al resumen">
        <span className="brand__mark" aria-hidden="true">
          F
        </span>
        <span className="brand__name">finanzas</span>
      </a>

      <p className="sidebar__caption">MENÚ</p>
      <nav className="sidebar__navigation">
        {navigation.map(({ label, href, icon: Icon }) => {
          const isActive = label === activeItem

          return (
            <a
              className={`sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              key={label}
            >
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </a>
          )
        })}
      </nav>

      <div className="sidebar__footer">
        <span className="sidebar__avatar" aria-hidden="true">
          <UserRound size={16} strokeWidth={1.8} />
        </span>
        <span className="sidebar__profile-copy">
          <strong>Mi perfil</strong>
          <span>Finanzas personales</span>
        </span>
      </div>
    </aside>
  )
}

export default Sidebar
