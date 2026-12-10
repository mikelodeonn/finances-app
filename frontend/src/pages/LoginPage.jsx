import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import { useAuth } from '../contexts/AuthContext'
import { Link, useLocation, useNavigate } from 'react-router-dom'

function LoginPage() {
  const { login, getErrorMessage } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }))
    setErrorMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      await login({ email: form.email.trim(), password: form.password })
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Bienvenido de nuevo"
      description="Inicia sesión para continuar organizando tus finanzas."
      footerText="¿Aún no tienes una cuenta?"
      footerLink="/registro"
      footerLabel="Regístrate"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-form__field">
          <span>Correo electrónico</span>
          <input
            autoComplete="email"
            name="email"
            onChange={updateField}
            placeholder="tu@correo.com"
            required
            type="email"
            value={form.email}
          />
        </label>

        <label className="auth-form__field">
          <span>Contraseña</span>
          <input
            autoComplete="current-password"
            minLength={8}
            name="password"
            onChange={updateField}
            placeholder="Tu contraseña"
            required
            type="password"
            value={form.password}
          />
        </label>
        <Link className="auth-recovery-link" to="/recuperar-contrasena">
          ¿Olvidaste tu contraseña?
        </Link>

        {errorMessage && (
          <p className="auth-form__error" role="alert">
            {errorMessage}
          </p>
        )}

        <button className="auth-form__submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
