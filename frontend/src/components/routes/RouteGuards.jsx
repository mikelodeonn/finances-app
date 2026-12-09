import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

function SessionLoading() {
  return (
    <main className="auth-loading" role="status" aria-live="polite">
      <span className="auth-loading__spinner" aria-hidden="true" />
      <span>Comprobando tu sesión…</span>
    </main>
  )
}

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <SessionLoading />
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export function GuestRoute({ children }) {
  const { user, isLoading } = useAuth()

  if (isLoading) return <SessionLoading />
  if (user) return <Navigate to="/" replace />

  return children
}
