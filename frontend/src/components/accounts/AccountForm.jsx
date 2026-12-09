import { useState } from 'react'
import { X } from 'lucide-react'
import accountService from '../../services/AccountService'

const initialForm = {
  name: '',
  type: 'efectivo',
  balance: '0',
  description: '',
}

const accountTypeOptions = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'débito', label: 'Débito' },
  { value: 'ahorro', label: 'Ahorro' },
  { value: 'crédito', label: 'Crédito' },
]

function AccountForm({ account = null, onClose, onSaved }) {
  const isEditing = Boolean(account)
  const [form, setForm] = useState(() => ({
    ...initialForm,
    ...(account
      ? {
          name: account.name,
          type: account.type,
          description: account.description || '',
        }
      : {}),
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
    const cleanName = form.name.trim()
    const balance = Number(form.balance)

    if (!cleanName) {
      setErrorMessage('Escribe el nombre de la cuenta.')
      return
    }
    if (cleanName.length > 100) {
      setErrorMessage('El nombre no puede superar 100 caracteres.')
      return
    }
    if (!isEditing && (!Number.isFinite(balance) || balance < 0)) {
      setErrorMessage('El saldo debe ser un número igual o mayor que cero.')
      return
    }
    if (form.description.trim().length > 500) {
      setErrorMessage('La descripción no puede superar 500 caracteres.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const accountData = {
        name: cleanName,
        type: form.type,
        description: form.description.trim(),
      }
      const savedAccount = isEditing
        ? await accountService.update(account._id, accountData)
        : await accountService.create({ ...accountData, balance })
      onSaved(savedAccount)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          `No se pudo ${isEditing ? 'actualizar' : 'crear'} la cuenta. Inténtalo de nuevo.`,
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="account-modal-backdrop">
      <section
        className="account-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-form-title"
      >
        <header className="account-modal__header">
          <div>
            <p className="section-heading__eyebrow">
              {isEditing ? 'EDITAR CUENTA' : 'NUEVA CUENTA'}
            </p>
            <h2 id="account-form-title">
              {isEditing ? 'Actualiza los datos' : 'Agrega una cuenta'}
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

        {isEditing && (
          <p className="account-form__note">
            El saldo se actualiza con tus movimientos y no se modifica desde aquí.
          </p>
        )}

        <form className="account-form" onSubmit={handleSubmit}>
          <label className="account-form__field">
            <span>Nombre de la cuenta</span>
            <input
              autoFocus
              autoComplete="off"
              maxLength={100}
              name="name"
              onChange={updateField}
              placeholder="Ej. Cuenta principal"
              required
              value={form.name}
            />
          </label>

          <label className="account-form__field">
            <span>Tipo de cuenta</span>
            <select name="type" onChange={updateField} value={form.type}>
              {accountTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {!isEditing && (
            <label className="account-form__field">
              <span>Saldo inicial</span>
              <div className="account-form__amount-input">
                <span aria-hidden="true">$</span>
                <input
                  inputMode="decimal"
                  min="0"
                  name="balance"
                  onChange={updateField}
                  placeholder="0.00"
                  step="0.01"
                  type="number"
                  value={form.balance}
                />
              </div>
            </label>
          )}

          <label className="account-form__field">
            <span>Descripción <small>Opcional</small></span>
            <textarea
              maxLength={500}
              name="description"
              onChange={updateField}
              placeholder="Agrega un detalle para identificarla"
              rows={3}
              value={form.description}
            />
          </label>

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
                ? isEditing
                  ? 'Actualizando…'
                  : 'Guardando…'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Guardar cuenta'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AccountForm
