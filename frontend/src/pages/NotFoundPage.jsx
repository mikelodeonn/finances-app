import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="main-content not-found-page">
      <section className="not-found-card" aria-labelledby="not-found-title">
        <p className="not-found-card__code">404</p>
        <h1 id="not-found-title">No encontramos esta página</h1>
        <p>Puede que la dirección haya cambiado o que esté escrita incorrectamente.</p>
        <Link className="not-found-card__link" to="/">
          <ArrowLeft size={16} aria-hidden="true" />
          Volver al resumen
        </Link>
      </section>
    </main>
  )
}

export default NotFoundPage
