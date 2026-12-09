import { Route, Routes } from 'react-router-dom'
import Sidebar from './components/layouts/Sidebar'
import DashboardPage from './pages/DashboardPage'
import ModulePage from './pages/ModulePage'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route
          path="/movimientos"
          element={
            <ModulePage
              title="Movimientos"
              description="Consulta y organiza tus ingresos, gastos y aportaciones."
            />
          }
        />
        <Route
          path="/cuentas"
          element={
            <ModulePage
              title="Cuentas"
              description="Administra las cuentas que usas para organizar tu dinero."
            />
          }
        />
        <Route
          path="/metas"
          element={
            <ModulePage
              title="Metas de ahorro"
              description="Define tus objetivos y sigue el avance de tus ahorros."
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
