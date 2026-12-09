import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import { useAuth } from '../contexts/AuthContext'

function RegisterPage() {
  const { register, getErrorMessage } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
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

    if (form.password !== form.confirmPassword) {
      setErrorMessage('Las contraseñas no coinciden.')
      return
    }

    setIsSubmitting(true)

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      navigate('/', { replace: true })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Crea tu cuenta"
      description="Empieza a organizar tus cuentas, movimientos y metas de ahorro."
      footerText="¿Ya tienes una cuenta?"
      footerLink="/login"
      footerLabel="Inicia sesión"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-form__field">
          <span>Nombre</span>
          <input
            autoComplete="name"
            maxLength={80}
            minLength={2}
            name="name"
            onChange={updateField}
            placeholder="Tu nombre"
            required
            type="text"
            value={form.name}
          />
        </label>

        <label className="auth-form__field">
          <span>Correo electrónico</span>
          <input
            autoComplete="email"
            maxLength={254}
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
            autoComplete="new-password"
            maxLength={72}
            minLength={8}
            name="password"
            onChange={updateField}
            placeholder="Mínimo 8 caracteres"
            required
            type="password"
            value={form.password}
          />
        </label>

        <label className="auth-form__field">
          <span>Confirma tu contraseña</span>
          <input
            autoComplete="new-password"
            maxLength={72}
            minLength={8}
            name="confirmPassword"
            onChange={updateField}
            placeholder="Repite tu contraseña"
            required
            type="password"
            value={form.confirmPassword}
          />
        </label>

        {errorMessage && (
          <p className="auth-form__error" role="alert">
            {errorMessage}
          </p>
        )}

        <button className="auth-form__submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
