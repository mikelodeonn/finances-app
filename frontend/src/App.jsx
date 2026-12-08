import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  LayoutDashboard,
  Plus,
  Target,
  Wallet,
} from 'lucide-react'
import './App.css'

const navigation = [
  { label: 'Resumen', href: '/', icon: LayoutDashboard, active: true },
  { label: 'Movimientos', href: '/movimientos', icon: ArrowLeftRight },
  { label: 'Cuentas', href: '/cuentas', icon: Wallet },
  { label: 'Metas de ahorro', href: '/metas', icon: Target },
]

const summaryItems = [
  { label: 'Saldo total', amount: '—', icon: Wallet, tone: 'green' },
  { label: 'Ingresos del mes', amount: '—', icon: ArrowDownLeft, tone: 'blue' },
  { label: 'Gastos del mes', amount: '—', icon: ArrowUpRight, tone: 'orange' },
]

function Sidebar() {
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
        {navigation.map(({ label, href, icon: Icon, active }) => (
          <a
            className={`sidebar__link${active ? ' sidebar__link--active' : ''}`}
            href={href}
            aria-current={active ? 'page' : undefined}
            key={label}
          >
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <div className="sidebar__footer">
        <span className="sidebar__avatar" aria-hidden="true">
          U
        </span>
        <span className="sidebar__profile-copy">
          <strong>Mi perfil</strong>
          <span>Finanzas personales</span>
        </span>
      </div>
    </aside>
  )
}

function SummaryCard({ label, amount, icon: Icon, tone }) {
  return (
    <article className="summary-card">
      <div className={`summary-card__icon summary-card__icon--${tone}`}>
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <p className="summary-card__label">{label}</p>
      <p className="summary-card__amount">{amount}</p>
      <p className="summary-card__note">Se mostrará al conectar tus datos</p>
    </article>
  )
}

function App() {
  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="topbar__eyebrow">TU ESPACIO FINANCIERO</p>
            <h1 className="topbar__title">Resumen</h1>
          </div>
          <button className="profile-button" type="button">
            <span className="profile-button__avatar" aria-hidden="true">
              U
            </span>
            <span>Mi perfil</span>
          </button>
        </header>

        <section className="welcome-panel" aria-labelledby="welcome-title">
          <div>
            <p className="welcome-panel__eyebrow">FINANZAS PERSONALES</p>
            <h2 id="welcome-title">Toma el control de tu dinero</h2>
            <p className="welcome-panel__description">
              Registra tus movimientos y avanza hacia tus metas, paso a paso.
            </p>
          </div>
          <div className="welcome-panel__decoration" aria-hidden="true">
            <span className="welcome-panel__circle welcome-panel__circle--one" />
            <span className="welcome-panel__circle welcome-panel__circle--two" />
            <span className="welcome-panel__decoration-mark">$</span>
          </div>
        </section>

        <section className="summary-section" aria-labelledby="summary-title">
          <div className="section-heading">
            <div>
              <p className="section-heading__eyebrow">VISTA GENERAL</p>
              <h2 id="summary-title">Tu resumen</h2>
            </div>
            <span className="period-label">Este mes</span>
          </div>

          <div className="summary-grid">
            {summaryItems.map((item) => (
              <SummaryCard key={item.label} {...item} />
            ))}
          </div>
        </section>

        <section className="activity-panel" aria-labelledby="activity-title">
          <div className="section-heading">
            <div>
              <p className="section-heading__eyebrow">ACTIVIDAD</p>
              <h2 id="activity-title">Movimientos recientes</h2>
            </div>
            <a className="text-link" href="/movimientos">
              Ver movimientos
            </a>
          </div>
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden="true">
              <Plus size={21} />
            </span>
            <p className="empty-state__title">Tu actividad aparecerá aquí</p>
            <p className="empty-state__description">
              Cuando registres un movimiento, podrás consultarlo en esta sección.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
