import { useState } from 'react'
import { X } from 'lucide-react'
import savingsGoalService from '../../services/SavingsGoalService'

function formatDateInput(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

function GoalForm({ goal = null, onClose, onSaved }) {
  const isEditing = Boolean(goal)
  const [form, setForm] = useState(() => ({
    name: goal?.name || '',
    description: goal?.description || '',
    image: goal?.image?.includes('TU_CLOUD_NAME') ? '' : goal?.image || '',
    targetAmount: goal?.targetAmount?.toString() || '',
    deadline: formatDateInput(goal?.deadline),
    status: goal?.status || 'active',
  }))
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setErrorMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const name = form.name.trim()
    const targetAmount = Number(form.targetAmount)
    const image = form.image.trim()

    if (!name) {
      setErrorMessage('Escribe el nombre de la meta.')
      return
    }
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      setErrorMessage('El monto objetivo debe ser mayor que cero.')
      return
    }
    if (!form.deadline) {
      setErrorMessage('Selecciona una fecha límite.')
      return
    }
    if (image && !/^https?:\/\//i.test(image)) {
      setErrorMessage('La imagen debe ser una dirección que empiece con http:// o https://.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const goalData = {
        name,
        description: form.description.trim(),
        image: image || null,
        targetAmount,
        deadline: form.deadline,
        status: form.status,
      }
      const savedGoal = isEditing
        ? await savingsGoalService.update(goal._id, goalData)
        : await savingsGoalService.create(goalData)
      onSaved(savedGoal)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          `No se pudo ${isEditing ? 'actualizar' : 'crear'} la meta. Inténtalo de nuevo.`,
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="account-modal-backdrop">
      <section
        aria-labelledby="goal-form-title"
        aria-modal="true"
        className="account-modal"
        role="dialog"
      >
        <header className="account-modal__header">
          <div>
            <p className="section-heading__eyebrow">
              {isEditing ? 'EDITAR META' : 'NUEVA META'}
            </p>
            <h2 id="goal-form-title">
              {isEditing ? 'Actualiza tu objetivo' : 'Define un objetivo de ahorro'}
            </h2>
          </div>
          <button
            aria-label="Cerrar formulario"
            className="account-modal__close"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <form className="account-form" onSubmit={handleSubmit}>
          <label className="account-form__field">
            <span>Nombre de la meta</span>
            <input
              autoFocus
              maxLength={100}
              name="name"
              onChange={updateField}
              placeholder="Ej. Viaje de verano"
              required
              value={form.name}
            />
          </label>

          <label className="account-form__field">
            <span>Monto objetivo</span>
            <div className="account-form__amount-input">
              <span aria-hidden="true">$</span>
              <input
                inputMode="decimal"
                min="0.01"
                name="targetAmount"
                onChange={updateField}
                required
                step="0.01"
                type="number"
                value={form.targetAmount}
              />
            </div>
          </label>

          <label className="account-form__field">
            <span>Fecha límite</span>
            <input
              name="deadline"
              onChange={updateField}
              required
              type="date"
              value={form.deadline}
            />
          </label>

          <label className="account-form__field">
            <span>Imagen <small>Opcional, URL http o https</small></span>
            <input
              maxLength={1000}
              name="image"
              onChange={updateField}
              placeholder="https://ejemplo.com/imagen.jpg"
              type="url"
              value={form.image}
            />
          </label>

          <label className="account-form__field">
            <span>Descripción <small>Opcional</small></span>
            <textarea
              maxLength={1000}
              name="description"
              onChange={updateField}
              placeholder="¿Por qué es importante esta meta?"
              rows={3}
              value={form.description}
            />
          </label>

          {isEditing && (
            <label className="account-form__field">
              <span>Estado</span>
              <select name="status" onChange={updateField} value={form.status}>
                <option value="active">Activa</option>
                <option value="completed">Completada</option>
                <option value="cancelled">Cancelada</option>
              </select>
            </label>
          )}

          {errorMessage && (
            <p className="account-form__error" role="alert">
              {errorMessage}
            </p>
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
                : isEditing ? 'Guardar cambios' : 'Crear meta'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default GoalForm
