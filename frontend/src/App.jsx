import { Outlet, Route, Routes } from 'react-router-dom'
import Sidebar from './components/layouts/Sidebar'
import { GuestRoute, ProtectedRoute } from './components/routes/RouteGuards'
import AccountsPage from './pages/AccountsPage'
import DashboardPage from './pages/DashboardPage'
import GoalDetailPage from './pages/GoalDetailPage'
import GoalsPage from './pages/GoalsPage'
import LoginPage from './pages/LoginPage'
import MovementsPage from './pages/MovementsPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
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
          <Route path="perfil" element={<ProfilePage />} />
          <Route path="metas" element={<GoalsPage />} />
          <Route path="metas/:goalId" element={<GoalDetailPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
