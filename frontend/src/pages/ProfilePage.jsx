import { useState } from 'react'
import { Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U'
}

function ProfilePage() {
  const { user } = useAuth()
  const [imageFailed, setImageFailed] = useState(false)
  const displayName = user?.name || 'Mi perfil'
  const email = user?.email || 'Correo no disponible'

  return (
    <main className="main-content profile-page">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">TU ESPACIO FINANCIERO</p>
          <h1 className="topbar__title">Mi perfil</h1>
        </div>
      </header>

      <section className="profile-overview" aria-labelledby="profile-name">
        <div className="profile-overview__avatar" aria-hidden="true">
          {user?.profileImage && !imageFailed ? (
            <img
              alt=""
              onError={() => setImageFailed(true)}
              src={user.profileImage}
            />
          ) : (
            <span>{getInitials(displayName)}</span>
          )}
        </div>
        <div className="profile-overview__copy">
          <p className="section-heading__eyebrow">CUENTA PERSONAL</p>
          <h2 id="profile-name">{displayName}</h2>
          <p>{email}</p>
        </div>
        <span className="profile-overview__status">Activa</span>
      </section>

      <section className="profile-details" aria-labelledby="profile-details-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">TU CUENTA</p>
            <h2 id="profile-details-title">Información personal</h2>
          </div>
        </div>

        <div className="profile-details__grid">
          <article className="profile-detail-card">
            <span className="profile-detail-card__icon" aria-hidden="true">
              <UserRound size={18} />
            </span>
            <div>
              <p>Nombre</p>
              <strong>{displayName}</strong>
            </div>
          </article>

          <article className="profile-detail-card">
            <span className="profile-detail-card__icon" aria-hidden="true">
              <Mail size={18} />
            </span>
            <div>
              <p>Correo electrónico</p>
              <strong>{email}</strong>
            </div>
          </article>
        </div>
      </section>

      <aside className="profile-security-note">
        <span className="profile-security-note__icon" aria-hidden="true">
          <ShieldCheck size={19} />
        </span>
        <div>
          <strong>Tu sesión está protegida</strong>
          <p>La contraseña de tu cuenta se almacena de forma segura.</p>
        </div>
      </aside>
    </main>
  )
}

export default ProfilePage
