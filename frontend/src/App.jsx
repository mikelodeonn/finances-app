import { Outlet, Route, Routes } from 'react-router-dom'
import Sidebar from './components/layouts/Sidebar'
import { GuestRoute, ProtectedRoute } from './components/routes/RouteGuards'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import ModulePage from './pages/ModulePage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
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

      <Route element={<ProtectedRoute />}>
        <Route element={<PrivateLayout />}>
          <Route index element={<DashboardPage />} />
          <Route
            path="movimientos"
            element={
              <ModulePage
                title="Movimientos"
                description="Consulta y organiza tus ingresos, gastos y aportaciones."
              />
            }
          />
          <Route
            path="cuentas"
            element={
              <ModulePage
                title="Cuentas"
                description="Administra las cuentas que usas para organizar tu dinero."
              />
            }
          />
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
