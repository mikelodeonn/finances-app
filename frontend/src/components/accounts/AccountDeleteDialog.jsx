import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import accountService from '../../services/AccountService'

function AccountDeleteDialog({ account, onClose, onDeleted }) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setErrorMessage('')
    setIsDeleting(true)

    try {
      await accountService.remove(account._id)
      onDeleted(account._id)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'No se pudo eliminar la cuenta. Inténtalo de nuevo.',
      )
      setIsDeleting(false)
    }
  }

  return (
    <div className="account-modal-backdrop">
      <section
        className="account-modal account-delete-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
      >
        <header className="account-modal__header">
          <div>
            <span className="account-delete-dialog__icon" aria-hidden="true">
              <AlertTriangle size={20} />
            </span>
            <h2 id="delete-account-title">¿Eliminar esta cuenta?</h2>
          </div>
          <button
            className="account-modal__close"
            onClick={onClose}
            type="button"
            aria-label="Cerrar confirmación"
            disabled={isDeleting}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <p className="account-delete-dialog__description">
          Se eliminará <strong>{account.name}</strong>. Esta acción no se puede deshacer.
          Las cuentas con movimientos asociados no se pueden eliminar.
        </p>

        {errorMessage && (
          <p className="account-form__error" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="account-form__actions">
          <button
            className="account-form__cancel"
            disabled={isDeleting}
            onClick={onClose}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="account-delete-dialog__confirm"
            disabled={isDeleting}
            onClick={handleDelete}
            type="button"
          >
            {isDeleting ? 'Eliminando…' : 'Eliminar cuenta'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default AccountDeleteDialog
