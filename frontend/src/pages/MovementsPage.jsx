import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Pencil, PiggyBank, Plus, RefreshCw, Trash2 } from 'lucide-react'
import ConfirmDialog from '../components/common/ConfirmDialog'
import MovementForm from '../components/movements/MovementForm'
import accountService from '../services/AccountService'
import movementService from '../services/MovementService'

const categoriesByType = {
  expense: ['alimentación', 'transporte', 'vivienda', 'salud', 'educación', 'entretenimiento', 'otros'],
  income: ['salario', 'otros'],
  saving: ['ahorro'],
}

const typeLabels = {
  income: 'Ingreso',
  expense: 'Gasto',
  saving: 'Ahorro',
}

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function MovementsPage() {
  const [movements, setMovements] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [type, setType] = useState('')
  const [category, setCategory] = useState('')
  const [account, setAccount] = useState('')
  const [accounts, setAccounts] = useState([])
  const [page, setPage] = useState(1)
  const [reloadCount, setReloadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [movementToEdit, setMovementToEdit] = useState(null)
  const [movementToDelete, setMovementToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadAccounts() {
      try {
        const result = await accountService.getAll()
        if (isMounted) setAccounts(Array.isArray(result) ? result : [])
      } catch {
        // si falla, el filtro de cuenta queda sin opciones; el listado sigue funcionando
      }
    }

    loadAccounts()

    return () => {
      isMounted = false
    }
  }, [reloadCount])

  useEffect(() => {
    let isMounted = true

    async function loadMovements() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const result = await movementService.getAll({
          type: type || undefined,
          category: category || undefined,
          account: account || undefined,
          page,
        })
        if (isMounted) {
          setMovements(Array.isArray(result.transactions) ? result.transactions : [])
          setPagination(result.pagination || { page, totalPages: 1, total: 0 })
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message || 'No se pudieron cargar los movimientos.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadMovements()

    return () => {
      isMounted = false
    }
  }, [type, category, account, page, reloadCount])

  function handleTypeChange(event) {
    setType(event.target.value)
    setCategory('')
    setPage(1)
  }

  function handleCategoryChange(event) {
    setCategory(event.target.value)
    setPage(1)
  }

  function handleAccountChange(event) {
    setAccount(event.target.value)
    setPage(1)
  }

  function handleMovementCreated() {
    setIsFormOpen(false)
    if (type || category || account || page !== 1) {
      setType('')
      setCategory('')
      setAccount('')
      setPage(1)
      return
    }
    setReloadCount((count) => count + 1)
  }

  function openCreateForm() {
    setMovementToEdit(null)
    setIsFormOpen(true)
  }

  function handleMovementSaved() {
    setIsFormOpen(false)
    setMovementToEdit(null)
    setReloadCount((count) => count + 1)
  }

  function askDelete(movement) {
    setDeleteError('')
    setMovementToDelete(movement)
  }

  function closeDeleteDialog() {
    if (isDeleting) return
    setMovementToDelete(null)
    setDeleteError('')
  }

  async function handleDelete() {
    setIsDeleting(true)
    setDeleteError('')
    try {
      await movementService.remove(movementToDelete._id)
      setMovementToDelete(null)
      if (movements.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1) // el efecto recarga solo
      } else {
        setReloadCount((count) => count + 1)
      }
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || 'No se pudo eliminar el movimiento.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <main className="main-content movements-page">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">TU ESPACIO FINANCIERO</p>
          <h1 className="topbar__title">Movimientos</h1>
        </div>
        <button
          className="accounts-add-button"
          onClick={openCreateForm}
          type="button"
        >
          <Plus size={16} aria-hidden="true" />
          <span>Nuevo movimiento</span>
        </button>
      </header>

      <section className="activity-panel movements-panel" aria-labelledby="movements-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">ACTIVIDAD</p>
            <h2 id="movements-title">Tus movimientos</h2>
          </div>
          {!isLoading && !errorMessage && (
            <span className="movements-count">
              {pagination.total} {pagination.total === 1 ? 'registro' : 'registros'}
            </span>
          )}
        </div>

        <div className="movements-filters" aria-label="Filtros de movimientos">
          <label>
            <span>Tipo</span>
            <select onChange={handleTypeChange} value={type}>
              <option value="">Todos los tipos</option>
              <option value="income">Ingresos</option>
              <option value="expense">Gastos</option>
              <option value="saving">Ahorros</option>
            </select>
          </label>
          <label>
            <span>Categoría</span>
            <select onChange={handleCategoryChange} value={category}>
              <option value="">Todas las categorías</option>
              {(type ? categoriesByType[type] : Object.values(categoriesByType).flat())
                .filter((item, index, items) => items.indexOf(item) === index)
                .map((item) => (
                  <option key={item} value={item}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
            </select>
          </label>
          <label>
            <span>Cuenta</span>
            <select onChange={handleAccountChange} value={account}>
              <option value="">Todas las cuentas</option>
              {accounts.map((item) => (
                <option key={item._id} value={item._id}>{item.name}</option>
              ))}
            </select>
          </label>
        </div>

        {isLoading && (
          <div className="movements-state" role="status" aria-live="polite">
            <span className="auth-loading__spinner" aria-hidden="true" />
            <p>Cargando movimientos…</p>
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="movements-state movements-state--error" role="alert">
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

        {!isLoading && !errorMessage && movements.length === 0 && (
          <div className="movements-state">
            <p className="empty-state__title">No hay movimientos para mostrar</p>
            <p className="empty-state__description">
              Prueba con otros filtros o registra un movimiento para verlo aquí.
            </p>
          </div>
        )}

        {!isLoading && !errorMessage && movements.length > 0 && (
          <>
            <div className="movements-list" aria-label="Lista de movimientos">
              {movements.map((movement) => {
                const Icon = movement.type === 'income'
                  ? ArrowDownLeft
                  : movement.type === 'saving'
                    ? PiggyBank
                    : ArrowUpRight
                const isIncome = movement.type === 'income'

                return (
                  <article className="movement-row" key={movement._id}>
                    <span className={`movement-row__icon movement-row__icon--${movement.type}`}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div className="movement-row__details">
                      <h3>{movement.description || typeLabels[movement.type]}</h3>
                      <p>
                        {typeLabels[movement.type]} · {movement.category}
                        {movement.account?.name ? ` · ${movement.account.name}` : ''}
                      </p>
                    </div>
                    <div className="movement-row__amount">
                      <strong className={isIncome ? 'movement-row__amount--income' : ''}>
                        {isIncome ? '+' : '−'}{currencyFormatter.format(Number(movement.amount) || 0)}
                      </strong>
                      <time dateTime={movement.date}>
                        {dateFormatter.format(new Date(movement.date))}
                      </time>
                    </div>
                    <button
                      className="movement-row__edit"
                      onClick={() => {
                        setIsFormOpen(false)
                        setMovementToEdit(movement)
                      }}
                      type="button"
                      aria-label={`Editar movimiento ${movement.description || typeLabels[movement.type]}`}
                      title="Editar movimiento"
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      className="movement-row__edit"
                      onClick={() => askDelete(movement)}
                      type="button"
                      aria-label={`Eliminar movimiento ${movement.description || typeLabels[movement.type]}`}
                      title="Eliminar movimiento"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </article>
                )
              })}
            </div>

            {pagination.totalPages > 1 && (
              <nav className="movements-pagination" aria-label="Paginación de movimientos">
                <button
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((currentPage) => currentPage - 1)}
                  type="button"
                >
                  Anterior
                </button>
                <span>Página {page} de {pagination.totalPages}</span>
                <button
                  disabled={page >= pagination.totalPages || isLoading}
                  onClick={() => setPage((currentPage) => currentPage + 1)}
                  type="button"
                >
                  Siguiente
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      {(isFormOpen || movementToEdit) && (
        <MovementForm
          movement={movementToEdit}
          onClose={() => {
            setIsFormOpen(false)
            setMovementToEdit(null)
          }}
          onSaved={movementToEdit ? handleMovementSaved : handleMovementCreated}
        />
      )}

      {movementToDelete && (
        <ConfirmDialog
          title="Eliminar movimiento"
          message={`¿Eliminar "${movementToDelete.description || typeLabels[movementToDelete.type]}" por ${currencyFormatter.format(Number(movementToDelete.amount) || 0)}? El saldo de la cuenta se ajustará.`}
          isLoading={isDeleting}
          errorMessage={deleteError}
          onConfirm={handleDelete}
          onCancel={closeDeleteDialog}
        />
      )}
    </main>
  )
}

export default MovementsPage