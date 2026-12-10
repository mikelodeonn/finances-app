import { CalendarDays, Pencil, Target, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const statusLabels = {
  active: 'Activa',
  completed: 'Completada',
  cancelled: 'Cancelada',
}

function getMotivationalMessage(progress, status) {
  if (status === 'completed' || progress >= 100) return '¡Meta alcanzada! Lo lograste.'
  if (progress >= 75) return '¡Ya casi! Sigue con ese ritmo.'
  if (progress >= 40) return 'Vas por buen camino. Cada aporte cuenta.'
  return 'Cada pequeño paso te acerca a tu objetivo.'
}

function GoalCard({ goal, onEdit, onDelete }) {
  const progress = Math.min(Math.max(Number(goal.progress) || 0, 0), 100)
  const hasImage = goal.image && !goal.image.includes('TU_CLOUD_NAME')

  return (
    <article className="goal-card">
      <div className="goal-card__cover">
        <div className="goal-card__placeholder" aria-hidden="true">
          <Target size={38} strokeWidth={1.4} />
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
        <span className={`goal-status goal-status--${goal.status || 'active'}`}>
          {statusLabels[goal.status] || 'Activa'}
        </span>
      </div>

      <div className="goal-card__content">
        <div className="goal-card__heading">
          <Link className="goal-card__title-link" to={`/metas/${goal._id}`}>
            <h2>{goal.name}</h2>
          </Link>
          <div className="goal-card__actions">
            <button
              aria-label={`Editar meta ${goal.name}`}
              className="goal-card__icon-button"
              onClick={() => onEdit(goal)}
              title="Editar meta"
              type="button"
            >
              <Pencil size={15} aria-hidden="true" />
            </button>
            <button
              aria-label={`Eliminar meta ${goal.name}`}
              className="goal-card__icon-button goal-card__icon-button--delete"
              onClick={() => onDelete(goal)}
              title="Eliminar meta"
              type="button"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="goal-card__description">
          {goal.description || 'Un objetivo a la vez: sigue avanzando.'}
        </p>

        <div className="goal-progress__labels">
          <span>Progreso</span>
          <strong>{Math.round(progress)}%</strong>
        </div>
        <div
          aria-label={`Progreso de ${goal.name}`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={Math.round(progress)}
          className="goal-progress__track"
          role="progressbar"
        >
          <span style={{ width: `${progress}%` }} />
        </div>

        <p className="goal-card__motivation">
          {getMotivationalMessage(progress, goal.status)}
        </p>

        <div className="goal-card__summary">
          <div>
            <span>Ahorrado</span>
            <strong>{currencyFormatter.format(Number(goal.savedAmount) || 0)}</strong>
          </div>
          <div>
            <span>Objetivo</span>
            <strong>{currencyFormatter.format(Number(goal.targetAmount) || 0)}</strong>
          </div>
        </div>

        <div className="goal-card__footer">
          <span>
            <CalendarDays size={14} aria-hidden="true" />
            {dateFormatter.format(new Date(goal.deadline))}
          </span>
          <Link to={`/metas/${goal._id}`}>Ver detalle</Link>
        </div>
      </div>
    </article>
  )
}

export default GoalCard
