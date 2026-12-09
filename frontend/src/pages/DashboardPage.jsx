import { useEffect, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Plus,
  RefreshCw,
  UserRound,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import SummaryCard from '../components/dashboard/SummaryCard'
import { useAuth } from '../contexts/AuthContext'
import accountService from '../services/AccountService'

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

function DashboardPage() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true)
  const [accountsError, setAccountsError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadAccounts() {
      setIsLoadingAccounts(true)
      setAccountsError('')

      try {
        const result = await accountService.getAll()
        if (isMounted) setAccounts(Array.isArray(result) ? result : [])
      } catch (error) {
        if (isMounted) {
          setAccountsError(
            error.response?.data?.message || 'No se pudo cargar el saldo de tus cuentas.',
          )
        }
      } finally {
        if (isMounted) setIsLoadingAccounts(false)
      }
    }

    loadAccounts()

    return () => {
      isMounted = false
    }
  }, [reloadCount])

  const totalBalance = accounts.reduce(
    (total, account) => total + (Number(account.balance) || 0),
    0,
  )
  const summaryItems = [
    {
      label: 'Saldo total',
      amount: isLoadingAccounts
        ? '…'
        : accountsError
          ? '—'
          : currencyFormatter.format(totalBalance),
      icon: Wallet,
      tone: 'green',
      note: isLoadingAccounts
        ? 'Cargando…'
        : accountsError
          ? 'No disponible'
          : `${accounts.length} ${accounts.length === 1 ? 'cuenta' : 'cuentas'}`,
    },
    {
      label: 'Ingresos del mes',
      amount: '—',
      icon: ArrowDownLeft,
      tone: 'blue',
      note: 'Próximamente',
    },
    {
      label: 'Gastos del mes',
      amount: '—',
      icon: ArrowUpRight,
      tone: 'orange',
      note: 'Próximamente',
    },
  ]

  return (
    <main className="main-content">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">TU ESPACIO FINANCIERO</p>
          <h1 className="topbar__title">Resumen</h1>
        </div>
        <div className="profile-button" title={user?.email || undefined}>
          <span className="profile-button__avatar" aria-hidden="true">
            <UserRound size={16} strokeWidth={1.8} />
          </span>
          <span>{user?.name || 'Mi perfil'}</span>
        </div>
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

      <section
        className="summary-section"
        aria-labelledby="summary-title"
        aria-busy={isLoadingAccounts}
      >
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
        {accountsError && (
          <div className="summary-error" role="alert">
            <p>{accountsError}</p>
            <button
              className="summary-error__retry"
              onClick={() => setReloadCount((count) => count + 1)}
              type="button"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Reintentar
            </button>
          </div>
        )}
      </section>

      <section className="activity-panel" aria-labelledby="activity-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">ACTIVIDAD</p>
            <h2 id="activity-title">Movimientos recientes</h2>
          </div>
          <Link className="text-link" to="/movimientos">
            Ver movimientos
          </Link>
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
  )
}

export default DashboardPage
