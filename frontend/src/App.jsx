import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Plus,
  UserRound,
  Wallet,
} from 'lucide-react'
import SummaryCard from './components/dashboard/SummaryCard'
import Sidebar from './components/layouts/Sidebar'
import './App.css'

const summaryItems = [
  {
    label: 'Saldo total',
    amount: '—',
    icon: Wallet,
    tone: 'green',
    note: 'Se mostrará al conectar tus datos',
  },
  {
    label: 'Ingresos del mes',
    amount: '—',
    icon: ArrowDownLeft,
    tone: 'blue',
    note: 'Se mostrará al conectar tus datos',
  },
  {
    label: 'Gastos del mes',
    amount: '—',
    icon: ArrowUpRight,
    tone: 'orange',
    note: 'Se mostrará al conectar tus datos',
  },
]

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
              <UserRound size={16} strokeWidth={1.8} />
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
            <span className="welcome-panel__decoration-mark">
              <CircleDollarSign size={39} strokeWidth={1.35} />
            </span>
          </div>
        </section>

        <section className="summary-section" aria-labelledby="summary-title">
          <div className="section-heading">
            <div>
              <p className="section-heading__eyebrow">VISTA GENERAL</p>
              <h2 id="summary-title">Tu resumen</h2>
            </div>
            <span className="period-label">
              <CalendarDays size={14} strokeWidth={1.8} aria-hidden="true" />
              Este mes
            </span>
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
