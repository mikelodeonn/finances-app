import { useEffect, useState } from 'react'
import {
  Banknote,
  CreditCard,
  Landmark,
  Pencil,
  PiggyBank,
  Plus,
  RefreshCw,
  Trash2,
  Wallet,
} from 'lucide-react'
import AccountDeleteDialog from '../components/accounts/AccountDeleteDialog'
import AccountForm from '../components/accounts/AccountForm'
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

function AccountsLoadingState() {
  return (
    <section
      className="accounts-loading"
      aria-label="Cargando cuentas"
      aria-busy="true"
      role="status"
    >
      <p className="accounts-loading__message">Cargando tus cuentas…</p>
      <div className="accounts-grid" aria-hidden="true">
        {[1, 2, 3].map((placeholder) => (
          <article className="account-card account-card--loading" key={placeholder}>
            <div className="account-loading__top">
              <span className="account-loading__block account-loading__icon" />
              <span className="account-loading__block account-loading__type" />
            </div>
            <span className="account-loading__block account-loading__name" />
            <span className="account-loading__block account-loading__description" />
            <div className="account-loading__balance">
              <span className="account-loading__block account-loading__label" />
              <span className="account-loading__block account-loading__amount" />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function AccountCard({ account, onEdit, onDelete }) {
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
        <div className="account-card__actions">
          <span className="account-card__type">{type.label}</span>
          <button
            className="account-card__edit"
            onClick={() => onEdit(account)}
            type="button"
            aria-label={`Editar cuenta ${account.name}`}
            title="Editar cuenta"
          >
            <Pencil size={15} aria-hidden="true" />
          </button>
          <button
            className="account-card__delete"
            onClick={() => onDelete(account)}
            type="button"
            aria-label={`Eliminar cuenta ${account.name}`}
            title="Eliminar cuenta"
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        </div>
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
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [accountToEdit, setAccountToEdit] = useState(null)
  const [accountToDelete, setAccountToDelete] = useState(null)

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

  function openCreateForm() {
    setAccountToEdit(null)
    setIsFormOpen(true)
  }

  function openEditForm(account) {
    setAccountToEdit(account)
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
    setAccountToEdit(null)
  }

  function handleAccountSaved(savedAccount) {
    setAccounts((currentAccounts) => {
      const alreadyExists = currentAccounts.some(
        (account) => account._id === savedAccount._id,
      )

      if (!alreadyExists) return [savedAccount, ...currentAccounts]

      return currentAccounts.map((account) =>
        account._id === savedAccount._id ? savedAccount : account,
      )
    })
    setIsFormOpen(false)
    setAccountToEdit(null)
  }

  function openDeleteDialog(account) {
    setAccountToDelete(account)
  }

  function handleAccountDeleted(accountId) {
    setAccounts((currentAccounts) =>
      currentAccounts.filter((account) => account._id !== accountId),
    )
    setAccountToDelete(null)
  }

  return (
    <main className="main-content accounts-page">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">TU ESPACIO FINANCIERO</p>
          <h1 className="topbar__title">Cuentas</h1>
        </div>
        <div className="accounts-header__actions">
          <span className="accounts-count">
            {accounts.length} {accounts.length === 1 ? 'cuenta' : 'cuentas'}
          </span>
          <button
            className="accounts-add-button"
            onClick={openCreateForm}
            type="button"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Nueva cuenta</span>
          </button>
        </div>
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

      {isLoading && <AccountsLoadingState />}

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
          <button
            className="accounts-add-button"
            onClick={openCreateForm}
            type="button"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Crear primera cuenta</span>
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && accounts.length > 0 && (
        <section className="accounts-grid" aria-label="Tus cuentas">
          {accounts.map((account) => (
            <AccountCard
              account={account}
              key={account._id}
              onDelete={openDeleteDialog}
              onEdit={openEditForm}
            />
          ))}
        </section>
      )}

      {isFormOpen && (
        <AccountForm
          account={accountToEdit}
          onClose={closeForm}
          onSaved={handleAccountSaved}
        />
      )}

      {accountToDelete && (
        <AccountDeleteDialog
          account={accountToDelete}
          onClose={() => setAccountToDelete(null)}
          onDeleted={handleAccountDeleted}
        />
      )}
    </main>
  )
}

export default AccountsPage
