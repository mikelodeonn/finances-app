import { useEffect, useState } from 'react'
import {
  Banknote,
  CreditCard,
  Landmark,
  PiggyBank,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import accountService from '../services/AccountService'

const accountTypes = {
  efectivo: { label: 'Efectivo', icon: Banknote, tone: 'cash' },
  débito: { label: 'Débito', icon: CreditCard, tone: 'debit' },
  ahorro: { label: 'Ahorro', icon: PiggyBank, tone: 'savings' },
  crédito: { label: 'Crédito', icon: Landmark, tone: 'credit' },
}

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

function formatCurrency(value) {
  return currencyFormatter.format(Number(value) || 0)
}

function AccountCard({ account }) {
  const type = accountTypes[account.type] || {
    label: account.type || 'Cuenta',
    icon: Wallet,
    tone: 'default',
  }
  const Icon = type.icon

  return (
    <article className="account-card">
      <div className="account-card__top">
        <span className={`account-card__icon account-card__icon--${type.tone}`}>
          <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="account-card__type">{type.label}</span>
      </div>
      <div className="account-card__details">
        <h2>{account.name}</h2>
        {account.description ? (
          <p className="account-card__description">{account.description}</p>
        ) : (
          <p className="account-card__description account-card__description--muted">
            Sin descripción
          </p>
        )}
      </div>
      <div className="account-card__balance">
        <span>Saldo disponible</span>
        <strong>{formatCurrency(account.balance)}</strong>
      </div>
    </article>
  )
}

function AccountsPage() {
  const [accounts, setAccounts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadAccounts() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const result = await accountService.getAll()
        if (isMounted) setAccounts(Array.isArray(result) ? result : [])
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message || 'No se pudieron cargar tus cuentas.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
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

  return (
    <main className="main-content accounts-page">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">TU ESPACIO FINANCIERO</p>
          <h1 className="topbar__title">Cuentas</h1>
        </div>
        <span className="accounts-count">
          {accounts.length} {accounts.length === 1 ? 'cuenta' : 'cuentas'}
        </span>
      </header>

      {!isLoading && !errorMessage && accounts.length > 0 && (
        <section className="accounts-total" aria-label="Saldo total de tus cuentas">
          <span>Saldo total</span>
          <strong>{formatCurrency(totalBalance)}</strong>
          <span className="accounts-total__note">
            En {accounts.length} {accounts.length === 1 ? 'cuenta' : 'cuentas'}
          </span>
        </section>
      )}

      {isLoading && (
        <div className="accounts-state" role="status" aria-live="polite">
          <span className="auth-loading__spinner" aria-hidden="true" />
          <p>Cargando tus cuentas…</p>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="accounts-state accounts-state--error" role="alert">
          <p>{errorMessage}</p>
          <button
            className="accounts-retry"
            onClick={() => setReloadCount((count) => count + 1)}
            type="button"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && accounts.length === 0 && (
        <div className="accounts-state">
          <span className="accounts-state__icon" aria-hidden="true">
            <Wallet size={22} />
          </span>
          <h2>Aún no tienes cuentas</h2>
          <p>Cuando registres una cuenta, su saldo aparecerá en esta sección.</p>
        </div>
      )}

      {!isLoading && !errorMessage && accounts.length > 0 && (
        <section className="accounts-grid" aria-label="Tus cuentas">
          {accounts.map((account) => (
            <AccountCard account={account} key={account._id} />
          ))}
        </section>
      )}
    </main>
  )
}

export default AccountsPage
