import { Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'

function AuthLayout({ title, description, footerText, footerLink, footerLabel, children }) {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" to="/login" aria-label="Finanzas">
          <span className="auth-brand__mark" aria-hidden="true">
            <Wallet size={20} strokeWidth={1.8} />
          </span>
          <span>finanzas</span>
        </Link>

        <div className="auth-card__heading">
          <p className="auth-card__eyebrow">TU ESPACIO FINANCIERO</p>
          <h1 id="auth-title">{title}</h1>
          <p>{description}</p>
        </div>

        {children}

        <p className="auth-card__footer">
          {footerText} <Link to={footerLink}>{footerLabel}</Link>
        </p>
      </section>
    </main>
  )
}

export default AuthLayout
