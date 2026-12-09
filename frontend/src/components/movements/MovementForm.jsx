import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import accountService from '../../services/AccountService'
import movementService from '../../services/MovementService'
import savingsGoalService from '../../services/SavingsGoalService'

const categoriesByType = {
  income: ['salario', 'otros'],
  expense: ['alimentación', 'transporte', 'vivienda', 'salud', 'educación', 'entretenimiento', 'otros'],
  saving: ['ahorro'],
}

function getLocalDate() {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

function MovementForm({ movement = null, onClose, onSaved }) {
  const isEditing = Boolean(movement)
  const [accounts, setAccounts] = useState([])
  const [goals, setGoals] = useState([])
  const [isLoadingOptions, setIsLoadingOptions] = useState(true)
  const [optionsError, setOptionsError] = useState('')
  const [goalsError, setGoalsError] = useState('')
  const [form, setForm] = useState(() => ({
    type: movement?.type || 'expense',
    account: movement?.account?._id || movement?.account || '',
    goal: movement?.goal?._id || movement?.goal || '',
    amount: movement?.amount?.toString() || '',
    category: movement?.category || 'alimentación',
    description: movement?.description || '',
    date: movement?.date ? new Date(movement.date).toISOString().slice(0, 10) : getLocalDate(),
  }))
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function loadOptions() {
      const [accountsResult, goalsResult] = await Promise.allSettled([
        accountService.getAll(),
        savingsGoalService.getAll(),
      ])

      if (!isMounted) return

      if (accountsResult.status === 'fulfilled') {
        const loadedAccounts = Array.isArray(accountsResult.value)
          ? accountsResult.value
          : []
        setAccounts(loadedAccounts)
        setForm((currentForm) => ({
          ...currentForm,
          account: currentForm.account || loadedAccounts[0]?._id || '',
        }))
      } else {
        setOptionsError(
          accountsResult.reason.response?.data?.message || 'No se pudieron cargar tus cuentas.',
        )
      }

      if (goalsResult.status === 'fulfilled') {
        setGoals(Array.isArray(goalsResult.value) ? goalsResult.value : [])
      } else {
        setGoalsError(
          goalsResult.reason.response?.data?.message || 'No se pudieron cargar tus metas.',
        )
      }

      setIsLoadingOptions(false)
    }

    loadOptions()

    return () => {
      isMounted = false
    }
  }, [])

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => {
      const nextForm = { ...currentForm, [name]: value }
      if (name === 'type') {
        nextForm.category = categoriesByType[value][0]
        nextForm.goal = ''
      }
      return nextForm
    })
    setErrorMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const amount = Number(form.amount)

    if (!form.account) {
      setErrorMessage('Selecciona una cuenta para el movimiento.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setErrorMessage('El monto debe ser mayor que cero.')
      return
    }
    if (!form.date) {
      setErrorMessage('Selecciona la fecha del movimiento.')
      return
    }
    if (form.type === 'saving') {
      if (goalsError) {
        setErrorMessage(goalsError)
        return
      }
      if (goals.length === 0) {
        setErrorMessage('Crea una meta de ahorro antes de registrar una aportación.')
        return
      }
      if (!form.goal) {
        setErrorMessage('Selecciona una meta para registrar la aportación.')
        return
      }
    }
    if (form.description.trim().length > 500) {
      setErrorMessage('La descripción no puede superar 500 caracteres.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const movementData = {
        account: form.account,
        goal: form.type === 'saving' ? form.goal : null,
        type: form.type,
        amount,
        category: form.category,
        description: form.description.trim(),
        date: form.date,
      }
      const savedMovement = isEditing
        ? await movementService.update(movement._id, movementData)
        : await movementService.create(movementData)
      onSaved(savedMovement)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'No se pudo guardar el movimiento. Inténtalo de nuevo.',
      )
      setIsSubmitting(false)
    }
  }

  const selectedCategories = categoriesByType[form.type]

  return (
    <div className="account-modal-backdrop">
      <section
        className="account-modal movement-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="movement-form-title"
      >
        <header className="account-modal__header">
          <div>
            <p className="section-heading__eyebrow">
              {isEditing ? 'EDITAR REGISTRO' : 'NUEVO REGISTRO'}
            </p>
            <h2 id="movement-form-title">
              {isEditing ? 'Editar movimiento' : 'Agregar movimiento'}
            </h2>
          </div>
          <button
            className="account-modal__close"
            onClick={onClose}
            type="button"
            aria-label="Cerrar formulario"
            disabled={isSubmitting}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {isLoadingOptions ? (
          <div className="movement-form__loading" role="status" aria-live="polite">
            <span className="auth-loading__spinner" aria-hidden="true" />
            <p>Cargando cuentas y metas…</p>
          </div>
        ) : optionsError ? (
          <p className="account-form__error" role="alert">{optionsError}</p>
        ) : accounts.length === 0 ? (
          <div className="movement-form__notice" role="status">
            <p>Necesitas crear una cuenta antes de registrar movimientos.</p>
            <Link to="/cuentas">Ir a mis cuentas</Link>
          </div>
        ) : (
          <form className="account-form" onSubmit={handleSubmit}>
            <label className="account-form__field">
              <span>Tipo de movimiento</span>
              <select name="type" onChange={updateField} value={form.type}>
                <option value="expense">Gasto</option>
                <option value="income">Ingreso</option>
                <option value="saving">Aportación a meta</option>
              </select>
            </label>

            <label className="account-form__field">
              <span>Cuenta</span>
              <select name="account" onChange={updateField} required value={form.account}>
                <option value="">Selecciona una cuenta</option>
                {accounts.map((account) => (
                  <option key={account._id} value={account._id}>
                    {account.name} · {account.type}
                  </option>
                ))}
              </select>
            </label>

            {form.type === 'saving' && (
              <label className="account-form__field">
                <span>Meta de ahorro</span>
                <select
                  name="goal"
                  onChange={updateField}
                  required
                  value={form.goal}
                  disabled={goals.length === 0}
                >
                  <option value="">Selecciona una meta</option>
                  {goals.map((goal) => (
                    <option key={goal._id} value={goal._id}>{goal.name}</option>
                  ))}
                </select>
                {goalsError && <small role="alert">{goalsError}</small>}
                {!goalsError && goals.length === 0 && (
                  <small>Crea una meta antes de registrar una aportación.</small>
                )}
              </label>
            )}

            <label className="account-form__field">
              <span>Categoría</span>
              <select name="category" onChange={updateField} value={form.category}>
                {selectedCategories.map((category) => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
            </label>

            <label className="account-form__field">
              <span>Monto</span>
              <div className="account-form__amount-input">
                <span aria-hidden="true">$</span>
                <input
                  autoFocus
                  inputMode="decimal"
                  min="0.01"
                  name="amount"
                  onChange={updateField}
                  required
                  step="0.01"
                  type="number"
                  value={form.amount}
                />
              </div>
            </label>

            <label className="account-form__field">
              <span>Fecha</span>
              <input
                name="date"
                onChange={updateField}
                required
                type="date"
                value={form.date}
              />
            </label>

            <label className="account-form__field">
              <span>Descripción <small>Opcional</small></span>
              <textarea
                maxLength={500}
                name="description"
                onChange={updateField}
                placeholder="Ej. Compra semanal"
                rows={2}
                value={form.description}
              />
            </label>

            {errorMessage && (
              <p className="account-form__error" role="alert">{errorMessage}</p>
            )}

            <div className="account-form__actions">
              <button
                className="account-form__cancel"
                disabled={isSubmitting}
                onClick={onClose}
                type="button"
              >
                Cancelar
              </button>
              <button className="account-form__submit" disabled={isSubmitting} type="submit">
                {isSubmitting
                  ? isEditing ? 'Actualizando…' : 'Guardando…'
                  : isEditing ? 'Guardar cambios' : 'Guardar movimiento'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}

export default MovementForm
