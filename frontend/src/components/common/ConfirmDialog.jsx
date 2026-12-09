function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Eliminar',
  isLoading = false,
  errorMessage = '',
  onConfirm,
  onCancel,
}) {
  return (
    <div className="account-modal-backdrop">
      <section
        className="account-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-message">{message}</p>

        {errorMessage && (
          <p className="account-form__error" role="alert">{errorMessage}</p>
        )}

        <div className="account-form__actions">
          <button
            className="account-form__cancel"
            disabled={isLoading}
            onClick={onCancel}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="account-form__submit"
            disabled={isLoading}
            onClick={onConfirm}
            type="button"
          >
            {isLoading ? 'Eliminando…' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ConfirmDialog