import { useEffect, useState } from 'react'
import { Plus, RefreshCw, Target } from 'lucide-react'
import ConfirmDialog from '../components/common/ConfirmDialog'
import GoalCard from '../components/goals/GoalCard'
import GoalForm from '../components/goals/GoalForm'
import savingsGoalService from '../services/SavingsGoalService'

function GoalsPage() {
  const [goals, setGoals] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [goalToEdit, setGoalToEdit] = useState(null)
  const [goalToDelete, setGoalToDelete] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function loadGoals() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const result = await savingsGoalService.getAll()
        if (isMounted) setGoals(Array.isArray(result) ? result : [])
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message || 'No se pudieron cargar tus metas.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadGoals()
    return () => {
      isMounted = false
    }
  }, [reloadCount])

  function openCreateForm() {
    setGoalToEdit(null)
    setIsFormOpen(true)
  }

  function openEditForm(goal) {
    setGoalToEdit(goal)
    setIsFormOpen(true)
  }

  function handleGoalSaved(savedGoal) {
    setGoals((currentGoals) => {
      const alreadyExists = currentGoals.some((goal) => goal._id === savedGoal._id)
      if (!alreadyExists) return [savedGoal, ...currentGoals]
      return currentGoals.map((goal) =>
        goal._id === savedGoal._id ? savedGoal : goal,
      )
    })
    setIsFormOpen(false)
    setGoalToEdit(null)
  }

  async function handleDeleteGoal() {
    setIsDeleting(true)
    setDeleteError('')

    try {
      await savingsGoalService.remove(goalToDelete._id)
      setGoals((currentGoals) =>
        currentGoals.filter((goal) => goal._id !== goalToDelete._id),
      )
      setGoalToDelete(null)
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || 'No se pudo eliminar la meta.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <main className="main-content goals-page">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">PLANEA Y AVANZA</p>
          <h1 className="topbar__title">Metas de ahorro</h1>
        </div>
        <div className="goals-header__actions">
          <span className="accounts-count">
            {goals.length} {goals.length === 1 ? 'meta' : 'metas'}
          </span>
          <button className="accounts-add-button" onClick={openCreateForm} type="button">
            <Plus size={16} aria-hidden="true" />
            <span>Nueva meta</span>
          </button>
        </div>
      </header>

      {isLoading && (
        <div className="goals-state" role="status" aria-live="polite">
          <span className="auth-loading__spinner" aria-hidden="true" />
          <p>Cargando tus metas…</p>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="goals-state goals-state--error" role="alert">
          <p>{errorMessage}</p>
          <button
            className="accounts-retry"
            onClick={() => setReloadCount((count) => count + 1)}
            type="button"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && goals.length === 0 && (
        <div className="goals-state">
          <span className="goals-state__icon" aria-hidden="true">
            <Target size={23} />
          </span>
          <h2>Aún no tienes metas de ahorro</h2>
          <p>Crea una meta y registra aportaciones para seguir tu progreso.</p>
          <button className="accounts-add-button" onClick={openCreateForm} type="button">
            <Plus size={16} aria-hidden="true" />
            Crear primera meta
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && goals.length > 0 && (
        <section className="goals-grid" aria-label="Tus metas de ahorro">
          {goals.map((goal) => (
            <GoalCard
              goal={goal}
              key={goal._id}
              onDelete={(selectedGoal) => {
                setDeleteError('')
                setGoalToDelete(selectedGoal)
              }}
              onEdit={openEditForm}
            />
          ))}
        </section>
      )}

      {isFormOpen && (
        <GoalForm
          goal={goalToEdit}
          onClose={() => {
            setIsFormOpen(false)
            setGoalToEdit(null)
          }}
          onSaved={handleGoalSaved}
        />
      )}

      {goalToDelete && (
        <ConfirmDialog
          title="¿Eliminar esta meta?"
          message={`Se eliminará "${goalToDelete.name}". Las metas con aportaciones asociadas no se pueden eliminar.`}
          confirmLabel="Eliminar meta"
          isLoading={isDeleting}
          errorMessage={deleteError}
          onConfirm={handleDeleteGoal}
          onCancel={() => {
            if (!isDeleting) {
              setGoalToDelete(null)
              setDeleteError('')
            }
          }}
        />
      )}
    </main>
  )
}

export default GoalsPage
