import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Pencil, Target } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import GoalForm from '../components/goals/GoalForm'
import savingsGoalService from '../services/SavingsGoalService'

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

function GoalDetailPage() {
  const { goalId } = useParams()
  const [goal, setGoal] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function loadGoal() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const result = await savingsGoalService.getById(goalId)
        if (isMounted) setGoal(result)
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message || 'No se pudo cargar esta meta.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadGoal()
    return () => {
      isMounted = false
    }
  }, [goalId, reloadCount])

  const progress = Math.min(Math.max(Number(goal?.progress) || 0, 0), 100)
  const hasImage = goal?.image && !goal.image.includes('TU_CLOUD_NAME')

  return (
    <main className="main-content goals-page">
      <Link className="goal-back-link" to="/metas">
        <ArrowLeft size={16} aria-hidden="true" />
        Volver a mis metas
      </Link>

      {isLoading && (
        <div className="goals-state" role="status" aria-live="polite">
          <span className="auth-loading__spinner" aria-hidden="true" />
          <p>Cargando meta…</p>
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
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && goal && (
        <>
          <header className="topbar goal-detail__topbar">
            <div>
              <p className="topbar__eyebrow">DETALLE DE TU OBJETIVO</p>
              <h1 className="topbar__title">{goal.name}</h1>
            </div>
            <button
              className="accounts-add-button"
              onClick={() => setIsFormOpen(true)}
              type="button"
            >
              <Pencil size={15} aria-hidden="true" />
              Editar meta
            </button>
          </header>

          <section className="goal-detail-card">
            <div className="goal-detail__cover">
              <div className="goal-card__placeholder" aria-hidden="true">
                <Target size={48} strokeWidth={1.4} />
              </div>
              {hasImage && (
                <img
                  alt=""
                  onError={(event) => {
                    event.currentTarget.hidden = true
                  }}
                  src={goal.image}
                />
              )}
            </div>

            <div className="goal-detail__content">
              <div className="goal-detail__summary">
                <div>
                  <p className="section-heading__eyebrow">AHORRADO</p>
                  <strong>{currencyFormatter.format(Number(goal.savedAmount) || 0)}</strong>
                </div>
                <div>
                  <p className="section-heading__eyebrow">OBJETIVO</p>
                  <strong>{currencyFormatter.format(Number(goal.targetAmount) || 0)}</strong>
                </div>
                <div>
                  <p className="section-heading__eyebrow">FECHA LÍMITE</p>
                  <strong className="goal-detail__deadline">
                    <CalendarDays size={15} aria-hidden="true" />
                    {dateFormatter.format(new Date(goal.deadline))}
                  </strong>
                </div>
              </div>

              <div className="goal-progress__labels">
                <span>Avance de la meta</span>
                <strong>{Math.round(progress)}%</strong>
              </div>
              <div
                aria-label={`Progreso de ${goal.name}`}
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={Math.round(progress)}
                className="goal-progress__track goal-progress__track--large"
                role="progressbar"
              >
                <span style={{ width: `${progress}%` }} />
              </div>

              {goal.description && (
                <p className="goal-detail__description">{goal.description}</p>
              )}
            </div>
          </section>

          <section className="activity-panel goal-contributions">
            <div className="section-heading">
              <div>
                <p className="section-heading__eyebrow">HISTORIAL</p>
                <h2>Aportaciones</h2>
              </div>
              <Link className="text-link" to="/movimientos">
                Registrar aportación
              </Link>
            </div>

            {goal.contributions?.length > 0 ? (
              <div className="goal-contribution-list">
                {goal.contributions.map((contribution) => (
                  <article className="goal-contribution" key={contribution._id}>
                    <span className="goal-contribution__icon" aria-hidden="true">
                      <Target size={17} />
                    </span>
                    <div className="goal-contribution__details">
                      <strong>{contribution.description || 'Aportación a la meta'}</strong>
                      <span>
                        {contribution.account?.name || 'Cuenta'} ·{' '}
                        {dateFormatter.format(new Date(contribution.date))}
                      </span>
                    </div>
                    <strong className="goal-contribution__amount">
                      +{currencyFormatter.format(Number(contribution.amount) || 0)}
                    </strong>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state__icon" aria-hidden="true">
                  <Target size={20} />
                </span>
                <p className="empty-state__title">Todavía no hay aportaciones</p>
                <p className="empty-state__description">
                  Registra un movimiento de tipo aportación y selecciónala para verlo aquí.
                </p>
              </div>
            )}
          </section>
        </>
      )}

      {isFormOpen && goal && (
        <GoalForm
          goal={goal}
          onClose={() => setIsFormOpen(false)}
          onSaved={() => {
            setIsFormOpen(false)
            setReloadCount((count) => count + 1)
          }}
        />
      )}
    </main>
  )
}

export default GoalDetailPage
