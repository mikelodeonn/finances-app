import { useState } from 'react'
import AuthLayout from '../components/auth/AuthLayout'
import authService from '../services/AuthService'

function ForgotPasswordPage() {
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setInfoMessage('')
    setIsSubmitting(true)

    try {
      if (step === 'email') {
        const result = await authService.requestPasswordReset(email.trim())
        setInfoMessage(result.message)
        setStep('code')
        return
      }

      if (password !== confirmPassword) {
        setErrorMessage('Las contraseñas no coinciden.')
        return
      }

      const result = await authService.resetPassword({
        email: email.trim(),
        code,
        password,
      })

      setStep('done')
      setInfoMessage(result.message)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'No se pudo completar la solicitud.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={
        step === 'email'
          ? 'Recupera tu cuenta'
          : step === 'code'
            ? 'Verifica tu correo'
            : 'Contraseña actualizada'
      }
      description={
        step === 'email'
          ? 'Te enviaremos un código de seis dígitos.'
          : step === 'code'
            ? 'Ingresa el código recibido y elige una contraseña nueva.'
            : 'Ya puedes iniciar sesión con tu nueva contraseña.'
      }
      footerText="¿Recordaste tu contraseña?"
      footerLink="/login"
      footerLabel="Inicia sesión"
    >
      {step === 'done' ? (
        <p className="auth-form__success" role="status">
          {infoMessage}
        </p>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-form__field">
            <span>Correo electrónico</span>
            <input
              autoComplete="email"
              disabled={step === 'code'}
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          {step === 'code' && (
            <>
              {infoMessage && (
                <p className="auth-form__success" role="status">
                  {infoMessage}
                </p>
              )}

              <label className="auth-form__field">
                <span>Código de seis dígitos</span>
                <input
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  maxLength={6}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, ''))
                  }
                  pattern="\d{6}"
                  required
                  value={code}
                />
              </label>

              <label className="auth-form__field">
                <span>Nueva contraseña</span>
                <input
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </label>

              <label className="auth-form__field">
                <span>Confirma la contraseña</span>
                <input
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  type="password"
                  value={confirmPassword}
                />
              </label>
            </>
          )}

          {errorMessage && (
            <p className="auth-form__error" role="alert">
              {errorMessage}
            </p>
          )}

          <button className="auth-form__submit" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? 'Procesando…'
              : step === 'email'
                ? 'Enviar código'
                : 'Verificar código y cambiar contraseña'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

export default ForgotPasswordPage