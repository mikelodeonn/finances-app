import { Outlet, Route, Routes } from 'react-router-dom'
import Sidebar from './components/layouts/Sidebar'
import { GuestRoute, ProtectedRoute } from './components/routes/RouteGuards'
import AccountsPage from './pages/AccountsPage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import ModulePage from './pages/ModulePage'
import MovementsPage from './pages/MovementsPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import './App.css'

function PrivateLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <Outlet />
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/registro"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/recuperar-contrasena"
        element={
          <GuestRoute>
            <ForgotPasswordPage />
          </GuestRoute>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<PrivateLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="movimientos" element={<MovementsPage />} />
          <Route path="cuentas" element={<AccountsPage />} />
          <Route
            path="metas"
            element={
              <ModulePage
                title="Metas de ahorro"
                description="Define tus objetivos y sigue el avance de tus ahorros."
              />
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
