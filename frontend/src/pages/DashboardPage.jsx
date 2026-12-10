import { useEffect, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  RefreshCw,
  UserRound,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import SummaryCard from '../components/dashboard/SummaryCard'
import { useAuth } from '../contexts/AuthContext'
import dashboardService from '../services/DashboardService'

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const movementLabels = {
  income: 'Ingreso',
  expense: 'Gasto',
  saving: 'Aportación',
}

function DashboardPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [months, setMonths] = useState([])
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadDashboard() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const [summaryResult, monthsResult, categoriesResult] = await Promise.all([
          dashboardService.getSummary(),
          dashboardService.getIncomeExpenses(),
          dashboardService.getExpensesByCategory(),
        ])

        if (isMounted) {
          setSummary(summaryResult)
          setMonths(Array.isArray(monthsResult) ? monthsResult : [])
          setCategories(Array.isArray(categoriesResult) ? categoriesResult : [])
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message || 'No se pudo cargar el resumen financiero.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadDashboard()
    return () => {
      isMounted = false
    }
  }, [reloadCount])

  const summaryItems = [
    {
      label: 'Saldo total',
      amount: isLoading
        ? '…'
        : errorMessage
          ? '—'
          : currencyFormatter.format(Number(summary?.totalBalance) || 0),
      icon: Wallet,
      tone: 'green',
      note: isLoading ? 'Cargando…' : `${summary?.accountCount || 0} cuentas`,
    },
    {
      label: 'Ingresos del mes',
      amount: isLoading
        ? '…'
        : errorMessage
          ? '—'
          : currencyFormatter.format(Number(summary?.monthlyIncome) || 0),
      icon: ArrowDownLeft,
      tone: 'blue',
      note: 'Ingresos registrados',
    },
    {
      label: 'Gastos del mes',
      amount: isLoading
        ? '…'
        : errorMessage
          ? '—'
          : currencyFormatter.format(Number(summary?.monthlyExpenses) || 0),
      icon: ArrowUpRight,
      tone: 'orange',
      note: 'Gastos registrados',
    },
  ]

  const maxMonthlyAmount = Math.max(
    1,
    ...months.flatMap((month) => [
      Number(month.income) || 0,
      Number(month.expenses) || 0,
    ]),
  )
  const maxCategoryAmount = Math.max(
    1,
    ...categories.map((category) => Number(category.amount) || 0),
  )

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
        aria-busy={isLoading}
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

        {errorMessage && (
          <div className="summary-error" role="alert">
            <p>{errorMessage}</p>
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

      <div className="dashboard-charts">
        <section className="activity-panel dashboard-chart-panel">
          <div className="section-heading">
            <div>
              <p className="section-heading__eyebrow">ÚLTIMOS SEIS MESES</p>
              <h2>Ingresos vs. gastos</h2>
            </div>
          </div>

          {isLoading ? (
            <p className="dashboard-chart__message">Cargando gráfica…</p>
          ) : months.length > 0 ? (
            <>
              <div className="dashboard-chart__legend">
                <span><i className="dashboard-chart__swatch dashboard-chart__swatch--income" />Ingresos</span>
                <span><i className="dashboard-chart__swatch dashboard-chart__swatch--expenses" />Gastos</span>
              </div>
              <div
                aria-label="Gráfica de ingresos y gastos de los últimos seis meses"
                className="income-expenses-chart"
                role="img"
              >
                {months.map((month) => {
                  const income = Number(month.income) || 0
                  const expenses = Number(month.expenses) || 0
                  const incomeHeight = income
                    ? Math.max((income / maxMonthlyAmount) * 100, 3)
                    : 2
                  const expensesHeight = expenses
                    ? Math.max((expenses / maxMonthlyAmount) * 100, 3)
                    : 2

                  return (
                    <div className="income-expenses-chart__month" key={month.yearMonth}>
                      <div className="income-expenses-chart__bars">
                        <span
                          className="income-expenses-chart__bar income-expenses-chart__bar--income"
                          style={{ height: `${incomeHeight}%` }}
                          title={`Ingresos ${month.label}: ${currencyFormatter.format(income)}`}
                        />
                        <span
                          className="income-expenses-chart__bar income-expenses-chart__bar--expenses"
                          style={{ height: `${expensesHeight}%` }}
                          title={`Gastos ${month.label}: ${currencyFormatter.format(expenses)}`}
                        />
                      </div>
                      <span className="income-expenses-chart__label">{month.label}</span>
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <p className="dashboard-chart__message">No hay movimientos para mostrar.</p>
          )}
        </section>

        <section className="activity-panel dashboard-chart-panel">
          <div className="section-heading">
            <div>
              <p className="section-heading__eyebrow">ESTE MES</p>
              <h2>Gastos por categoría</h2>
            </div>
          </div>

          {isLoading ? (
            <p className="dashboard-chart__message">Cargando categorías…</p>
          ) : categories.length > 0 ? (
            <div className="expense-category-list">
              {categories.map((category) => {
                const amount = Number(category.amount) || 0
                const width = Math.max((amount / maxCategoryAmount) * 100, 2)

                return (
                  <div className="expense-category" key={category.category}>
                    <div className="expense-category__labels">
                      <span>{category.category}</span>
                      <strong>{currencyFormatter.format(amount)}</strong>
                    </div>
                    <div className="expense-category__track">
                      <span style={{ width: `${width}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="dashboard-chart__message">Aún no hay gastos este mes.</p>
          )}
        </section>
      </div>

      <section className="activity-panel dashboard-recent" aria-labelledby="activity-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">ACTIVIDAD</p>
            <h2 id="activity-title">Movimientos recientes</h2>
          </div>
          <Link className="text-link" to="/movimientos">
            Ver movimientos
          </Link>
        </div>

        {isLoading ? (
          <p className="dashboard-chart__message">Cargando movimientos…</p>
        ) : summary?.recentTransactions?.length > 0 ? (
          <div className="dashboard-recent__list">
            {summary.recentTransactions.map((transaction) => {
              const isIncome = transaction.type === 'income'
              const Icon = isIncome
                ? ArrowDownLeft
                : transaction.type === 'saving'
                  ? Wallet
                  : ArrowUpRight

              return (
                <article className="dashboard-recent__item" key={transaction._id}>
                  <span className={`dashboard-recent__icon dashboard-recent__icon--${transaction.type}`}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div className="dashboard-recent__details">
                    <strong>
                      {transaction.description || movementLabels[transaction.type]}
                    </strong>
                    <span>
                      {movementLabels[transaction.type]} · {transaction.category}
                      {transaction.account?.name ? ` · ${transaction.account.name}` : ''}
                    </span>
                  </div>
                  <div className="dashboard-recent__amount">
                    <strong className={isIncome ? 'dashboard-recent__amount--income' : ''}>
                      {isIncome ? '+' : '−'}
                      {currencyFormatter.format(Number(transaction.amount) || 0)}
                    </strong>
                    <time dateTime={transaction.date}>
                      {dateFormatter.format(new Date(transaction.date))}
                    </time>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden="true">
              <ArrowLeftRight size={20} />
            </span>
            <p className="empty-state__title">Todavía no hay movimientos</p>
            <p className="empty-state__description">
              Registra un movimiento para verlo aparecer aquí.
            </p>
          </div>
        )}
      </section>
    </main>
  )
}

export default DashboardPage
